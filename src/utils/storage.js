// ─────────────────────────────────────────────────────────────────────────────
// MULTI-TENANT STORAGE
// Cada tenant tem sua própria chave: agendafacil_store_{slug}
// Em produção, o slug viria da URL path ou subdomínio.
// Aqui simulamos via query param ?loja=xxx
// ─────────────────────────────────────────────────────────────────────────────

export function getTenantSlug() {
  if (typeof window !== "undefined") {
    const p = new URLSearchParams(window.location.search);
    return p.get("loja") || "demo";
  }
  return "demo";
}

export function isAdminRoute() {
  if (typeof window !== "undefined") {
    return window.location.hash === "#/admin";
  }
  return false;
}

export const TENANT_SLUG = getTenantSlug();
export const STORE_KEY   = `agendafacil_store_${TENANT_SLUG}`;
export const APPTS_KEY   = `agendafacil_appts_${TENANT_SLUG}`;
export const CP_KEY      = `agendafacil_cp_${TENANT_SLUG}`;

// ─── Dados padrão (primeira vez que a loja abre) ────────────────────────────

export const DEFAULT_STORE = {
  negocio: {
    nome: "Barbearia Studio",
    descricao: "Cortes modernos & estilo autêntico",
    whatsapp: "5511999999999",
    logo: "",
    cor: "#0d0d14",
    corAcento: "#c9a84c",
    adminPin: "1234",
    slug: TENANT_SLUG,
    bloquearPorDuracao: false,
    pagamento: {
      pix:      { ativo: true,  chave: "" },
      cartao:   { ativo: true  },
      dinheiro: { ativo: true  },
    },
  },
  servicos: [
    { id: 1, nome: "Corte Masculino",  preco: 45, duracao: 30, foto: "", descricao: "Corte moderno e personalizado"   },
    { id: 2, nome: "Barba Completa",   preco: 35, duracao: 25, foto: "", descricao: "Aparagem e modelagem de barba"   },
    { id: 3, nome: "Corte + Barba",    preco: 70, duracao: 50, foto: "", descricao: "Combo completo com desconto"     },
  ],
  horarios: [
    "09:00","09:30","10:00","10:30","11:00",
    "14:00","14:30","15:00","15:30","16:00","16:30","17:00",
  ],
  // Cada atendente: { id, nome, whatsapp, descricao, foto, servicosIds[], horariosProprios, horarios[] }
  atendentes: [],

  // Configuração de pagamento do estabelecimento
  // formas: array de { id, tipo: "pix"|"cartao"|"dinheiro", label, ativo }
  // chavePix: string com a chave PIX do estabelecimento
  pagamento: {
    formas: [
      { id: "pix",     tipo: "pix",     label: "PIX",                      ativo: true  },
      { id: "cartao",  tipo: "cartao",  label: "Cartão de crédito/débito",  ativo: true  },
      { id: "dinheiro",tipo: "dinheiro",label: "Dinheiro",                  ativo: true  },
    ],
    chavePix: "",
  },
};

// ─── CRUD localStorage ───────────────────────────────────────────────────────

export function loadStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    return raw ? JSON.parse(raw) : DEFAULT_STORE;
  } catch {
    return DEFAULT_STORE;
  }
}

export function saveStoreLS(data) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(data)); } catch {}
}

export function loadAppts() {
  try {
    const raw = localStorage.getItem(APPTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveApptsLS(data) {
  try { localStorage.setItem(APPTS_KEY, JSON.stringify(data)); } catch {}
}
