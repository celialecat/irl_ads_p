export function LoadingRows({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-4 p-6">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="h-12 animate-pulse rounded-xl bg-slate-100" />
      ))}
    </div>
  );
}
