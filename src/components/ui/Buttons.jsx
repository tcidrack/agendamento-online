import Icon from "./Icon";
import ic from "../../utils/icons";


export function PrimaryBtn({ children, onClick, accent, icon }) {
  return (
    <button
      onClick={onClick}
      style={{
        width: "100%",
        padding: "15px",
        background: accent,
        border: "none",
        borderRadius: 12,
        color: "#08080f",
        fontWeight: 700,
        fontSize: 15,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 9,
      }}
    >
      {icon}
      {children}
    </button>
  );
}

export function SmallBtn({ children, onClick, accent, icon }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: accent,
        border: "none",
        borderRadius: 8,
        padding: "9px 16px",
        color: "#08080f",
        fontWeight: 600,
        fontSize: 13,
        display: "flex",
        alignItems: "center",
        gap: 6,
        whiteSpace: "nowrap",
      }}
    >
      {icon}
      {children}
    </button>
  );
}

export function IconBtn({ children, onClick, danger }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: 8,
        padding: "8px 10px",
        color: danger ? "#ef4444" : "rgba(255,255,255,0.5)",
      }}
    >
      {children}
    </button>
  );
}

export function BackBtn({ onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: "none",
        border: "none",
        color: "rgba(255,255,255,0.35)",
        display: "flex",
        alignItems: "center",
        gap: 6,
        marginBottom: 20,
        fontSize: 13,
        padding: 0,
      }}
    >
      <Icon d={ic.back} size={15} s="currentColor" />
      Voltar
    </button>
  );
}
