import { useState } from "react";
import Icon from "../ui/Icon";
import ic from "../../utils/icons";
import { fmtPrice } from "../../utils/helpers";

// ─────────────────────────────────────────────────────────────────────────────
// STEP DE PAGAMENTO
//
// O dono configura quais formas aceita (PIX, cartão, dinheiro) + chave PIX.
// O cliente escolhe obrigatoriamente antes de confirmar.
// PIX exibe chave copiável + QR Code gerado via api.qrserver.com.
// ─────────────────────────────────────────────────────────────────────────────

export const METODOS = [
  {
    id: "pix",
    label: "PIX",
    descricao: "Transferência instantânea",
    icon: "M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5",
    cor: "#22c55e",
  },
  {
    id: "cartao",
    label: "Cartão",
    descricao: "Crédito ou débito na hora",
    icon: ["M1 4h22v16H1z", "M1 10h22"],
    cor: "#60a5fa",
  },
  {
    id: "dinheiro",
    label: "Dinheiro",
    descricao: "Pagamento no local",
    icon: ["M12 1v22", "M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"],
    cor: "#f59e0b",
  },
];



export default function PaymentStep({ pagamento, valorTotal, metodoPagamento, onSelect }) {
  const [copied, setCopied] = useState(false);

  // Apenas formas que o dono ativou
  const ativos = METODOS.filter(m => pagamento?.[m.id]?.ativo);

  function copiarChave() {
    const chave = pagamento?.pix?.chave;
    if (!chave) return;
    navigator.clipboard.writeText(chave).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  }

  return (
    <div>
      <div style={{ fontSize: 10, color: "rgba(255,255,255,0.3)", letterSpacing: "0.1em", marginBottom: 14 }}>
        FORMA DE PAGAMENTO
      </div>

      {ativos.length === 0 && (
        <div style={{ fontSize: 13, color: "rgba(255,255,255,0.3)", padding: "12px 0" }}>
          Nenhuma forma de pagamento configurada pelo estabelecimento.
        </div>
      )}

      {/* Opções de pagamento */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: metodoPagamento ? 18 : 0 }}>
        {ativos.map(m => {
          const sel = metodoPagamento === m.id;
          return (
            <button
              key={m.id}
              onClick={() => onSelect(m.id)}
              style={{
                display: "flex", alignItems: "center", gap: 14,
                padding: "14px 18px", borderRadius: 12, textAlign: "left",
                border: `1px solid ${sel ? m.cor : "rgba(255,255,255,0.1)"}`,
                background: sel ? `${m.cor}12` : "rgba(255,255,255,0.03)",
                transition: "all 0.2s",
              }}
            >
              {/* Ícone */}
              <div style={{
                width: 40, height: 40, borderRadius: 10, flexShrink: 0,
                background: sel ? `${m.cor}20` : "rgba(255,255,255,0.05)",
                border: `1px solid ${sel ? m.cor + "44" : "rgba(255,255,255,0.08)"}`,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <Icon d={m.icon} size={18} s={sel ? m.cor : "rgba(255,255,255,0.35)"} />
              </div>

              {/* Texto */}
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, color: sel ? "#e8e4dc" : "rgba(255,255,255,0.55)", fontSize: 14 }}>
                  {m.label}
                </div>
                <div style={{ fontSize: 12, color: "rgba(255,255,255,0.3)", marginTop: 1 }}>
                  {m.descricao}
                </div>
              </div>

              {/* Radio visual */}
              <div style={{
                width: 20, height: 20, borderRadius: "50%", flexShrink: 0,
                border: `2px solid ${sel ? m.cor : "rgba(255,255,255,0.2)"}`,
                background: sel ? m.cor : "transparent",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                {sel && <Icon d={ic.check} size={10} s="#08080f" sw={3} />}
              </div>
            </button>
          );
        })}
      </div>

      {/* ── Painel PIX ──────────────────────────────────────────────────────── */}
      {metodoPagamento === "pix" && pagamento?.pix?.chave && (
        <div className="fu" style={{
          background: "rgba(34,197,94,0.05)",
          border: "1px solid rgba(34,197,94,0.2)",
          borderRadius: 14, padding: 20,
        }}>
          <div style={{ fontSize: 11, color: "#22c55e", letterSpacing: "0.08em", marginBottom: 16, fontWeight: 600 }}>
            DADOS DO PIX
          </div>

          {/* Valor */}
          <div style={{ textAlign: "center", marginBottom: 16 }}>
            <div style={{ fontSize: 10, color: "rgba(255,255,255,0.3)", letterSpacing: "0.08em", marginBottom: 4 }}>VALOR</div>
            <div className="serif" style={{ fontSize: 28, fontWeight: 700, color: "#22c55e" }}>
              R$ {fmtPrice(valorTotal)}
            </div>
          </div>

          {/* Chave copiável */}
          <div style={{ fontSize: 10, color: "rgba(255,255,255,0.3)", letterSpacing: "0.08em", marginBottom: 6 }}>CHAVE PIX</div>
          <div style={{ display: "flex", gap: 8 }}>
            <div style={{
              flex: 1, background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8,
              padding: "10px 14px", fontSize: 13, color: "#e8e4dc",
              fontFamily: "monospace", overflow: "hidden",
              textOverflow: "ellipsis", whiteSpace: "nowrap",
            }}>
              {pagamento.pix.chave}
            </div>
            <button
              onClick={copiarChave}
              style={{
                padding: "10px 16px", borderRadius: 8, fontWeight: 600, fontSize: 13,
                border: `1px solid ${copied ? "#22c55e" : "rgba(255,255,255,0.15)"}`,
                background: copied ? "rgba(34,197,94,0.15)" : "rgba(255,255,255,0.05)",
                color: copied ? "#22c55e" : "rgba(255,255,255,0.5)",
                display: "flex", alignItems: "center", gap: 6,
                transition: "all 0.2s", whiteSpace: "nowrap",
              }}
            >
              <Icon d={copied ? ic.check : ["M8 17.929H6c-1.105 0-2-.895-2-2V5c0-1.105.895-2 2-2h8c1.105 0 2 .895 2 2v1", "M11 21h8c1.105 0 2-.895 2-2V9c0-1.105-.895-2-2-2h-8c-1.105 0-2 .895-2 2v10c0 1.105.895 2 2 2z"]} size={14} s="currentColor" />
              {copied ? "Copiado!" : "Copiar"}
            </button>
          </div>

          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.25)", marginTop: 12, textAlign: "center", lineHeight: 1.6 }}>
            Envie o comprovante pelo o whatsapp ou combine diretamente com eles.
          </div>
        </div>
      )}

      {/* PIX sem chave configurada */}
      {metodoPagamento === "pix" && !pagamento?.pix?.chave && (
        <div style={{ fontSize: 13, color: "rgba(255,255,255,0.3)", padding: "12px 16px", background: "rgba(255,255,255,0.03)", borderRadius: 10, border: "1px solid rgba(255,255,255,0.08)" }}>
          A chave PIX ainda não foi configurada pelo estabelecimento. Combine o pagamento diretamente com eles.
        </div>
      )}

      {/* ── Cartão / Dinheiro — mensagem presencial ─────────────────────── */}
      {(metodoPagamento === "cartao" || metodoPagamento === "dinheiro") && (
        <div className="fu" style={{
          background: "rgba(255,255,255,0.03)",
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: 12, padding: "14px 18px",
          fontSize: 13, color: "rgba(255,255,255,0.45)",
          display: "flex", alignItems: "center", gap: 10,
        }}>
          <Icon
            d={metodoPagamento === "cartao" ? ["M1 4h22v16H1z", "M1 10h22"] : ["M12 1v22", "M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"]}
            size={16}
            s={metodoPagamento === "cartao" ? "#60a5fa" : "#f59e0b"}
          />
          O pagamento será realizado presencialmente no dia do atendimento.
        </div>
      )}
    </div>
  );
}
