import { useState } from "react";
import { useApp } from "../../context/AppContext";
import ApptCard from "../shared/ApptCard";
import Icon from "../ui/Icon";
import { SmallBtn, IconBtn } from "../ui/Buttons";
import { Field, Empty } from "../ui/Typography";
import { LogoUpload } from "../ui/Upload";
import ServiceModal from "./modals/ServiceModal";
import AtendenteModal from "./modals/AtendenteModal";
import ic from "../../utils/icons";
import {
  todayStr, fmtDate, fmtPrice,
  startOfWeek, startOfMonth, calcRevenue,
} from "../../utils/helpers";

// ─────────────────────────────────────────────────────────────────────────────
// PAINEL ADMINISTRATIVO
// Tabs: Agenda | Faturamento | Equipe | Serviços | Horários | Config
// ─────────────────────────────────────────────────────────────────────────────

const TABS = [
  { id: "agenda",      label: "Agenda",      icon: ic.cal      },
  { id: "faturamento", label: "Faturamento", icon: ic.list     },
  { id: "atendentes",  label: "Equipe",      icon: ic.team     },
  { id: "servicos",    label: "Serviços",    icon: ic.scissors },
  { id: "horarios",    label: "Horários",    icon: ic.clock    },
  { id: "config",      label: "Config",      icon: ic.settings },
];

export default function AdminDashboard() {
  const { store, setStore, appts, setAppts, updateApptStatus, accent, primary, setRoute, slug } = useApp();

  const [tab, setTab]                   = useState("agenda");
  const [editSvc, setEditSvc]           = useState(null);
  const [editAtendente, setEditAtendente] = useState(null);
  const [newHorario, setNewHorario]     = useState("");
  const [negocio, setNegocio]           = useState(store.negocio);
  const [saved, setSaved]               = useState(false);
  const [filterDate, setFilterDate]     = useState(todayStr());

  // ── CRUD helpers ──────────────────────────────────────────────────────────

  function saveNegocio() {
    setStore({ ...store, negocio });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function saveSvc(svc) {
    const list = store.servicos;
    setStore({ ...store, servicos: svc.id ? list.map(s => s.id === svc.id ? svc : s) : [...list, { ...svc, id: Date.now() }] });
    setEditSvc(null);
  }
  function deleteSvc(id) {
    if (!window.confirm("Remover serviço?")) return;
    setStore({ ...store, servicos: store.servicos.filter(s => s.id !== id) });
  }

  function addHorario() {
    if (!newHorario) return;
    if (store.horarios.includes(newHorario)) { alert("Já existe"); return; }
    setStore({ ...store, horarios: [...store.horarios, newHorario].sort() });
    setNewHorario("");
  }
  function removeHorario(h) {
    setStore({ ...store, horarios: store.horarios.filter(x => x !== h) });
  }

  function saveAtendente(at) {
    const list = store.atendentes || [];
    setStore({ ...store, atendentes: at.id ? list.map(a => a.id === at.id ? at : a) : [...list, { ...at, id: Date.now() }] });
    setEditAtendente(null);
  }
  function deleteAtendente(id) {
    if (!window.confirm("Remover atendente?")) return;
    setStore({ ...store, atendentes: (store.atendentes || []).filter(a => a.id !== id) });
  }

  function confirmAppt(id) { updateApptStatus(id, "confirmado"); }
  function cancelAppt(id)  { updateApptStatus(id, "cancelado");  }

  // ── Dados computados ──────────────────────────────────────────────────────

  const tenantAppts = appts.filter(a => a.slug === slug);
  const todayAppts  = tenantAppts.filter(a => a.data === filterDate);
  const pending     = tenantAppts.filter(a => a.status === "pendente").length;

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div style={{ minHeight: "100vh" }}>

      {/* Header */}
      <header style={{ background: `linear-gradient(160deg, ${primary} 0%, #0d0d18 100%)`, borderBottom: `1px solid ${accent}33`, padding: "16px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <div className="serif gold-text" style={{ fontSize: 20, fontWeight: 700 }}>{store.negocio.nome}</div>
          <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", marginTop: 2, letterSpacing: "0.06em" }}>PAINEL ADMINISTRATIVO</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {pending > 0 && (
            <span style={{ background: "#f59e0b", color: "#08080f", borderRadius: 20, padding: "3px 10px", fontSize: 12, fontWeight: 700 }}>
              {pending} pendente{pending > 1 ? "s" : ""}
            </span>
          )}
          <button onClick={() => setRoute("client")} style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, padding: "8px 14px", color: "rgba(255,255,255,0.5)", fontSize: 12 }}>
            ← Ver site
          </button>
        </div>
      </header>

      <div style={{ maxWidth: 720, margin: "0 auto", padding: "24px 20px 60px" }}>

        {/* Tab bar */}
        <div style={{
          display: "flex", gap: 4,
          background: "rgba(255,255,255,0.03)",
          borderRadius: 14, padding: 4, marginBottom: 28,
          border: "1px solid rgba(255,255,255,0.07)",
          overflowX: "auto",
          WebkitOverflowScrolling: "touch",
          scrollbarWidth: "none",
          msOverflowStyle: "none",
        }}>
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                flex: "1 0 auto",
                minWidth: 80,
                padding: "10px 12px", border: "none", borderRadius: 10,
                background: tab === t.id ? accent : "transparent",
                color:      tab === t.id ? "#08080f" : "rgba(255,255,255,0.4)",
                fontWeight: tab === t.id ? 700 : 400,
                fontSize: 11,
                display: "flex", alignItems: "center", justifyContent: "center", gap: 4,
                transition: "all 0.2s",
                whiteSpace: "nowrap",
              }}
            >
              <Icon d={t.icon} size={13} s="currentColor" />
              {t.label}
            </button>
          ))}
        </div>

        {/* ── TAB: AGENDA ─────────────────────────────────────────────────── */}
        {tab === "agenda" && (
          <div className="fu">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20, flexWrap: "wrap", gap: 12 }}>
              <div className="serif" style={{ fontSize: 22, fontWeight: 700, color: "#e8e4dc" }}>Agenda</div>
              <input type="date" value={filterDate} onChange={e => setFilterDate(e.target.value)} style={{ width: "auto" }} />
            </div>

            {/* Cards de estatísticas */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginBottom: 24 }}>
              {[
                { label: "Hoje",      val: tenantAppts.filter(a => a.data === todayStr()).length, color: accent },
                { label: "Pendentes", val: pending,              color: "#f59e0b" },
                { label: "Total",     val: tenantAppts.length,   color: "rgba(255,255,255,0.5)" },
              ].map(s => (
                <div key={s.label} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: "14px 16px" }}>
                  <div className="serif" style={{ fontSize: 28, fontWeight: 700, color: s.color }}>{s.val}</div>
                  <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", letterSpacing: "0.06em" }}>{s.label.toUpperCase()}</div>
                </div>
              ))}
            </div>

            {todayAppts.length === 0 ? (
              <Empty>Nenhum agendamento em {fmtDate(filterDate)}.</Empty>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {[...todayAppts]
                  .sort((a, b) => a.horario.localeCompare(b.horario))
                  .map((a, i) => (
                    <ApptCard key={a.id} appt={a} accent={accent} delay={i * 0.05} showName onConfirm={confirmAppt} onCancel={cancelAppt} />
                  ))
                }
              </div>
            )}

            {/* Todos os agendamentos (colapsável) */}
            {tenantAppts.filter(a => a.data !== filterDate).length > 0 && (
              <details style={{ marginTop: 28 }}>
                <summary style={{ color: "rgba(255,255,255,0.3)", fontSize: 13, cursor: "pointer", listStyle: "none" }}>
                  Ver todos os agendamentos ({tenantAppts.length})
                </summary>
                <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 14 }}>
                  {[...tenantAppts]
                    .sort((a, b) => b.criadoEm?.localeCompare(a.criadoEm))
                    .filter(a => a.data !== filterDate)
                    .map((a, i) => (
                      <ApptCard key={a.id} appt={a} accent={accent} delay={i * 0.04} showName onConfirm={confirmAppt} onCancel={cancelAppt} />
                    ))
                  }
                </div>
              </details>
            )}
          </div>
        )}

        {/* ── TAB: FATURAMENTO ────────────────────────────────────────────── */}
        {tab === "faturamento" && (
          <div className="fu">
            <div className="serif" style={{ fontSize: 22, fontWeight: 700, color: "#e8e4dc", marginBottom: 22 }}>Faturamento</div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginBottom: 32 }}>
              {[
                { label: "Hoje",        val: calcRevenue(appts, slug, todayStr()),      color: accent     },
                { label: "Esta semana", val: calcRevenue(appts, slug, startOfWeek()),   color: "#60a5fa"  },
                { label: "Este mês",    val: calcRevenue(appts, slug, startOfMonth()),  color: "#a78bfa"  },
              ].map(s => (
                <div key={s.label} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: "18px 16px" }}>
                  <div style={{ fontSize: 10, color: "rgba(255,255,255,0.3)", letterSpacing: "0.1em", marginBottom: 8 }}>{s.label.toUpperCase()}</div>
                  <div className="serif" style={{ fontSize: 22, fontWeight: 700, color: s.color }}>R$ {fmtPrice(s.val)}</div>
                </div>
              ))}
            </div>

            <div style={{ fontSize: 12, color: "rgba(255,255,255,0.3)", letterSpacing: "0.08em", marginBottom: 12 }}>
              SERVIÇOS — ESTE MÊS
            </div>
            {store.servicos.map(svc => {
              const count = appts.filter(a => a.slug === slug && a.status !== "cancelado" && a.data >= startOfMonth() && a.servico?.id === svc.id).length;
              if (count === 0) return null;
              return (
                <div key={svc.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", background: "rgba(255,255,255,0.03)", borderRadius: 10, marginBottom: 6, border: "1px solid rgba(255,255,255,0.06)" }}>
                  <div>
                    <div style={{ fontWeight: 500, color: "#e8e4dc", fontSize: 14 }}>{svc.nome}</div>
                    <div style={{ fontSize: 12, color: "rgba(255,255,255,0.3)", marginTop: 2 }}>{count} agendamento{count > 1 ? "s" : ""}</div>
                  </div>
                  <div className="serif" style={{ fontSize: 20, fontWeight: 700, color: accent }}>R$ {fmtPrice(count * Number(svc.preco))}</div>
                </div>
              );
            })}
            {appts.filter(a => a.slug === slug && a.status !== "cancelado" && a.data >= startOfMonth()).length === 0 && (
              <Empty>Nenhum agendamento este mês.</Empty>
            )}
          </div>
        )}

        {/* ── TAB: EQUIPE / ATENDENTES ────────────────────────────────────── */}
        {tab === "atendentes" && (
          <div className="fu">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
              <div className="serif" style={{ fontSize: 22, fontWeight: 700, color: "#e8e4dc" }}>Equipe</div>
              <SmallBtn
                accent={accent}
                icon={<Icon d={ic.plus} size={14} s="currentColor" />}
                onClick={() => setEditAtendente({ id: null, nome: "", whatsapp: "", descricao: "", foto: "", servicosIds: [], horariosProprios: false, horarios: [] })}
              >
                Novo
              </SmallBtn>
            </div>

            {(!store.atendentes || store.atendentes.length === 0) ? (
              <Empty>Nenhum atendente cadastrado. Adicione sua equipe para que os clientes possam escolher.</Empty>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {store.atendentes.map(a => (
                  <div key={a.id} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 14, display: "flex", alignItems: "center", padding: "14px 16px", gap: 14 }}>
                    {/* Avatar */}
                    <div style={{ width: 48, height: 48, borderRadius: "50%", overflow: "hidden", flexShrink: 0, border: `2px solid ${accent}33` }}>
                      {a.foto
                        ? <img src={a.foto} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        : <div style={{ width: "100%", height: "100%", background: `${accent}15`, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon d={ic.user} size={20} s={accent} /></div>
                      }
                    </div>
                    {/* Info */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, color: "#e8e4dc", marginBottom: 2 }}>{a.nome}</div>
                      <div style={{ fontSize: 12, color: "rgba(255,255,255,0.3)", marginBottom: 4 }}>{a.descricao}</div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                        {(a.servicosIds || []).map(sid => {
                          const svc = store.servicos.find(s => s.id === sid);
                          return svc ? (
                            <span key={sid} style={{ fontSize: 10, background: `${accent}18`, color: accent, border: `1px solid ${accent}33`, borderRadius: 20, padding: "2px 8px" }}>
                              {svc.nome}
                            </span>
                          ) : null;
                        })}
                        {a.horariosProprios && (
                          <span style={{ fontSize: 10, background: "rgba(255,255,255,0.07)", color: "rgba(255,255,255,0.4)", borderRadius: 20, padding: "2px 8px" }}>
                            Grade própria
                          </span>
                        )}
                      </div>
                    </div>
                    {/* Ações */}
                    <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                      <IconBtn onClick={() => setEditAtendente(a)}><Icon d={ic.edit}  size={15} s="currentColor" /></IconBtn>
                      <IconBtn danger onClick={() => deleteAtendente(a.id)}><Icon d={ic.trash} size={15} s="currentColor" /></IconBtn>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── TAB: SERVIÇOS ───────────────────────────────────────────────── */}
        {tab === "servicos" && (
          <div className="fu">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
              <div className="serif" style={{ fontSize: 22, fontWeight: 700, color: "#e8e4dc" }}>Serviços</div>
              <SmallBtn
                accent={accent}
                icon={<Icon d={ic.plus} size={14} s="currentColor" />}
                onClick={() => setEditSvc({ id: null, nome: "", preco: "", duracao: 30, foto: "", descricao: "" })}
              >
                Novo
              </SmallBtn>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {store.servicos.map(s => (
                <div key={s.id} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 14, display: "flex", overflow: "hidden" }}>
                  <div style={{ width: 80, flexShrink: 0 }}>
                    {s.foto
                      ? <img src={s.foto} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      : <div style={{ width: "100%", height: "100%", minHeight: 80, background: `${accent}08`, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon d={ic.img} size={22} s={`${accent}44`} /></div>
                    }
                  </div>
                  <div style={{ flex: 1, padding: "14px 16px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <div>
                      <div style={{ fontWeight: 600, color: "#e8e4dc", marginBottom: 2 }}>{s.nome}</div>
                      <div style={{ fontSize: 12, color: "rgba(255,255,255,0.3)", marginBottom: 8 }}>{s.descricao}</div>
                      <div style={{ display: "flex", gap: 12 }}>
                        <span className="serif" style={{ color: accent, fontWeight: 700, fontSize: 18 }}>R$ {fmtPrice(s.preco)}</span>
                        <span style={{ fontSize: 12, color: "rgba(255,255,255,0.3)" }}>{s.duracao} min</span>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 6 }}>
                      <IconBtn onClick={() => setEditSvc(s)}><Icon d={ic.edit}  size={15} s="currentColor" /></IconBtn>
                      <IconBtn danger onClick={() => deleteSvc(s.id)}><Icon d={ic.trash} size={15} s="currentColor" /></IconBtn>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── TAB: HORÁRIOS ───────────────────────────────────────────────── */}
        {tab === "horarios" && (
          <div className="fu">
            <div className="serif" style={{ fontSize: 22, fontWeight: 700, color: "#e8e4dc", marginBottom: 20 }}>
              Horários globais
            </div>
            <p style={{ fontSize: 13, color: "rgba(255,255,255,0.3)", marginBottom: 18, lineHeight: 1.6 }}>
              Estes são os horários padrão do estabelecimento. Atendentes podem ter grades próprias configuradas na aba Equipe.
            </p>
            <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
              <input type="time" value={newHorario} onChange={e => setNewHorario(e.target.value)} style={{ maxWidth: 160 }} />
              <SmallBtn accent={accent} onClick={addHorario}>Adicionar</SmallBtn>
            </div>
            {store.horarios.length === 0 ? (
              <Empty>Nenhum horário cadastrado.</Empty>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(110px, 1fr))", gap: 8 }}>
                {store.horarios.map(h => (
                  <div key={h} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.09)", borderRadius: 10, padding: "12px 14px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <span style={{ color: "#e8e4dc", fontWeight: 500, fontSize: 14 }}>{h}</span>
                    <button onClick={() => removeHorario(h)} style={{ background: "none", border: "none", color: "#ef4444", fontSize: 18, lineHeight: 1, paddingLeft: 6 }}>×</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── TAB: CONFIG ─────────────────────────────────────────────────── */}
        {tab === "config" && (
          <div className="fu">
            <div className="serif" style={{ fontSize: 22, fontWeight: 700, color: "#e8e4dc", marginBottom: 22 }}>Configurações</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

              <Field label="NOME DO ESTABELECIMENTO">
                <input value={negocio.nome} onChange={e => setNegocio(n => ({ ...n, nome: e.target.value }))} />
              </Field>
              <Field label="DESCRIÇÃO / SLOGAN">
                <input value={negocio.descricao} onChange={e => setNegocio(n => ({ ...n, descricao: e.target.value }))} />
              </Field>
              <Field label="WHATSAPP DO ESTABELECIMENTO (com código do país)">
                <input value={negocio.whatsapp} onChange={e => setNegocio(n => ({ ...n, whatsapp: e.target.value }))} />
              </Field>
              <Field label="PIN DE ACESSO AO PAINEL">
                <input type="password" value={negocio.adminPin} onChange={e => setNegocio(n => ({ ...n, adminPin: e.target.value }))} placeholder="Mínimo 4 dígitos" />
              </Field>
              <Field label="IDENTIFICADOR DA LOJA (slug)">
                <input value={negocio.slug} onChange={e => setNegocio(n => ({ ...n, slug: e.target.value }))} placeholder="ex: barbearia-silva" />
                <div style={{ fontSize: 11, color: "rgba(255,255,255,0.25)", marginTop: 5 }}>
                  URL do cliente: seusite.com?loja={negocio.slug} &nbsp;|&nbsp; Admin: seusite.com?loja={negocio.slug}#/admin
                </div>
              </Field>

              {/* Cores */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <Field label="COR PRINCIPAL">
                  <div style={{ display: "flex", gap: 8 }}>
                    <input type="color" value={negocio.cor} onChange={e => setNegocio(n => ({ ...n, cor: e.target.value }))} style={{ width: 42 }} />
                    <input value={negocio.cor} onChange={e => setNegocio(n => ({ ...n, cor: e.target.value }))} />
                  </div>
                </Field>
                <Field label="COR DE DESTAQUE">
                  <div style={{ display: "flex", gap: 8 }}>
                    <input type="color" value={negocio.corAcento} onChange={e => setNegocio(n => ({ ...n, corAcento: e.target.value }))} style={{ width: 42 }} />
                    <input value={negocio.corAcento} onChange={e => setNegocio(n => ({ ...n, corAcento: e.target.value }))} />
                  </div>
                </Field>
              </div>

              {/* Logo */}
              <Field label="LOGO DO ESTABELECIMENTO">
                <LogoUpload logo={negocio.logo} onChange={logo => setNegocio(n => ({ ...n, logo }))} accent={accent} />
              </Field>

              {/* ── Formas de pagamento ── */}
              <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, padding: "16px 18px" }}>
                <div style={{ fontWeight: 600, color: "#e8e4dc", fontSize: 14, marginBottom: 4 }}>Formas de pagamento</div>
                <div style={{ fontSize: 12, color: "rgba(255,255,255,0.3)", marginBottom: 16 }}>
                  Ative as formas que o seu estabelecimento aceita.
                </div>

                {/* PIX */}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ width: 32, height: 32, borderRadius: 8, background: "rgba(34,197,94,0.1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <span style={{ fontSize: 16 }}>⚡</span>
                    </div>
                    <span style={{ color: "#e8e4dc", fontSize: 14, fontWeight: 500 }}>PIX</span>
                  </div>
                  <button
                    onClick={() => setNegocio(n => ({ ...n, pagamento: { ...n.pagamento, pix: { ...n.pagamento?.pix, ativo: !n.pagamento?.pix?.ativo } } }))}
                    style={{ width: 48, height: 26, borderRadius: 13, border: "none", flexShrink: 0, cursor: "pointer", background: negocio.pagamento?.pix?.ativo ? accent : "rgba(255,255,255,0.1)", position: "relative", transition: "background 0.25s" }}
                  >
                    <div style={{ width: 18, height: 18, borderRadius: "50%", background: "white", position: "absolute", top: 4, left: negocio.pagamento?.pix?.ativo ? 26 : 4, transition: "left 0.25s" }} />
                  </button>
                </div>

                {/* Chave PIX (só aparece quando PIX ativo) */}
                {negocio.pagamento?.pix?.ativo && (
                  <div style={{ marginBottom: 16, marginLeft: 42 }}>
                    <div style={{ fontSize: 10, color: "rgba(255,255,255,0.3)", letterSpacing: "0.08em", marginBottom: 6 }}>CHAVE PIX</div>
                    <input
                      value={negocio.pagamento?.pix?.chave || ""}
                      onChange={e => setNegocio(n => ({ ...n, pagamento: { ...n.pagamento, pix: { ...n.pagamento?.pix, chave: e.target.value } } }))}
                      placeholder="CPF, CNPJ, e-mail, telefone ou chave aleatória"
                      style={{ fontSize: 13 }}
                    />
                  </div>
                )}

                {/* Cartão */}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ width: 32, height: 32, borderRadius: 8, background: "rgba(96,165,250,0.1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <span style={{ fontSize: 16 }}>💳</span>
                    </div>
                    <span style={{ color: "#e8e4dc", fontSize: 14, fontWeight: 500 }}>Cartão (crédito/débito)</span>
                  </div>
                  <button
                    onClick={() => setNegocio(n => ({ ...n, pagamento: { ...n.pagamento, cartao: { ...n.pagamento?.cartao, ativo: !n.pagamento?.cartao?.ativo } } }))}
                    style={{ width: 48, height: 26, borderRadius: 13, border: "none", flexShrink: 0, cursor: "pointer", background: negocio.pagamento?.cartao?.ativo ? accent : "rgba(255,255,255,0.1)", position: "relative", transition: "background 0.25s" }}
                  >
                    <div style={{ width: 18, height: 18, borderRadius: "50%", background: "white", position: "absolute", top: 4, left: negocio.pagamento?.cartao?.ativo ? 26 : 4, transition: "left 0.25s" }} />
                  </button>
                </div>

                {/* Dinheiro */}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ width: 32, height: 32, borderRadius: 8, background: "rgba(245,158,11,0.1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <span style={{ fontSize: 16 }}>💵</span>
                    </div>
                    <span style={{ color: "#e8e4dc", fontSize: 14, fontWeight: 500 }}>Dinheiro</span>
                  </div>
                  <button
                    onClick={() => setNegocio(n => ({ ...n, pagamento: { ...n.pagamento, dinheiro: { ...n.pagamento?.dinheiro, ativo: !n.pagamento?.dinheiro?.ativo } } }))}
                    style={{ width: 48, height: 26, borderRadius: 13, border: "none", flexShrink: 0, cursor: "pointer", background: negocio.pagamento?.dinheiro?.ativo ? accent : "rgba(255,255,255,0.1)", position: "relative", transition: "background 0.25s" }}
                  >
                    <div style={{ width: 18, height: 18, borderRadius: "50%", background: "white", position: "absolute", top: 4, left: negocio.pagamento?.dinheiro?.ativo ? 26 : 4, transition: "left 0.25s" }} />
                  </button>
                </div>
              </div>

              {/* Toggle: bloqueio por duração */}
              <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, padding: "16px 18px" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
                  <div>
                    <div style={{ fontWeight: 600, color: "#e8e4dc", fontSize: 14, marginBottom: 4 }}>
                      Bloqueio automático por duração
                    </div>
                    <div style={{ fontSize: 12, color: "rgba(255,255,255,0.35)", lineHeight: 1.5 }}>
                      Ao ativar, um serviço de 1h às 16:00 bloqueia automaticamente 16:00, 16:30 e 17:00.
                    </div>
                  </div>
                  <button
                    onClick={() => setNegocio(n => ({ ...n, bloquearPorDuracao: !n.bloquearPorDuracao }))}
                    style={{
                      width: 52, height: 28, borderRadius: 14,
                      border: "none", flexShrink: 0, cursor: "pointer",
                      background: negocio.bloquearPorDuracao ? accent : "rgba(255,255,255,0.1)",
                      position: "relative", transition: "background 0.25s",
                    }}
                  >
                    <div style={{ width: 20, height: 20, borderRadius: "50%", background: "white", position: "absolute", top: 4, left: negocio.bloquearPorDuracao ? 28 : 4, transition: "left 0.25s" }} />
                  </button>
                </div>
              </div>

              {/* Salvar */}
              <button
                onClick={saveNegocio}
                style={{
                  width: "100%", padding: "14px", borderRadius: 12, border: "none",
                  background: saved ? "#22c55e" : accent,
                  color: saved ? "white" : "#08080f",
                  fontWeight: 700, fontSize: 15,
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                  transition: "background 0.3s",
                }}
              >
                {saved
                  ? <><Icon d={ic.check} size={18} s="white" /> Salvo com sucesso!</>
                  : "Salvar configurações"
                }
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modais */}
      {editSvc      !== null && <ServiceModal   svc={editSvc}           onSave={saveSvc}       onClose={() => setEditSvc(null)}       accent={accent} />}
      {editAtendente !== null && <AtendenteModal atendente={editAtendente} servicos={store.servicos} onSave={saveAtendente} onClose={() => setEditAtendente(null)} accent={accent} />}
    </div>
  );
}
