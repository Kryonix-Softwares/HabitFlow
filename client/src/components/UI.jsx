import { LoaderCircle } from "lucide-react";
export function PageTitle({ eyebrow, title, subtitle, action }) {
  return (
    <div className="page-title">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        {subtitle && <p className="muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
export function Button({
  children,
  variant = "primary",
  loading = false,
  ...props
}) {
  return (
    <button
      className={`btn ${variant}`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? <LoaderCircle className="spin" size={16} /> : null}
      {children}
    </button>
  );
}
export function Empty({ title, body }) {
  return (
    <div className="empty">
      <div>✦</div>
      <b>{title}</b>
      <p>{body}</p>
    </div>
  );
}
export function ErrorText({ children }) {
  return children ? <p className="error-text">{children}</p> : null;
}
