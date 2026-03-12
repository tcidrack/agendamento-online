import { useApp } from "../../context/AppContext";
import Icon from "../ui/Icon";
import { BackBtn, PrimaryBtn } from "../ui/Buttons";
import { SectionTitle, Label, Empty } from "../ui/Typography";
import ServiceCard from "./ServiceCard";
import PaymentStep from "./PaymentStep";
import ic from "../../utils/icons";
import {
  todayStr, fmtDate, fmtPrice,
  isSlotPast, getBlockedSlots, getAtendentesParaServico,
} from "../../utils/helpers";

// ─────────────────────────────────────────────────────────────────────────────
// BOOKING FLOW (cliente)
//
// Passos dinâmicos:
//   0 — Escolha do serviço
//   1 — Escolha do atendente  (só se o serviço tiver atendentes cadastrados)
//   N — Data & Horário
//   N — Pagamento             (obrigatório — PIX, Cartão ou Dinheiro)
//   N — Dados pessoais + confirmação
// ─────────────────────────────────────────────────────────────────────────────

export default function BookingFlow({ state, setState, onConfirm }) {
  const { store, appts, addAppt, accent, saveClientPhone } = useApp();
  const { step, servico, atendente, horario, data, pagamento, nome, telefone } = state;
  const set = (patch) => setState(s => ({ ...s, ...patch }));

  // Atendentes habilitados para o serviço selecionado
  const atendentesDisponiveis = servico
    ? getAtendentesParaServico(store.atendentes || [], servico.id)
    : [];
  const temAtendentes = atendentesDisponiveis.length > 0;

  // Slots bloqueados (considera atendente escolhido ou grade global)
  const blockedSet = getBlockedSlots(appts, data, atendente, store);
  const gridSlots  = atendente?.horariosProprios ? (atendente.horarios || []) : store.horarios;

  // Verifica se o estabelecimento tem ao menos uma forma de pagamento ativa
  const pag = store.negocio.pagamento || {};
  const temPagamento = Object.values(pag).some(f => f?.ativo);

  // ── Índices de passos (dinâmicos) ─────────────────────────────────────────
  // 0: serviço
  // 1: atendente (se houver)
  // STEP_DATA: data & hora
  // STEP_PAG: pagamento (se configurado)
  // STEP_CONFIRM: dados + confirmar

  const STEP_DATA    = temAtendentes ? 2 : 1;
  const STEP_PAG     = STEP_DATA + 1;
  const STEP_CONFIRM = temPagamento ? STEP_PAG + 1 : STEP_PAG;

  const steps = [
    "Serviço",
    ...(temAtendentes ? ["Atendente"] : []),
    "Data & Hora",
    ...(temPagamento ? ["Pagamento"] : []),
    "Confirmar",
  ];

  const LABELS = { pix: "PIX", cartao: "Cartão", dinheiro: "Dinheiro" };

  // ── WhatsApp ──────────────────────────────────────────────────────────────

  function enviarWhatsapp(appt) {
    const candidatos = getAtendentesParaServico(store.atendentes || [], appt.servico.id);

    const destinatario = appt.atendente
      ? appt.atendente
      : candidatos.length > 0
        ? candidatos[Math.floor(Math.random() * candidatos.length)]
        : null;

    const destino = destinatario?.whatsapp
      ? destinatario.whatsapp.replace(/\D/g, "")
      : store.negocio.whatsapp.replace(/\D/g, "");

    const atendenteInfo  = destinatario ? `\n👤 *Atendente:* ${destinatario.nome}` : "";
    const pagamentoEmoji = { pix: "⚡", cartao: "💳", dinheiro: "💵" }[appt.pagamento] || "💰";
    const pagamentoInfo  = appt.pagamento ? `\n${pagamentoEmoji} *Pagamento:* ${LABELS[appt.pagamento] || appt.pagamento}` : "";

    const msg = [
      "Olá! Quero confirmar meu agendamento:",
      "",
      `✂️ *Serviço:* ${appt.servico.nome}${atendenteInfo}`,
      `📅 *Data:* ${fmtDate(appt.data)}`,
      `🕐 *Horário:* ${appt.horario}`,
      `👤 *Cliente:* ${appt.nome}`,
      `📱 *Contato:* ${appt.telefone}`,
      `💰 *Valor:* R$ ${fmtPrice(appt.servico.preco)}${pagamentoInfo}`,
    ].join("\n");

    window.open(`https://wa.me/${destino}?text=${encodeURIComponent(msg)}`, "_blank");
  }

  // ── Confirmar agendamento ─────────────────────────────────────────────────

  async function confirmar() {
    if (!nome.trim() || !telefone.trim()) {
      alert("Preencha seu nome e telefone");
      return;
    }
    const appt = {
      id:          Date.now(),
      servico,
      atendente:   atendente || null,
      atendenteId: atendente?.id || null,
      horario,
      data,
      pagamento:   pagamento || null,
      nome:        nome.trim(),
      telefone:    telefone.trim(),
      status:      "pendente",
      criadoEm:    new Date().toISOString(),
      slug:        store.negocio.slug,
    };
    const apptSalvo = await addAppt(appt);
    saveClientPhone(telefone.trim());
    enviarWhatsapp(apptSalvo);
    onConfirm(apptSalvo);
  }

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div>
      <ProgressBar steps={steps} current={step} accent={accent} />

      {/* ── STEP 0: Serviços ─────────────────────────────────────────────── */}
      {step === 0 && (
        <div className="fu">
          <SectionTitle>Qual serviço você deseja?</SectionTitle>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 20 }}>
            {store.servicos.map((s, i) => (
              <ServiceCard
                key={s.id}
                s={s}
                selected={servico?.id === s.id}
                accent={accent}
                delay={i * 0.06}
                onClick={() => set({ servico: s, atendente: null, horario: null, pagamento: null, step: 1 })}
              />
            ))}
          </div>
        </div>
      )}

      {/* ── STEP 1: Atendente (só se existir) ───────────────────────────── */}
      {temAtendentes && step === 1 && (
        <div className="fu">
          <BackBtn onClick={() => set({ step: 0 })} />
          <SectionTitle sub={`${servico?.nome} · R$ ${fmtPrice(servico?.preco)}`}>
            Com quem você prefere?
          </SectionTitle>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 20 }}>

            {/* Sem preferência */}
            <button
              onClick={() => set({ atendente: null, step: STEP_DATA })}
              style={{
                background: `${accent}15`, border: `1px solid ${accent}`,
                borderRadius: 14, padding: "16px 20px", textAlign: "left",
                display: "flex", alignItems: "center", gap: 14,
              }}
            >
              <div style={{ width: 44, height: 44, borderRadius: "50%", background: `${accent}18`, border: `2px solid ${accent}33`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Icon d={ic.team} size={20} s={accent} />
              </div>
              <div>
                <div style={{ fontWeight: 600, color: "#e8e4dc", fontSize: 15 }}>Sem preferência</div>
                <div style={{ fontSize: 12, color: "rgba(255,255,255,0.35)", marginTop: 2 }}>Qualquer atendente disponível</div>
              </div>
            </button>

            {atendentesDisponiveis.map((a, i) => (
              <button
                key={a.id}
                onClick={() => set({ atendente: a, step: STEP_DATA })}
                style={{
                  background: atendente?.id === a.id ? `${accent}15` : "rgba(255,255,255,0.03)",
                  border: `1px solid ${atendente?.id === a.id ? accent : "rgba(255,255,255,0.1)"}`,
                  borderRadius: 14, padding: "16px 20px", textAlign: "left",
                  display: "flex", alignItems: "center", gap: 14, transition: "all 0.2s",
                }}
              >
                <div style={{ width: 44, height: 44, borderRadius: "50%", overflow: "hidden", flexShrink: 0, border: `2px solid ${accent}33` }}>
                  {a.foto
                    ? <img src={a.foto} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    : <div style={{ width: "100%", height: "100%", background: `${accent}18`, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon d={ic.user} size={20} s={accent} /></div>
                  }
                </div>
                <div>
                  <div style={{ fontWeight: 600, color: "#e8e4dc", fontSize: 15 }}>{a.nome}</div>
                  {a.descricao && <div style={{ fontSize: 12, color: "rgba(255,255,255,0.35)", marginTop: 2 }}>{a.descricao}</div>}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── STEP DATA: Data & Horário ────────────────────────────────────── */}
      {step === STEP_DATA && (
        <div className="fu">
          <BackBtn onClick={() => set({ step: step - 1 })} />
          <SectionTitle sub={`${servico?.nome}${atendente ? ` · ${atendente.nome}` : ""} · R$ ${fmtPrice(servico?.preco)}`}>
            Quando você quer vir?
          </SectionTitle>

          <div style={{ marginTop: 20, marginBottom: 28 }}>
            <Label>DATA</Label>
            <input
              type="date"
              value={data}
              min={todayStr()}
              onChange={e => set({ data: e.target.value, horario: null })}
              style={{ maxWidth: 200 }}
            />
          </div>

          <Label>HORÁRIOS DISPONÍVEIS</Label>
          {gridSlots.length === 0 ? (
            <Empty>Nenhum horário cadastrado.</Empty>
          ) : (() => {
            const available = gridSlots.filter(h => !isSlotPast(data, h));
            if (available.length === 0)
              return <Empty>Não há mais horários disponíveis para hoje. Selecione outra data.</Empty>;

            return (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, marginTop: 10 }}>
                {available.map(h => {
                  const isBlocked  = blockedSet.has(h);
                  const isSelected = horario === h;
                  return (
                    <button
                      key={h}
                      disabled={isBlocked}
                      onClick={() => {
                        set({ horario: h });
                        // Avança para pagamento (se houver) ou direto para confirmar
                        const nextStep = temPagamento ? STEP_PAG : STEP_CONFIRM;
                        setTimeout(() => set({ step: nextStep }), 220);
                      }}
                      style={{
                        padding: "13px 0", borderRadius: 10, fontSize: 14,
                        fontWeight: isSelected ? 700 : 400,
                        background:  isSelected ? accent : isBlocked ? "rgba(255,255,255,0.03)" : "rgba(255,255,255,0.05)",
                        border: `1px solid ${isSelected ? accent : isBlocked ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.1)"}`,
                        color:       isSelected ? "#08080f" : isBlocked ? "rgba(255,255,255,0.2)" : "#e8e4dc",
                        cursor:      isBlocked ? "not-allowed" : "pointer",
                        textDecoration: isBlocked ? "line-through" : "none",
                        transition: "all 0.15s", position: "relative",
                      }}
                    >
                      {h}
                      {isBlocked && (
                        <span style={{ position: "absolute", bottom: 3, left: "50%", transform: "translateX(-50%)", fontSize: 8, color: "rgba(255,255,255,0.2)", letterSpacing: "0.04em" }}>
                          OCUPADO
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            );
          })()}

          {store.negocio.bloquearPorDuracao && servico?.duracao > 0 && (
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.25)", marginTop: 12, display: "flex", alignItems: "center", gap: 5 }}>
              <Icon d={ic.clock} size={12} s="currentColor" />
              Este serviço ocupa {servico.duracao} min — os horários seguintes serão bloqueados automaticamente.
            </div>
          )}
        </div>
      )}

      {/* ── STEP PAG: Pagamento ──────────────────────────────────────────── */}
      {temPagamento && step === STEP_PAG && (
        <div className="fu">
          <BackBtn onClick={() => set({ step: STEP_DATA })} />
          <SectionTitle sub={`${servico?.nome} · ${fmtDate(data)} · ${horario}`}>
            Como você vai pagar?
          </SectionTitle>

          <PaymentStep
            pagamento={store.negocio.pagamento}
            metodoPagamento={pagamento}
            onSelect={forma => set({ pagamento: forma })}
            valorTotal={servico?.preco}
            accent={accent}
          />

          {/* Botão avançar — só habilita se selecionou uma forma */}
          <div style={{ marginTop: 24 }}>
            <button
              onClick={() => { if (!pagamento) { alert("Escolha uma forma de pagamento"); return; } set({ step: STEP_CONFIRM }); }}
              disabled={!pagamento}
              style={{
                width: "100%", padding: "15px", borderRadius: 12, border: "none",
                background: pagamento ? accent : "rgba(255,255,255,0.06)",
                color:      pagamento ? "#08080f" : "rgba(255,255,255,0.2)",
                fontWeight: 700, fontSize: 15,
                cursor:     pagamento ? "pointer" : "not-allowed",
                transition: "all 0.2s",
              }}
            >
              Continuar →
            </button>
          </div>
        </div>
      )}

      {/* ── STEP CONFIRM: Dados pessoais + Confirmação ──────────────────── */}
      {step === STEP_CONFIRM && (
        <div className="fu">
          <BackBtn onClick={() => set({ step: step - 1 })} />
          <SectionTitle sub={`${servico?.nome} · ${fmtDate(data)} · ${horario}`}>
            Seus dados
          </SectionTitle>

          <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 20, marginBottom: 24 }}>
            <div>
              <Label>NOME COMPLETO</Label>
              <input value={nome} onChange={e => set({ nome: e.target.value })} placeholder="Ex: João Silva" style={{ marginTop: 7 }} />
            </div>
            <div>
              <Label>WHATSAPP</Label>
              <input value={telefone} onChange={e => set({ telefone: e.target.value })} placeholder="(11) 99999-9999" style={{ marginTop: 7 }} />
            </div>
          </div>

          {/* Resumo */}
          <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 14, padding: 20, marginBottom: 24 }}>
            <div style={{ fontSize: 10, color: "rgba(255,255,255,0.3)", letterSpacing: "0.1em", marginBottom: 14 }}>RESUMO</div>
            {[
              ["Serviço",    servico?.nome],
              ...(atendente ? [["Atendente", atendente.nome]] : []),
              ["Data",       fmtDate(data)],
              ["Horário",    horario],
              ...(pagamento  ? [["Pagamento", LABELS[pagamento] || pagamento]] : []),
            ].map(([k, v]) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: 14 }}>
                <span style={{ color: "rgba(255,255,255,0.4)" }}>{k}</span>
                <span style={{ color: "#e8e4dc", fontWeight: 500 }}>{v}</span>
              </div>
            ))}
            <div style={{ borderTop: "1px solid rgba(255,255,255,0.07)", marginTop: 12, paddingTop: 12, display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "rgba(255,255,255,0.4)", fontSize: 14 }}>Total</span>
              <span className="serif" style={{ fontSize: 22, fontWeight: 700, color: accent }}>
                R$ {fmtPrice(servico?.preco)}
              </span>
            </div>
          </div>

          {atendente && (
            <div style={{ fontSize: 12, color: "rgba(255,255,255,0.3)", marginBottom: 12, display: "flex", alignItems: "center", gap: 6, background: "rgba(255,255,255,0.03)", padding: "10px 14px", borderRadius: 9, border: "1px solid rgba(255,255,255,0.07)" }}>
              <Icon d={ic.wa} size={14} s="currentColor" />
              Mensagem vai direto para o WhatsApp de{" "}
              <strong style={{ color: "rgba(255,255,255,0.6)", marginLeft: 4 }}>{atendente.nome}</strong>
            </div>
          )}

          <PrimaryBtn
            onClick={confirmar}
            accent={accent}
            icon={<Icon d={ic.wa} size={18} s="currentColor" />}
          >
            Confirmar pelo WhatsApp
          </PrimaryBtn>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// BARRA DE PROGRESSO
// ─────────────────────────────────────────────────────────────────────────────

function ProgressBar({ steps, current, accent }) {
  return (
    <div style={{ display: "flex", alignItems: "center", marginBottom: 36 }}>
      {steps.map((s, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", flex: i < steps.length - 1 ? 1 : "none" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
            <div style={{
              width: 30, height: 30, borderRadius: "50%",
              background: i < current ? accent : i === current ? `${accent}22` : "rgba(255,255,255,0.05)",
              border: `1.5px solid ${i <= current ? accent : "rgba(255,255,255,0.1)"}`,
              display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.3s",
            }}>
              {i < current
                ? <Icon d="M20 6L9 17l-5-5" size={13} s="#08080f" sw={3} />
                : <span style={{ fontSize: 12, fontWeight: 600, color: i === current ? accent : "rgba(255,255,255,0.25)" }}>{i + 1}</span>
              }
            </div>
            <span style={{ fontSize: 10, fontWeight: 500, color: i === current ? accent : "rgba(255,255,255,0.25)", letterSpacing: "0.05em", whiteSpace: "nowrap" }}>
              {s.toUpperCase()}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div style={{ flex: 1, height: 1, background: i < current ? accent : "rgba(255,255,255,0.08)", margin: "0 10px", marginBottom: 18, transition: "all 0.3s" }} />
          )}
        </div>
      ))}
    </div>
  );
}
