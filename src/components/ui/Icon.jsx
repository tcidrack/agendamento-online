// ─────────────────────────────────────────────────────────────────────────────
// COMPONENTE DE ÍCONE SVG
// Uso: <Icon d={ic.check} size={18} s="#fff" />
// ─────────────────────────────────────────────────────────────────────────────

export default function Icon({ d, size = 18, s = "currentColor", fill = "none", sw = 2 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={fill}
      stroke={s}
      strokeWidth={sw}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ flexShrink: 0 }}
    >
      {Array.isArray(d)
        ? d.map((p, i) => <path key={i} d={p} />)
        : <path d={d} />
      }
    </svg>
  );
}
