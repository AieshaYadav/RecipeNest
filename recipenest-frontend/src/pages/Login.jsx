/**
 * Login.jsx
 * Authentication page with two modes: Sign In and Create Account.
 * Uses a sliding toggle to switch between modes.
 * On success, stores the JWT token and user object in localStorage,
 * then redirects to the dashboard.
 */
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser, registerUser } from "../data/api";

export default function Login() {
  const navigate = useNavigate();

  // "login" or "register"
  const [mode, setMode]   = useState("login");
  const [form, setForm]   = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [info, setInfo]   = useState("");
  const [loading, setLoading] = useState(false);

  const change = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const switchMode = (m) => { setMode(m); setError(""); setInfo(""); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setInfo("");
    setLoading(true);
    try {
      if (mode === "login") {
        // Authenticate and store credentials
        const data = await loginUser({ email: form.email, password: form.password });
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        navigate("/dashboard");
      } else {
        // Register new account then prompt to sign in
        await registerUser(form);
        setInfo("Account created successfully! Please sign in.");
        switchMode("login");
      }
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      {/* Left decorative panel */}
      <div className="login-panel">
        <div className="panel-inner">
          <div className="panel-logo">🍳</div>
          <h1 className="panel-title">RecipeNest</h1>
          <p className="panel-sub">The platform where chefs share their best recipes and connect with food lovers.</p>
          <ul className="panel-features">
            <li>✓ Share your recipe portfolio</li>
            <li>✓ Connect with fellow chefs</li>
            <li>✓ Discover new dishes every day</li>
            <li>✓ Like, save and comment on recipes</li>
          </ul>
        </div>
      </div>

      {/* Right form panel */}
      <div className="login-form-side">
        <div className="login-card">
          {/* Mode toggle */}
          <div className="mode-toggle">
            <button
              className={`toggle-btn ${mode === "login" ? "active" : ""}`}
              onClick={() => switchMode("login")}
            >Sign In</button>
            <button
              className={`toggle-btn ${mode === "register" ? "active" : ""}`}
              onClick={() => switchMode("register")}
            >Create Account</button>
            <div className={`toggle-slider ${mode === "register" ? "right" : ""}`} />
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            {mode === "register" && (
              <div className="field">
                <label htmlFor="username">Username</label>
                <input
                  id="username" name="username" type="text"
                  value={form.username} onChange={change}
                  placeholder="chef_supreme" required
                  autoComplete="username"
                />
              </div>
            )}

            <div className="field">
              <label htmlFor="email">Email Address</label>
              <input
                id="email" name="email" type="email"
                value={form.email} onChange={change}
                placeholder="you@kitchen.com" required
                autoComplete="email"
              />
            </div>

            <div className="field">
              <label htmlFor="password">Password</label>
              <input
                id="password" name="password" type="password"
                value={form.password} onChange={change}
                placeholder="••••••••" required
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                minLength={mode === "register" ? 6 : undefined}
              />
            </div>

            {/* Feedback messages */}
            {error && <p className="form-msg error">{error}</p>}
            {info  && <p className="form-msg success">{info}</p>}

            <button type="submit" className="btn-primary" style={{ width: "100%" }} disabled={loading}>
              {loading ? "Please wait…" : mode === "login" ? "Sign In" : "Create Account"}
            </button>
          </form>

          <p className="switch-hint">
            {mode === "login"
              ? <>New to RecipeNest? <button className="link-btn" onClick={() => switchMode("register")}>Create an account</button></>
              : <>Already have an account? <button className="link-btn" onClick={() => switchMode("login")}>Sign in</button></>
            }
          </p>
        </div>
      </div>

      <style>{`
        .login-page {
          min-height: 100vh;
          display   : flex;
          background: var(--bg-deep);
        }

        /* Left decorative panel */
        .login-panel {
          width     : 42%;
          background: linear-gradient(135deg, #1a1510 0%, #0e0d0b 60%, #1e1508 100%);
          border-right: 1px solid var(--border);
          display   : flex;
          align-items: center;
          justify-content: center;
          padding   : 3rem;
        }
        @media (max-width: 768px) { .login-panel { display: none; } }

        .panel-inner  { max-width: 340px; }
        .panel-logo   { font-size: 3.5rem; margin-bottom: 1rem; }
        .panel-title  {
          font-family: var(--font-display);
          font-size  : 2.8rem;
          color      : var(--accent);
          margin     : 0 0 0.75rem;
          letter-spacing: -1px;
          line-height: 1;
        }
        .panel-sub    { color: var(--text-soft); font-size: 1rem; line-height: 1.6; margin-bottom: 2rem; }
        .panel-features {
          list-style: none;
          display   : flex;
          flex-direction: column;
          gap       : 0.75rem;
        }
        .panel-features li { color: var(--text-muted); font-size: 0.9rem; }
        .panel-features li::before { content: ""; }

        /* Right form side */
        .login-form-side {
          flex       : 1;
          display    : flex;
          align-items: center;
          justify-content: center;
          padding    : 2rem;
        }
        .login-card {
          width     : 100%;
          max-width : 400px;
          background: var(--bg-card);
          border    : 1px solid var(--border);
          border-radius: 20px;
          padding   : 2rem;
          box-shadow: 0 20px 60px rgba(0,0,0,0.35);
        }

        /* Mode toggle */
        .mode-toggle {
          display    : flex;
          background : var(--bg-deep);
          border-radius: 12px;
          padding    : 4px;
          position   : relative;
          margin-bottom: 1.75rem;
        }
        .toggle-btn {
          flex       : 1;
          background : none;
          border     : none;
          color      : var(--text-muted);
          padding    : 0.65rem;
          border-radius: 9px;
          cursor     : pointer;
          font-size  : 0.88rem;
          font-weight: 600;
          position   : relative;
          z-index    : 1;
          transition : color 0.2s;
        }
        .toggle-btn.active { color: var(--text); }
        .toggle-slider {
          position  : absolute;
          top: 4px; bottom: 4px;
          width     : calc(50% - 4px);
          left      : 4px;
          background: var(--bg-card);
          border-radius: 9px;
          transition: left 0.25s cubic-bezier(.4,0,.2,1);
          box-shadow: 0 2px 8px rgba(0,0,0,0.25);
        }
        .toggle-slider.right { left: calc(50%); }

        /* Form fields */
        .auth-form  { display: flex; flex-direction: column; gap: 1rem; }
        .field      { display: flex; flex-direction: column; gap: 0.35rem; }
        .field label {
          font-size  : 0.75rem;
          font-weight: 600;
          color      : var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.06em;
        }

        /* Messages */
        .form-msg {
          font-size    : 0.84rem;
          padding      : 0.65rem 0.9rem;
          border-radius: 8px;
          margin       : 0;
        }
        .form-msg.error   { background: rgba(239,68,68,0.1);  color: var(--danger); }
        .form-msg.success { background: rgba(34,197,94,0.1);  color: var(--success); }

        .switch-hint {
          text-align: center;
          color     : var(--text-muted);
          font-size : 0.83rem;
          margin-top: 1.25rem;
        }
        .link-btn {
          background: none;
          border    : none;
          color     : var(--accent);
          font-size : 0.83rem;
          cursor    : pointer;
          font-weight: 600;
        }
        .link-btn:hover { text-decoration: underline; }
      `}</style>
    </div>
  );
}
