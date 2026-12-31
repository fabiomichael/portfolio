export const FOLDER_FRONT_CLIP_SVG = (
  <svg aria-hidden="true" width="0" height="0" className="pointer-events-none absolute">
    <defs>
      <clipPath id="glass-folder-front-clip" clipPathUnits="objectBoundingBox">
        <path d="M 0.055,0.03 C 0.025,0.03 0.008,0.055 0.008,0.095 L 0.008,0.90 C 0.008,0.955 0.04,0.985 0.088,0.985 L 0.912,0.985 C 0.96,0.985 0.992,0.955 0.992,0.90 L 0.992,0.22 C 0.992,0.17 0.962,0.145 0.918,0.145 L 0.455,0.145 C 0.40,0.145 0.375,0.03 0.315,0.03 Z" />
      </clipPath>
    </defs>
  </svg>
);

export const FOLDER_BACK_PLATE_SVG = (
  <svg viewBox="0 0 560 420" className="h-full w-full overflow-visible" aria-hidden="true">
    <defs>
      <linearGradient id="sculptedBackFill" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="rgba(199, 210, 254, 0.24)" />
        <stop offset="22%" stopColor="rgba(22, 24, 48, 0.86)" />
        <stop offset="70%" stopColor="rgba(9, 11, 22, 0.94)" />
        <stop offset="100%" stopColor="rgba(18, 20, 38, 0.88)" />
      </linearGradient>
      <linearGradient id="sculptedBackRim" x1="0%" y1="0%" x2="100%" y2="95%">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
        <stop offset="18%" stopColor="#C7D2FE" stopOpacity="0.72" />
        <stop offset="40%" stopColor="#818CF8" stopOpacity="0.34" />
        <stop offset="68%" stopColor="#FFFFFF" stopOpacity="0.12" />
        <stop offset="100%" stopColor="#818CF8" stopOpacity="0.22" />
      </linearGradient>
    </defs>
    <path
      d="M 42 22 H 194 C 224 22 238 56 270 56 H 512 C 536 56 550 72 550 96 V 376 C 550 400 532 414 508 414 H 52 C 28 414 10 400 10 376 V 54 C 10 34 22 22 42 22 Z"
      fill="url(#sculptedBackFill)"
      stroke="url(#sculptedBackRim)"
      strokeWidth="1.5"
    />
    <path
      d="M 44 26 H 192 C 220 26 234 60 268 60 H 510 C 532 60 545 75 545 98 V 374 C 545 396 529 409 506 409 H 54 C 31 409 15 396 15 374 V 56 C 15 37 26 26 44 26 Z"
      fill="none"
      stroke="rgba(165, 180, 252, 0.16)"
      strokeWidth="1"
    />
  </svg>
);

export const FOLDER_FRONT_BEVEL_SVG = (
  <svg
    viewBox="0 0 560 360"
    preserveAspectRatio="none"
    className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="dirOuterBevel" x1="0%" y1="0%" x2="100%" y2="55%">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.98" />
        <stop offset="16%" stopColor="#E0E7FF" stopOpacity="0.9" />
        <stop offset="34%" stopColor="#818CF8" stopOpacity="0.48" />
        <stop offset="68%" stopColor="#FFFFFF" stopOpacity="0.14" />
        <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.12" />
      </linearGradient>
      <linearGradient id="dirInnerWall" x1="0%" y1="15%" x2="90%" y2="100%">
        <stop offset="0%" stopColor="#C7D2FE" stopOpacity="0.58" />
        <stop offset="28%" stopColor="#38BDF8" stopOpacity="0.22" />
        <stop offset="62%" stopColor="#FFFFFF" stopOpacity="0.06" />
        <stop offset="100%" stopColor="#818CF8" stopOpacity="0.42" />
      </linearGradient>
      <linearGradient id="dirBottomSpecular" x1="0%" y1="100%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
        <stop offset="25%" stopColor="#C7D2FE" stopOpacity="0.95" />
        <stop offset="56%" stopColor="#818CF8" stopOpacity="0.88" />
        <stop offset="82%" stopColor="#3B82F6" stopOpacity="0.55" />
        <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.18" />
      </linearGradient>
      <filter id="subtleRimSpec" x="-10%" y="-10%" width="120%" height="120%">
        <feGaussianBlur stdDeviation="2.6" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
    <path
      d="M 30.8 10.8 C 14 10.8 4.5 19.8 4.5 34.2 L 4.5 324 C 4.5 343.8 22.4 354.6 49.3 354.6 L 510.7 354.6 C 537.6 354.6 555.5 343.8 555.5 324 L 555.5 79.2 C 555.5 61.2 538.7 52.2 514.1 52.2 L 254.8 52.2 C 224 52.2 210 10.8 176.4 10.8 Z"
      fill="none"
      stroke="url(#dirOuterBevel)"
      strokeWidth="1.8"
    />
    <path
      d="M 33 15.5 C 18.5 15.5 9.5 23.5 9.5 36.5 L 9.5 321.5 C 9.5 339 25.5 349.5 51 349.5 L 509 349.5 C 534 349.5 550.5 339 550.5 321.5 L 550.5 81 C 550.5 65 535.5 56.8 512.5 56.8 L 253 56.8 C 222 56.8 207.5 15.5 175 15.5 Z"
      fill="none"
      stroke="url(#dirInnerWall)"
      strokeWidth="1.2"
    />
    <path
      d="M 5 175 L 5 34.2 C 5 19.8 14 10.8 30.8 10.8 L 176.4 10.8 C 198 10.8 212 32 230 44"
      fill="none"
      stroke="#EEF2FF"
      strokeWidth="2.4"
      strokeLinecap="round"
      filter="url(#subtleRimSpec)"
      className="folder-rim-filter"
      opacity="0.88"
    />
    <path
      d="M 24 354 H 492"
      fill="none"
      stroke="url(#dirBottomSpecular)"
      strokeWidth="2.6"
      strokeLinecap="round"
      filter="url(#subtleRimSpec)"
      className="folder-rim-filter"
    />
  </svg>
);

export const FOLDER_CURSOR_ARROW_SVG = (
  <svg
    viewBox="0 0 130 148"
    className="h-full w-full overflow-visible md:drop-shadow-[0_22px_24px_rgba(0,0,0,0.94)]"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="cursorObsidianFace" x1="12%" y1="4%" x2="88%" y2="96%">
        <stop offset="0%" stopColor="#1E223B" />
        <stop offset="28%" stopColor="#080912" />
        <stop offset="100%" stopColor="#020307" />
      </linearGradient>
      <linearGradient id="cursorMetallicRim" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="24%" stopColor="#E0E7FF" />
        <stop offset="56%" stopColor="#818CF8" />
        <stop offset="82%" stopColor="#3B82F6" />
        <stop offset="100%" stopColor="#FFFFFF" />
      </linearGradient>
    </defs>
    <path
      d="M 20 12 L 118 76 C 122 79 121 85 116 87 L 70 98 L 46 136 C 43 141 35 139 34 133 L 14 20 C 13 14 16 10 20 12 Z"
      fill="url(#cursorObsidianFace)"
      stroke="url(#cursorMetallicRim)"
      strokeWidth="2.8"
      strokeLinejoin="round"
    />
    <path
      d="M 22 19 L 110 77 L 67 88.5 L 41.5 127 L 22 19 Z"
      fill="none"
      stroke="rgba(255,255,255,0.24)"
      strokeWidth="1.1"
      strokeLinejoin="round"
    />
  </svg>
);

export const FOLDER_CROSSHAIR_SVG = (
  <svg
    viewBox="0 0 22 22"
    className="mt-3 h-3.5 w-3.5 text-slate-300/75 sm:mt-7 sm:h-5 sm:w-5"
    aria-hidden="true"
  >
    <path
      d="M11 2V20M2 11H20"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
    />
  </svg>
);
