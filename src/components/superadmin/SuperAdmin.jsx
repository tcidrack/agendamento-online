import { useState, useEffect } from "react";
import Icon from "../ui/Icon";
import ic from "../../utils/icons";
import { fetchLojas, insertLoja, updateLoja, deleteLoja } from "../../utils/db";

// ─────────────────────────────────────────────────────────────────────────────
// SUPER ADMIN — Painel mestre do SaaS AgendamentoOnline
//
// Acesso: seusite.com/super-admin
// Senha master: SUPER_PASSWORD abaixo (troque quando quiser)
// Dados: Supabase (tabela lojas)
// ─────────────────────────────────────────────────────────────────────────────

const SUPER_PASSWORD = process.env.REACT_APP_SUPER_PASSWORD;

// ─── Helpers ─────────────────────────────────────────────────────────────────

function slugify(str) {
  return str
    .toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function baseUrl() {
  return `${window.location.protocol}//${window.location.host}`;
}

function linkCliente(slug) { return `${baseUrl()}/?loja=${slug}`; }
function linkAdmin(slug)   { return `${baseUrl()}/?loja=${slug}#/admin`; }

function fmtDate(iso) {
  return new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
}

// ─────────────────────────────────────────────────────────────────────────────
// ROOT
// ─────────────────────────────────────────────────────────────────────────────

export default function SuperAdmin() {
  const [authed, setAuthed] = useState(
    () => sessionStorage.getItem("sa_auth") === "1"
  );

  function handleLogin() {
    sessionStorage.setItem("sa_auth", "1");
    setAuthed(true);
  }
  function handleLogout() {
    sessionStorage.removeItem("sa_auth");
    setAuthed(false);
  }

  return (
    <div style={{ minHeight: "100vh", background: "#08080f", fontFamily: "'Outfit', sans-serif", color: "#e8e4dc" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;600;700&family=Outfit:wght@300;400;500;600;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Outfit', sans-serif; background: #08080f; -webkit-font-smoothing: antialiased; }
        .serif { font-family: 'Cormorant Garamond', Georgia, serif; }
        input, textarea { outline: none; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.1); color: #e8e4dc; border-radius: 10px; padding: 11px 15px; font-family: 'Outfit', sans-serif; font-size: 14px; width: 100%; transition: border-color 0.2s; }
        input:focus { border-color: #6366f1; background: rgba(255,255,255,0.07); }
        button { cursor: pointer; font-family: 'Outfit', sans-serif; transition: opacity 0.15s, transform 0.15s; }
        button:active { transform: scale(0.97); }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
        .fu { animation: fadeUp 0.35s ease both; }
      `}</style>
      {authed
        ? <SuperDashboard onLogout={handleLogout} />
        : <SuperLogin onLogin={handleLogin} />
      }
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// LOGIN
// ─────────────────────────────────────────────────────────────────────────────

function SuperLogin({ onLogin }) {
  const [pwd, setPwd] = useState("");
  const [err, setErr] = useState(false);

  function tryLogin() {
    if (pwd === SUPER_PASSWORD) {
      onLogin();
    } else {
      setErr(true);
      setPwd("");
      setTimeout(() => setErr(false), 1500);
    }
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div className="fu" style={{
        width: "100%", maxWidth: 380,
        background: "rgba(255,255,255,0.03)",
        border: `1px solid ${err ? "#ef444466" : "rgba(99,102,241,0.2)"}`,
        borderRadius: 20, padding: 40, textAlign: "center",
        transition: "border-color 0.3s",
      }}>
        {/* Ícone */}
        <div style={{ width: 58, height: 58, borderRadius: "50%", background: "rgba(99,102,241,0.12)", border: "2px solid rgba(99,102,241,0.3)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 22px" }}>
          <Icon d={ic.lock} size={24} s="#6366f1" />
        </div>

        <div className="serif" style={{ fontSize: 28, fontWeight: 700, color: "#e8e4dc", marginBottom: 4 }}>
          AgendamentoOnline
        </div>
        <div style={{ fontSize: 13, color: "rgba(255,255,255,0.3)", marginBottom: 30, letterSpacing: "0.06em" }}>
          PAINEL MASTER
        </div>

        <input
          type="password"
          placeholder="Senha master"
          value={pwd}
          onChange={e => setPwd(e.target.value)}
          onKeyDown={e => e.key === "Enter" && tryLogin()}
          style={{
            textAlign: "center", letterSpacing: "0.2em", fontSize: 16,
            marginBottom: 10,
            border: `1px solid ${err ? "#ef4444" : "rgba(255,255,255,0.1)"}`,
          }}
        />
        {err && (
          <div style={{ fontSize: 12, color: "#ef4444", marginBottom: 10 }}>Senha incorreta</div>
        )}

        <button
          onClick={tryLogin}
          style={{
            width: "100%", padding: "14px", background: "#6366f1",
            border: "none", borderRadius: 12, color: "white",
            fontWeight: 700, fontSize: 15, marginTop: 4,
          }}
        >
          Entrar
        </button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// DASHBOARD
// ─────────────────────────────────────────────────────────────────────────────

function SuperDashboard({ onLogout }) {
  const [lojas, setLojas]        = useState([]);
  const [loadingLojas, setLoadingLojas] = useState(true);
  const [modal, setModal]        = useState(null);
  const [copiado, setCopiado]    = useState("");
  const [busca, setBusca]        = useState("");
  const [expandida, setExpandida] = useState(null);

  // Carrega lojas do Supabase
  useEffect(() => {
    fetchLojas().then(data => {
      setLojas(data);
      setLoadingLojas(false);
    });
  }, []);

  async function criarLoja(dados) {
    const nova = await insertLoja(dados);
    if (nova) setLojas(prev => [nova, ...prev]);
    setModal(null);
  }

  async function atualizarLoja(dados) {
    await updateLoja(dados);
    setLojas(prev => prev.map(l => l.id === dados.id ? { ...l, ...dados } : l));
    setModal(null);
  }

  async function toggleAtiva(loja) {
    const atualizada = { ...loja, ativa: !loja.ativa };
    await updateLoja(atualizada);
    setLojas(prev => prev.map(l => l.id === loja.id ? atualizada : l));
  }

  async function handleDeletar(id) {
    if (!window.confirm("Remover esta loja? Os agendamentos e configurações dela serão apagados.")) return;
    await deleteLoja(id);
    setLojas(prev => prev.filter(l => l.id !== id));
  }

  function copiar(texto, id) {
    navigator.clipboard.writeText(texto).then(() => {
      setCopiado(id);
      setTimeout(() => setCopiado(""), 2000);
    });
  }

  const lojasFiltradas = lojas.filter(l =>
    l.nome.toLowerCase().includes(busca.toLowerCase()) ||
    l.slug.toLowerCase().includes(busca.toLowerCase())
  );

  const ativas   = lojas.filter(l => l.ativa).length;
  const inativas = lojas.filter(l => !l.ativa).length;

  return (
    <div>
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <header style={{
        background: "rgba(99,102,241,0.06)",
        borderBottom: "1px solid rgba(99,102,241,0.2)",
        padding: "16px 28px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <div>
          <div className="serif" style={{ fontSize: 22, fontWeight: 700, color: "#e8e4dc" }}>
            AgendamentoOnline
          </div>
          <div style={{ fontSize: 11, color: "rgba(99,102,241,0.8)", letterSpacing: "0.1em", marginTop: 1 }}>
            PAINEL MASTER
          </div>
        </div>
        <button
          onClick={onLogout}
          style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, padding: "8px 16px", color: "rgba(255,255,255,0.4)", fontSize: 13 }}
        >
          Sair
        </button>
      </header>

      <div style={{ maxWidth: 860, margin: "0 auto", padding: "32px 24px 80px" }}>

        {/* ── Stats ──────────────────────────────────────────────────────────── */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: 32 }}>
          {[
            { label: "Total de lojas", val: lojas.length,  cor: "#6366f1" },
            { label: "Ativas",         val: ativas,         cor: "#22c55e" },
            { label: "Inativas",       val: inativas,       cor: "#ef4444" },
          ].map(s => (
            <div key={s.label} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: "18px 20px" }}>
              <div className="serif" style={{ fontSize: 32, fontWeight: 700, color: s.cor }}>{s.val}</div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", letterSpacing: "0.07em", marginTop: 2 }}>{s.label.toUpperCase()}</div>
            </div>
          ))}
        </div>

        {/* ── Toolbar ────────────────────────────────────────────────────────── */}
        <div style={{ display: "flex", gap: 10, marginBottom: 20 }}>
          <input
            placeholder="Buscar por nome ou slug..."
            value={busca}
            onChange={e => setBusca(e.target.value)}
            style={{ flex: 1 }}
          />
          <button
            onClick={() => setModal("nova")}
            style={{
              background: "#6366f1", border: "none", borderRadius: 10,
              padding: "11px 20px", color: "white", fontWeight: 700, fontSize: 14,
              display: "flex", alignItems: "center", gap: 8, whiteSpace: "nowrap",
            }}
          >
            <Icon d={ic.plus} size={16} s="white" />
            Nova loja
          </button>
        </div>

        {/* ── Lista de lojas ─────────────────────────────────────────────────── */}
        {lojasFiltradas.length === 0 ? (
          <div style={{ textAlign: "center", color: "rgba(255,255,255,0.2)", padding: "60px 0", fontSize: 14 }}>
            {lojas.length === 0
              ? "Nenhuma loja cadastrada ainda. Clique em \"Nova loja\" para começar."
              : "Nenhuma loja encontrada para essa busca."
            }
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {lojasFiltradas.map((loja, i) => (
              <LojaCard
                key={loja.id}
                loja={loja}
                delay={i * 0.04}
                expandida={expandida === loja.id}
                onExpand={() => setExpandida(expandida === loja.id ? null : loja.id)}
                copiado={copiado}
                onCopiar={copiar}
                onEditar={() => setModal(loja)}
                onToggleAtiva={() => toggleAtiva(loja)}
                onDeletar={() => handleDeletar(loja.id)}
              />
            ))}
          </div>
        )}
      </div>

      {/* ── Modal Nova / Editar ────────────────────────────────────────────── */}
      {modal !== null && (
        <LojaModal
          loja={modal === "nova" ? null : modal}
          onSave={modal === "nova" ? criarLoja : atualizarLoja}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CARD DE LOJA
// ─────────────────────────────────────────────────────────────────────────────

function LojaCard({ loja, delay, expandida, onExpand, copiado, onCopiar, onEditar, onToggleAtiva, onDeletar }) {
  const cor = loja.ativa ? "#22c55e" : "#ef4444";

  return (
    <div
      className="fu"
      style={{
        background: "rgba(255,255,255,0.03)",
        border: `1px solid ${expandida ? "rgba(99,102,241,0.3)" : "rgba(255,255,255,0.08)"}`,
        borderRadius: 14,
        overflow: "hidden",
        animationDelay: `${delay}s`,
        transition: "border-color 0.2s",
      }}
    >
      {/* Linha principal */}
      <div style={{ display: "flex", alignItems: "center", padding: "16px 18px", gap: 14 }}>

        {/* Avatar */}
        <div style={{ width: 44, height: 44, borderRadius: 12, background: "rgba(99,102,241,0.12)", border: "1px solid rgba(99,102,241,0.25)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <Icon d={ic.scissors} size={20} s="#6366f1" />
        </div>

        {/* Info */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
            <span style={{ fontWeight: 600, color: "#e8e4dc", fontSize: 15 }}>{loja.nome}</span>
            <span style={{ fontSize: 10, fontWeight: 600, color: cor, background: `${cor}18`, border: `1px solid ${cor}44`, borderRadius: 20, padding: "2px 8px", letterSpacing: "0.04em" }}>
              {loja.ativa ? "ATIVA" : "INATIVA"}
            </span>
          </div>
          <div style={{ fontSize: 12, color: "rgba(255,255,255,0.3)", display: "flex", gap: 14, flexWrap: "wrap" }}>
            <span>/{loja.slug}</span>
            <span>PIN: {loja.pin}</span>
            <span>Criada em {fmtDate(loja.criadaEm)}</span>
          </div>
        </div>

        {/* Ações */}
        <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
          <button
            onClick={onExpand}
            title="Ver links"
            style={{ background: expandida ? "rgba(99,102,241,0.2)" : "rgba(255,255,255,0.04)", border: `1px solid ${expandida ? "rgba(99,102,241,0.4)" : "rgba(255,255,255,0.1)"}`, borderRadius: 8, padding: "8px 10px", color: expandida ? "#6366f1" : "rgba(255,255,255,0.4)" }}
          >
            <Icon d={ic.wa} size={15} s="currentColor" />
          </button>
          <button
            onClick={onEditar}
            title="Editar"
            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, padding: "8px 10px", color: "rgba(255,255,255,0.4)" }}
          >
            <Icon d={ic.edit} size={15} s="currentColor" />
          </button>
          <button
            onClick={onToggleAtiva}
            title={loja.ativa ? "Desativar" : "Ativar"}
            style={{ background: loja.ativa ? "rgba(239,68,68,0.08)" : "rgba(34,197,94,0.08)", border: `1px solid ${loja.ativa ? "rgba(239,68,68,0.25)" : "rgba(34,197,94,0.25)"}`, borderRadius: 8, padding: "8px 10px", color: loja.ativa ? "#ef4444" : "#22c55e" }}
          >
            <Icon d={loja.ativa ? ic.cancel : ic.check} size={15} s="currentColor" />
          </button>
          <button
            onClick={onDeletar}
            title="Remover"
            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, padding: "8px 10px", color: "rgba(239,68,68,0.5)" }}
          >
            <Icon d={ic.trash} size={15} s="currentColor" />
          </button>
        </div>
      </div>

      {/* Links expansíveis */}
      {expandida && (
        <div className="fu" style={{ borderTop: "1px solid rgba(255,255,255,0.06)", padding: "16px 18px", background: "rgba(99,102,241,0.04)" }}>
          <div style={{ fontSize: 10, color: "rgba(99,102,241,0.7)", letterSpacing: "0.1em", marginBottom: 14, fontWeight: 600 }}>
            LINKS PARA ENVIAR AO CLIENTE
          </div>

          {[
            { label: "Site do cliente", url: linkCliente(loja.slug), cor: "#22c55e",  id: `cli-${loja.id}` },
            { label: "Painel admin",    url: linkAdmin(loja.slug),   cor: "#f59e0b",  id: `adm-${loja.id}` },
          ].map(item => (
            <div key={item.id} style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)", marginBottom: 5 }}>{item.label.toUpperCase()}</div>
              <div style={{ display: "flex", gap: 8 }}>
                <div style={{ flex: 1, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 8, padding: "9px 14px", fontSize: 12, color: item.cor, fontFamily: "monospace", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {item.url}
                </div>
                <button
                  onClick={() => onCopiar(item.url, item.id)}
                  style={{
                    padding: "9px 14px", borderRadius: 8, fontWeight: 600, fontSize: 12,
                    border: `1px solid ${copiado === item.id ? item.cor : "rgba(255,255,255,0.12)"}`,
                    background: copiado === item.id ? `${item.cor}18` : "rgba(255,255,255,0.04)",
                    color: copiado === item.id ? item.cor : "rgba(255,255,255,0.4)",
                    display: "flex", alignItems: "center", gap: 5, whiteSpace: "nowrap",
                    transition: "all 0.2s",
                  }}
                >
                  <Icon d={copiado === item.id ? ic.check : ["M8 17.929H6c-1.105 0-2-.895-2-2V5c0-1.105.895-2 2-2h8c1.105 0 2 .895 2 2v1", "M11 21h8c1.105 0 2-.895 2-2V9c0-1.105-.895-2-2-2h-8c-1.105 0-2 .895-2 2v10c0 1.105.895 2 2 2z"]} size={13} s="currentColor" />
                  {copiado === item.id ? "Copiado!" : "Copiar"}
                </button>
              </div>
            </div>
          ))}

          {/* Resumo para copiar de uma vez */}
          <button
            onClick={() => onCopiar(
              `🗓️ *AgendamentoOnline — Seus dados de acesso*\n\n` +
              `📋 *Estabelecimento:* ${loja.nome}\n\n` +
              `🌐 *Site de agendamentos:*\n${linkCliente(loja.slug)}\n\n` +
              `🔐 *Painel administrativo:*\n${linkAdmin(loja.slug)}\n` +
              `🔑 *PIN inicial:* ${loja.pin}\n\n` +
              `_Acesse o painel, vá em Config e troque seu PIN assim que possível._`,
              `msg-${loja.id}`
            )}
            style={{
              width: "100%", marginTop: 6, padding: "11px",
              background: copiado === `msg-${loja.id}` ? "rgba(99,102,241,0.2)" : "rgba(99,102,241,0.08)",
              border: `1px solid ${copiado === `msg-${loja.id}` ? "#6366f1" : "rgba(99,102,241,0.2)"}`,
              borderRadius: 9, color: copiado === `msg-${loja.id}` ? "#6366f1" : "rgba(99,102,241,0.7)",
              fontSize: 13, fontWeight: 600,
              display: "flex", alignItems: "center", justifyContent: "center", gap: 7,
              transition: "all 0.2s",
            }}
          >
            <Icon d={ic.wa} size={14} s="currentColor" />
            {copiado === `msg-${loja.id}` ? "Mensagem copiada!" : "Copiar mensagem completa para WhatsApp"}
          </button>

          {loja.notas && (
            <div style={{ marginTop: 12, fontSize: 12, color: "rgba(255,255,255,0.3)", background: "rgba(255,255,255,0.02)", borderRadius: 8, padding: "8px 12px", border: "1px solid rgba(255,255,255,0.06)" }}>
              📝 {loja.notas}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MODAL NOVA LOJA / EDITAR
// ─────────────────────────────────────────────────────────────────────────────

function LojaModal({ loja, onSave, onClose }) {
  const editando = !!loja;
  const [form, setForm] = useState({
    id:        loja?.id        || null,
    nome:      loja?.nome      || "",
    slug:      loja?.slug      || "",
    whatsapp:  loja?.whatsapp  || "",
    pin:       loja?.pin       || "1234",
    notas:     loja?.notas     || "",
    slugManual: false,
  });
  const set = patch => setForm(f => ({ ...f, ...patch }));

  // Auto-gera slug a partir do nome (se não foi editado manualmente)
  useEffect(() => {
    if (!form.slugManual && form.nome) {
      set({ slug: slugify(form.nome) });
    }
  }, [form.nome]);

  function salvar() {
    if (!form.nome.trim())     { alert("Preencha o nome da loja"); return; }
    if (!form.slug.trim())     { alert("Preencha o slug");         return; }
    if (!form.pin.trim())      { alert("Defina um PIN");           return; }
    if (form.pin.length < 4)   { alert("PIN mínimo 4 dígitos");    return; }
    onSave(form);
  }

  return (
    <div className="fi" style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.88)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200, padding: 20 }}>
      <div className="fu" style={{ background: "#12121c", borderRadius: 20, padding: 30, width: "100%", maxWidth: 480, border: "1px solid rgba(99,102,241,0.25)", maxHeight: "90vh", overflowY: "auto" }}>

        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <div className="serif" style={{ fontSize: 20, fontWeight: 700, color: "#e8e4dc" }}>
            {editando ? "Editar loja" : "Nova loja"}
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.3)", padding: 4 }}>
            <Icon d={ic.x} size={18} s="currentColor" />
          </button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>

          {/* Nome */}
          <div>
            <div style={{ fontSize: 10, color: "rgba(255,255,255,0.3)", letterSpacing: "0.1em", marginBottom: 6 }}>NOME DO ESTABELECIMENTO</div>
            <input
              value={form.nome}
              onChange={e => set({ nome: e.target.value })}
              placeholder="Ex: Barbearia Silva"
            />
          </div>

          {/* Slug */}
          <div>
            <div style={{ fontSize: 10, color: "rgba(255,255,255,0.3)", letterSpacing: "0.1em", marginBottom: 6 }}>SLUG (identificador único)</div>
            <input
              value={form.slug}
              onChange={e => set({ slug: slugify(e.target.value), slugManual: true })}
              placeholder="barbearia-silva"
              disabled={editando}
              style={{ opacity: editando ? 0.5 : 1 }}
            />
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.2)", marginTop: 5 }}>
              URL: {`${baseUrl()}/?loja=${form.slug || "..."}`}
            </div>
          </div>

          {/* WhatsApp */}
          <div>
            <div style={{ fontSize: 10, color: "rgba(255,255,255,0.3)", letterSpacing: "0.1em", marginBottom: 6 }}>WHATSAPP (com código do país)</div>
            <input
              value={form.whatsapp}
              onChange={e => set({ whatsapp: e.target.value })}
              placeholder="5585999999999"
            />
          </div>

          {/* PIN */}
          <div>
            <div style={{ fontSize: 10, color: "rgba(255,255,255,0.3)", letterSpacing: "0.1em", marginBottom: 6 }}>PIN INICIAL DO ADMIN</div>
            <input
              value={form.pin}
              onChange={e => set({ pin: e.target.value })}
              placeholder="1234"
              maxLength={10}
            />
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.2)", marginTop: 5 }}>
              O dono pode trocar o PIN depois em Config.
            </div>
          </div>

          {/* Notas internas */}
          <div>
            <div style={{ fontSize: 10, color: "rgba(255,255,255,0.3)", letterSpacing: "0.1em", marginBottom: 6 }}>NOTAS INTERNAS (opcional)</div>
            <input
              value={form.notas}
              onChange={e => set({ notas: e.target.value })}
              placeholder="Ex: Cliente indicado por João, plano mensal"
            />
          </div>
        </div>

        {/* Ações */}
        <div style={{ display: "flex", gap: 8, marginTop: 24 }}>
          <button
            onClick={onClose}
            style={{ flex: 1, padding: "12px", background: "transparent", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, color: "rgba(255,255,255,0.4)", fontWeight: 500 }}
          >
            Cancelar
          </button>
          <button
            onClick={salvar}
            style={{ flex: 2, padding: "12px", background: "#6366f1", border: "none", borderRadius: 10, color: "white", fontWeight: 700, fontSize: 15 }}
          >
            {editando ? "Salvar alterações" : "Criar loja"}
          </button>
        </div>
      </div>
    </div>
  );
}
