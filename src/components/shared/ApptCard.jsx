import Icon from "../ui/Icon";
import { InfoRow } from "../ui/Typography";
import ic from "../../utils/icons";
import { fmtDate, fmtPrice } from "../../utils/helpers";

// ─────────────────────────────────────────────────────────────────────────────
// CARD DE AGENDAMENTO
// Compartilhado entre a tela do cliente ("Meus agendamentos") e o painel admin.
//
// Props:
//   appt       — objeto do agendamento
//   accent     — cor de destaque
//   delay      — atraso na animação (fadeUp)
//   showName   — exibe o nome do cliente (admin) ou esconde (cliente)
//   onConfirm  — callback admin: confirmar agendamento
//   onCancel   — callback admin: cancelar agendamento
// ─────────────────────────────────────────────────────────────────────────────

const STATUS_COLORS  = { pendente: "#f59e0b", confirmado: "#22c55e", cancelado: "#ef4444" };
const STATUS_LABELS  = { pendente: "Pendente",  confirmado: "Confirmado",  cancelado: "Cancelado"  };

export default function ApptCard({
  appt: a,
  accent,
  delay    = 0,
  showName = true,
  onConfirm,
  onCancel,
}) {
  const sc = STATUS_COLORS[a.status] || "#888";

  return (
    <div
      className="fu"
      style={{
        background: "rgba(255,255,255,0.03)",
        border: "1px solid rgba(255,255,255,0.08)",
        borderLeft: `3px solid ${sc}`,
        borderRadius: 14,
        padding: 18,
        animationDelay: `${delay}s`,
      }}
    >
      {/* Cabeçalho: nome do serviço + badge de status */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
        <div>
          <div style={{ fontWeight: 600, fontSize: 15, color: "#e8e4dc", marginBottom: 2 }}>
            {a.servico?.nome}
          </div>

          {showName && (
            <div style={{ fontSize: 13, color: "rgba(255,255,255,0.4)", display: "flex", alignItems: "center", gap: 5 }}>
              <Icon d={ic.user} size={12} s="currentColor" />
              {a.nome}
            </div>
          )}

          {/* Atendente escolhido (se houver) */}
          {a.atendente && (
            <div style={{ fontSize: 12, color: "rgba(255,255,255,0.3)", display: "flex", alignItems: "center", gap: 5, marginTop: 2 }}>
              <Icon d={ic.team} size={12} s="currentColor" />
              {a.atendente.nome}
            </div>
          )}
        </div>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
          <span
            style={{
              fontSize: 11,
              fontWeight: 600,
              color: sc,
              background: `${sc}18`,
              padding: "3px 8px",
              borderRadius: 20,
              letterSpacing: "0.04em",
            }}
          >
            {STATUS_LABELS[a.status]}
          </span>
          <span className="serif" style={{ fontSize: 18, color: accent, fontWeight: 700 }}>
            R$ {fmtPrice(a.servico?.preco)}
          </span>
        </div>
      </div>

      {/* Linha de info: data, hora, telefone, pagamento */}
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
        <InfoRow icon={<Icon d={ic.cal}   size={12} s="currentColor" />} label={fmtDate(a.data)} />
        <InfoRow icon={<Icon d={ic.clock} size={12} s="currentColor" />} label={a.horario} />
        {showName && (
          <InfoRow icon={<Icon d={ic.wa}  size={12} s="currentColor" />} label={a.telefone} />
        )}
        {a.pagamento && (
          <InfoRow
            icon={<span style={{ fontSize: 11 }}>{{ pix: "⚡", cartao: "💳", dinheiro: "💵" }[a.pagamento] || "💰"}</span>}
            label={{ pix: "PIX", cartao: "Cartão", dinheiro: "Dinheiro" }[a.pagamento] || a.pagamento}
          />
        )}
      </div>

      {/* Ações do admin (Confirmar / Cancelar) — só para pendentes */}
      {(onConfirm || onCancel) && a.status === "pendente" && (
        <div
          style={{
            display: "flex",
            gap: 8,
            marginTop: 12,
            paddingTop: 12,
            borderTop: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          {onConfirm && (
            <button
              onClick={() => onConfirm(a.id)}
              style={{
                flex: 1, padding: "8px",
                background: "#22c55e18", border: "1px solid #22c55e44",
                borderRadius: 8, color: "#22c55e",
                fontSize: 13, fontWeight: 500,
                display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
              }}
            >
              <Icon d={ic.check} size={14} s="currentColor" /> Confirmar
            </button>
          )}
          {onCancel && (
            <button
              onClick={() => onCancel(a.id)}
              style={{
                flex: 1, padding: "8px",
                background: "#ef444418", border: "1px solid #ef444444",
                borderRadius: 8, color: "#ef4444",
                fontSize: 13, fontWeight: 500,
                display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
              }}
            >
              <Icon d={ic.x} size={14} s="currentColor" /> Cancelar
            </button>
          )}
        </div>
      )}
    </div>
  );
}
