'use client';

import { useCallback, useEffect, useState } from 'react';
import { ShieldAlert, QrCode, CheckCircle2, CreditCard, Store, Megaphone } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

interface DashboardStats {
  totalRegistrations: number;
  confirmedRegistrations: number;
  totalParticipants: number;
  checkedInCount: number;
  pendingOfflinePayments: number;
  totalRevenue: number;
  pendingExhibitorApps: number;
}

interface PaymentRecord {
  _id: string;
  amount: number;
  paymentMethod: string;
  paymentStatus: string;
  transactionReference?: string;
  userId?: { fullName: string; email: string };
  registrationId?: { registrationId: string };
}

interface ExhibitorApp {
  _id: string;
  companyName: string;
  contactPerson: string;
  industry: string;
  applicationStatus: string;
}

export default function AdminPage() {
  const { user, loading } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [applications, setApplications] = useState<ExhibitorApp[]>([]);
  const [qrToken, setQrToken] = useState('');
  const [checkInMsg, setCheckInMsg] = useState('');
  const [annTitle, setAnnTitle] = useState('');
  const [annDesc, setAnnDesc] = useState('');
  const [annMsg, setAnnMsg] = useState('');

  const loadAdminData = useCallback(() => {
    if (!user || (user.role !== 'admin' && user.role !== 'super_admin')) return;
    apiFetch<{ success: boolean; stats: DashboardStats }>('/admin/dashboard')
      .then((res) => setStats(res.stats))
      .catch(() => {});
    apiFetch<{ success: boolean; payments: PaymentRecord[] }>('/admin/payments?paymentStatus=pending')
      .then((res) => setPayments(res.payments || []))
      .catch(() => {});
    apiFetch<{ success: boolean; applications: ExhibitorApp[] }>('/admin/exhibitors')
      .then((res) => setApplications(res.applications || []))
      .catch(() => {});
  }, [user]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const handleCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckInMsg('');
    try {
      const res = await apiFetch<{ success: boolean; message: string; participant: { fullName: string } }>(
        '/admin/check-in',
        {
          method: 'POST',
          body: JSON.stringify({ qrCodeToken: qrToken }),
        }
      );
      setCheckInMsg(`Checked in: ${res.participant.fullName}`);
      setQrToken('');
      loadAdminData();
    } catch (err) {
      setCheckInMsg(err instanceof Error ? err.message : 'Check-in failed');
    }
  };

  const handleVerifyPayment = async (id: string, status: 'successful' | 'failed') => {
    try {
      await apiFetch(`/admin/payments/${id}/verify`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      loadAdminData();
    } catch (err) {
      setCheckInMsg(err instanceof Error ? err.message : 'Payment verification failed');
    }
  };

  const handleApproveExhibitor = async (id: string) => {
    try {
      await apiFetch(`/admin/exhibitors/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ applicationStatus: 'approved', boothNumber: 'C-NEW', isPublished: true }),
      });
      loadAdminData();
    } catch (err) {
      setCheckInMsg(err instanceof Error ? err.message : 'Exhibitor approval failed');
    }
  };

  const handleAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    setAnnMsg('');
    try {
      await apiFetch('/admin/announcements', {
        method: 'POST',
        body: JSON.stringify({ title: annTitle, description: annDesc, category: 'general', isPublished: true }),
      });
      setAnnTitle('');
      setAnnDesc('');
      setAnnMsg('Announcement published to Citadel!');
    } catch (err) {
      setAnnMsg(err instanceof Error ? err.message : 'Failed to publish announcement');
    }
  };

  if (loading) return <div className="p-12 text-center text-zinc-400">Loading command center...</div>;

  if (!user || (user.role !== 'admin' && user.role !== 'super_admin')) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-rose-400" />
        <h1 className="mt-3 text-2xl font-black text-white">Restricted Command Sector</h1>
        <p className="mt-2 text-sm text-zinc-400">Admin or Super-Admin clearance required.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 space-y-10">
      <div>
        <h1 className="text-3xl font-black text-white">
          CITADEL <span className="text-emerald-400">COMMAND</span>
        </h1>
        <p className="mt-1 text-sm text-zinc-400">MongoDB live telemetry, check-in, and verification.</p>
      </div>

      {stats && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Total Registrations', value: stats.totalRegistrations },
            { label: 'Confirmed Passes', value: stats.confirmedRegistrations },
            { label: 'Checked-In Survivors', value: stats.checkedInCount },
            { label: 'Total Revenue', value: `₹${stats.totalRevenue}` },
          ].map((card) => (
            <div
              key={card.label}
              className="rounded-2xl border border-emerald-500/20 bg-zinc-950/80 p-5"
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                {card.label}
              </p>
              <p className="mt-2 text-2xl font-black font-mono text-emerald-400">{card.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* QR Check-In Console */}
      <div className="rounded-2xl border border-emerald-500/25 bg-zinc-950/85 p-6">
        <div className="flex items-center gap-2 text-emerald-400">
          <QrCode className="h-5 w-5" />
          <h2 className="text-lg font-bold">Gate QR Check-In Scanner</h2>
        </div>
        <form onSubmit={handleCheckIn} className="mt-4 flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            required
            value={qrToken}
            onChange={(e) => setQrToken(e.target.value)}
            placeholder="Paste participant QR token (e.g. PASS-...)"
            className="flex-1 rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2.5 text-sm font-mono text-white"
          />
          <button
            type="submit"
            className="rounded-xl bg-emerald-500 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-zinc-950 hover:bg-emerald-400"
          >
            Verify & Check In
          </button>
        </form>
        {checkInMsg && (
          <p className="mt-3 flex items-center gap-1.5 text-sm text-emerald-300">
            <CheckCircle2 className="h-4 w-4" /> {checkInMsg}
          </p>
        )}
      </div>

      {/* Pending Offline Payments */}
      <div className="rounded-2xl border border-emerald-500/20 bg-zinc-950/80 p-6">
        <div className="flex items-center gap-2 text-emerald-400">
          <CreditCard className="h-5 w-5" />
          <h2 className="text-lg font-bold">Pending Payments ({payments.length})</h2>
        </div>
        <div className="mt-4 space-y-3">
          {payments.length === 0 ? (
            <p className="text-xs text-zinc-500">No pending payments.</p>
          ) : (
            payments.map((p) => (
              <div
                key={p._id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 text-xs"
              >
                <div>
                  <span className="font-mono font-bold text-emerald-400">
                    {p.registrationId?.registrationId}
                  </span>{' '}
                  • {p.userId?.fullName} • ₹{p.amount} ({p.paymentMethod})
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleVerifyPayment(p._id, 'successful')}
                    className="rounded-lg bg-emerald-500 px-3 py-1.5 font-bold text-zinc-950 hover:bg-emerald-400"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleVerifyPayment(p._id, 'failed')}
                    className="rounded-lg border border-rose-500/40 px-3 py-1.5 font-bold text-rose-300 hover:bg-rose-950/50"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Exhibitor Applications */}
      <div className="rounded-2xl border border-emerald-500/20 bg-zinc-950/80 p-6">
        <div className="flex items-center gap-2 text-emerald-400">
          <Store className="h-5 w-5" />
          <h2 className="text-lg font-bold">Exhibitor Applications ({applications.length})</h2>
        </div>
        <div className="mt-4 space-y-3">
          {applications.length === 0 ? (
            <p className="text-xs text-zinc-500">No exhibitor applications.</p>
          ) : (
            applications.map((app) => (
              <div
                key={app._id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 text-xs"
              >
                <div>
                  <span className="font-bold text-white">{app.companyName}</span> ({app.industry}) —{' '}
                  <span className="text-emerald-300">{app.applicationStatus}</span>
                </div>
                {app.applicationStatus === 'pending' && (
                  <button
                    onClick={() => handleApproveExhibitor(app._id)}
                    className="rounded-lg bg-emerald-500 px-3 py-1.5 font-bold text-zinc-950 hover:bg-emerald-400"
                  >
                    Approve & Publish
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Publish Announcement */}
      <div className="rounded-2xl border border-emerald-500/20 bg-zinc-950/80 p-6">
        <div className="flex items-center gap-2 text-emerald-400">
          <Megaphone className="h-5 w-5" />
          <h2 className="text-lg font-bold">Publish Citadel Broadcast</h2>
        </div>
        <form onSubmit={handleAnnouncement} className="mt-4 space-y-3">
          <input
            type="text"
            required
            placeholder="Announcement Title"
            value={annTitle}
            onChange={(e) => setAnnTitle(e.target.value)}
            className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 text-sm text-white"
          />
          <textarea
            required
            rows={2}
            placeholder="Broadcast message..."
            value={annDesc}
            onChange={(e) => setAnnDesc(e.target.value)}
            className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 text-sm text-white"
          />
          <button
            type="submit"
            className="rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-zinc-950 hover:bg-emerald-400"
          >
            Publish Broadcast
          </button>
          {annMsg && <p className="text-xs text-emerald-300">{annMsg}</p>}
        </form>
      </div>
    </div>
  );
}
