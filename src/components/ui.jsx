import { Mountain, ArrowLeft, X } from "lucide-react";
import { C, font } from "../theme";

export function Logo({ size = 22 }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <Mountain size={size} color={C.brass} strokeWidth={2.2} />
      <span style={{ ...font.display, fontWeight: 800, fontSize: size * 0.7, letterSpacing: 1.5, color: C.text }}>
        DEUZELL
      </span>
    </div>
  );
}

export function PageHeader({ title, subtitle, onBack, right }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 14, padding: "18px 26px",
      borderBottom: `1px solid ${C.border}`, flexShrink: 0,
    }}>
      {onBack && (
        <button onClick={onBack} style={iconBtnStyle}>
          <ArrowLeft size={16} />
        </button>
      )}
      <div style={{ flex: 1, minWidth: 0 }}>
        {subtitle && (
          <div style={{ ...font.mono, fontSize: 10.5, letterSpacing: 1.4, color: C.textMuted, textTransform: "uppercase" }}>
            {subtitle}
          </div>
        )}
        <div style={{ ...font.display, fontSize: 20, fontWeight: 800, color: C.text, lineHeight: 1.2 }}>{title}</div>
      </div>
      {right}
    </div>
  );
}

export const iconBtnStyle = {
  background: C.surface, border: `1px solid ${C.border}`, borderRadius: 999,
  width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center",
  color: C.text, cursor: "pointer", flexShrink: 0,
};

export function Button({ children, onClick, icon: Icon, variant = "primary", disabled, type = "button", style }) {
  const variants = {
    primary: { background: C.brass, color: "#14181C", border: "none" },
    ghost: { background: "transparent", color: C.text, border: `1px solid ${C.border}` },
    danger: { background: "transparent", color: C.ember, border: `1px solid ${C.ember}` },
    surface: { background: C.surface, color: C.text, border: `1px solid ${C.border}` },
  };
  return (
    <button
      type={type} onClick={onClick} disabled={disabled}
      style={{
        display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
        padding: "10px 16px", borderRadius: 12, cursor: disabled ? "default" : "pointer",
        opacity: disabled ? 0.5 : 1, ...font.display, fontWeight: 700, fontSize: 13,
        ...variants[variant], ...style,
      }}
    >
      {Icon && <Icon size={15} />}
      {children}
    </button>
  );
}

export function TextInput({ label, value, onChange, onBlur, placeholder, type = "text", style }) {
  return (
    <label style={{ display: "block", marginBottom: 12 }}>
      {label && (
        <div style={{ ...font.mono, fontSize: 10, letterSpacing: 1.2, color: C.textMuted, textTransform: "uppercase", marginBottom: 6 }}>
          {label}
        </div>
      )}
      <input
        type={type} value={value ?? ""} placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur ? (e) => onBlur(e.target.value) : undefined}
        style={{
          width: "100%", padding: "10px 12px", borderRadius: 10, background: C.surface2,
          border: `1px solid ${C.border}`, color: C.text, ...font.body, fontSize: 13, outline: "none", ...style,
        }}
      />
    </label>
  );
}

export function TextArea({ label, value, onChange, rows = 3 }) {
  return (
    <label style={{ display: "block", marginBottom: 12 }}>
      {label && (
        <div style={{ ...font.mono, fontSize: 10, letterSpacing: 1.2, color: C.textMuted, textTransform: "uppercase", marginBottom: 6 }}>
          {label}
        </div>
      )}
      <textarea
        value={value ?? ""} rows={rows} onChange={(e) => onChange(e.target.value)}
        style={{
          width: "100%", padding: "10px 12px", borderRadius: 10, background: C.surface2,
          border: `1px solid ${C.border}`, color: C.text, ...font.body, fontSize: 13, outline: "none", resize: "vertical",
        }}
      />
    </label>
  );
}

export function Select({ label, value, onChange, options }) {
  return (
    <label style={{ display: "block", marginBottom: 12 }}>
      {label && (
        <div style={{ ...font.mono, fontSize: 10, letterSpacing: 1.2, color: C.textMuted, textTransform: "uppercase", marginBottom: 6 }}>
          {label}
        </div>
      )}
      <select
        value={value ?? ""} onChange={(e) => onChange(e.target.value)}
        style={{
          width: "100%", padding: "10px 12px", borderRadius: 10, background: C.surface2,
          border: `1px solid ${C.border}`, color: C.text, ...font.body, fontSize: 13, outline: "none",
        }}
      >
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );
}

export function Card({ children, style, onClick }) {
  return (
    <div onClick={onClick} style={{
      background: C.surface, border: `1px solid ${C.border}`, borderRadius: 16, padding: 18,
      cursor: onClick ? "pointer" : "default", ...style,
    }}>
      {children}
    </div>
  );
}

export function Modal({ title, onClose, children, width = 440 }) {
  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(10,12,15,0.72)", display: "flex",
      alignItems: "center", justifyContent: "center", zIndex: 50, padding: 20,
    }} onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%", maxWidth: width, maxHeight: "88vh", overflowY: "auto",
          background: C.surface, border: `1px solid ${C.border}`, borderRadius: 20, padding: 22,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div style={{ ...font.display, fontWeight: 800, fontSize: 16, color: C.text }}>{title}</div>
          <button onClick={onClose} style={{ background: "transparent", border: "none", cursor: "pointer" }}>
            <X size={18} color={C.textMuted} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Toast({ message }) {
  if (!message) return null;
  return (
    <div style={{
      position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)",
      background: C.surface2, border: `1px solid ${C.border}`, borderRadius: 12,
      padding: "10px 18px", ...font.body, fontSize: 13, color: C.text, zIndex: 100,
      boxShadow: "0 8px 24px rgba(0,0,0,0.35)",
    }}>
      {message}
    </div>
  );
}
