// Renders text like "s^2 = Σ (x_i − x̄)^2 / (n − 1)" with real subscripts and superscripts.
// _x or _{xy} = subscript, ^x or ^{xy} = superscript.
export default function Formula({ expr }) {
  const parts = []
  const re = /([_^])(?:\{([^}]*)\}|([A-Za-z0-9]+))/g
  let last = 0
  let m
  while ((m = re.exec(expr)) !== null) {
    if (m.index > last) parts.push(expr.slice(last, m.index))
    const text = m[2] ?? m[3]
    parts.push(m[1] === '_' ? <sub key={m.index}>{text}</sub> : <sup key={m.index}>{text}</sup>)
    last = m.index + m[0].length
  }
  if (last < expr.length) parts.push(expr.slice(last))
  return <span className="font-serif">{parts}</span>
}
