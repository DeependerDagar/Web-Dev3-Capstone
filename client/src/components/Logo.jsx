import { Link } from 'react-router-dom';

export function Logo({ showTagline = true, light = false, size = 'md', to = '/' }) {
  const iconSize = size === 'sm' ? 'h-9 w-9' : size === 'lg' ? 'h-12 w-12' : 'h-10 w-10';
  const titleClass =
    size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  const content = (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        className={`${iconSize} flex shrink-0 items-center justify-center rounded-xl ${
          light
            ? 'bg-white/15 ring-1 ring-white/25'
            : 'bg-gradient-to-br from-[#142D5E] to-[#2563EB] shadow-sm'
        }`}
      >
        <svg
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-7 w-7"
          aria-hidden="true"
        >
          {/* Briefcase top handle */}
          <path
            d="M15 11.5V9.5C15 8.67 15.67 8 16.5 8H23.5C24.33 8 25 8.67 25 9.5V11.5"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Briefcase body / bridge frame */}
          <rect
            x="7"
            y="12"
            width="26"
            height="19"
            rx="4"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            fill="rgba(255,255,255,0.08)"
          />
          {/* Bridge arch connecting two career pillars */}
          <path
            d="M10 26C12.5 19.5 27.5 19.5 30 26"
            stroke="#93C5FD"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          {/* Connection nodes */}
          <circle cx="10" cy="26" r="2" fill="#FFFFFF" />
          <circle cx="20" cy="21" r="2" fill="#FFFFFF" />
          <circle cx="30" cy="26" r="2" fill="#FFFFFF" />
        </svg>
      </div>
      <div className="flex flex-col leading-tight">
        <span
          className={`font-display font-bold tracking-tight ${titleClass} ${
            light ? 'text-white' : 'text-[#142D5E]'
          }`}
        >
          Career<span className={light ? 'text-blue-300' : 'text-[#2563EB]'}>Bridge</span>
        </span>
        {showTagline && (
          <span
            className={`text-[11px] font-medium tracking-wide ${
              light ? 'text-blue-100/80' : 'text-[#64748B]'
            }`}
          >
            Your Career. Your Opportunity.
          </span>
        )}
      </div>
    </div>
  );

  return to ? <Link to={to}>{content}</Link> : content;
}

export default Logo;
