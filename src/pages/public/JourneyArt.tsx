/** The road from school to home, with the three checks that meet at the gate. After the business plan cover. */
export const JourneyArt = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 520 430" className={className} role="img" aria-label="A road from school to home. Plan, competency and medication are checked at a shield half-way along.">
    <path id="road" d="M70 80 C 210 50, 190 215, 285 215 S 400 260, 450 350" fill="none" stroke="#27467a" strokeWidth="58" strokeLinecap="round" />
    <path d="M70 80 C 210 50, 190 215, 285 215 S 400 260, 450 350" fill="none" stroke="#c0cde1" strokeWidth="3" strokeDasharray="14 14" />

    <g>
      <circle cx="70" cy="80" r="46" fill="#0d1b36" stroke="#35588f" strokeWidth="2" />
      <path d="M46 78l24-17 24 17" fill="none" stroke="#ffb020" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M51 81l19-13 19 13v20H51z" fill="#fff" />
      <path d="M65 101V89h10v12z" fill="#14284b" />
    </g>
    <g>
      <circle cx="450" cy="350" r="46" fill="#0d1b36" stroke="#35588f" strokeWidth="2" />
      <path d="M426 348l24-17 24 17" fill="none" stroke="#ffb020" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M431 351l19-13 19 13v20h-38z" fill="#fff" />
      <path d="M450 368c-9-6-11-10-8-13 3-2 6-1 8 2 2-3 5-4 8-2 3 3 1 7-8 13z" fill="#d9534a" />
    </g>

    <g fill="none" stroke="#6d87b3" strokeWidth="1.500" strokeDasharray="4 5">
      <path d="M176 290 C 240 290, 262 280, 276 256" />
      <path d="M196 336 C 262 336, 282 300, 286 258" />
      <path d="M186 382 C 280 382, 300 310, 296 256" />
    </g>
    {[
      { y: 272, width: 118, label: 'Plan', fill: '#ffb020' },
      { y: 318, width: 146, label: 'Competency', fill: '#5fb3ab' },
      { y: 364, width: 136, label: 'Medication', fill: '#e2766e' },
    ].map((pill) => (
      <g key={pill.label}>
        <rect x="52" y={pill.y} width={pill.width} height="36" rx="18" fill="#0d1b36" stroke="#35588f" strokeWidth="1.500" />
        <circle cx="72" cy={pill.y + 18} r="5.500" fill={pill.fill} />
        <text x="88" y={pill.y + 23.5} fill="#fff" fontSize="15" fontWeight="600">{pill.label}</text>
      </g>
    ))}

    <path d="M285 160l44 16v36c0 27-18 46-44 57-26-11-44-30-44-57v-36z" fill="#14284b" stroke="#fff" strokeWidth="8" strokeLinejoin="round" />
    <path d="M265 212l15 15 27-29" fill="none" stroke="#ffb020" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
    <g transform="rotate(-18 215 118)">
      <rect x="172" y="108" width="92" height="17" rx="8.500" fill="#ffb020" />
      <circle cx="180" cy="116.500" r="8.500" fill="#fff" />
      <circle cx="256" cy="116.500" r="8.500" fill="#fff" />
    </g>
  </svg>
)
