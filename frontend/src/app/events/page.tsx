'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Calendar, MapPin, Users, ArrowRight } from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface EventItem {
  _id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  startTime: string;
  endTime: string;
  date: string;
  location: string;
  baseEntryFee: number;
  additionalFee: number;
  participationType: string;
  minTeamSize: number;
  maxTeamSize: number;
  maxParticipants: number;
  registrationOpen: boolean;
}

export default function EventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ success: boolean; events: EventItem[] }>('/events?registrationOpen=true')
      .then((res) => setEvents(res.events || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
        SINVERSE <span className="text-emerald-400">PASSES</span>
      </h1>
      <p className="mt-2 text-sm text-zinc-400">
        General Public Entry (₹200), Esports Participation (₹100), Comic-Con Company Booth (₹10,000), and Stalls — Food, Accessories & Others (₹10,000).
      </p>

      {loading ? (
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-52 animate-pulse rounded-2xl border border-emerald-500/15 bg-zinc-900/40"
            />
          ))}
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {events.map((evt) => (
            <div
              key={evt._id}
              className="flex flex-col justify-between rounded-2xl border border-emerald-500/20 bg-zinc-950/80 p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                    {evt.category.replace('_', ' ')}
                  </span>
                  <span className="font-mono text-sm font-bold text-emerald-400">
                    ₹{evt.baseEntryFee + evt.additionalFee} / person
                  </span>
                </div>
                <h2 className="mt-3 text-xl font-bold text-white">{evt.name}</h2>
                <p className="mt-2 text-sm text-zinc-400">{evt.description}</p>

                <div className="mt-4 flex flex-wrap gap-4 text-xs text-zinc-300">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-emerald-400" />
                    {evt.startTime} – {evt.endTime}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-emerald-400" />
                    {evt.location}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-emerald-400" />
                    {evt.participationType} (
                    {evt.minTeamSize === evt.maxTeamSize
                      ? `${evt.maxTeamSize}`
                      : `${evt.minTeamSize}–${evt.maxTeamSize}`}
                    )
                  </span>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-zinc-800/80 pt-4">
                <span
                  className={`text-xs font-semibold ${
                    evt.registrationOpen ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {evt.registrationOpen ? '● Registrations Open' : '● Closed'}
                </span>
                <Link
                  href={`/register-event?event=${evt.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold uppercase tracking-wider text-zinc-950 hover:bg-emerald-400 transition"
                >
                  Register <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
