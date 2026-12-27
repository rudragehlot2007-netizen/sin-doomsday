'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Plus, Trash2, ShieldCheck, CreditCard } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

interface EventItem {
  _id: string;
  name: string;
  slug: string;
  baseEntryFee: number;
  additionalFee: number;
  participationType: string;
  minTeamSize: number;
  maxTeamSize: number;
}

interface ParticipantForm {
  fullName: string;
  email: string;
  phone: string;
  collegeOrOrganization: string;
}

function RegisterEventForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user } = useAuth();
  const initialSlug = searchParams.get('event') || 'general-entry';

  const [events, setEvents] = useState<EventItem[]>([]);
  const [selectedSlug, setSelectedSlug] = useState(initialSlug);
  const [registrationType, setRegistrationType] = useState<'individual' | 'team' | 'visitor'>('individual');
  const [teamName, setTeamName] = useState('');
  const [participants, setParticipants] = useState<ParticipantForm[]>([
    { fullName: '', email: '', phone: '', collegeOrOrganization: '' },
  ]);
  const [paymentMethod, setPaymentMethod] = useState<'online' | 'offline'>('online');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const prefilledRef = useRef(false);

  useEffect(() => {
    apiFetch<{ success: boolean; events: EventItem[] }>('/events?registrationOpen=true')
      .then((res) => setEvents(res.events || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (user && !prefilledRef.current) {
      prefilledRef.current = true;
      setParticipants([
        {
          fullName: user.fullName,
          email: user.email,
          phone: user.phone,
          collegeOrOrganization: '',
        },
      ]);
    }
  }, [user]);

  const currentEvent = events.find((e) => e.slug === selectedSlug);
  const estimatedTotal = currentEvent
    ? (currentEvent.baseEntryFee + currentEvent.additionalFee) * participants.length
    : 200 * participants.length;

  const addMember = () => {
    if (currentEvent && participants.length >= currentEvent.maxTeamSize) return;
    setParticipants([
      ...participants,
      { fullName: '', email: '', phone: '', collegeOrOrganization: '' },
    ]);
  };

  const removeMember = (idx: number) => {
    if (participants.length <= 1) return;
    setParticipants(participants.filter((_, i) => i !== idx));
  };

  const updateMember = (idx: number, key: keyof ParticipantForm, val: string) => {
    const updated = [...participants];
    updated[idx] = { ...updated[idx], [key]: val };
    setParticipants(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push('/login');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const regRes = await apiFetch<{
        success: boolean;
        registration: { registrationId: string };
      }>('/registrations', {
        method: 'POST',
        body: JSON.stringify({
          eventSlugOrId: selectedSlug,
          registrationType,
          teamName: registrationType === 'team' ? teamName : undefined,
          participants,
        }),
      });

      await apiFetch('/payments/create-order', {
        method: 'POST',
        body: JSON.stringify({
          registrationId: regRes.registration.registrationId,
          paymentMethod,
        }),
      });

      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="text-2xl font-black text-white">Sign in to Register</h1>
        <p className="mt-2 text-sm text-zinc-400">
          You need a Survivor ID before claiming event passes.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-block rounded-xl bg-emerald-500 px-6 py-3 text-sm font-bold text-zinc-950"
        >
          Go to Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-black tracking-tight text-white">
        EVENT <span className="text-emerald-400">REGISTRATION</span>
      </h1>
      <p className="mt-1 text-sm text-zinc-400">
        Every team member receives an individual MongoDB participant record and QR pass.
      </p>

      {error && (
        <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-950/50 p-4 text-sm text-rose-200">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        <div className="rounded-2xl border border-emerald-500/20 bg-zinc-950/80 p-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Select Arena
              </label>
              <select
                value={selectedSlug}
                onChange={(e) => setSelectedSlug(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
              >
                {events.map((evt) => (
                  <option key={evt._id} value={evt.slug}>
                    {evt.name} (₹{evt.baseEntryFee + evt.additionalFee}/person)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Registration Type
              </label>
              <select
                value={registrationType}
                onChange={(e) => {
                  const val = e.target.value as 'individual' | 'team' | 'visitor';
                  setRegistrationType(val);
                  if (val !== 'team' && participants.length > 1) {
                    setParticipants([participants[0]]);
                  }
                }}
                className="mt-1.5 w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
              >
                <option value="individual">Individual</option>
                <option value="team">Team</option>
                <option value="visitor">Visitor</option>
              </select>
            </div>
          </div>

          {registrationType === 'team' && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Team Name
              </label>
              <input
                type="text"
                required
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                placeholder="e.g. Emerald Vanguards"
                className="mt-1.5 w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">
              Participants ({participants.length})
            </h2>
            {registrationType === 'team' && (
              <button
                type="button"
                onClick={addMember}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20"
              >
                <Plus className="h-3.5 w-3.5" /> Add Member
              </button>
            )}
          </div>

          {participants.map((p, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-zinc-800 bg-zinc-950/75 p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  Survivor #{idx + 1}
                </span>
                {participants.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeMember(idx)}
                    className="text-zinc-500 hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  placeholder="Full Name"
                  value={p.fullName}
                  onChange={(e) => updateMember(idx, 'fullName', e.target.value)}
                  className="rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-white"
                />
                <input
                  type="email"
                  required
                  placeholder="Email"
                  value={p.email}
                  onChange={(e) => updateMember(idx, 'email', e.target.value)}
                  className="rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-white"
                />
                <input
                  type="tel"
                  required
                  placeholder="Phone"
                  value={p.phone}
                  onChange={(e) => updateMember(idx, 'phone', e.target.value)}
                  className="rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-white"
                />
                <input
                  type="text"
                  required
                  placeholder="College / Organization"
                  value={p.collegeOrOrganization}
                  onChange={(e) => updateMember(idx, 'collegeOrOrganization', e.target.value)}
                  className="rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-white"
                />
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-2xl border border-emerald-500/25 bg-emerald-950/20 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
              <ShieldCheck className="h-4 w-4" /> Backend-Verified Total
            </div>
            <p className="mt-1 text-2xl font-black font-mono text-white">
              ₹{estimatedTotal} INR
            </p>
            <div className="mt-2 flex items-center gap-4 text-xs text-zinc-300">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  checked={paymentMethod === 'online'}
                  onChange={() => setPaymentMethod('online')}
                />
                Razorpay Online
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  checked={paymentMethod === 'offline'}
                  onChange={() => setPaymentMethod('offline')}
                />
                Offline Desk Verification
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-bold uppercase tracking-wider text-zinc-950 hover:bg-emerald-400 disabled:opacity-60 transition"
          >
            <CreditCard className="h-4 w-4" />
            {submitting ? 'Processing...' : 'Confirm & Create Order'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function RegisterEventPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-zinc-400">Loading registration...</div>}>
      <RegisterEventForm />
    </Suspense>
  );
}
