'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Flame,
  Gamepad2,
  Sparkles,
  Store,
  ArrowRight,
  Radio,
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { EventSchedule } from '@/components/EventSchedule';
import { PrizesSection } from '@/components/PrizesSection';

interface Announcement {
  _id: string;
  title: string;
  description: string;
  category: string;
  publishedAt: string;
}

const ARENAS = [
  {
    slug: 'general-entry',
    name: 'General Public Entry',
    fee: '₹200 / person',
    icon: Flame,
    desc: 'General public entry pass granting full access to the Sinverse Doomsday Arena and festival grounds.',
  },
  {
    slug: 'esports',
    name: 'Esports Participation',
    fee: '₹100 / person',
    icon: Gamepad2,
    desc: 'High-stakes LAN tactical & MOBA showdown for solo players and squads.',
  },
  {
    slug: 'comic-con',
    name: 'Comic-Con Company Booth',
    fee: '₹10,000 / company',
    icon: Store,
    desc: 'Official Comic-Con exhibition booth for companies, studios, and gaming brands.',
  },
  {
    slug: 'stalls',
    name: 'Stalls (Food, Accessories & Others)',
    fee: '₹10,000 / stall',
    icon: Sparkles,
    desc: 'Dedicated vendor stall space for food, accessories, apparel, and collectibles.',
  },
];

export default function HomePage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  useEffect(() => {
    apiFetch<{ success: boolean; announcements: Announcement[] }>('/events/announcements')
      .then((res) => setAnnouncements(res.announcements || []))
      .catch(() => {});
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
      {/* Hero Section */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative overflow-hidden rounded-3xl border border-emerald-500/25 bg-gradient-to-br from-emerald-950/50 via-[#07110d] to-zinc-950 p-8 sm:p-14 shadow-[0_0_80px_rgba(16,185,129,0.12)]"
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold tracking-widest text-emerald-300 uppercase">
          <Flame className="h-3.5 w-3.5" />
          Sector 01 • Emerald Wasteland Dome
        </div>

        <h1 className="mt-6 text-4xl font-black tracking-tight text-white sm:text-6xl lg:text-7xl">
          SINVERSE{' '}
          <span className="bg-gradient-to-r from-emerald-300 via-emerald-400 to-teal-300 bg-clip-text text-transparent">
            DOOMSDAY
          </span>
        </h1>

        <p className="mt-4 max-w-2xl text-lg font-medium tracking-wide text-emerald-200/90 sm:text-xl">
          THE WORLD ENDS. THE SINVERSE BEGINS.
        </p>

        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-zinc-300 sm:text-base">
          Register now for General Public Entry (₹200/person) or Esports Participation
          (₹100/person) and receive instant individual QR passes.
        </p>

        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            href="/register-event"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-bold uppercase tracking-wider text-zinc-950 shadow-[0_0_25px_rgba(16,185,129,0.4)] hover:bg-emerald-400 transition"
          >
            Claim Your Pass
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/events"
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-950/40 px-6 py-3.5 text-sm font-semibold text-emerald-200 hover:bg-emerald-900/40 transition"
          >
            Explore Arenas
          </Link>
          <Link
            href="/exhibitors"
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900/60 px-6 py-3.5 text-sm font-semibold text-zinc-200 hover:border-emerald-500/40 transition"
          >
            Comic-Con Exhibitors
          </Link>
        </div>
      </motion.section>

      {/* Live Broadcasts */}
      {announcements.length > 0 && (
        <section className="mt-12">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-400">
            <Radio className="h-4 w-4 animate-pulse" />
            Citadel Broadcasts
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {announcements.map((item) => (
              <div
                key={item._id}
                className="rounded-2xl border border-emerald-500/20 bg-zinc-950/80 p-5"
              >
                <span className="inline-block rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                  {item.category}
                </span>
                <h3 className="mt-2 text-base font-bold text-white">{item.title}</h3>
                <p className="mt-1 text-sm text-zinc-400">{item.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Arenas Grid */}
      <section className="mt-16">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
              Doomsday Arenas
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              Server-verified pricing. Individual QR passes for every team member.
            </p>
          </div>
          <Link
            href="/events"
            className="text-xs font-semibold uppercase tracking-wider text-emerald-400 hover:text-emerald-300"
          >
            View All →
          </Link>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {ARENAS.map((arena, idx) => {
            const Icon = arena.icon;
            return (
              <motion.div
                key={arena.slug}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="group flex flex-col justify-between rounded-2xl border border-emerald-500/20 bg-zinc-950/75 p-6 hover:border-emerald-400/50 hover:shadow-[0_0_30px_rgba(16,185,129,0.12)] transition"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full border border-emerald-500/30 bg-emerald-950/60 px-3 py-1 text-xs font-mono text-emerald-300">
                      {arena.fee}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-white group-hover:text-emerald-300 transition">
                    {arena.name}
                  </h3>
                  <p className="mt-2 text-sm text-zinc-400">{arena.desc}</p>
                </div>
                <Link
                  href={`/register-event?event=${arena.slug}`}
                  className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-400 hover:text-emerald-300"
                >
                  Register Now <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Event Schedule */}
      <EventSchedule />

      {/* Prizes & Honors */}
      <PrizesSection />
    </div>
  );
}
