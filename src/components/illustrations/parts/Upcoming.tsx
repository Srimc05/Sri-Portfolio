/** Temporary stand-in for an illustration that hasn't been built yet. */
export function Upcoming({ name, note }: { name: string; note: string }) {
  return (
    <div className="grid size-full place-items-center rounded-[20px] border border-dashed border-neutral-300 bg-white/50 text-center">
      <div>
        <p className="font-mono text-[13px] text-subtle">{`<${name} />`}</p>
        <p className="mt-1 text-[15px] font-medium text-muted">{note}</p>
        <p className="mt-0.5 text-[13px] text-subtle">Coming in a later step</p>
      </div>
    </div>
  );
}
