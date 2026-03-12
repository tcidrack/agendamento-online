import { useApp } from "../../context/AppContext";
import Icon from "../ui/Icon";
import ic from "../../utils/icons";

// ─────────────────────────────────────────────────────────────────────────────
// HEADER DO CLIENTE
// ─────────────────────────────────────────────────────────────────────────────

export default function ClientHeader({ tab, setTab }) {
  const { store, accent, primary, setRoute } = useApp();
  const neg = store.negocio;

  return (
    <header
      style={{
        background: `linear-gradient(160deg, ${primary} 0%, #0d0d18 100%)`,
        borderBottom: `1px solid ${accent}33`,
        padding: "0 24px",
      }}
    >
      {/* Logo + nome */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 20, paddingBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          {neg.logo ? (
            <img
              src={neg.logo}
              alt=""
              style={{ width: 52, height: 52, borderRadius: "50%", objectFit: "cover", border: `2px solid ${accent}66` }}
            />
          ) : (
            <div style={{ width: 52, height: 52, borderRadius: "50%", background: `${accent}18`, border: `2px solid ${accent}44`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon d={ic.scissors} size={22} s={accent} />
            </div>
          )}
          <div>
            <div className="serif" style={{ fontSize: 26, fontWeight: 700, lineHeight: 1, letterSpacing: "-0.02em" }}>
              <span className="gold-text">{neg.nome}</span>
            </div>
            <div style={{ fontSize: 12, color: "rgba(232,228,220,0.45)", marginTop: 3, letterSpacing: "0.04em" }}>
              {neg.descricao}
            </div>
          </div>
        </div>

        {/* Acesso admin (link discreto) */}
        <button
          onClick={() => setRoute("admin-login")}
          style={{
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: 8,
            padding: "7px 12px",
            color: "rgba(255,255,255,0.25)",
            fontSize: 11,
            display: "flex",
            alignItems: "center",
            gap: 5,
          }}
        >
          <Icon d={ic.lock} size={12} s="currentColor" />
          Admin
        </button>
      </div>

      {/* Tabs: Agendar / Meus agendamentos */}
      <div style={{ display: "flex", gap: 0, borderTop: `1px solid rgba(255,255,255,0.06)` }}>
        {[
          { id: "booking",  label: "Agendar",            icon: ic.scissors },
          { id: "myappts",  label: "Meus agendamentos",  icon: ic.list     },
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            style={{
              background: "none",
              border: "none",
              padding: "12px 20px",
              color: tab === t.id ? accent : "rgba(232,228,220,0.4)",
              fontWeight: tab === t.id ? 600 : 400,
              fontSize: 13,
              borderBottom: `2px solid ${tab === t.id ? accent : "transparent"}`,
              display: "flex",
              alignItems: "center",
              gap: 7,
              transition: "all 0.2s",
            }}
          >
            <Icon d={t.icon} size={15} s="currentColor" />
            {t.label}
          </button>
        ))}
      </div>
    </header>
  );
}
