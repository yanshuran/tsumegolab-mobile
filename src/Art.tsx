export function GoMaster({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="gmSkin" cx="38%" cy="30%" r="80%">
          <stop stopColor="#ffe9d6" />
          <stop offset=".7" stopColor="#ffd2b4" />
          <stop offset="1" stopColor="#f0b092" />
        </radialGradient>
        <linearGradient id="gmHair" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#3c4a86" />
          <stop offset=".55" stopColor="#1f2a58" />
          <stop offset="1" stopColor="#10173c" />
        </linearGradient>
        <linearGradient id="gmRobe" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#eaf8ff" />
          <stop offset=".55" stopColor="#8fd2ff" />
          <stop offset="1" stopColor="#3e7ae8" />
        </linearGradient>
        <linearGradient id="gmGold" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#fff5b8" />
          <stop offset=".5" stopColor="#ffc93d" />
          <stop offset="1" stopColor="#e2870e" />
        </linearGradient>
      </defs>
      <circle cx="60" cy="60" r="70" fill="#8fd8ff" opacity=".25" />
      <circle cx="22" cy="26" r="3" fill="#fff" opacity=".8" />
      <circle cx="99" cy="32" r="2.4" fill="#fff" opacity=".7" />
      <path d="M12 128 Q14 88 60 86 Q106 88 108 128 Z" fill="url(#gmRobe)" />
      <path d="M42 88 L60 108 L78 88 L72 84 L60 96 L48 84 Z" fill="#fff" opacity=".92" />
      <path d="M60 96 L56 128 L64 128 Z" fill="url(#gmGold)" />
      <circle cx="60" cy="52" r="31" fill="url(#gmSkin)" />
      <path
        d="M27 55 Q22 18 60 15 Q99 16 93 56 Q86 38 77 31 Q63 42 40 33 Q31 40 27 55 Z"
        fill="url(#gmHair)"
      />
      <circle cx="60" cy="14" r="11" fill="url(#gmHair)" />
      <rect x="40" y="10" width="40" height="5" rx="2.5" fill="url(#gmGold)" transform="rotate(-12 60 12)" />
      <ellipse cx="48" cy="54" rx="5" ry="6.6" fill="#1a2758" />
      <ellipse cx="72" cy="54" rx="5" ry="6.6" fill="#1a2758" />
      <circle cx="49.5" cy="51.6" r="1.8" fill="#fff" />
      <circle cx="73.5" cy="51.6" r="1.8" fill="#fff" />
      <circle cx="38" cy="62" r="5" fill="#ff9bb0" opacity=".45" />
      <circle cx="82" cy="62" r="5" fill="#ff9bb0" opacity=".45" />
      <path d="M54 66 Q60 71 66 66" fill="none" stroke="#b65a4a" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="96" cy="98" r="15" fill="#1c2340" />
      <circle cx="91" cy="93" r="5" fill="#7b8bb4" opacity=".8" />
      <circle cx="96" cy="98" r="15" fill="none" stroke="#fff" strokeWidth="2" />
    </svg>
  );
}

export function ClassicArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 420 470" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="caHalo" cx="50%" cy="42%" r="55%">
          <stop stopColor="#fff3b0" stopOpacity=".85" />
          <stop offset=".55" stopColor="#9fe0ff" stopOpacity=".35" />
          <stop offset="1" stopColor="#9fe0ff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="caBoard" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#ffe9b8" />
          <stop offset=".5" stopColor="#edb96b" />
          <stop offset="1" stopColor="#c6873f" />
        </linearGradient>
        <linearGradient id="caGold" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#fff8c4" />
          <stop offset=".45" stopColor="#ffd04a" />
          <stop offset="1" stopColor="#e28a10" />
        </linearGradient>
        <radialGradient id="caStoneB" cx="35%" cy="28%" r="80%">
          <stop stopColor="#93a4cc" />
          <stop offset=".35" stopColor="#2a3568" />
          <stop offset="1" stopColor="#0b1138" />
        </radialGradient>
        <radialGradient id="caStoneW" cx="35%" cy="28%" r="80%">
          <stop stopColor="#ffffff" />
          <stop offset=".6" stopColor="#e8f1ff" />
          <stop offset="1" stopColor="#9fb3e0" />
        </radialGradient>
        <radialGradient id="caSkin" cx="38%" cy="30%" r="80%">
          <stop stopColor="#ffe9d6" />
          <stop offset=".7" stopColor="#ffd2b4" />
          <stop offset="1" stopColor="#f0b092" />
        </radialGradient>
        <linearGradient id="caHair" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#3c4a86" />
          <stop offset=".55" stopColor="#1f2a58" />
          <stop offset="1" stopColor="#10173c" />
        </linearGradient>
        <linearGradient id="caRobe" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#eaf8ff" />
          <stop offset=".55" stopColor="#8fd2ff" />
          <stop offset="1" stopColor="#3e7ae8" />
        </linearGradient>
      </defs>
      <circle cx="210" cy="205" r="195" fill="url(#caHalo)" />
      <g transform="translate(210 170)">
        <ellipse cx="0" cy="112" rx="76" ry="16" fill="#0c1860" opacity=".35" />
        <path d="M-64 110 Q-58 54 0 52 Q58 54 64 110 Z" fill="#f4fbff" />
        <path d="M-64 110 Q-58 54 0 52 Q58 54 64 110 Z" fill="url(#caRobe)" opacity=".55" />
        <path d="M-22 58 L0 82 L22 58 L12 52 L0 66 L-12 52 Z" fill="#fff" />
        <circle cx="0" cy="4" r="46" fill="url(#caSkin)" />
        <path
          d="M-48 8 Q-52 -44 0 -48 Q52 -44 48 8 Q40 -16 26 -24 Q8 -8 -24 -20 Q-38 -12 -48 8 Z"
          fill="url(#caHair)"
        />
        <circle cx="0" cy="-46" r="16" fill="url(#caHair)" />
        <rect x="-26" y="-52" width="52" height="7" rx="3.5" fill="url(#caGold)" transform="rotate(-10 0 -48)" />
        <ellipse cx="-18" cy="4" rx="6.5" ry="8" fill="#18265a" />
        <ellipse cx="18" cy="4" rx="6.5" ry="8" fill="#18265a" />
        <circle cx="-16" cy="1" r="2.2" fill="#fff" />
        <circle cx="20" cy="1" r="2.2" fill="#fff" />
        <circle cx="-32" cy="18" r="7" fill="#ff9db0" opacity=".45" />
        <circle cx="32" cy="18" r="7" fill="#ff9db0" opacity=".45" />
        <path d="M-8 22 Q0 29 8 22" fill="none" stroke="#b65a4a" strokeWidth="3" strokeLinecap="round" />
        <circle cx="52" cy="40" r="18" fill="url(#caStoneB)" stroke="#fff" strokeWidth="2.5" />
      </g>
      <g transform="translate(210 362)">
        <polygon points="-150,-44 150,-44 184,52 -184,52" fill="url(#caBoard)" stroke="#fff6dc" strokeWidth="5" strokeLinejoin="round" />
        <g stroke="#7b4a1c" strokeWidth="2" opacity=".72">
          <line x1="-118" y1="-28" x2="118" y2="-28" />
          <line x1="-132" y1="-12" x2="132" y2="-12" />
          <line x1="-146" y1="4" x2="146" y2="4" />
          <line x1="-160" y1="20" x2="160" y2="20" />
          <line x1="-174" y1="36" x2="174" y2="36" />
          <line x1="-96" y1="-40" x2="-120" y2="48" />
          <line x1="-52" y1="-40" x2="-64" y2="48" />
          <line x1="-8" y1="-40" x2="-10" y2="48" />
          <line x1="36" y1="-40" x2="44" y2="48" />
          <line x1="80" y1="-40" x2="96" y2="48" />
        </g>
        <ellipse cx="-94" cy="2" rx="19" ry="12" fill="url(#caStoneB)" stroke="#fff" strokeWidth="1.5" />
        <ellipse cx="-52" cy="22" rx="19" ry="12" fill="url(#caStoneW)" stroke="#fff" strokeWidth="1.5" />
        <ellipse cx="-8" cy="2" rx="19" ry="12" fill="url(#caStoneB)" stroke="#fff" strokeWidth="1.5" />
        <ellipse cx="42" cy="-18" rx="19" ry="12" fill="url(#caStoneW)" stroke="#fff" strokeWidth="1.5" />
        <ellipse cx="86" cy="14" rx="19" ry="12" fill="url(#caStoneB)" stroke="#fff" strokeWidth="1.5" />
        <ellipse cx="120" cy="34" rx="16" ry="10" fill="url(#caStoneW)" stroke="#fff" strokeWidth="1.5" />
      </g>
      <g transform="translate(310 96) rotate(14)">
        <path
          d="M-30 16 L-36 -12 L-16 2 L0 -22 L16 2 L36 -12 L30 16 Z"
          fill="url(#caGold)"
          stroke="#fff8d0"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <rect x="-30" y="16" width="60" height="9" rx="4.5" fill="url(#caGold)" stroke="#fff8d0" strokeWidth="2" />
        <circle cx="-36" cy="-12" r="5" fill="#fff4b8" />
        <circle cx="0" cy="-22" r="6" fill="#fff4b8" />
        <circle cx="36" cy="-12" r="5" fill="#fff4b8" />
      </g>
      <text x="52" y="96" fontSize="24" fill="#fff6c4" opacity=".95">
        ✦
      </text>
      <text x="356" y="210" fontSize="18" fill="#fff6c4" opacity=".9">
        ✧
      </text>
    </svg>
  );
}

export function RankEmblem({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 240" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="reGold" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#fffbe0" />
          <stop offset=".3" stopColor="#ffe176" />
          <stop offset=".68" stopColor="#ffb52e" />
          <stop offset="1" stopColor="#d8780a" />
        </linearGradient>
        <linearGradient id="reGold2" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#fff3b0" />
          <stop offset=".5" stopColor="#ffc93d" />
          <stop offset="1" stopColor="#e2890f" />
        </linearGradient>
        <linearGradient id="reBlue" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#7fdcff" />
          <stop offset=".5" stopColor="#3f78ff" />
          <stop offset="1" stopColor="#2438a8" />
        </linearGradient>
        <radialGradient id="reGem" cx="35%" cy="28%" r="80%">
          <stop stopColor="#fff" />
          <stop offset=".35" stopColor="#8fe6ff" />
          <stop offset="1" stopColor="#2a6be8" />
        </radialGradient>
        <radialGradient id="reCore" cx="40%" cy="30%" r="80%">
          <stop stopColor="#ffe6a8" />
          <stop offset=".55" stopColor="#ff9f2a" />
          <stop offset="1" stopColor="#c85a08" />
        </radialGradient>
        <filter id="reShadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="10" stdDeviation="8" floodColor="#1a2a7a" floodOpacity=".38" />
        </filter>
      </defs>
      <g filter="url(#reShadow)">
        <path
          d="M118 108 Q70 82 28 96 Q52 104 60 122 Q40 124 26 140 Q56 136 74 150 Q72 162 82 176 Q102 160 120 166 Z"
          fill="#eaf6ff"
          stroke="#fff"
          strokeWidth="3"
        />
        <path
          d="M122 108 Q170 82 212 96 Q188 104 180 122 Q200 124 214 140 Q184 136 166 150 Q168 162 158 176 Q138 160 120 166 Z"
          fill="#eaf6ff"
          stroke="#fff"
          strokeWidth="3"
        />
        <path
          d="M108 122 Q76 108 52 116 M104 140 Q76 138 58 150 M102 156 Q84 158 74 168"
          fill="none"
          stroke="#9cc9ff"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M132 122 Q164 108 188 116 M136 140 Q164 138 182 150 M138 156 Q156 158 166 168"
          fill="none"
          stroke="#9cc9ff"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M120 40 L206 72 L194 152 L120 218 L46 152 L34 72 Z"
          fill="url(#reGold)"
          stroke="#fffbe6"
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <path
          d="M120 58 L188 84 L178 146 L120 200 L62 146 L52 84 Z"
          fill="url(#reBlue)"
          stroke="#fff4c4"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path d="M120 58 L120 200 L178 146 L188 84 Z" fill="#1634a8" opacity=".28" />
        <path
          d="M120 74 L170 93 L163 140 L120 178 L77 140 L70 93 Z"
          fill="none"
          stroke="#bfe8ff"
          strokeWidth="2"
          opacity=".7"
        />
        <path
          d="M64 96 L50 46 L82 68 L120 30 L158 68 L190 46 L176 96 Z"
          fill="url(#reGold2)"
          stroke="#fffbe6"
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
        <path d="M70 84 L120 70 L170 84 L166 98 L120 86 L74 98 Z" fill="#fff2a8" opacity=".85" />
        <circle cx="50" cy="44" r="9" fill="url(#reCore)" stroke="#fffbe6" strokeWidth="3" />
        <circle cx="120" cy="28" r="11" fill="url(#reCore)" stroke="#fffbe6" strokeWidth="3" />
        <circle cx="190" cy="44" r="9" fill="url(#reCore)" stroke="#fffbe6" strokeWidth="3" />
        <polygon
          points="120,102 142,124 120,158 98,124"
          fill="url(#reGem)"
          stroke="#fffbe6"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <polygon points="120,102 142,124 120,124 98,124" fill="#fff" opacity=".35" />
        <circle cx="120" cy="124" r="6" fill="#fff" opacity=".55" />
        <path
          d="M120 186 l4.2 9 9.8 1.2 -7.2 6.8 1.8 9.8 -8.6 -4.8 -8.6 4.8 1.8 -9.8 -7.2 -6.8 9.8 -1.2 Z"
          fill="#fff2a8"
          stroke="#ffcf4c"
          strokeWidth="2"
        />
      </g>
      <text x="26" y="70" fontSize="20" fill="#fff" opacity=".9">
        ✦
      </text>
      <text x="198" y="54" fontSize="16" fill="#fff" opacity=".85">
        ✧
      </text>
      <text x="204" y="186" fontSize="18" fill="#fff6c4" opacity=".9">
        ✦
      </text>
    </svg>
  );
}
