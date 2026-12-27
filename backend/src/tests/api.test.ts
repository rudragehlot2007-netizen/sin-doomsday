import crypto from 'node:crypto';
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import { createApp } from '../app.js';
import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { seedDatabase } from '../scripts/seed.js';
import { env } from '../config/env.js';
import { User, Event, Participant, Registration } from '../models/index.js';
import { calculateRegistrationPricing } from '../services/pricingService.js';

let replSet: MongoMemoryReplSet;
const app = createApp();

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  replSet = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  const uri = replSet.getUri();
  await connectDatabase(uri);
  await seedDatabase();
});

afterAll(async () => {
  await disconnectDatabase();
  if (replSet) {
    await replSet.stop();
  }
});

describe('SINVERSE DOOMSDAY Backend Suite', () => {
  let participantCookie = '';
  let adminCookie = '';
  let esportsRegId = '';
  let esportsOrderId = '';
  let participantQrToken = '';

  it('connects to MongoDB and exposes health & seeded events', async () => {
    const health = await request(app).get('/api/health');
    expect(health.status).toBe(200);
    expect(health.body.database.connected).toBe(true);

    const eventsRes = await request(app).get('/api/events');
    expect(eventsRes.status).toBe(200);
    expect(eventsRes.body.events.length).toBeGreaterThanOrEqual(7);
  });

  it('enforces authoritative backend pricing rules', async () => {
    const general = await Event.findOne({ slug: 'general-entry' });
    const esports = await Event.findOne({ slug: 'esports' });
    expect(general).toBeTruthy();
    expect(esports).toBeTruthy();

    const generalPricing = calculateRegistrationPricing(general!, 3);
    expect(generalPricing.totalAmount).toBe(600); // 3 * 200

    const esportsPricing = calculateRegistrationPricing(esports!, 4);
    expect(esportsPricing.totalAmount).toBe(400); // 4 * 100

    const comicCon = await Event.findOne({ slug: 'comic-con' });
    const stalls = await Event.findOne({ slug: 'stalls' });
    expect(calculateRegistrationPricing(comicCon!, 1).totalAmount).toBe(10000);
    expect(calculateRegistrationPricing(stalls!, 1).totalAmount).toBe(10000);
  });

  it('registers, logs in, rotates refresh token, and blocks unauthorized admin access', async () => {
    const regRes = await request(app).post('/api/auth/register').send({
      fullName: 'Kael Mercer',
      email: 'kael@sinverse.test',
      phone: '+919876500001',
      password: 'Password123!',
    });
    expect(regRes.status).toBe(201);
    const cookies = regRes.headers['set-cookie'] as unknown as string[];
    expect(cookies).toBeDefined();
    participantCookie = cookies.map((c) => c.split(';')[0]).join('; ');

    const meRes = await request(app).get('/api/auth/me').set('Cookie', participantCookie);
    expect(meRes.status).toBe(200);
    expect(meRes.body.user.role).toBe('participant');

    // Refresh token rotation
    const refreshRes = await request(app).post('/api/auth/refresh').set('Cookie', participantCookie);
    expect(refreshRes.status).toBe(200);
    const rotatedCookies = refreshRes.headers['set-cookie'] as unknown as string[];
    participantCookie = rotatedCookies.map((c) => c.split(';')[0]).join('; ');

    // Participant cannot access admin dashboard
    const forbiddenAdmin = await request(app)
      .get('/api/admin/dashboard')
      .set('Cookie', participantCookie);
    expect(forbiddenAdmin.status).toBe(403);
  });

  it('creates team registration with MongoDB transaction, individual participants & idempotency', async () => {
    const idempKey = 'idemp-esports-squad-001';
    const payload = {
      eventSlugOrId: 'esports',
      registrationType: 'team',
      teamName: 'Emerald Phantoms',
      idempotencyKey: idempKey,
      participants: [
        {
          fullName: 'Kael Mercer',
          email: 'kael@sinverse.test',
          phone: '+919876500001',
          collegeOrOrganization: 'Sinverse Tech',
        },
        {
          fullName: 'Nova Lynx',
          email: 'nova@sinverse.test',
          phone: '+919876500002',
          collegeOrOrganization: 'Sinverse Tech',
        },
      ],
    };

    const res1 = await request(app)
      .post('/api/registrations')
      .set('Cookie', participantCookie)
      .send(payload);

    expect(res1.status).toBe(201);
    expect(res1.body.registration.totalAmount).toBe(200); // 2 * 100
    expect(res1.body.participants).toHaveLength(2);
    expect(res1.body.participants[0].qrCodeToken).not.toBe(res1.body.participants[1].qrCodeToken);

    esportsRegId = res1.body.registration.registrationId;
    participantQrToken = res1.body.participants[0].qrCodeToken;

    // Idempotent replay
    const res2 = await request(app)
      .post('/api/registrations')
      .set('Cookie', participantCookie)
      .send(payload);
    expect(res2.status).toBe(200);
    expect(res2.body.idempotentReplay).toBe(true);
    expect(res2.body.registration.registrationId).toBe(esportsRegId);
  });

  it('creates Razorpay order, verifies signature, and handles idempotent webhook', async () => {
    const orderRes = await request(app)
      .post('/api/payments/create-order')
      .set('Cookie', participantCookie)
      .send({ registrationId: esportsRegId, paymentMethod: 'online' });

    expect(orderRes.status).toBe(201);
    esportsOrderId = orderRes.body.razorpayOrder.id;

    const paymentId = 'pay_test_999001';
    const signature = crypto
      .createHmac('sha256', env.razorpay.keySecret)
      .update(`${esportsOrderId}|${paymentId}`)
      .digest('hex');

    const verifyRes = await request(app)
      .post('/api/payments/verify')
      .set('Cookie', participantCookie)
      .send({
        razorpayOrderId: esportsOrderId,
        razorpayPaymentId: paymentId,
        razorpaySignature: signature,
      });

    expect(verifyRes.status).toBe(200);
    expect(verifyRes.body.payment.paymentStatus).toBe('successful');

    const reg = await Registration.findOne({ registrationId: esportsRegId });
    expect(reg?.registrationStatus).toBe('confirmed');

    // Webhook replay must be idempotent
    const webhookBody = {
      event: 'payment.captured',
      payload: { payment: { entity: { order_id: esportsOrderId, id: paymentId } } },
    };
    const rawBody = JSON.stringify(webhookBody);
    const webhookSig = crypto
      .createHmac('sha256', env.razorpay.webhookSecret)
      .update(rawBody)
      .digest('hex');

    const whRes = await request(app)
      .post('/api/payments/webhook')
      .set('x-razorpay-signature', webhookSig)
      .send(webhookBody);
    expect(whRes.status).toBe(200);
  });

  it('supports offline payment verification, exhibitor approval, and duplicate-safe QR check-in', async () => {
    // Login as seeded admin
    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@sinverse.events',
      password: 'Doomsday@Admin2026!',
    });
    expect(adminLogin.status).toBe(200);
    adminCookie = (adminLogin.headers['set-cookie'] as unknown as string[])
      .map((c) => c.split(';')[0])
      .join('; ');

    // Create an individual general-entry registration + offline payment
    const cosplayReg = await request(app)
      .post('/api/registrations')
      .set('Cookie', participantCookie)
      .send({
        eventSlugOrId: 'general-entry',
        registrationType: 'individual',
        participants: [
          {
            fullName: 'Kael Mercer',
            email: 'kael@sinverse.test',
            phone: '+919876500001',
            collegeOrOrganization: 'Sinverse Tech',
          },
        ],
      });
    expect(cosplayReg.status).toBe(201);

    const offlineOrder = await request(app)
      .post('/api/payments/create-order')
      .set('Cookie', participantCookie)
      .send({
        registrationId: cosplayReg.body.registration.registrationId,
        paymentMethod: 'offline',
        transactionReference: 'CASH-DESK-101',
      });
    expect(offlineOrder.status).toBe(201);

    const adminVerify = await request(app)
      .patch(`/api/admin/payments/${offlineOrder.body.payment._id}/verify`)
      .set('Cookie', adminCookie)
      .send({ status: 'successful' });
    expect(adminVerify.status).toBe(200);
    expect(adminVerify.body.payment.paymentStatus).toBe('successful');

    // QR Check-in & duplicate prevention
    const checkIn1 = await request(app)
      .post('/api/admin/check-in')
      .set('Cookie', adminCookie)
      .send({ qrCodeToken: participantQrToken });
    expect(checkIn1.status).toBe(201);

    const checkIn2 = await request(app)
      .post('/api/admin/check-in')
      .set('Cookie', adminCookie)
      .send({ qrCodeToken: participantQrToken });
    expect(checkIn2.status).toBe(409);

    // Exhibitor application & admin approval
    const exApp = await request(app).post('/api/exhibitors/apply').send({
      companyName: 'Neon Ink Press',
      contactPerson: 'Zara Lin',
      email: 'zara@neonink.test',
      phone: '+919811122233',
      companyDescription: 'Cyberpunk graphic novels and glowing enamel pins.',
      industry: 'Comics',
    });
    expect(exApp.status).toBe(201);

    const approveEx = await request(app)
      .patch(`/api/admin/exhibitors/${exApp.body.application._id}`)
      .set('Cookie', adminCookie)
      .send({ applicationStatus: 'approved', boothNumber: 'C-12', isPublished: true });
    expect(approveEx.status).toBe(200);
    expect(approveEx.body.exhibitor.boothNumber).toBe('C-12');
  });

  it('validates file uploads and stores MediaAsset metadata in MongoDB', async () => {
    const validPng = Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex');
    const uploadRes = await request(app)
      .post('/api/uploads')
      .set('Cookie', participantCookie)
      .field('category', 'cosplay_reference')
      .attach('file', validPng, { filename: 'armor.png', contentType: 'image/png' });

    expect(uploadRes.status).toBe(201);
    expect(uploadRes.body.asset.secureUrl).toContain('https://');
  });
});
