import type { CSSProperties } from "react";

const PERIOD = 250;

const wavePath = Array.from({ length: 301 }, (_, index) => {
  const x = index * 5 - PERIOD;
  const y = 200 - Math.sin((x / PERIOD) * Math.PI * 2) * 105;
  return `${index === 0 ? "M" : "L"}${x} ${y.toFixed(1)}`;
}).join("");

const knobs = [
  { duration: 7, delay: -1 },
  { duration: 9, delay: -5 },
  { duration: 6, delay: -3 }
];

const levels = [
  34, 46, 44, 62, 88, 58, 40, 46, 36, 34, 42, 60, 86, 48, 46, 38, 32, 40, 48, 64, 82, 56, 44, 66,
  78, 52, 38, 60
];

export function AuthConsole() {
  return (
    <div className="lg-console" aria-hidden="true">
      <div className="lg-scope">
        <svg viewBox="0 0 1000 400" preserveAspectRatio="none">
          <g className="lg-wave">
            <path d={wavePath} vectorEffect="non-scaling-stroke" />
          </g>
        </svg>
      </div>

      <div className="lg-deck">
        <div className="lg-plate lg-knobs">
          {knobs.map(({ duration, delay }) => (
            <svg
              key={duration}
              viewBox="0 0 120 120"
              className="lg-knob"
              style={
                {
                  "--duration": `${duration}s`,
                  "--delay": `${delay}s`
                } as CSSProperties
              }
            >
              <circle className="lg-knob-ticks" cx="60" cy="60" r="54" pathLength="360" />
              <circle className="lg-knob-base" cx="60" cy="60" r="43" />
              <circle className="lg-knob-arc" cx="60" cy="60" r="41" pathLength="360" />
              <circle className="lg-knob-cap" cx="60" cy="60" r="33" />
              <g className="lg-knob-hand">
                <circle cx="83" cy="60" r="3.5" />
              </g>
            </svg>
          ))}
        </div>

        <div className="lg-plate lg-equalizer">
          {levels.map((level, index) => (
            <span
              key={index}
              style={
                {
                  "--from": `${100 - level}%`,
                  "--to": `${100 - Math.max(14, (level * 7 + index * 23) % 97)}%`,
                  "--duration": `${0.7 + ((index * 7) % 5) * 0.16}s`,
                  "--delay": `${-index * 0.23}s`
                } as CSSProperties
              }
            />
          ))}
        </div>
      </div>

      <div className="lg-base">
        <span className="lg-vents" />
        <span className="lg-vents" />
      </div>
    </div>
  );
}
