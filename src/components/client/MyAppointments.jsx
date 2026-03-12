import { useState } from "react";
import { useApp } from "../../context/AppContext";
import ApptCard from "../shared/ApptCard";
import Icon from "../ui/Icon";
import { PrimaryBtn } from "../ui/Buttons";
import { Empty } from "../ui/Typography";
import ic from "../../utils/icons";
import { todayStr, nowTimeStr, fmtDate, fmtPrice } from "../../utils/helpers";

// ─────────────────────────────────────────────────────────────────────────────
// MEUS AGENDAMENTOS (visão do cliente)
// ─────────────────────────────────────────────────────────────────────────────

export default function MyAppointments() {
  const { store, appts, setAppts, accent, clientPhone, saveClientPhone, slug } = useApp();
  const [phone, setPhone]         = useState(clientPhone);
  const [searched, setSearched]   = useState(!!clientPhone);
  const [cancelingId, setCancelingId] = useState(null);

  // Filtra agendamentos pelo telefone informado
  const mine = appts.filter(
    a => a.telefone?.replace(/\D/g, "") === phone.replace(/\D/g, "") && a.slug === slug
  );

  function cancelarAgendamento(appt) {
    setAppts(prev => prev.map(a => a.id === appt.id ? { ...a, status: "cancelado" } : a));
    setCancelingId(null);

    // Notifica o dono via WhatsApp
    const msg = [
      "❌ *Agendamento cancelado*",
      "",
      "O cliente cancelou o agendamento abaixo:",
      "",
      `✂️ *Serviço:* ${appt.servico?.nome}`,
      `📅 *Data:* ${fmtDate(appt.data)}`,
      `🕐 *Horário:* ${appt.horario}`,
      `👤 *Nome:* ${appt.nome}`,
      `📱 *Contato:* ${appt.telefone}`,
      `💰 *Valor:* R$ ${fmtPrice(appt.servico?.preco)}`,
      "",
      "O horário voltou a ficar disponível.",
    ].join("\n");

    const url = `https://wa.me/${store.negocio.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(msg)}`;
    window.open(url, "_blank");
  }

  // ── Tela de busca ─────────────────────────────────────────────────────────

  if (!searched) {
    return (
      <div className="fu" style={{ maxWidth: 440, margin: "60px auto", padding: "0 24px", textAlign: "center" }}>
        <Icon d={ic.list} size={36} s={accent} />
        <div className="serif" style={{ fontSize: 24, fontWeight: 700, margin: "16px 0 8px", color: "#e8e4dc" }}>
          Meus agendamentos
        </div>
        <p style={{ color: "rgba(255,255,255,0.35)", marginBottom: 24, fontSize: 14 }}>
          Informe seu WhatsApp para ver seus agendamentos
        </p>
        <input
          placeholder="(11) 99999-9999"
          value={phone}
          onChange={e => setPhone(e.target.value)}
          style={{ marginBottom: 12 }}
        />
        <PrimaryBtn
          accent={accent}
          onClick={() => { saveClientPhone(phone); setSearched(true); }}
        >
          Buscar agendamentos
        </PrimaryBtn>
      </div>
    );
  }

  // ── Lista ─────────────────────────────────────────────────────────────────

  return (
    <div style={{ maxWidth: 580, margin: "0 auto", padding: "32px 20px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
        <div className="serif" style={{ fontSize: 22, fontWeight: 700, color: "#e8e4dc" }}>
          Meus agendamentos
        </div>
        <button
          onClick={() => setSearched(false)}
          style={{ background: "none", border: "none", color: "rgba(255,255,255,0.35)", fontSize: 12, display: "flex", alignItems: "center", gap: 5 }}
        >
          <Icon d={ic.user} size={13} s="currentColor" /> Trocar número
        </button>
      </div>

      {mine.length === 0 ? (
        <Empty>Nenhum agendamento encontrado para este número.</Empty>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {[...mine]
            .sort((a, b) => b.criadoEm.localeCompare(a.criadoEm))
            .map((a, i) => {
              const isFuturo = a.data > todayStr() || (a.data === todayStr() && a.horario > nowTimeStr());
              return (
                <div key={a.id}>
                  <ApptCard appt={a} accent={accent} delay={i * 0.05} showName={false} />

                  {/* Botão cancelar (apenas agendamentos futuros não cancelados) */}
                  {a.status !== "cancelado" && isFuturo && (
                    cancelingId === a.id ? (
                      <div className="fu" style={{ background: "rgba(239,68,68,0.07)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: 10, padding: "14px 16px", marginTop: 4 }}>
                        <div style={{ fontSize: 13, color: "#e8e4dc", marginBottom: 12 }}>
                          Tem certeza que deseja cancelar? O estabelecimento será avisado pelo WhatsApp.
                        </div>
                        <div style={{ display: "flex", gap: 8 }}>
                          <button
                            onClick={() => setCancelingId(null)}
                            style={{ flex: 1, padding: "9px", background: "transparent", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 8, color: "rgba(255,255,255,0.5)", fontSize: 13 }}
                          >
                            Manter
                          </button>
                          <button
                            onClick={() => cancelarAgendamento(a)}
                            style={{ flex: 1, padding: "9px", background: "#ef4444", border: "none", borderRadius: 8, color: "white", fontWeight: 700, fontSize: 13 }}
                          >
                            Cancelar agendamento
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => setCancelingId(a.id)}
                        style={{ width: "100%", marginTop: 4, padding: "9px", background: "transparent", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 8, color: "rgba(239,68,68,0.6)", fontSize: 12, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}
                      >
                        <Icon d={ic.x} size={13} s="currentColor" /> Cancelar agendamento
                      </button>
                    )
                  )}
                </div>
              );
            })
          }
        </div>
      )}
    </div>
  );
}
