import { useState } from "react";
import Icon from "../../ui/Icon";
import { Field } from "../../ui/Typography";
import { SmallBtn } from "../../ui/Buttons";
import { ServicePhotoUpload } from "../../ui/Upload";
import ic from "../../../utils/icons";
import { fmtPrice } from "../../../utils/helpers";

// ─────────────────────────────────────────────────────────────────────────────
// MODAL DE ATENDENTE (criar / editar)
//
// Configurações por atendente:
//   • Nome, WhatsApp, foto, descrição
//   • Quais serviços ele realiza (multi-select)
//   • Grade própria de horários (toggle) ou herda a grade global
// ─────────────────────────────────────────────────────────────────────────────

export default function AtendenteModal({ atendente, servicos, onSave, onClose, accent }) {
  const [form, setForm] = useState({ ...atendente });
  const [newH, setNewH] = useState("");
  const set = patch => setForm(f => ({ ...f, ...patch }));

  function toggleServico(id) {
    const ids = form.servicosIds || [];
    set({ servicosIds: ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id] });
  }

  function addHorario() {
    if (!newH || (form.horarios || []).includes(newH)) return;
    set({ horarios: [...(form.horarios || []), newH].sort() });
    setNewH("");
  }

  function removeHorario(h) {
    set({ horarios: (form.horarios || []).filter(x => x !== h) });
  }

  return (
    <div
      className="fi"
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.88)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200, padding: 20 }}
    >
      <div
        className="fu"
        style={{ background: "#12121c", borderRadius: 20, padding: 28, width: "100%", maxWidth: 520, border: "1px solid rgba(255,255,255,0.1)", maxHeight: "92vh", overflowY: "auto" }}
      >
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
          <div className="serif" style={{ fontSize: 20, fontWeight: 700, color: "#e8e4dc" }}>
            {form.id ? "Editar atendente" : "Novo atendente"}
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.3)", padding: 4 }}>
            <Icon d={ic.x} size={18} s="currentColor" />
          </button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

          {/* Foto */}
          <Field label="FOTO">
            <ServicePhotoUpload foto={form.foto} onChange={foto => set({ foto })} accent={accent} />
          </Field>

          {/* Dados básicos */}
          <Field label="NOME">
            <input value={form.nome} onChange={e => set({ nome: e.target.value })} placeholder="Ex: Carlos" />
          </Field>
          <Field label="WHATSAPP (com código do país)">
            <input value={form.whatsapp} onChange={e => set({ whatsapp: e.target.value })} placeholder="5511999999999" />
          </Field>
          <Field label="DESCRIÇÃO (opcional)">
            <input value={form.descricao} onChange={e => set({ descricao: e.target.value })} placeholder="Ex: Especialista em cortes modernos" />
          </Field>

          {/* Serviços que este atendente realiza */}
          <div>
            <div style={{ fontSize: 10, fontWeight: 600, color: "rgba(255,255,255,0.3)", letterSpacing: "0.1em", marginBottom: 8 }}>
              SERVIÇOS QUE REALIZA
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {servicos.map(s => {
                const checked = (form.servicosIds || []).includes(s.id);
                return (
                  <button
                    key={s.id}
                    onClick={() => toggleServico(s.id)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      background: checked ? `${accent}12` : "rgba(255,255,255,0.03)",
                      border: `1px solid ${checked ? accent : "rgba(255,255,255,0.1)"}`,
                      borderRadius: 9,
                      padding: "10px 14px",
                      textAlign: "left",
                      transition: "all 0.15s",
                    }}
                  >
                    {/* Checkbox visual */}
                    <div style={{ width: 18, height: 18, borderRadius: 5, border: `2px solid ${checked ? accent : "rgba(255,255,255,0.2)"}`, background: checked ? accent : "transparent", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      {checked && <Icon d={ic.check} size={11} s="#08080f" sw={3} />}
                    </div>
                    <span style={{ color: "#e8e4dc", fontSize: 14 }}>{s.nome}</span>
                    <span style={{ color: accent, fontSize: 13, marginLeft: "auto" }}>R$ {fmtPrice(s.preco)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Toggle: grade própria de horários */}
          <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, padding: "14px 16px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: form.horariosProprios ? 14 : 0 }}>
              <div>
                <div style={{ fontWeight: 600, color: "#e8e4dc", fontSize: 13, marginBottom: 2 }}>
                  Grade de horários própria
                </div>
                <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)" }}>
                  Se desativado, usa os horários gerais do estabelecimento
                </div>
              </div>
              <button
                onClick={() => set({ horariosProprios: !form.horariosProprios })}
                style={{
                  width: 48, height: 26, borderRadius: 13,
                  border: "none", flexShrink: 0, cursor: "pointer",
                  background: form.horariosProprios ? accent : "rgba(255,255,255,0.1)",
                  position: "relative", transition: "background 0.25s",
                }}
              >
                <div style={{ width: 18, height: 18, borderRadius: "50%", background: "white", position: "absolute", top: 4, left: form.horariosProprios ? 26 : 4, transition: "left 0.25s" }} />
              </button>
            </div>

            {/* Lista de horários próprios */}
            {form.horariosProprios && (
              <div>
                <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
                  <input type="time" value={newH} onChange={e => setNewH(e.target.value)} style={{ maxWidth: 140 }} />
                  <SmallBtn accent={accent} onClick={addHorario}>Adicionar</SmallBtn>
                </div>
                {(form.horarios || []).length === 0 ? (
                  <div style={{ fontSize: 12, color: "rgba(255,255,255,0.2)" }}>Nenhum horário adicionado.</div>
                ) : (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {(form.horarios || []).map(h => (
                      <div key={h} style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, padding: "6px 10px", display: "flex", alignItems: "center", gap: 6 }}>
                        <span style={{ fontSize: 13, color: "#e8e4dc" }}>{h}</span>
                        <button onClick={() => removeHorario(h)} style={{ background: "none", border: "none", color: "#ef4444", fontSize: 16, lineHeight: 1, padding: 0 }}>×</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Ações */}
        <div style={{ display: "flex", gap: 8, marginTop: 22 }}>
          <button
            onClick={onClose}
            style={{ flex: 1, padding: "12px", background: "transparent", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, color: "rgba(255,255,255,0.4)", fontWeight: 500 }}
          >
            Cancelar
          </button>
          <button
            onClick={() => { if (!form.nome.trim()) { alert("Preencha o nome"); return; } onSave(form); }}
            style={{ flex: 2, padding: "12px", background: accent, border: "none", borderRadius: 10, color: "#08080f", fontWeight: 700, fontSize: 15 }}
          >
            Salvar atendente
          </button>
        </div>
      </div>
    </div>
  );
}
