import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api/client.js";
import AuthLayout, { Field } from "../components/AuthLayout.jsx";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: "", email: "", username: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await api.register(form);
      navigate("/login", { state: { registered: true } });
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      id="register-page"
      title="Create Account"
      subtitle="Join our community and start chatting"
    >
      {error && (
        <p id="register-error" className="error" role="alert">
          {error}
        </p>
      )}
      <form onSubmit={handleSubmit}>
        <Field
          id="fullname-input"
          label="Full Name"
          autoComplete="name"
          placeholder="Your full name"
          value={form.fullName}
          onChange={update("fullName")}
        />
        <Field
          id="email-input"
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="name@example.com"
          value={form.email}
          onChange={update("email")}
        />
        <Field
          id="username-input"
          label="Username"
          autoComplete="username"
          placeholder="Choose a username"
          value={form.username}
          onChange={update("username")}
        />
        <Field
          id="password-input"
          label="Password"
          type="password"
          autoComplete="new-password"
          placeholder="Choose a strong password"
          value={form.password}
          onChange={update("password")}
        />
        <button id="register-button" className="primary" type="submit" disabled={submitting}>
          {submitting ? "Creating…" : "Create Account"}
        </button>
      </form>
      <p className="auth-switch">
        Already have an account? <Link to="/login">Sign in</Link>
      </p>
    </AuthLayout>
  );
}
