import type { TrendPoint } from '../lib/learningModel'

export interface TrendSeries {
  key: 'accuracy' | 'unfamiliarAccuracy' | 'familiarAccuracy'
  label: string
  color: string
}

interface TrendChartProps {
  points: TrendPoint[]
  series: TrendSeries[]
}

const WIDTH = 640
const HEIGHT = 220
const PAD = { top: 16, right: 18, bottom: 32, left: 40 }
const PLOT_W = WIDTH - PAD.left - PAD.right
const PLOT_H = HEIGHT - PAD.top - PAD.bottom

export function TrendChart({ points, series }: TrendChartProps) {
  const visible = points.slice(-12)
  if (visible.length === 0) {
    return <p className="empty-note">Complete a mission to see your accuracy trend.</p>
  }

  const xFor = (i: number) =>
    PAD.left + (visible.length === 1 ? PLOT_W / 2 : (i / (visible.length - 1)) * PLOT_W)
  const yFor = (value: number) => PAD.top + PLOT_H - (value / 100) * PLOT_H

  return (
    <div className="trend-wrap">
      <svg
        className="trend-chart"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label="Accuracy trend across recent missions"
      >
        {[0, 25, 50, 75, 100].map((tick) => (
          <g key={tick}>
            <line
              x1={PAD.left}
              x2={WIDTH - PAD.right}
              y1={yFor(tick)}
              y2={yFor(tick)}
              stroke="#aaaaaa"
              strokeOpacity={tick === 0 ? 0.8 : 0.35}
              strokeDasharray={tick === 0 ? undefined : '4 4'}
            />
            <text x={PAD.left - 8} y={yFor(tick) + 4} textAnchor="end" className="chart-axis">
              {tick}
            </text>
          </g>
        ))}

        {visible.map((p, i) => (
          <text key={p.session} x={xFor(i)} y={HEIGHT - 8} textAnchor="middle" className="chart-axis">
            S{p.session}
          </text>
        ))}

        {series.map((s) => {
          const coords = visible.map((p, i) => `${xFor(i)},${yFor(p[s.key])}`).join(' ')
          return (
            <g key={s.key}>
              <polyline
                fill="none"
                stroke={s.color}
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={coords}
              />
              {visible.map((p, i) => (
                <circle
                  key={p.session}
                  cx={xFor(i)}
                  cy={yFor(p[s.key])}
                  r="5"
                  fill={s.color}
                  stroke="#fbf9f5"
                  strokeWidth="2"
                >
                  <title>{`Mission ${p.session}: ${s.label} ${p[s.key]}%`}</title>
                </circle>
              ))}
            </g>
          )
        })}
      </svg>
      <div className="chart-legend">
        {series.map((s) => (
          <span key={s.key} className="legend-item">
            <span className="legend-swatch" style={{ background: s.color }} />
            {s.label}
          </span>
        ))}
      </div>
    </div>
  )
}
