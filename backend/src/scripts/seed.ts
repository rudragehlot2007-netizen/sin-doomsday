import bcrypt from 'bcryptjs';
import { connectDatabase, disconnectDatabase, supportsTransactions } from '../config/database.js';
import {
  User,
  Event,
  Settings,
  Announcement,
  Exhibitor,
} from '../models/index.js';

export async function seedDatabase(): Promise<void> {
  // Ensure indexes are built
  await Promise.all([
    User.syncIndexes(),
    Event.syncIndexes(),
    Settings.syncIndexes(),
    Announcement.syncIndexes(),
    Exhibitor.syncIndexes(),
  ]);

  const txSupported = await supportsTransactions();
  console.log(`[Seed] MongoDB Transactions supported: ${txSupported}`);

  // 1. Seed Super Admin & Admin accounts if not present
  const adminPasswordHash = await bcrypt.hash('Doomsday@Admin2026!', 12);

  await User.findOneAndUpdate(
    { email: 'superadmin@sinverse.events' },
    {
      $setOnInsert: {
        fullName: 'Sinverse Overseer',
        email: 'superadmin@sinverse.events',
        phone: '+919999900001',
        passwordHash: adminPasswordHash,
        role: 'super_admin',
        emailVerified: true,
      },
    },
    { upsert: true, new: true }
  );

  await User.findOneAndUpdate(
    { email: 'admin@sinverse.events' },
    {
      $setOnInsert: {
        fullName: 'Doomsday Marshal',
        email: 'admin@sinverse.events',
        phone: '+919999900002',
        passwordHash: adminPasswordHash,
        role: 'admin',
        emailVerified: true,
      },
    },
    { upsert: true, new: true }
  );

  // 2. Seed Settings
  const defaultSettings = [
    {
      settingKey: 'pricing',
      settingValue: {
        currency: 'INR',
        generalEntryFeePerParticipant: 200,
        eventAdditionalFees: {
          general: 0,
          hackathon: 0,
          esports: 100,
          comic_con: 0,
          cosplay: 0,
          singing: 0,
          dancing: 0,
        },
      },
    },
    {
      settingKey: 'venue',
      settingValue: {
        name: 'SINVERSE CITADEL ARENA',
        city: 'Sector 01 — Emerald Wasteland Dome',
        gatesOpen: '08:30 AM IST',
        tagline: 'THE WORLD ENDS. THE SINVERSE BEGINS.',
      },
    },
    {
      settingKey: 'registration_limits',
      settingValue: {
        maxTeamSizeHackathon: 4,
        maxTeamSizeEsports: 5,
        registrationsOpen: true,
      },
    },
  ];

  for (const setting of defaultSettings) {
    await Settings.findOneAndUpdate(
      { settingKey: setting.settingKey },
      { $setOnInsert: setting },
      { upsert: true, new: true }
    );
  }

  // 3. Seed Confirmed SINVERSE DOOMSDAY Events
  const eventDate = new Date('2026-11-14T09:00:00.000+05:30');
  const eventsData = [
    {
      name: 'General Public Entry',
      slug: 'general-entry',
      description:
        'General public entry pass into the Sinverse Doomsday Arena. Grants full access to main stage spectacles, vendor alleys, survival zones, and festival grounds.',
      category: 'general',
      startTime: '09:00 AM',
      endTime: '10:00 PM',
      date: eventDate,
      location: 'Main Citadel Grounds',
      baseEntryFee: 200,
      additionalFee: 0,
      participationType: 'visitor',
      minTeamSize: 1,
      maxTeamSize: 1,
      maxParticipants: 5000,
      registrationOpen: true,
      status: 'upcoming',
    },
    {
      name: 'Doomsday Protocol Hackathon',
      slug: 'hackathon',
      description:
        '24-hour survival coding crucible. Build resilient AI, Web3, or disaster-response systems before the clock strikes zero. Team of 2–4 survivors.',
      category: 'hackathon',
      startTime: '10:00 AM',
      endTime: '10:00 AM (+1 Day)',
      date: eventDate,
      location: 'Bunker Alpha — Tech Vault',
      baseEntryFee: 200,
      additionalFee: 0,
      participationType: 'both',
      minTeamSize: 1,
      maxTeamSize: 4,
      maxParticipants: 400,
      registrationOpen: false,
      status: 'upcoming',
    },
    {
      name: 'Esports Participation',
      slug: 'esports',
      description:
        'High-stakes tactical FPS and MOBA showdown on LAN. Solo or squad battle for the Emerald Crown and prize pool. ₹100 per participant.',
      category: 'esports',
      startTime: '11:00 AM',
      endTime: '09:00 PM',
      date: eventDate,
      location: 'Cyber Colosseum — Hall B',
      baseEntryFee: 0,
      additionalFee: 100,
      participationType: 'both',
      minTeamSize: 1,
      maxTeamSize: 5,
      maxParticipants: 500,
      registrationOpen: true,
      status: 'upcoming',
    },
    {
      name: 'Comic-Con Company Booth',
      slug: 'comic-con',
      description:
        'Official Comic-Con exhibition booth for companies, studios, indie comic creators, and gaming brands. ₹10,000 per company.',
      category: 'comic_con',
      startTime: '10:00 AM',
      endTime: '08:00 PM',
      date: eventDate,
      location: 'Exhibition Sector C',
      baseEntryFee: 10000,
      additionalFee: 0,
      participationType: 'visitor',
      minTeamSize: 1,
      maxTeamSize: 1,
      maxParticipants: 200,
      registrationOpen: true,
      status: 'upcoming',
    },
    {
      name: 'Stalls (Food, Accessories & Others)',
      slug: 'stalls',
      description:
        'Dedicated vendor stall space for food & beverages, accessories, collectibles, apparel, and other merch. ₹10,000 per stall.',
      category: 'comic_con',
      startTime: '09:00 AM',
      endTime: '10:00 PM',
      date: eventDate,
      location: 'Vendor Alley — Sector C',
      baseEntryFee: 10000,
      additionalFee: 0,
      participationType: 'visitor',
      minTeamSize: 1,
      maxTeamSize: 1,
      maxParticipants: 200,
      registrationOpen: true,
      status: 'upcoming',
    },
    {
      name: 'Apocalypse Cosplay Masquerade',
      slug: 'cosplay',
      description:
        'Step onto the illuminated emerald runway in your finest post-apocalyptic, cybernetic, anime, or comic armor. Upload reference art for judging.',
      category: 'cosplay',
      startTime: '04:00 PM',
      endTime: '07:30 PM',
      date: eventDate,
      location: 'Emerald Main Stage',
      baseEntryFee: 200,
      additionalFee: 0,
      participationType: 'individual',
      minTeamSize: 1,
      maxTeamSize: 1,
      maxParticipants: 250,
      registrationOpen: false,
      status: 'upcoming',
    },
    {
      name: 'Sirens of the Fallout — Singing',
      slug: 'singing',
      description:
        'Solo vocal showdown echoing across the wasteland. Bring original anthems or electrifying covers to the Main Stage.',
      category: 'singing',
      startTime: '01:00 PM',
      endTime: '03:30 PM',
      date: eventDate,
      location: 'Acoustic Bunker Stage',
      baseEntryFee: 200,
      additionalFee: 0,
      participationType: 'individual',
      minTeamSize: 1,
      maxTeamSize: 1,
      maxParticipants: 150,
      registrationOpen: false,
      status: 'upcoming',
    },
    {
      name: 'Neon Fallout — Dance Battle',
      slug: 'dancing',
      description:
        'High-voltage solo and crew choreography battles under emerald lasers. Precision, energy, and survival rhythm.',
      category: 'dancing',
      startTime: '06:00 PM',
      endTime: '09:30 PM',
      date: eventDate,
      location: 'Emerald Main Stage',
      baseEntryFee: 200,
      additionalFee: 0,
      participationType: 'both',
      minTeamSize: 1,
      maxTeamSize: 8,
      maxParticipants: 300,
      registrationOpen: false,
      status: 'upcoming',
    },
  ];

  for (const evt of eventsData) {
    await Event.findOneAndUpdate(
      { slug: evt.slug },
      { $set: evt },
      { upsert: true, new: true }
    );
  }

  // 4. Seed Announcements
  const existingAnnouncements = await Announcement.countDocuments();
  if (existingAnnouncements === 0) {
    await Announcement.insertMany([
      {
        title: 'THE WORLD ENDS. THE SINVERSE BEGINS.',
        description:
          'Registrations for Sinverse Doomsday are officially live! Secure your General Entry Pass (₹200) and unlock Hackathon, Esports, Comic-Con, Cosplay, Singing, and Dancing arenas.',
        category: 'urgent',
        isPublished: true,
        publishedAt: new Date(),
      },
      {
        title: 'Comic-Con Exhibitor Booths Open',
        description:
          'Studios, indie artists, hardware brands, and merch creators can now apply for Comic-Con Sector C booths directly from our Exhibitors portal.',
        category: 'comic_con',
        isPublished: true,
        publishedAt: new Date(),
      },
    ]);
  }

  // 5. Seed Sample Published Exhibitors
  const existingExhibitors = await Exhibitor.countDocuments();
  if (existingExhibitors === 0) {
    await Exhibitor.insertMany([
      {
        companyName: 'ChronoForge Studios',
        contactPerson: 'Aarav Vance',
        email: 'hello@chronoforge.io',
        phone: '+919876543210',
        description:
          'Independent cyberpunk comic collective and limited-edition holographic printmakers.',
        industry: 'Comics & Illustration',
        website: 'https://chronoforge.example.com',
        socialLinks: { instagram: '@chronoforge' },
        productsAndServices: ['Graphic Novels', 'Holographic Posters', 'Collectible Pins'],
        boothNumber: 'C-01',
        applicationStatus: 'approved',
        isPublished: true,
      },
      {
        companyName: 'Vortex Rigworks',
        contactPerson: 'Meera K.',
        email: 'rigs@vortex.example.com',
        phone: '+919876543211',
        description:
          'Custom liquid-cooled esports rigs, mechanical keyboards, and tournament-grade peripherals.',
        industry: 'Gaming Hardware',
        website: 'https://vortexrigworks.example.com',
        socialLinks: { x: '@vortexrigs' },
        productsAndServices: ['Custom Keyboards', 'Esports Mice', 'PC Modding'],
        boothNumber: 'C-04',
        applicationStatus: 'approved',
        isPublished: true,
      },
    ]);
  }

  console.log('[Seed] Sinverse Doomsday database seeded successfully.');
}

// Run when executed directly as a script
const isDirectRun = process.argv[1]?.includes('seed');
if (isDirectRun) {
  connectDatabase()
    .then(() => seedDatabase())
    .then(() => disconnectDatabase())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[Seed] Failed:', err);
      process.exit(1);
    });
}
