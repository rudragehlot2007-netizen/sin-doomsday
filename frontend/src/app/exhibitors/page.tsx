'use client';

import { useEffect, useState } from 'react';
import { Store, Send, CheckCircle2 } from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface Exhibitor {
  _id: string;
  companyName: string;
  description: string;
  industry: string;
  boothNumber?: string;
  productsAndServices?: string[];
  website?: string;
}

export default function ExhibitorsPage() {
  const [exhibitors, setExhibitors] = useState<Exhibitor[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    companyName: '',
    contactPerson: '',
    email: '',
    phone: '',
    industry: '',
    companyDescription: '',
    boothRequirements: '',
  });

  useEffect(() => {
    apiFetch<{ success: boolean; exhibitors: Exhibitor[] }>('/exhibitors')
      .then((res) => setExhibitors(res.exhibitors || []))
      .catch(() => {});
  }, []);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await apiFetch('/exhibitors/apply', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Application failed');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-black text-white sm:text-4xl">
        COMIC-CON <span className="text-emerald-400">EXHIBITORS</span>
      </h1>
      <p className="mt-2 text-sm text-zinc-400">
        Explore approved Sector C studios and creators, or apply for your own booth.
      </p>

      <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {exhibitors.map((ex) => (
          <div
            key={ex._id}
            className="rounded-2xl border border-emerald-500/20 bg-zinc-950/80 p-6"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-400">
                <Store className="h-3.5 w-3.5" /> {ex.industry}
              </span>
              {ex.boothNumber && (
                <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-mono text-xs text-emerald-300">
                  Booth {ex.boothNumber}
                </span>
              )}
            </div>
            <h2 className="mt-3 text-lg font-bold text-white">{ex.companyName}</h2>
            <p className="mt-2 text-sm text-zinc-400">{ex.description}</p>
          </div>
        ))}
      </div>

      {/* Application Form */}
      <div className="mt-16 rounded-3xl border border-emerald-500/25 bg-zinc-950/90 p-8">
        <h2 className="text-2xl font-black text-white">Apply for a Comic-Con Booth</h2>

        {submitted ? (
          <div className="mt-6 flex items-center gap-3 rounded-xl border border-emerald-500/40 bg-emerald-950/40 p-5 text-emerald-200">
            <CheckCircle2 className="h-6 w-6 text-emerald-400" />
            <span>Application received! Our Citadel team will review and assign your booth.</span>
          </div>
        ) : (
          <form onSubmit={handleApply} className="mt-6 grid gap-4 sm:grid-cols-2">
            {error && (
              <div className="sm:col-span-2 rounded-lg border border-rose-500/40 bg-rose-950/50 p-3 text-xs text-rose-200">
                {error}
              </div>
            )}
            <input
              type="text"
              required
              placeholder="Company / Studio Name"
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              className="rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 text-sm text-white"
            />
            <input
              type="text"
              required
              placeholder="Contact Person"
              value={form.contactPerson}
              onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
              className="rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 text-sm text-white"
            />
            <input
              type="email"
              required
              placeholder="Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 text-sm text-white"
            />
            <input
              type="tel"
              required
              placeholder="Phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 text-sm text-white"
            />
            <input
              type="text"
              required
              placeholder="Industry (e.g. Comics, Gaming, Apparel)"
              value={form.industry}
              onChange={(e) => setForm({ ...form, industry: e.target.value })}
              className="sm:col-span-2 rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 text-sm text-white"
            />
            <textarea
              required
              rows={3}
              placeholder="Company Description & Products"
              value={form.companyDescription}
              onChange={(e) => setForm({ ...form, companyDescription: e.target.value })}
              className="sm:col-span-2 rounded-xl border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 text-sm text-white"
            />
            <button
              type="submit"
              className="sm:col-span-2 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 text-sm font-bold uppercase tracking-wider text-zinc-950 hover:bg-emerald-400"
            >
              <Send className="h-4 w-4" /> Submit Exhibitor Application
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
