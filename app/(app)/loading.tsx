export default function Loading() {
  return (
    <div aria-busy className="space-y-4">
      <div className="h-4 w-24 animate-pulse rounded bg-paper-2" />
      <div className="h-10 w-2/3 animate-pulse rounded-xl bg-paper-2" />
      <div className="h-48 animate-pulse rounded-[22px] bg-paper-2" />
      <div className="h-20 animate-pulse rounded-[22px] bg-paper-2" />
    </div>
  );
}
