/** The chat's wallpaper: small music doodles, barely darker than the background. */
export function Doodles() {
  return (
    <svg className="pointer-events-none absolute inset-0 size-full fill-none stroke-ink stroke-[1.6] opacity-[0.07]" aria-hidden="true">
      <defs>
        <pattern id="doodles" width="150" height="150" patternUnits="userSpaceOnUse" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 38V20l14-4v18" />
          <circle cx="18" cy="38" r="4" />
          <circle cx="32" cy="34" r="4" />
          <path d="m96 14 3.6 7.4 8 1.1-5.8 5.7 1.4 8-7.2-3.8-7.2 3.8 1.4-8-5.8-5.7 8-1.1z" />
          <path d="M56 78a14 14 0 0 1 28 0v12M56 78v12" />
          <rect x="52" y="82" width="8" height="13" rx="3" />
          <rect x="80" y="82" width="8" height="13" rx="3" />
          <path d="M120 66h18a5 5 0 0 1 5 5v9a5 5 0 0 1-5 5h-9l-6 5v-5h-3a5 5 0 0 1-5-5v-9a5 5 0 0 1 5-5z" />
          <path d="m18 122 11-11M27 107a6.5 6.5 0 1 1 6 6z" />
          <path d="M104 134v-17l9 4" />
          <circle cx="100" cy="134" r="4" />
          <path d="M66 126v8M62 130h8M136 116v6M133 119h6M56 40v6M53 43h6" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#doodles)" stroke="none" />
    </svg>
  );
}
