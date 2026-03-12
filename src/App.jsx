import { useState } from "react";
import { Routes, Route } from "react-router-dom";
import { AppProvider, useApp } from "./context/AppContext";
import GlobalStyles from "./components/ui/GlobalStyles";
import ClientHeader from "./components/client/ClientHeader";
import BookingFlow from "./components/client/BookingFlow";
import ConfirmScreen from "./components/client/ConfirmScreen";
import MyAppointments from "./components/client/MyAppointments";
import AdminLogin from "./components/admin/AdminLogin";
import AdminDashboard from "./components/admin/AdminDashboard";
import SuperAdmin from "./components/superadmin/SuperAdmin";
import { todayStr } from "./utils/helpers";

export default function App() {
  return (
    <Routes>
      <Route path="/super-admin" element={<SuperAdmin />} />
      <Route path="*" element={
        <AppProvider>
          <AppShell />
        </AppProvider>
      } />
    </Routes>
  );
}

function AppShell() {
  const { store, accent, primary, route } = useApp();

  return (
    <>
      <GlobalStyles accent={accent} primary={primary} />
      <div style={{ minHeight: "100vh", background: "#08080f" }}>
        {route === "client"      && <ClientApp />}
        {route === "admin-login" && <AdminLogin />}
        {route === "admin"       && <AdminDashboard />}
      </div>
    </>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PÁGINA DO CLIENTE
// ─────────────────────────────────────────────────────────────────────────────

const EMPTY_BOOKING = {
  step: 0,
  servico:   null,
  atendente: null,
  horario:   null,
  data:      todayStr(),
  pagamento: null,
  nome:      "",
  telefone:  "",
};

function ClientApp() {
  const [tab, setTab]               = useState("booking");
  const [bookingState, setBookingState] = useState(EMPTY_BOOKING);
  const [confirmed, setConfirmed]   = useState(null);

  function reset() {
    setConfirmed(null);
    setBookingState(EMPTY_BOOKING);
  }

  return (
    <div style={{ minHeight: "100vh" }}>
      <ClientHeader tab={tab} setTab={setTab} />

      {tab === "booking" && !confirmed && (
        <div style={{ maxWidth: 580, margin: "0 auto", padding: "32px 20px 60px" }}>
          <BookingFlow
            state={bookingState}
            setState={setBookingState}
            onConfirm={appt => setConfirmed(appt)}
          />
        </div>
      )}

      {tab === "booking" && confirmed && (
        <ConfirmScreen appt={confirmed} onBack={reset} />
      )}

      {tab === "myappts" && <MyAppointments />}
    </div>
  );
}
