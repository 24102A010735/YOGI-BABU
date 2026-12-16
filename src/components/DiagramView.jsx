import { useId } from 'react'

// Draws a simple flowchart / diagram from data (see data/topicContent.js for the format).
// Nodes are rounded boxes; edges are straight arrows clipped to the box borders.

const TONES = {
  primary: { fill: '#ede9fe', stroke: '#7c3aed', text: '#4c1d95' },
  sky: { fill: '#e0f2fe', stroke: '#0284c7', text: '#075985' },
  green: { fill: '#d1fae5', stroke: '#059669', text: '#065f46' },
  orange: { fill: '#ffedd5', stroke: '#ea580c', text: '#9a3412' },
  rose: { fill: '#ffe4e6', stroke: '#e11d48', text: '#9f1239' },
  slate: { fill: '#f1f5f9', stroke: '#64748b', text: '#334155' },
}
const FONT = 'Nunito, ui-sans-serif, system-ui, sans-serif'

// Point where a line from the box centre c towards "toward" leaves the box (w x h).
function boxEdgePoint(c, toward, w, h) {
  const dx = toward.x - c.x
  const dy = toward.y - c.y
  const tx = dx === 0 ? Infinity : w / 2 / Math.abs(dx)
  const ty = dy === 0 ? Infinity : h / 2 / Math.abs(dy)
  const t = Math.min(tx, ty)
  return { x: c.x + dx * t, y: c.y + dy * t }
}

export default function DiagramView({ diagram }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const { title, width, height, nodes, edges = [] } = diagram

  // Fill in defaults; width grows with the longest label line unless "w" is given.
  const byId = {}
  nodes.forEach((n) => {
    const longest = Math.max(...n.label.split('\n').map((l) => l.length))
    byId[n.id] = { h: 44, tone: 'primary', ...n, w: n.w ?? Math.max(96, longest * 8 + 28) }
  })

  // Work out where each arrow starts, ends and where its text goes.
  const arrows = edges.map((e) => {
    const a = byId[e.from]
    const b = byId[e.to]
    const dx = b.x - a.x
    const dy = b.y - a.y
    const len = Math.hypot(dx, dy) || 1
    const px = -dy / len // unit vector perpendicular to the edge
    const py = dx / len
    // Two arrows between the same pair of boxes are drawn side by side
    const paired = edges.some((o) => o.from === e.to && o.to === e.from)
    const off = paired ? 9 : 0
    const ca = { x: a.x + px * off, y: a.y + py * off }
    const cb = { x: b.x + px * off, y: b.y + py * off }
    const p1 = boxEdgePoint(ca, cb, a.w, a.h)
    const p2 = boxEdgePoint(cb, ca, b.w, b.h)
    const textPos =
      e.lx != null
        ? { x: e.lx, y: e.ly, anchor: e.anchor ?? 'middle' }
        : {
            x: (p1.x + p2.x) / 2 + (paired ? px * 10 : 0),
            y: (p1.y + p2.y) / 2 + (paired ? py * 10 : 0),
            anchor: 'middle',
          }
    return { edge: e, p1, p2, textPos }
  })

  const oneLine = (s) => s.replace(/\n/g, ' ')
  const description = edges.length
    ? edges
        .map((e) => `${oneLine(byId[e.from].label)} to ${oneLine(byId[e.to].label)}${e.label ? ` (${e.label})` : ''}`)
        .join('; ')
    : nodes.map((n) => oneLine(n.label)).join('; ')

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-labelledby={`${uid}-t ${uid}-d`}
      className="mx-auto h-auto w-full min-w-[480px] max-w-[720px]"
    >
      <title id={`${uid}-t`}>{title}</title>
      <desc id={`${uid}-d`}>{description}</desc>
      <defs>
        <marker id={`${uid}-arrow`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0 0L10 5L0 10z" fill="#6d28d9" />
        </marker>
      </defs>

      {/* arrows first so boxes sit on top */}
      {arrows.map(({ edge, p1, p2 }, i) => (
        <line
          key={i}
          x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y}
          stroke={edge.plain ? '#94a3b8' : '#6d28d9'}
          strokeWidth="2"
          strokeDasharray={edge.plain ? '5 4' : undefined}
          markerEnd={edge.plain ? undefined : `url(#${uid}-arrow)`}
        />
      ))}

      {Object.values(byId).map((n) => {
        const tone = TONES[n.tone] ?? TONES.primary
        const rows = n.label.split('\n')
        return (
          <g key={n.id}>
            <rect x={n.x - n.w / 2} y={n.y - n.h / 2} width={n.w} height={n.h} rx="12"
              fill={tone.fill} stroke={tone.stroke} strokeWidth="2" />
            {rows.map((row, i) => (
              <text key={i} x={n.x} y={n.y + (i - (rows.length - 1) / 2) * 16}
                textAnchor="middle" dominantBaseline="central"
                fontFamily={FONT} fontSize="13" fontWeight="700" fill={tone.text}>
                {row}
              </text>
            ))}
            {n.note && (
              <text x={n.x + n.w / 2 + 12} y={n.y} dominantBaseline="central"
                fontFamily={FONT} fontSize="12" fill="#475569">
                {n.note}
              </text>
            )}
          </g>
        )
      })}

      {/* arrow labels last: a white halo layer under a text layer keeps them readable over lines */}
      {arrows.map(({ edge, textPos }, i) =>
        edge.label ? (
          <g key={i} fontFamily={FONT} fontSize="12" fontWeight="600" textAnchor={textPos.anchor} dominantBaseline="central">
            <text x={textPos.x} y={textPos.y} fill="none" stroke="#fff" strokeWidth="5" strokeLinejoin="round" aria-hidden="true">
              {edge.label}
            </text>
            <text x={textPos.x} y={textPos.y} fill="#4c1d95">
              {edge.label}
            </text>
          </g>
        ) : null
      )}
    </svg>
  )
}
