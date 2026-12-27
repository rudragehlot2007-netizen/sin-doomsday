import crypto from 'node:crypto';
import mongoose, { ClientSession, Types } from 'mongoose';
import { supportsTransactions } from '../config/database.js';
import { Event } from '../models/Event.js';
import { Registration, RegistrationType, IRegistration } from '../models/Registration.js';
import { Participant, IParticipant } from '../models/Participant.js';
import { Team, ITeam } from '../models/Team.js';
import { calculateRegistrationPricing } from './pricingService.js';
import { generateQrToken } from './qrService.js';

export interface ParticipantInput {
  fullName: string;
  email: string;
  phone: string;
  collegeOrOrganization: string;
  eventSpecificDetails?: Record<string, unknown>;
}

export interface CreateRegistrationInput {
  userId: string;
  eventSlugOrId: string;
  registrationType: RegistrationType;
  teamName?: string;
  participants: ParticipantInput[];
  idempotencyKey?: string;
}

export interface CreateRegistrationResult {
  registration: IRegistration;
  participants: IParticipant[];
  team?: ITeam;
  idempotentReplay: boolean;
}

function generateRegistrationId(): string {
  const shortHex = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `SIN-2026-${shortHex}`;
}

export async function createRegistrationWithParticipants(
  input: CreateRegistrationInput
): Promise<CreateRegistrationResult> {
  // Idempotency check
  if (input.idempotencyKey) {
    const existing = await Registration.findOne({ idempotencyKey: input.idempotencyKey });
    if (existing) {
      const participants = await Participant.find({ registrationId: existing._id });
      const team = existing.teamId ? await Team.findById(existing.teamId) : undefined;
      return {
        registration: existing,
        participants,
        team: team || undefined,
        idempotentReplay: true,
      };
    }
  }

  const eventQuery = mongoose.isValidObjectId(input.eventSlugOrId)
    ? { _id: input.eventSlugOrId }
    : { slug: input.eventSlugOrId.toLowerCase() };

  const event = await Event.findOne(eventQuery);
  if (!event) {
    throw Object.assign(new Error('Event not found'), { statusCode: 404 });
  }
  if (!event.registrationOpen || event.status === 'cancelled' || event.status === 'completed') {
    throw Object.assign(new Error('Registration is closed for this event'), { statusCode: 400 });
  }

  const participantCount = input.participants.length;
  if (participantCount < 1) {
    throw Object.assign(new Error('At least one participant is required'), { statusCode: 400 });
  }

  if (input.registrationType === 'team') {
    if (!input.teamName || input.teamName.trim().length < 2) {
      throw Object.assign(new Error('Team name is required for team registration'), { statusCode: 400 });
    }
    if (participantCount < event.minTeamSize || participantCount > event.maxTeamSize) {
      throw Object.assign(
        new Error(`Team size must be between ${event.minTeamSize} and ${event.maxTeamSize}`),
        { statusCode: 400 }
      );
    }
  } else if (participantCount !== 1) {
    throw Object.assign(
      new Error('Individual or visitor registration must have exactly 1 participant'),
      { statusCode: 400 }
    );
  }

  // Capacity check
  const currentCount = await Participant.countDocuments({
    registrationId: {
      $in: await Registration.find({
        eventId: event._id,
        registrationStatus: { $ne: 'cancelled' },
      }).distinct('_id'),
    },
  });

  if (currentCount + participantCount > event.maxParticipants) {
    throw Object.assign(new Error('Event capacity reached'), { statusCode: 409 });
  }

  const pricing = calculateRegistrationPricing(event, participantCount);
  const useTx = await supportsTransactions();
  const session: ClientSession | null = useTx ? await mongoose.startSession() : null;

  const execute = async (sess: ClientSession | null) => {
    const opts = sess ? { session: sess } : {};

    const registrationObjectId = new Types.ObjectId();
    const registrationId = generateRegistrationId();
    const registrationQrToken = generateQrToken('REG');

    const participantDocs = input.participants.map((p, idx) => ({
      registrationId: registrationObjectId,
      userId: idx === 0 ? new Types.ObjectId(input.userId) : undefined,
      fullName: p.fullName.trim(),
      email: p.email.trim().toLowerCase(),
      phone: p.phone.trim(),
      collegeOrOrganization: p.collegeOrOrganization.trim(),
      eventSpecificDetails: p.eventSpecificDetails || {},
      qrCodeToken: generateQrToken('PASS'),
      checkedIn: false,
    }));

    const createdParticipants = await Participant.insertMany(participantDocs, opts);
    const participantIds = createdParticipants.map((p) => p._id as Types.ObjectId);

    let createdTeam: ITeam | undefined;
    if (input.registrationType === 'team' && input.teamName) {
      const [teamDoc] = await Team.create(
        [
          {
            teamName: input.teamName.trim(),
            teamLeaderId: new Types.ObjectId(input.userId),
            eventId: event._id,
            memberIds: participantIds,
            teamSize: participantCount,
          },
        ],
        opts
      );
      createdTeam = teamDoc;
    }

    const [createdRegistration] = await Registration.create(
      [
        {
          _id: registrationObjectId,
          registrationId,
          userId: new Types.ObjectId(input.userId),
          eventId: event._id,
          registrationType: input.registrationType,
          teamId: createdTeam?._id,
          participantIds,
          participantCount,
          baseEntryFee: pricing.baseEntryFee,
          additionalEventFee: pricing.additionalEventFee,
          totalAmount: pricing.totalAmount,
          paymentStatus: 'pending',
          registrationStatus: 'pending',
          qrCodeToken: registrationQrToken,
          idempotencyKey: input.idempotencyKey || undefined,
        },
      ],
      opts
    );

    return {
      registration: createdRegistration,
      participants: createdParticipants as unknown as IParticipant[],
      team: createdTeam,
      idempotentReplay: false,
    };
  };

  try {
    if (session) {
      let result!: CreateRegistrationResult;
      await session.withTransaction(async () => {
        result = await execute(session);
      });
      return result;
    }
    return await execute(null);
  } finally {
    if (session) {
      await session.endSession();
    }
  }
}
