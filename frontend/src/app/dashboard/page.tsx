'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { QrCode, Ticket, CheckCircle2, Clock, CreditCard } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

interface RegistrationItem {
  _id: string;
  registrationId: string;
  registrationType: string;
  participantCount: number;
  totalAmount: number;
  paymentStatus: string;
  registrationStatus: string;
  eventId?: { name: string; slug: string; location: string; startTime: string };
  teamId?: { teamName: string; teamSize: number };
}

interface QrPass {
  participantId: string;
  fullName: string;
  qrCodeToken: string;
  qrImage: string;
}

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [registrations, setRegistrations] = useState<RegistrationItem[]>([]);
  const [selectedPasses, setSelectedPasses] = useState<QrPass[]>([]);
  const [selectedRegId, setSelectedRegId] = useState<string | null>(null);
  const [payingId, setPayingId] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState('');

  const loadRegistrations = useCallback(() => {
    if (!user) return;
    apiFetch<{ success: boolean; registrations: RegistrationItem[] }>('/registrations/my')
      .then((res) => setRegistrations(res.registrations || []))
      .catch(() => {});
  }, [user]);

  useEffect(() => {
    loadRegistrations();
  }, [loadRegistrations]);

  const loadQrPasses = async (registrationId: string) => {
    try {
      const res = await apiFetch<{ success: boolean; qrPasses: QrPass[] }>(
        `/registrations/${registrationId}`
      );
      setSelectedRegId(registrationId);
      setSelectedPasses(res.qrPasses || []);
    } catch {
      setSelectedPasses([]);
    }
  };

  const handlePayNow = async (registrationId: string) => {
    setPayingId(registrationId);
    setActionMsg('');
    try {
      const orderRes = await apiFetch<{
        success: boolean;
        razorpayOrder?: { id: string; amount: number; currency: string; keyId: string };
      }>('/payments/create-order', {
        method: 'POST',
        body: JSON.stringify({ registrationId, paymentMethod: 'online' }),
      });

      if (orderRes.razorpayOrder?.id) {
        setActionMsg(
          `Order ${orderRes.razorpayOrder.id} ready (₹${orderRes.razorpayOrder.amount / 100}). Complete checkout via Razorpay or wait for webhook confirmation.`
        );
      } else {
        setActionMsg('Offline payment record already pending admin verification.');
      }
      loadRegistrations();
    } catch (err) {
      setActionMsg(err instanceof Error ? err.message : 'Unable to initiate payment');
    } finally {
      setPayingId(null);
    }
  };

  if (authLoading) {
    return <div className="p-12 text-center text-zinc-400">Loading passes...</div>;
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="text-2xl font-black text-white">Survivor Passes</h1>
        <p className="mt-2 text-sm text-zinc-400">Sign in to view your registrations and QR passes.</p>
        <Link
          href="/login"
          className="mt-6 inline-block rounded-xl bg-emerald-500 px-6 py-3 text-sm font-bold text-zinc-950"
        >
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-white">
            MY <span className="text-emerald-400">PASSES</span>
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Welcome back, {user.fullName} ({user.email})
          </p>
        </div>
        <Link
          href="/register-event"
          className="rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-zinc-950 hover:bg-emerald-400"
        >
          + New Registration
        </Link>
      </div>

      {actionMsg && (
        <div className="mt-6 rounded-xl border border-emerald-500/30 bg-emerald-950/30 p-4 text-xs text-emerald-200">
          {actionMsg}
        </div>
      )}

      {registrations.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-zinc-800 bg-zinc-950/70 p-10 text-center">
          <Ticket className="mx-auto h-10 w-10 text-emerald-400/60" />
          <p className="mt-3 text-sm text-zinc-400">You have no event registrations yet.</p>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {registrations.map((reg) => (
            <div
              key={reg._id}
              className="rounded-2xl border border-emerald-500/20 bg-zinc-950/80 p-6"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-emerald-400">
                  {reg.registrationId}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    reg.registrationStatus === 'confirmed'
                      ? 'bg-emerald-500/15 text-emerald-300'
                      : 'bg-amber-500/15 text-amber-300'
                  }`}
                >
                  {reg.registrationStatus === 'confirmed' ? (
                    <CheckCircle2 className="h-3 w-3" />
                  ) : (
                    <Clock className="h-3 w-3" />
                  )}
                  {reg.registrationStatus}
                </span>
              </div>

              <h2 className="mt-3 text-lg font-bold text-white">
                {reg.eventId?.name || 'Event Pass'}
              </h2>
              {reg.teamId && (
                <p className="text-xs text-emerald-300/80">Team: {reg.teamId.teamName}</p>
              )}

              <div className="mt-4 flex items-center justify-between text-xs text-zinc-400">
                <span>Participants: {reg.participantCount}</span>
                <span className="font-mono font-bold text-white">₹{reg.totalAmount} INR</span>
              </div>

              {reg.registrationStatus === 'confirmed' ? (
                <button
                  onClick={() => loadQrPasses(reg.registrationId)}
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 py-2.5 text-xs font-bold uppercase tracking-wider text-emerald-300 hover:bg-emerald-500/20"
                >
                  <QrCode className="h-4 w-4" /> View Individual QR Passes
                </button>
              ) : (
                reg.registrationStatus === 'pending' && (
                  <button
                    onClick={() => handlePayNow(reg.registrationId)}
                    disabled={payingId === reg.registrationId}
                    className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 text-xs font-bold uppercase tracking-wider text-zinc-950 hover:bg-emerald-400 disabled:opacity-60"
                  >
                    <CreditCard className="h-4 w-4" />
                    {payingId === reg.registrationId ? 'Creating Order...' : 'Complete Payment'}
                  </button>
                )
              )}
            </div>
          ))}
        </div>
      )}

      {selectedRegId && selectedPasses.length > 0 && (
        <div className="mt-10 rounded-2xl border border-emerald-500/30 bg-zinc-950 p-6">
          <h3 className="text-lg font-bold text-white">
            QR Passes for <span className="font-mono text-emerald-400">{selectedRegId}</span>
          </h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {selectedPasses.map((pass) => (
              <div
                key={pass.participantId}
                className="flex flex-col items-center rounded-xl border border-zinc-800 bg-[#050a08] p-4 text-center"
              >
                <img src={pass.qrImage} alt={pass.fullName} className="h-44 w-44 rounded-lg" />
                <p className="mt-3 text-sm font-bold text-white">{pass.fullName}</p>
                <p className="mt-1 font-mono text-[11px] text-emerald-400">{pass.qrCodeToken}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
