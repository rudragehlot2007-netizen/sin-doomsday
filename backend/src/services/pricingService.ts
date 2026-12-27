import { EventCategory, IEvent } from '../models/Event.js';

export const BASE_ENTRY_FEE_INR = 200;

export const EVENT_ADDITIONAL_FEES_INR: Record<EventCategory, number> = {
  general: 0,
  hackathon: 0,
  esports: 100,
  comic_con: 0,
  cosplay: 0,
  singing: 0,
  dancing: 0,
};

export interface PricingBreakdown {
  participantCount: number;
  baseEntryFeePerParticipant: number;
  additionalFeePerParticipant: number;
  baseEntryFee: number;
  additionalEventFee: number;
  totalAmount: number;
  currency: 'INR';
}

/**
 * Authoritative backend fee calculation.
 * Never trusts any fee or total amount submitted by the frontend.
 */
export function calculateRegistrationPricing(
  event: Pick<IEvent, 'category' | 'baseEntryFee' | 'additionalFee'>,
  participantCount: number
): PricingBreakdown {
  if (!Number.isInteger(participantCount) || participantCount < 1) {
    throw new Error('Participant count must be a positive integer');
  }

  const basePerParticipant =
    typeof event.baseEntryFee === 'number' && event.baseEntryFee >= 0
      ? event.baseEntryFee
      : BASE_ENTRY_FEE_INR;

  const configuredAdditional =
    typeof event.additionalFee === 'number'
      ? event.additionalFee
      : EVENT_ADDITIONAL_FEES_INR[event.category] ?? 0;

  const baseEntryFee = basePerParticipant * participantCount;
  const additionalEventFee = configuredAdditional * participantCount;
  const totalAmount = baseEntryFee + additionalEventFee;

  return {
    participantCount,
    baseEntryFeePerParticipant: basePerParticipant,
    additionalFeePerParticipant: configuredAdditional,
    baseEntryFee,
    additionalEventFee,
    totalAmount,
    currency: 'INR',
  };
}
