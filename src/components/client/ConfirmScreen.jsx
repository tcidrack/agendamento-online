import { useApp } from "../../context/AppContext";
import Icon from "../ui/Icon";
import ic from "../../utils/icons";
import { fmtDate, fmtPrice } from "../../utils/helpers";

// ─────────────────────────────────────────────────────────────────────────────
// TELA DE CONFIRMAÇÃO (após agendar)
// ─────────────────────────────────────────────────────────────────────────────

export default function ConfirmScreen({ appt, onBack }) {
  const { accent } = useApp();

  return (
    <div className="fu" style={{ maxWidth: 480, margin: "60px auto", padding: "0 24px", textAlign: "center" }}>
      {/* Ícone de sucesso */}
      <div style={{
        width: 72, height: 72, borderRadius: "50%",
        background: `${accent}15`, border: `2px solid ${accent}44`,
        display: "flex", alignItems: "center", justifyContent: "center",
        margin: "0 auto 24px",
      }}>
        <Icon d={ic.check} size={32} s={accent} sw={2.5} />
      </div>

      <div className="serif gold-text" style={{ fontSize: 32, fontWeight: 700, marginBottom: 8 }}>
        Agendado!
      </div>
      <p style={{ color: "rgba(255,255,255,0.45)", marginBottom: 8, lineHeight: 1.7, fontSize: 14 }}>
        Mensagem enviada pelo WhatsApp.<br />Aguarde a confirmação do estabelecimento.
      </p>

      {/* Resumo */}
      <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, padding: 18, margin: "24px 0", textAlign: "left" }}>
        {[
          ["Serviço",  appt.servico.nome],
          ["Data",     fmtDate(appt.data)],
          ["Horário",  appt.horario],
          ["Nome",     appt.nome],
          ...(appt.atendente ? [["Atendente", appt.atendente.nome]] : []),
        ].map(([k, v]) => (
          <div key={k} style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 13 }}>
            <span style={{ color: "rgba(255,255,255,0.35)" }}>{k}</span>
            <span style={{ color: "#e8e4dc" }}>{v}</span>
          </div>
        ))}
        <div style={{ borderTop: "1px solid rgba(255,255,255,0.07)", marginTop: 10, paddingTop: 10, display: "flex", justifyContent: "space-between" }}>
          <span style={{ color: "rgba(255,255,255,0.35)", fontSize: 13 }}>Total</span>
          <span className="serif" style={{ fontSize: 20, fontWeight: 700, color: accent }}>
            R$ {fmtPrice(appt.servico.preco)}
          </span>
        </div>
      </div>

      <button
        onClick={onBack}
        style={{
          background: "rgba(255,255,255,0.06)",
          border: "1px solid rgba(255,255,255,0.1)",
          borderRadius: 10,
          padding: "12px 28px",
          color: "#e8e4dc",
          fontSize: 14,
          fontWeight: 500,
        }}
      >
        Novo agendamento
      </button>
    </div>
  );
}
