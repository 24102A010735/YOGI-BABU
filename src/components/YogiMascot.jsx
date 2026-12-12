// Friendly robot mascot. Scale it with className (e.g. "h-64 w-64").
export default function YogiMascot({ className = 'h-64 w-64' }) {
  return (
    <svg
      viewBox="0 0 200 220"
      className={className}
      role="img"
      aria-label="Yogi Babu, a friendly robot mascot waving"
    >
      {/* antenna */}
      <line x1="100" y1="40" x2="100" y2="22" stroke="#6d28d9" strokeWidth="6" strokeLinecap="round" />
      <circle cx="100" cy="16" r="7" fill="#fb923c" />
      {/* ears */}
      <rect x="26" y="72" width="14" height="30" rx="7" fill="#a78bfa" />
      <rect x="160" y="72" width="14" height="30" rx="7" fill="#a78bfa" />
      {/* head */}
      <rect x="40" y="40" width="120" height="92" rx="32" fill="#fff" stroke="#6d28d9" strokeWidth="6" />
      <rect x="54" y="56" width="92" height="60" rx="22" fill="#4c1d95" />
      {/* eyes + smile */}
      <circle cx="82" cy="82" r="8" fill="#a5f3fc" />
      <circle cx="118" cy="82" r="8" fill="#a5f3fc" />
      <path d="M84 100 Q100 112 116 100" stroke="#a5f3fc" strokeWidth="5" fill="none" strokeLinecap="round" />
      {/* cheeks */}
      <circle cx="68" cy="98" r="5" fill="#f9a8d4" opacity="0.8" />
      <circle cx="132" cy="98" r="5" fill="#f9a8d4" opacity="0.8" />
      {/* arms: right one waves */}
      <line x1="138" y1="156" x2="176" y2="122" stroke="#a78bfa" strokeWidth="14" strokeLinecap="round" />
      <line x1="62" y1="156" x2="30" y2="184" stroke="#a78bfa" strokeWidth="14" strokeLinecap="round" />
      <circle cx="178" cy="118" r="9" fill="#ddd6fe" />
      {/* body */}
      <rect x="62" y="136" width="76" height="66" rx="26" fill="#8b5cf6" />
      <rect x="82" y="156" width="36" height="26" rx="8" fill="#ede9fe" />
      <line x1="90" y1="165" x2="110" y2="165" stroke="#8b5cf6" strokeWidth="3" strokeLinecap="round" />
      <line x1="90" y1="173" x2="104" y2="173" stroke="#8b5cf6" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}
