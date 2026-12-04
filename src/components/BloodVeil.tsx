const DRIP_PATH =
  "M0 0 H1440 V12 H1416 V29 C1416 37 1416 37 1405 37 C1394 37 1394 37 1394 29 V12 H1361 V45 C1361 53 1361 53 1351.5 53 C1342 53 1342 53 1342 45 V12 H1303 V59 C1303 67 1303 67 1293 67 C1283 67 1283 67 1283 59 V12 H1235 V51 C1235 59 1235 59 1226 59 C1217 59 1217 59 1217 51 V12 H1156 V34 C1156 42 1156 42 1150.5 42 C1145 42 1145 42 1145 34 V12 H1089 V13 C1089 21 1089 21 1079.5 21 C1070 21 1070 21 1070 13 V12 H1015 V70 C1015 78 1015 78 1007.5 78 C1000 78 1000 78 1000 70 V12 H939 V43 C939 51 939 51 934.5 51 C930 51 930 51 930 43 V12 H864 V52 C864 60 864 60 854.5 60 C845 60 845 60 845 52 V12 H795 V69 C795 77 795 77 784 77 C773 77 773 77 773 69 V12 H732 V65 C732 73 732 73 725.5 73 C719 73 719 73 719 65 V12 H680 V29 C680 37 680 37 675 37 C670 37 670 37 670 29 V12 H627 V71 C627 79 627 79 621 79 C615 79 615 79 615 71 V12 H566 V67 C566 75 566 75 556.5 75 C547 75 547 75 547 67 V12 H521 V47 C521 55 521 55 515 55 C509 55 509 55 509 47 V12 H462 V22 C462 30 462 30 455 30 C448 30 448 30 448 22 V12 H383 V34 C383 42 383 42 379 42 C375 42 375 42 375 34 V12 H336 V71 C336 79 336 79 327 79 C318 79 318 79 318 71 V12 H271 V36 C271 44 271 44 266 44 C261 44 261 44 261 36 V12 H224 V37 C224 45 224 45 217.5 45 C211 45 211 45 211 37 V12 H172 V50 C172 58 172 58 164 58 C156 58 156 58 156 50 V12 H122 V40 C122 48 122 48 111 48 C100 48 100 48 100 40 V12 H37 V51 C37 59 37 59 28 59 C19 59 19 59 19 51 V12 H0 Z";

const DRIP_PATH_MOBILE =
  "M0 0 H1440 V10 H1350 V70 C1350 78 1350 78 1335.5 78 C1321 78 1321 78 1321 70 V10 H1159 V70 C1159 78 1159 78 1140 78 C1121 78 1121 78 1121 70 V10 H948 V62 C948 70 948 70 929 70 C910 70 910 70 910 62 V10 H791 V28 C791 36 791 36 773 36 C755 36 755 36 755 28 V10 H659 V21 C659 29 659 29 644 29 C629 29 629 29 629 21 V10 H475 V29 C475 37 475 37 459 37 C443 37 443 37 443 29 V10 H289 V17 C289 25 289 25 271 25 C253 25 253 25 253 17 V10 H149 V19 C149 27 149 27 137 27 C125 27 125 27 125 19 V10 H30 V57 C30 65 30 65 13 65 C8 65 8 65 8 57 V10 H0 Z";

const BATS = [
  { top: "8%", size: 34, duration: 52, delay: -6 },
  { top: "15%", size: 22, duration: 68, delay: -30 },
  { top: "5%", size: 18, duration: 76, delay: -54 },
];

/** Fixed Halloween atmosphere: a bleeding top edge, faint spatter and a few distant bats. */
export function BloodVeil() {
  return (
    <>
      <div className="blood-splatter" aria-hidden="true" />
      <div className="blood-drip" aria-hidden="true">
        <svg viewBox="0 0 1440 120" preserveAspectRatio="none">
          <defs>
            <linearGradient id="blood-edge" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4a0b15" />
              <stop offset="40%" stopColor="#8a1a2a" />
              <stop offset="100%" stopColor="#b3303f" />
            </linearGradient>
          </defs>
          <path className="drip-wide" d={DRIP_PATH} fill="url(#blood-edge)" />
          <path className="drip-wide" d={DRIP_PATH} fill="none" stroke="#e05a6b" strokeWidth="0.8" opacity="0.28" />
          <path className="drip-mobile" d={DRIP_PATH_MOBILE} fill="url(#blood-edge)" />
          <path className="drip-mobile" d={DRIP_PATH_MOBILE} fill="none" stroke="#e05a6b" strokeWidth="0.8" opacity="0.28" />
          {/* detached drops */}
          <circle cx="1283" cy="96" r="2.4" fill="#c43d4f" opacity="0.8" />
          <circle cx="1000" cy="104" r="3.2" fill="#c43d4f" opacity="0.75" />
          <circle cx="615" cy="108" r="2.6" fill="#c43d4f" opacity="0.7" />
          <circle cx="327" cy="100" r="3.6" fill="#c43d4f" opacity="0.65" />
          <circle cx="1335" cy="94" r="2.6" fill="#c43d4f" opacity="0.7" className="drip-mobile" />
          <circle cx="910" cy="88" r="3.2" fill="#c43d4f" opacity="0.7" className="drip-mobile" />
          <circle cx="443" cy="54" r="2.4" fill="#c43d4f" opacity="0.65" className="drip-mobile" />
        </svg>
      </div>
      <div className="bats" aria-hidden="true">
        {BATS.map((b, i) => (
          <svg
            key={i}
            className="bat"
            viewBox="0 0 64 32"
            width={b.size}
            height={b.size / 2}
            style={{ top: b.top, animationDuration: `${b.duration}s`, animationDelay: `${b.delay}s` }}
          >
            <path
              d="M32 10 C29 4 24 2 18 3 C20 7 22 9 24 12 C18 10 12 8 6 11 C10 13 12 16 14 20 C18 18 21 19 24 22 C27 25 29 26 32 22 C35 26 37 25 40 22 C43 19 46 18 50 20 C52 16 54 13 58 11 C52 8 46 10 40 12 C42 9 44 7 46 3 C40 2 35 4 32 10 Z"
              fill="#3a3145"
              opacity="0.7"
            />
          </svg>
        ))}
      </div>
    </>
  );
}

/** A small jack-o'-lantern with a candle glow, used as a quiet Halloween mark. */
export function Pumpkin({ size = 34 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 64 56"
      width={size}
      height={size * (56 / 64)}
      aria-hidden="true"
      className="pumpkin"
    >
      <path d="M32 12 C29 7 30 3 33 1 C34 4 36 6 36 9 C35 11 33 12 32 12 Z" fill="#4d6b33" />
      <ellipse cx="32" cy="33" rx="27" ry="21" fill="#c96a1f" />
      <ellipse cx="32" cy="33" rx="27" ry="21" fill="none" stroke="#8a4310" strokeWidth="1.5" />
      <ellipse cx="18" cy="33" rx="9" ry="21" fill="none" stroke="#a85413" strokeWidth="1.2" opacity="0.7" />
      <ellipse cx="46" cy="33" rx="9" ry="21" fill="none" stroke="#a85413" strokeWidth="1.2" opacity="0.7" />
      <path d="M21 28 L27 22 L29 29 Z" fill="#f4c25a" />
      <path d="M43 28 L37 22 L35 29 Z" fill="#f4c25a" />
      <path d="M25 37 L28 34 L31 38 L34 34 L37 37 L34 41 L28 41 Z" fill="#f4c25a" />
    </svg>
  );
}
