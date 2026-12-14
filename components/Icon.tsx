const PATHS = {
  home: "M4 11.5 12 4l8 7.5M6 10v10h12V10",
  analyze: "M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5",
  contracts: "M4 6h6l2 2h8v11H4z",
  settings: "M4 7h10M18 7h2M14 5v4M4 17h2M10 17h10M10 15v4",
  back: "M15 5l-7 7 7 7",
  next: "M9 5l7 7-7 7",
  link: "M14 4h6v6M20 4l-9 9M18 13v7H4V6h7",
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
