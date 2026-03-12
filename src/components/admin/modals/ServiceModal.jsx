import { useState } from "react";
import Icon from "../../ui/Icon";
import { Field } from "../../ui/Typography";
import { ServicePhotoUpload } from "../../ui/Upload";
import ic from "../../../utils/icons";
import { fmtPrice } from "../../../utils/helpers";

// ─────────────────────────────────────────────────────────────────────────────
// MODAL DE SERVIÇO (criar / editar)
// ─────────────────────────────────────────────────────────────────────────────

export default function ServiceModal({ svc, onSave, onClose, accent }) {
  const [form, setForm] = useState(svc);
  const set = patch => setForm(f => ({ ...f, ...patch }));

  return (
    <div
      className="fi"
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.88)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200, padding: 20 }}
    >
      <div
        className="fu"
        style={{ background: "#12121c", borderRadius: 20, padding: 28, width: "100%", maxWidth: 480, border: "1px solid rgba(255,255,255,0.1)", maxHeight: "90vh", overflowY: "auto" }}
      >
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
          <div className="serif" style={{ fontSize: 20, fontWeight: 700, color: "#e8e4dc" }}>
            {form.id ? "Editar serviço" : "Novo serviço"}
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.3)", padding: 4 }}>
            <Icon d={ic.x} size={18} s="currentColor" />
          </button>
        </div>

        {/* Campos */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <Field label="FOTO">
            <ServicePhotoUpload foto={form.foto} onChange={foto => set({ foto })} accent={accent} />
          </Field>
          <Field label="NOME">
            <input value={form.nome} onChange={e => set({ nome: e.target.value })} placeholder="Ex: Corte masculino" />
          </Field>
          <Field label="DESCRIÇÃO">
            <input value={form.descricao} onChange={e => set({ descricao: e.target.value })} placeholder="Breve descrição" />
          </Field>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <Field label="PREÇO (R$)">
              <input type="number" min="0" step="0.01" value={form.preco} onChange={e => set({ preco: e.target.value })} placeholder="50,00" />
            </Field>
            <Field label="DURAÇÃO (min)">
              <input type="number" value={form.duracao} onChange={e => set({ duracao: e.target.value })} placeholder="30" />
            </Field>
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
            Salvar
          </button>
        </div>
      </div>
    </div>
  );
}
