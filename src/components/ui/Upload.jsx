import { useRef } from "react";
import Icon from "./Icon";
import ic from "../../utils/icons";
import { toB64 } from "../../utils/helpers";

// ─────────────────────────────────────────────────────────────────────────────
// UPLOAD DE IMAGENS
// ─────────────────────────────────────────────────────────────────────────────

/** Upload de foto de serviço ou atendente (retângulo clicável) */
export function ServicePhotoUpload({ foto, onChange, accent }) {
  const ref = useRef();

  async function handle(e) {
    const file = e.target.files[0];
    if (file) onChange(await toB64(file));
  }

  return (
    <div
      onClick={() => ref.current.click()}
      style={{
        height: 130,
        borderRadius: 12,
        border: `2px dashed ${foto ? accent : "rgba(255,255,255,0.1)"}`,
        cursor: "pointer",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(255,255,255,0.02)",
      }}
    >
      {foto ? (
        <img src={foto} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      ) : (
        <div style={{ textAlign: "center", color: "rgba(255,255,255,0.2)" }}>
          <Icon d={ic.upload} size={26} s="currentColor" />
          <div style={{ fontSize: 12, marginTop: 8 }}>Clique para enviar foto</div>
        </div>
      )}
      <input ref={ref} type="file" accept="image/*" onChange={handle} style={{ display: "none" }} />
    </div>
  );
}

/** Upload de logo do estabelecimento (círculo) */
export function LogoUpload({ logo, onChange, accent }) {
  const ref = useRef();

  async function handle(e) {
    const file = e.target.files[0];
    if (file) onChange(await toB64(file));
  }

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
      <div
        onClick={() => ref.current.click()}
        style={{
          width: 60,
          height: 60,
          borderRadius: "50%",
          border: `2px dashed ${logo ? accent : "rgba(255,255,255,0.15)"}`,
          cursor: "pointer",
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "rgba(255,255,255,0.02)",
          flexShrink: 0,
        }}
      >
        {logo
          ? <img src={logo} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          : <Icon d={ic.img} size={20} s="rgba(255,255,255,0.2)" />
        }
      </div>

      <button
        onClick={() => ref.current.click()}
        style={{
          background: "rgba(255,255,255,0.05)",
          border: "1px solid rgba(255,255,255,0.1)",
          borderRadius: 8,
          padding: "9px 14px",
          color: "rgba(255,255,255,0.5)",
          fontSize: 13,
          display: "flex",
          alignItems: "center",
          gap: 6,
        }}
      >
        <Icon d={ic.upload} size={13} s="currentColor" />
        {logo ? "Trocar" : "Enviar logo"}
      </button>

      {logo && (
        <button
          onClick={() => onChange("")}
          style={{ background: "none", border: "none", color: "#ef4444", fontSize: 13 }}
        >
          Remover
        </button>
      )}

      <input ref={ref} type="file" accept="image/*" onChange={handle} style={{ display: "none" }} />
    </div>
  );
}
