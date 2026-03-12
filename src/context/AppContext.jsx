import { createContext, useContext, useState, useEffect } from "react";
import { fetchStore, saveStore, fetchAgendamentos, insertAgendamento, updateAgendamentoStatus } from "../utils/db";
import { DEFAULT_STORE, TENANT_SLUG, CP_KEY, isAdminRoute } from "../utils/storage";

const AppCtx = createContext(null);
export const useApp = () => useContext(AppCtx);

export function AppProvider({ children }) {
  const [store, setStoreRaw]   = useState({ ...DEFAULT_STORE, negocio: { ...DEFAULT_STORE.negocio, slug: TENANT_SLUG } });
  const [appts, setApptsRaw]   = useState([]);
  const [loading, setLoading]  = useState(true);
  const [route, setRoute]      = useState(() => isAdminRoute() ? "admin-login" : "client");
  const [clientPhone, setClientPhoneRaw] = useState(() => {
    try { return localStorage.getItem(CP_KEY) || ""; } catch { return ""; }
  });

  const accent  = store.negocio.corAcento || "#c9a84c";
  const primary = store.negocio.cor       || "#0d0d14";

  // Carrega dados do Supabase na inicialização
  useEffect(() => {
    async function init() {
      setLoading(true);
      try {
        const [storeData, apptsData] = await Promise.all([
          fetchStore(TENANT_SLUG),
          fetchAgendamentos(TENANT_SLUG),
        ]);
        setStoreRaw(storeData);
        setApptsRaw(apptsData);

        // Atualiza favicon dinamicamente com a logo da loja
        if (storeData?.negocio?.logo) {
          const link = document.querySelector("link[rel='icon']") || document.createElement("link");
          link.rel  = "icon";
          link.href = storeData.negocio.logo;
          document.head.appendChild(link);
        }
      } catch (err) {
        console.error("Erro ao carregar dados:", err);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, []);

  async function setStore(next) {
    setStoreRaw(next);
    await saveStore(TENANT_SLUG, next);

    // Atualiza favicon se a logo foi alterada
    if (next?.negocio?.logo) {
      const link = document.querySelector("link[rel='icon']") || document.createElement("link");
      link.rel  = "icon";
      link.href = next.negocio.logo;
      document.head.appendChild(link);
    }
  }

  async function addAppt(appt) {
    const dbId = await insertAgendamento(TENANT_SLUG, appt);
    const apptComId = { ...appt, _dbId: dbId };
    setApptsRaw(prev => [apptComId, ...prev]);
    return apptComId;
  }

  async function updateApptStatus(appId, status) {
    const appt = appts.find(a => a.id === appId);
    if (!appt) return;
    setApptsRaw(prev => prev.map(a => a.id === appId ? { ...a, status } : a));
    if (appt._dbId) await updateAgendamentoStatus(appt._dbId, status);
  }

  // Compatibilidade com setAppts(fn) usado no código legado
  function setAppts(updater) {
    if (typeof updater === "function") {
      setApptsRaw(prev => updater(prev));
    } else {
      setApptsRaw(updater);
    }
  }

  function saveClientPhone(phone) {
    setClientPhoneRaw(phone);
    try { localStorage.setItem(CP_KEY, phone); } catch {}
  }

  useEffect(() => {
    function onHash() {
      if (window.location.hash === "#/admin") setRoute("admin-login");
    }
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const ctx = {
    store, setStore,
    appts, setAppts, addAppt, updateApptStatus,
    accent, primary,
    route, setRoute,
    clientPhone, saveClientPhone,
    slug: TENANT_SLUG,
    loading,
  };

  return (
    <AppCtx.Provider value={ctx}>
      {loading ? <LoadingScreen accent={accent} /> : children}
    </AppCtx.Provider>
  );
}

function LoadingScreen({ accent }) {
  return (
    <div style={{ minHeight: "100vh", background: "#08080f", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
      <div style={{ width: 36, height: 36, borderRadius: "50%", border: `3px solid rgba(255,255,255,0.08)`, borderTop: `3px solid ${accent || "#c9a84c"}`, animation: "spin 0.8s linear infinite" }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <div style={{ fontSize: 13, color: "rgba(255,255,255,0.2)" }}>Carregando...</div>
    </div>
  );
}