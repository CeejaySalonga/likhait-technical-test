import React from "react";
import { COLORS } from "../constants/colors";

interface NotificationProps {
  message: string;
  onClose: () => void;
}

export function Notification({ message, onClose }: NotificationProps) {
  const notificationStyle: React.CSSProperties = {
    position: "fixed",
    top: "24px",
    right: "24px",
    zIndex: 1100,
    display: "flex",
    alignItems: "flex-start",
    gap: "16px",
    width: "min(380px, calc(100vw - 48px))",
    padding: "16px 18px",
    backgroundColor: COLORS.background.main,
    border: `1px solid ${COLORS.red.re04}`,
    borderLeft: `5px solid ${COLORS.danger}`,
    borderRadius: "0.5rem",
    boxShadow: "0 8px 24px rgba(70, 67, 67, 0.18)",
    color: COLORS.text.primary,
  };

  const messageStyle: React.CSSProperties = {
    flex: 1,
    margin: 0,
    fontSize: "0.9375rem",
    lineHeight: 1.5,
  };

  const closeButtonStyle: React.CSSProperties = {
    padding: 0,
    border: "none",
    background: "none",
    color: COLORS.text.secondary,
    cursor: "pointer",
    fontSize: "1.25rem",
    lineHeight: 1,
  };

  return (
    <div role="alert" style={notificationStyle}>
      <p style={messageStyle}>{message}</p>
      <button type="button" aria-label="Dismiss notification" onClick={onClose} style={closeButtonStyle}>
        ×
      </button>
    </div>
  );
}
