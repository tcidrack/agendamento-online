import Icon from "../ui/Icon";
import ic from "../../utils/icons";
import { fmtPrice } from "../../utils/helpers";

// ─────────────────────────────────────────────────────────────────────────────
// CARD DE SERVIÇO (step 0 do booking flow)
// ─────────────────────────────────────────────────────────────────────────────

export default function ServiceCard({ s, selected, onClick, accent, delay = 0 }) {
  return (
    <button
      onClick={onClick}
      className="fu"
      style={{
        background: selected ? `${accent}12` : "rgba(255,255,255,0.03)",
        border: `1px solid ${selected ? accent : "rgba(255,255,255,0.08)"}`,
        borderRadius: 14,
        padding: 0,
        overflow: "hidden",
        textAlign: "left",
        display: "flex",
        alignItems: "stretch",
        animationDelay: `${delay}s`,
        transition: "border-color 0.2s, background 0.2s",
        width: "100%",
      }}
    >
      {/* Foto do serviço */}
      <div style={{ width: 88, flexShrink: 0, overflow: "hidden", position: "relative" }}>
        {s.foto ? (
          <img src={s.foto} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <div
            style={{
              width: "100%",
              height: "100%",
              minHeight: 90,
              background: `linear-gradient(135deg, rgba(255,255,255,0.03), ${accent}0a)`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon d={ic.scissors} size={26} s={`${accent}66`} />
          </div>
        )}
      </div>

      {/* Info */}
      <div style={{ padding: "14px 18px", flex: 1 }}>
        <div style={{ fontWeight: 600, fontSize: 15, color: "#e8e4dc", marginBottom: 3 }}>
          {s.nome}
        </div>
        <div style={{ fontSize: 12, color: "rgba(255,255,255,0.35)", marginBottom: 10, lineHeight: 1.5 }}>
          {s.descricao}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span className="serif" style={{ fontSize: 20, fontWeight: 700, color: accent }}>
            R$ {fmtPrice(s.preco)}
          </span>
          <span style={{ fontSize: 12, color: "rgba(255,255,255,0.3)", display: "flex", alignItems: "center", gap: 4 }}>
            <Icon d={ic.clock} size={12} s="currentColor" />
            {s.duracao} min
          </span>
        </div>
      </div>
    </button>
  );
}
