import { EventSchedule } from '@/components/EventSchedule';

export default function SchedulePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
        DOOMSDAY <span className="text-emerald-400">SCHEDULE</span>
      </h1>
      <p className="mt-2 text-sm text-zinc-400">
        Complete timeline of competitions, showcases, and live stage performances.
      </p>
      <div className="-mt-8">
        <EventSchedule />
      </div>
    </div>
  );
}
