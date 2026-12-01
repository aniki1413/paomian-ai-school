import { useEffect, type ReactNode } from "react";

export function ConfirmDialog({
  title,
  body,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
  extra,
}: {
  title: string;
  body: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  extra?: ReactNode;
}) {
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onCancel();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  return (
    <div
      className="overlay center"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <div className="sticker dialog" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
        <h2 id="confirm-title" style={{ margin: 0, fontSize: "1.35rem" }}>
          {title}
        </h2>
        <p style={{ fontWeight: 800, lineHeight: 1.5 }}>{body}</p>
        <div className="stack">
          <button type="button" className="btn-main btn-block" onClick={onCancel} autoFocus>
            {cancelLabel}
          </button>
          <button type="button" className="btn-ghost btn-block" onClick={onConfirm}>
            {confirmLabel}
          </button>
          {extra}
        </div>
      </div>
    </div>
  );
}
