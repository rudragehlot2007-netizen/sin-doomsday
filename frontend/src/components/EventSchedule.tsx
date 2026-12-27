'use client';

import { motion } from 'framer-motion';
import { Clock, Cpu, Gamepad2, Sparkles, Mic } from 'lucide-react';

const SCHEDULE_ITEMS = [
  {
    time: '10:00 AM – 12:30 PM',
    title: 'Hackathon Competition',
    subtitle: 'Bunker Alpha — Tech Vault',
    description:
      'Teams and solo builders race against the clock to prototype survival tech, AI tools, and resilient systems.',
    icon: Cpu,
  },
  {
    time: '1:30 PM – 5:00 PM',
    title: 'Esports Competition',
    subtitle: 'Cyber Colosseum — Hall B',
    description:
      'High-stakes LAN tournament battles across tactical shooters and squad arenas for the Emerald Crown.',
    icon: Gamepad2,
  },
  {
    time: '6:00 PM – 8:00 PM',
    title: 'Cosplay Competition',
    subtitle: 'Emerald Main Stage',
    description:
      'Post-apocalyptic, cybernetic, anime, and comic cosplayers take the runway for live judging and showcase.',
    icon: Sparkles,
  },
  {
    time: '8:10 PM – 10:00 PM',
    title: 'Singing, Dancing & Open Mic',
    subtitle: 'Acoustic & Main Stage',
    description:
      'High-energy vocal performances, choreography battles, and open-mic sets closing out the Doomsday night.',
    icon: Mic,
  },
];

export function EventSchedule() {
  return (
    <section className="mt-16">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-400">
        <Clock className="h-4 w-4" />
        Event Timeline
      </div>
      <h2 className="mt-2 text-2xl font-black tracking-tight text-white sm:text-3xl">
        What Happens at <span className="text-emerald-400">Sinverse Doomsday</span>
      </h2>
      <p className="mt-1 text-sm text-zinc-400">
        Full day schedule from morning code sprints to the night stage finale.
      </p>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {SCHEDULE_ITEMS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.time}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.06 }}
              className="flex gap-4 rounded-2xl border border-emerald-500/20 bg-zinc-950/80 p-6 hover:border-emerald-400/45 transition"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <span className="inline-block rounded-full border border-emerald-500/30 bg-emerald-950/60 px-3 py-0.5 font-mono text-xs font-semibold text-emerald-300">
                  {item.time}
                </span>
                <h3 className="mt-2.5 text-lg font-bold text-white">{item.title}</h3>
                <p className="text-xs font-medium text-emerald-400/80">{item.subtitle}</p>
                <p className="mt-2 text-sm text-zinc-400">{item.description}</p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
