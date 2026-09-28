// Skeleton blok pakai gradient yang digeser (translateX). shimmer keyframe
// didefinisikan di globals.css. Tambahkan class `tabular` di pemanggil
// kalau mau angka tabular-nums.
export function Skeleton({
  className = '',
}: {
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={[
        'relative overflow-hidden rounded-[10px] bg-surface-raised',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div
        className="absolute inset-0 animate-shimmer"
        style={{
          background:
            'linear-gradient(90deg, transparent, rgb(255 255 255 / 0.06), transparent)',
        }}
      />
    </div>
  );
}
