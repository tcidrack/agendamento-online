// ─────────────────────────────────────────────────────────────────────────────
// MICRO-COMPONENTES DE TIPOGRAFIA E LAYOUT
// ─────────────────────────────────────────────────────────────────────────────

/** Título de seção com subtítulo opcional */
export function SectionTitle({ children, sub }) {
  return (
    <div style={{ marginBottom: 4 }}>
      <div
        className="serif"
        style={{ fontSize: 26, fontWeight: 700, color: "#e8e4dc", lineHeight: 1.2 }}
      >
        {children}
      </div>
      {sub && (
        <div style={{ fontSize: 13, color: "rgba(255,255,255,0.35)", marginTop: 5 }}>
          {sub}
        </div>
      )}
    </div>
  );
}

/** Label de campo de formulário (caps, espaçado) */
export function Label({ children }) {
  return (
    <div
      style={{
        fontSize: 10,
        fontWeight: 600,
        color: "rgba(255,255,255,0.3)",
        letterSpacing: "0.1em",
        marginBottom: 6,
      }}
    >
      {children}
    </div>
  );
}

/** Wrapper de campo com label */
export function Field({ label, children }) {
  return (
    <div>
      <Label>{label}</Label>
      {children}
    </div>
  );
}

/** Estado vazio (sem dados) */
export function Empty({ children }) {
  return (
    <div
      style={{
        textAlign: "center",
        color: "rgba(255,255,255,0.2)",
        padding: "40px 0",
        fontSize: 14,
      }}
    >
      {children}
    </div>
  );
}

/** Linha de info com ícone (data, hora, telefone) */
export function InfoRow({ icon, label }) {
  return (
    <span
      style={{
        fontSize: 12,
        color: "rgba(255,255,255,0.35)",
        display: "flex",
        alignItems: "center",
        gap: 5,
      }}
    >
      {icon}
      {label}
    </span>
  );
}
