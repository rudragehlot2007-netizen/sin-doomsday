import { PrizesSection } from '@/components/PrizesSection';

export default function PrizesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
        DOOMSDAY <span className="text-emerald-400">PRIZES</span>
      </h1>
      <p className="mt-2 text-sm text-zinc-400">
        Doomscrowns, medals, e-certificates, and special awards from SIN SCHOOL OF AI.
      </p>
      <div className="-mt-8">
        <PrizesSection />
      </div>
    </div>
  );
}
