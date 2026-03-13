// ─────────────────────────────────────────────────────────────────────────────
// HELPERS DE DATA / HORA / PREÇO
// ─────────────────────────────────────────────────────────────────────────────

/** Retorna a data de hoje no formato "YYYY-MM-DD" (fuso local) */
export function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Formata "YYYY-MM-DD" → "DD/MM/YYYY" */
export function fmtDate(iso) {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

/** Formata número como preço pt-BR: 45 → "45,00" */
export function fmtPrice(val) {
  return Number(val).toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/** Retorna hora atual como "HH:MM" (fuso local) */
export function nowTimeStr() {
  const n = new Date();
  return `${String(n.getHours()).padStart(2, "0")}:${String(n.getMinutes()).padStart(2, "0")}`;
}

/** Retorna true se o slot "HH:MM" já passou (somente para hoje) */
export function isSlotPast(dateStr, slotTime) {
  if (dateStr !== todayStr()) return false;
  return slotTime <= nowTimeStr();
}

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS DE FATURAMENTO
// ─────────────────────────────────────────────────────────────────────────────

/** "YYYY-MM-DD" do último domingo (fuso local) */
export function startOfWeek() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - d.getDay());
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** "YYYY-MM-DD" do primeiro dia do mês atual (fuso local) */
export function startOfMonth() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
}

/** Soma os preços dos agendamentos não cancelados a partir de fromDate */
export function calcRevenue(appts, slug, fromDate) {
  return appts
    .filter(a => a.slug === slug && a.status !== "cancelado" && a.data >= fromDate)
    .reduce((sum, a) => sum + parseFloat(a.servico?.preco || 0), 0);
}

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS DE BLOQUEIO DE HORÁRIOS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Dado um horário de início e duração em minutos, retorna todos os slots
 * da grade que seriam ocupados (inclusive o slot inicial).
 */
export function getSlotsOccupiedByDuration(startTime, durationMin, allSlots) {
  const [sh, sm] = startTime.split(":").map(Number);
  const startMinutes = sh * 60 + sm;
  const endMinutes   = startMinutes + durationMin;

  return allSlots.filter(h => {
    const [hh, mm] = h.split(":").map(Number);
    const t = hh * 60 + mm;
    return t >= startMinutes && t < endMinutes;
  });
}

/**
 * Retorna um Set com todos os slots bloqueados para uma data + atendente,
 * levando em conta o bloqueio por duração se ativado nas configurações.
 */
export function getBlockedSlots(appts, data, atendente, store) {
  const slug = store.negocio.slug;

  const relevant = appts.filter(a =>
    a.data     === data &&
    a.status   !== "cancelado" &&
    a.slug     === slug &&
    (atendente
      ? a.atendenteId === atendente.id
      : !a.atendenteId || a.atendenteId === null
    )
  );

  const slots = atendente?.horariosProprios
    ? (atendente.horarios || [])
    : store.horarios;

  const blocked = new Set();

  relevant.forEach(a => {
    if (store.negocio.bloquearPorDuracao && a.servico?.duracao) {
      getSlotsOccupiedByDuration(a.horario, Number(a.servico.duracao), slots)
        .forEach(s => blocked.add(s));
    } else {
      blocked.add(a.horario);
    }
  });

  return blocked;
}

/**
 * Retorna os atendentes habilitados para um determinado serviço (por id).
 */
export function getAtendentesParaServico(atendentes, servicoId) {
  if (!atendentes || atendentes.length === 0) return [];
  return atendentes.filter(a => a.servicosIds?.includes(servicoId));
}

// ─────────────────────────────────────────────────────────────────────────────
// MISC
// ─────────────────────────────────────────────────────────────────────────────

/** Lê um File e retorna base64 (para upload de imagens) */
export const toB64 = (file) =>
  new Promise((res, rej) => {
    const r = new FileReader();
    r.onload  = () => res(r.result);
    r.onerror = rej;
    r.readAsDataURL(file);
  });
  