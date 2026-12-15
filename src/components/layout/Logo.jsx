/** Reactor-core mark: a fuel-assembly hexagon with a Cherenkov-blue ring. */
export function LogoMark({ className = 'size-9' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <polygon points="16,1.5 28.5,8.75 28.5,23.25 16,30.5 3.5,23.25 3.5,8.75" fill="currentColor" />
      <circle cx="16" cy="16" r="6.5" fill="none" stroke="#19B5D8" strokeWidth="1.8" />
      <circle cx="16" cy="16" r="2.2" fill="#E6A23C" />
    </svg>
  )
}

export default function Logo({ onDark = false, collapseSubtitle = false, emblem = false }) {
  // Navbar variant: the club emblem with the full club name beside it (no "MNEC" wordmark).
  if (emblem) {
    return (
      <span className="flex items-center gap-3">
        <img
          src={`${import.meta.env.BASE_URL}images/mnec-logo.webp`}
          alt=""
          width="640"
          height="640"
          className="size-10 shrink-0 object-contain sm:size-11"
        />
        <span className="text-[0.95rem] font-bold leading-tight tracking-tight sm:text-base">
          <span className="block xl:inline">MIST Nuclear </span>
          <span className="block xl:inline">Engineering Club</span>
        </span>
      </span>
    )
  }

  return (
    <span className="flex items-center gap-2.5">
      <LogoMark className={`size-9 ${onDark ? 'text-navy-700' : 'text-navy-900'}`} />
      <span className="leading-none">
        <span className="block text-lg font-bold tracking-tight">MNEC</span>
        <span className={`mt-0.5 hidden text-[0.7rem] ${collapseSubtitle ? 'sm:block lg:hidden xl:block' : 'sm:block'} ${onDark ? 'text-navy-300' : 'text-muted'}`}>
          MIST Nuclear Engineering Club
        </span>
      </span>
    </span>
  )
}
