import { useState } from "react";
import { useApp } from "../../context/AppContext";
import Icon from "../ui/Icon";
import { PrimaryBtn } from "../ui/Buttons";
import ic from "../../utils/icons";

// ─────────────────────────────────────────────────────────────────────────────
// TELA DE LOGIN DO PAINEL ADMIN
// Acesso via URL: ?loja={slug}#/admin  →  PIN padrão: 1234
// ─────────────────────────────────────────────────────────────────────────────

export default function AdminLogin() {
  const { store, accent, setRoute } = useApp();
  const [pin, setPin] = useState("");
  const [err, setErr] = useState(false);

  function tryLogin() {
    if (pin === store.negocio.adminPin) {
      setRoute("admin");
    } else {
      setErr(true);
      setTimeout(() => setErr(false), 1200);
    }
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div
        className="fu"
        style={{
          width: "100%",
          maxWidth: 360,
          background: "rgba(255,255,255,0.03)",
          border: `1px solid ${err ? "#ef444466" : "rgba(255,255,255,0.08)"}`,
          borderRadius: 20,
          padding: 36,
          textAlign: "center",
          transition: "border-color 0.3s",
        }}
      >
        <div style={{ width: 52, height: 52, borderRadius: "50%", background: `${accent}15`, border: `2px solid ${accent}33`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
          <Icon d={ic.lock} size={22} s={accent} />
        </div>

        <div className="serif gold-text" style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>
          {store.negocio.nome}
        </div>
        <div style={{ fontSize: 13, color: "rgba(255,255,255,0.3)", marginBottom: 28 }}>
          Área administrativa
        </div>

        <input
          type="password"
          placeholder="PIN de acesso"
          value={pin}
          onChange={e => setPin(e.target.value)}
          onKeyDown={e => e.key === "Enter" && tryLogin()}
          style={{
            textAlign: "center",
            letterSpacing: "0.3em",
            fontSize: 18,
            marginBottom: 12,
            border: `1px solid ${err ? "#ef4444" : "rgba(255,255,255,0.1)"}`,
          }}
        />
        {err && <div style={{ fontSize: 12, color: "#ef4444", marginBottom: 10 }}>PIN incorreto</div>}

        <PrimaryBtn accent={accent} onClick={tryLogin}>Entrar</PrimaryBtn>

        <button
          onClick={() => setRoute("client")}
          style={{ background: "none", border: "none", color: "rgba(255,255,255,0.25)", fontSize: 12, marginTop: 16, width: "100%" }}
        >
          ← Voltar para o site
        </button>
      </div>
    </div>
  );
}
