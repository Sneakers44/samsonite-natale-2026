import React, { useMemo } from 'react';

export const Snowfall: React.FC = () => {
  const flakes = useMemo(() => {
    return Array.from({ length: 28 }, (_, i) => ({
      id: i,
      left: `${(i * 3.7 + (i % 5) * 4) % 100}%`,
      size: 2.5 + (i % 4) * 1.4,
      duration: `${10 + (i % 8) * 2.2}s`,
      delay: `${-((i * 1.3) % 14)}s`,
      drift: `${(i % 2 === 0 ? 1 : -1) * (16 + (i % 5) * 8)}px`,
      opacity: 0.25 + (i % 4) * 0.16,
    }));
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
      {flakes.map((f) => (
        <span
          key={f.id}
          className="snowflake"
          style={
            {
              left: f.left,
              width: `${f.size}px`,
              height: `${f.size}px`,
              '--snow-dur': f.duration,
              '--snow-delay': f.delay,
              '--snow-drift': f.drift,
              '--snow-op': f.opacity,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
};
