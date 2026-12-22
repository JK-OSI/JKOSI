// The open source keyhole mark, extruded by stacking thin slices along the z axis.
const MARK = 'M67.98 94.5A48 48 0 1 0 32.02 94.5L42 63.86A16 16 0 1 1 58 63.86Z'
const SLICES = 22
const GAP = 1.4 // px between slices; small enough that they read as one solid edge at full tilt

export default function OpenSourceLogo3D({ className }: { className?: string }) {
  return (
    <div role="img" aria-label="Open Source 3D Logo" className={className}>
      <div aria-hidden="true" className="relative size-full [perspective:900px]">
        <div className="absolute -inset-1/3 rounded-full bg-[radial-gradient(circle,rgba(255,106,43,.22),transparent_62%)]" />
        <div className="jk-logo3d relative size-full [transform-style:preserve-3d] [transform:rotateX(10deg)_rotateY(-28deg)] animate-[jk-logo3d_9s_ease-in-out_infinite] motion-reduce:animate-none">
          {Array.from({ length: SLICES }, (_, i) => {
            const front = i === SLICES - 1
            const depth = i / (SLICES - 1)
            return (
              <svg
                key={i}
                viewBox="0 0 100 100"
                className="absolute inset-0 size-full overflow-visible"
                style={{ transform: `translateZ(${((i - (SLICES - 1) / 2) * GAP).toFixed(2)}px)` }}
              >
                {front && (
                  <defs>
                    <linearGradient id="jk-logo3d-face" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0" stopColor="#ffd9c2" />
                      <stop offset=".45" stopColor="#ff8a52" />
                      <stop offset="1" stopColor="#ff5a17" />
                    </linearGradient>
                  </defs>
                )}
                <path
                  d={MARK}
                  fill={front ? 'url(#jk-logo3d-face)' : `color-mix(in srgb, #b8451a ${Math.round(depth * 100)}%, #4a1c0b)`}
                  stroke={front ? '#ffe6d6' : undefined}
                  strokeWidth={front ? 0.5 : undefined}
                  strokeOpacity={front ? 0.7 : undefined}
                />
              </svg>
            )
          })}
        </div>
      </div>
    </div>
  )
}
