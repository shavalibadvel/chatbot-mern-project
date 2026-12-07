import { ChatIcon } from "./Icons.jsx";

export default function AuthLayout({ id, title, subtitle, children }) {
  return (
    <main id={id} className="auth-page">
      <section className="auth-card">
        <div className="auth-logo">
          <ChatIcon size={34} />
        </div>
        <h1>{title}</h1>
        <p className="muted">{subtitle}</p>
        {children}
      </section>
    </main>
  );
}

export function Field({ id, label, ...inputProps }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} required {...inputProps} />
    </div>
  );
}
