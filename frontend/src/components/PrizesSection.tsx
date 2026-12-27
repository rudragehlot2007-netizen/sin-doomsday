'use client';

import { motion } from 'framer-motion';
import { Trophy, Crown, Medal, Award, Cpu, Gamepad2, Sparkles, Clock } from 'lucide-react';

export function PrizesSection() {
  return (
    <section className="mt-16">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-400">
        <Trophy className="h-4 w-4" />
        Championship Rewards
      </div>
      <h2 className="mt-2 text-2xl font-black tracking-tight text-white sm:text-3xl">
        Prizes &amp; <span className="text-emerald-400">Honors</span>
      </h2>
      <p className="mt-1 text-sm text-zinc-400">
        Battle for the Doomscrown, medals, e-certificates, and exclusive SIN SCHOOL OF AI rewards.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Hackathon Prizes */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex flex-col justify-between rounded-2xl border border-emerald-500/25 bg-zinc-950/85 p-6 shadow-[0_0_40px_rgba(16,185,129,0.06)]"
        >
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
                <Cpu className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-xl font-black text-white">Hackathon Competition</h3>
                <p className="text-xs text-emerald-400/80">10:00 AM – 12:30 PM</p>
              </div>
            </div>

            <ul className="mt-5 space-y-3 text-sm">
              <li className="flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-950/30 p-3.5 text-emerald-100">
                <Crown className="h-5 w-5 shrink-0 text-amber-400" />
                <span>
                  <strong className="text-emerald-300">1st Prize:</strong> Doomscrown &amp; Medals
                </span>
              </li>
              <li className="flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900/60 p-3.5 text-zinc-200">
                <Medal className="h-5 w-5 shrink-0 text-zinc-300" />
                <span>
                  <strong className="text-white">2nd Prize:</strong> Medals
                </span>
              </li>
              <li className="flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900/60 p-3.5 text-zinc-200">
                <Medal className="h-5 w-5 shrink-0 text-amber-600" />
                <span>
                  <strong className="text-white">3rd Prize:</strong> Medals
                </span>
              </li>
              <li className="flex items-center gap-3 rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-3.5 text-zinc-300">
                <Award className="h-5 w-5 shrink-0 text-emerald-400" />
                <span>
                  <strong className="text-white">All Other Participants:</strong> E-Certificate
                </span>
              </li>
            </ul>
          </div>

          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-emerald-400/40 bg-emerald-500/10 p-4 text-xs text-emerald-200">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <span>
              <strong>Special Bonus:</strong> An additional prize will be given to the{' '}
              <strong>1st Winner</strong> from <strong>SIN SCHOOL OF AI</strong>.
            </span>
          </div>
        </motion.div>

        {/* Esports Prizes */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.08 }}
          className="flex flex-col justify-between rounded-2xl border border-emerald-500/25 bg-zinc-950/85 p-6 shadow-[0_0_40px_rgba(16,185,129,0.06)]"
        >
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
                <Gamepad2 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-xl font-black text-white">Esports Competition</h3>
                <p className="text-xs text-emerald-400/80">1:30 PM – 5:00 PM</p>
              </div>
            </div>

            <div className="mt-5 space-y-4">
              <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
                <h4 className="text-sm font-bold uppercase tracking-wider text-emerald-300">
                  BGMI Competition
                </h4>
                <ul className="mt-2.5 space-y-2 text-sm text-zinc-200">
                  <li className="flex items-center gap-2.5">
                    <Crown className="h-4 w-4 shrink-0 text-amber-400" />
                    <span>
                      <strong>1st Prize:</strong> Doomscrown
                    </span>
                  </li>
                  <li className="flex items-center gap-2.5 text-zinc-300">
                    <Award className="h-4 w-4 shrink-0 text-emerald-400" />
                    <span>
                      <strong>Rest of All Participants:</strong> E-Certificate
                    </span>
                  </li>
                </ul>
              </div>

              <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
                <h4 className="text-sm font-bold uppercase tracking-wider text-emerald-300">
                  Valorant Competition
                </h4>
                <ul className="mt-2.5 space-y-2 text-sm text-zinc-200">
                  <li className="flex items-center gap-2.5">
                    <Crown className="h-4 w-4 shrink-0 text-amber-400" />
                    <span>
                      <strong>1st Prize:</strong> Doomscrown
                    </span>
                  </li>
                  <li className="flex items-center gap-2.5 text-zinc-300">
                    <Award className="h-4 w-4 shrink-0 text-emerald-400" />
                    <span>
                      <strong>Rest of All Participants:</strong> E-Certificate
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-emerald-400/40 bg-emerald-500/10 p-4 text-xs text-emerald-200">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <span>
              <strong>Special Bonus:</strong> An additional prize will be given to the{' '}
              <strong>1st Winner</strong> from <strong>SIN SCHOOL OF AI</strong>.
            </span>
          </div>
        </motion.div>
      </div>

      {/* Prize Distribution Timing */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-400/35 bg-gradient-to-r from-emerald-950/60 via-zinc-950 to-emerald-950/40 p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/40 bg-emerald-500/15 text-emerald-300">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-400">
              Prize Distribution Ceremony
            </p>
            <p className="text-sm font-semibold text-white">
              Prize distribution will be held from{' '}
              <span className="font-mono text-emerald-300">9:30 PM – 10:00 PM</span>
            </p>
          </div>
        </div>
        <span className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-1 font-mono text-xs font-bold text-emerald-300">
          9:30 PM – 10:00 PM
        </span>
      </div>
    </section>
  );
}
