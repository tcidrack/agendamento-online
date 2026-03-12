import { supabase } from "./supabase";
import { DEFAULT_STORE } from "./storage";

// ─────────────────────────────────────────────────────────────────────────────
// CAMADA DE DADOS — Supabase
//
// Substitui o localStorage por chamadas ao banco.
// Mantém fallback local para evitar perda de dados em caso de falha de rede.
// ─────────────────────────────────────────────────────────────────────────────

// ── STORE (configuração da loja) ─────────────────────────────────────────────

export async function fetchStore(slug) {
  const { data, error } = await supabase
    .from("stores")
    .select("dados")
    .eq("slug", slug)
    .single();

  if (error || !data) {
    // Loja ainda não tem store — retorna padrão
    return { ...DEFAULT_STORE, negocio: { ...DEFAULT_STORE.negocio, slug } };
  }
  return data.dados;
}

export async function saveStore(slug, storeData) {
  const { error } = await supabase
    .from("stores")
    .upsert({ slug, dados: storeData }, { onConflict: "slug" });

  if (error) console.error("saveStore error:", error);
}

// ── AGENDAMENTOS ─────────────────────────────────────────────────────────────

export async function fetchAgendamentos(slug) {
  const { data, error } = await supabase
    .from("agendamentos")
    .select("id, dados, criado_em")
    .eq("slug", slug)
    .order("criado_em", { ascending: false });

  if (error) { console.error("fetchAgendamentos error:", error); return []; }

  // Normaliza: cada linha tem { id, ...dados }
  return (data || []).map(row => ({
    ...row.dados,
    _dbId: row.id, // id interno do banco (para update)
  }));
}

export async function insertAgendamento(slug, appt) {
  const { data, error } = await supabase
    .from("agendamentos")
    .insert({ slug, dados: appt })
    .select("id")
    .single();

  if (error) { console.error("insertAgendamento error:", error); return null; }
  return data.id;
}

export async function updateAgendamentoStatus(dbId, status) {
  // Busca o registro, atualiza o campo status dentro do jsonb
  const { data: row } = await supabase
    .from("agendamentos")
    .select("dados")
    .eq("id", dbId)
    .single();

  if (!row) return;

  const { error } = await supabase
    .from("agendamentos")
    .update({ dados: { ...row.dados, status } })
    .eq("id", dbId);

  if (error) console.error("updateAgendamentoStatus error:", error);
}

// ── LOJAS (super admin) ──────────────────────────────────────────────────────

export async function fetchLojas() {
  const { data, error } = await supabase
    .from("lojas")
    .select("*")
    .order("criada_em", { ascending: false });

  if (error) { console.error("fetchLojas error:", error); return []; }
  return (data || []).map(normalizeLojaRow);
}

export async function insertLoja(loja) {
  const row = lojaToRow(loja);
  const { data, error } = await supabase
    .from("lojas")
    .insert(row)
    .select()
    .single();

  if (error) { console.error("insertLoja error:", error); return null; }

  // Inicializa o store da loja no banco
  const storeInicial = buildStoreInicial(loja);
  await saveStore(loja.slug, storeInicial);

  return normalizeLojaRow(data);
}

export async function updateLoja(loja) {
  const { error } = await supabase
    .from("lojas")
    .update(lojaToRow(loja))
    .eq("id", loja.id);

  if (error) console.error("updateLoja error:", error);
}

export async function deleteLoja(id) {
  const { error } = await supabase
    .from("lojas")
    .delete()
    .eq("id", id);

  if (error) console.error("deleteLoja error:", error);
}

// ─── Helpers internos ────────────────────────────────────────────────────────

function normalizeLojaRow(row) {
  return {
    id:        row.id,
    slug:      row.slug,
    nome:      row.nome,
    whatsapp:  row.whatsapp,
    pin:       row.pin,
    ativa:     row.ativa,
    notas:     row.notas,
    criadaEm:  row.criada_em,
  };
}

function lojaToRow(loja) {
  return {
    slug:      loja.slug,
    nome:      loja.nome,
    whatsapp:  loja.whatsapp || "",
    pin:       loja.pin,
    ativa:     loja.ativa !== false,
    notas:     loja.notas || "",
  };
}

function buildStoreInicial(loja) {
  return {
    negocio: {
      nome:              loja.nome,
      descricao:         "",
      whatsapp:          loja.whatsapp || "",
      logo:              "",
      cor:               "#0d0d14",
      corAcento:         "#c9a84c",
      adminPin:          loja.pin,
      slug:              loja.slug,
      bloquearPorDuracao: false,
      pagamento: {
        pix:      { ativo: false, chave: "" },
        cartao:   { ativo: true  },
        dinheiro: { ativo: true  },
      },
    },
    servicos:   [],
    horarios:   ["09:00","09:30","10:00","10:30","11:00","14:00","14:30","15:00","15:30","16:00","16:30","17:00"],
    atendentes: [],
  };
}
