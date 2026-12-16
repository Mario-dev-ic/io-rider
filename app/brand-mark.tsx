export function BrandMark({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#edd4bc" />
      <g fill="none" stroke="#271f1a" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 24V11l4-4 4 4v13M20 16h8m-8 4h8" />
        <path d="M17 24h14v16a7 7 0 0 1-14 0z" />
        <path d="M21 47v3h6v-3M24 50v1a6 6 0 0 0 12 0V40a6 6 0 0 1 12 0v5" />
      </g>
    </svg>
  );
}
