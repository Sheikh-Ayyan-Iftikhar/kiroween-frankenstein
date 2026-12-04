"use client";
export function Brain({ size = 64 }: { size?: number }) {
  return (
    <div style={{ width: size, height: size }} aria-hidden className="relative">
      <svg viewBox="0 0 100 100" width={size} height={size}>
        <defs>
          <radialGradient id="g" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#c43d4f" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#8f1d2c" stopOpacity="0.2" />
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="34" fill="none" stroke="#2e2a34" strokeWidth="1.5" />
        <circle cx="50" cy="50" r="24" fill="url(#g)" opacity="0.6" />
        <g style={{ transformOrigin: "50px 50px", animation: "spin 8s linear infinite" }}>
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <line key={a} x1="50" y1="50" x2={50 + 30 * Math.cos((a * Math.PI) / 180)} y2={50 + 30 * Math.sin((a * Math.PI) / 180)} stroke="#a78bfa" strokeWidth="1" opacity="0.7" />
          ))}
        </g>
        <circle cx="50" cy="50" r="6" fill="#e8e2d8" />
      </svg>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
