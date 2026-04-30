/**
 * EditProfile.jsx
 * Allows the logged-in chef to update their own profile.
 * Required by scenario: "Implement a feature that allows authors to edit
 * their profiles" and "Users must also be able to give their contacts —
 * such as Instagram, Twitter, Facebook etc."
 *
 * Sections:
 *  - Profile photo (avatar URL with live preview)
 *  - Account details (username, email, bio)
 *  - Social media links (Instagram, Twitter, Facebook) ← scenario requirement
 *  - Password change
 *  - Danger zone (account deletion)
 */
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import { updateProfile, deleteAccount } from "../data/api";

export default function EditProfile() {
  const navigate    = useNavigate();
  const storedUser  = JSON.parse(localStorage.getItem("user") || "{}");

  // Pre-populate form from stored user data
  const [form, setForm] = useState({
    username     : storedUser.username     || "",
    email        : storedUser.email        || "",
    bio          : storedUser.bio          || "",
    avatarUrl    : storedUser.avatarUrl    || "",
    // Social media contact links (scenario requirement)
    instagramUrl : storedUser.instagramUrl || "",
    twitterUrl   : storedUser.twitterUrl   || "",
    facebookUrl  : storedUser.facebookUrl  || "",
    // Password change fields (only sent if newPassword is filled)
    currentPassword : "",
    newPassword     : "",
    confirmPassword : "",
  });

  const [saving,      setSaving]      = useState(false);
  const [error,       setError]       = useState("");
  const [success,     setSuccess]     = useState("");
  const [showDanger,  setShowDanger]  = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setSuccess("");

    // Validate password change fields if user is attempting a change
    if (form.newPassword) {
      if (!form.currentPassword) return setError("Please enter your current password.");
      if (form.newPassword !== form.confirmPassword) return setError("New passwords do not match.");
      if (form.newPassword.length < 6) return setError("New password must be at least 6 characters.");
    }

    setSaving(true);
    try {
      // Build payload — only include password fields if a change was requested
      const payload = {
        username     : form.username,
        email        : form.email,
        bio          : form.bio,
        avatarUrl    : form.avatarUrl,
        instagramUrl : form.instagramUrl,
        twitterUrl   : form.twitterUrl,
        facebookUrl  : form.facebookUrl,
        ...(form.newPassword
          ? { currentPassword: form.currentPassword, newPassword: form.newPassword }
          : {}),
      };

      const updated = await updateProfile(storedUser.id, payload);

      // Update stored user data with the response from the server
      const newUser = { ...storedUser, ...updated };
      localStorage.setItem("user", JSON.stringify(newUser));

      setSuccess("Profile updated successfully!");
      // Clear password fields after successful save
      setForm(f => ({ ...f, currentPassword: "", newPassword: "", confirmPassword: "" }));
    } catch (err) {
      setError(err.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  // Permanently delete account and redirect to login
  const handleDeleteAccount = async () => {
    if (!window.confirm(
      "Are you sure? This will permanently delete your account and ALL your recipes. This cannot be undone."
    )) return;
    try {
      await deleteAccount(storedUser.id);
      localStorage.clear();
      navigate("/login");
    } catch {
      setError("Failed to delete account. Please try again.");
    }
  };

  const initials = form.username?.[0]?.toUpperCase() || "C";

  return (
    <div className="profile-page">
      <Navbar />

      <div className="profile-layout">
        {/* ── Left: Avatar preview panel ─────────────────────── */}
        <aside className="avatar-panel">
          <div className="avatar-preview">
            {!avatarError && form.avatarUrl
              ? <img
                  src={form.avatarUrl}
                  alt="avatar"
                  onError={() => setAvatarError(true)}
                />
              : <span>{initials}</span>
            }
          </div>
          <p className="panel-name">{form.username || "Your Name"}</p>
          {form.bio && <p className="panel-bio">{form.bio}</p>}

          {/* Quick nav links */}
          <div className="panel-links">
            <Link to="/my-recipes" className="panel-link">🍳 My Recipes</Link>
            <Link to={`/chefs/${storedUser.id}`} className="panel-link">👤 View Public Profile</Link>
          </div>
        </aside>

        {/* ── Right: Edit form ────────────────────────────────── */}
        <form className="profile-form" onSubmit={handleSubmit} noValidate>

          {/* Account details */}
          <div className="form-section">
            <h2 className="section-title">Account Details</h2>
            <div className="row-2">
              <div className="field">
                <label>Username</label>
                <input value={form.username} onChange={e => set("username", e.target.value)} />
              </div>
              <div className="field">
                <label>Email</label>
                <input type="email" value={form.email} onChange={e => set("email", e.target.value)} />
              </div>
            </div>
            <div className="field">
              <label>Bio</label>
              <textarea
                value={form.bio}
                onChange={e => set("bio", e.target.value)}
                placeholder="Tell the community about yourself and your cooking style…"
                rows={3}
              />
            </div>
            <div className="field">
              <label>Profile Picture URL</label>
              <input
                value={form.avatarUrl}
                onChange={e => { set("avatarUrl", e.target.value); setAvatarError(false); }}
                placeholder="https://…"
              />
              <p className="field-hint">Paste a direct image URL — the preview on the left updates automatically.</p>
            </div>
          </div>

          {/* Social media links — required by scenario */}
          <div className="form-section">
            <h2 className="section-title">Social Media & Contact Links</h2>
            <p className="section-hint">
              Let food lovers connect with you. These links appear on your public chef profile.
            </p>
            <div className="field">
              <label>📷 Instagram URL</label>
              <input
                value={form.instagramUrl}
                onChange={e => set("instagramUrl", e.target.value)}
                placeholder="https://instagram.com/yourhandle"
              />
            </div>
            <div className="field">
              <label>𝕏 Twitter / X URL</label>
              <input
                value={form.twitterUrl}
                onChange={e => set("twitterUrl", e.target.value)}
                placeholder="https://twitter.com/yourhandle"
              />
            </div>
            <div className="field">
              <label>f Facebook URL</label>
              <input
                value={form.facebookUrl}
                onChange={e => set("facebookUrl", e.target.value)}
                placeholder="https://facebook.com/yourpage"
              />
            </div>
          </div>

          {/* Password change */}
          <div className="form-section">
            <h2 className="section-title">Change Password</h2>
            <p className="section-hint">Leave these fields blank if you don't want to change your password.</p>
            <div className="field">
              <label>Current Password</label>
              <input
                type="password"
                value={form.currentPassword}
                onChange={e => set("currentPassword", e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
              />
            </div>
            <div className="row-2">
              <div className="field">
                <label>New Password</label>
                <input
                  type="password"
                  value={form.newPassword}
                  onChange={e => set("newPassword", e.target.value)}
                  placeholder="••••••••"
                  autoComplete="new-password"
                />
              </div>
              <div className="field">
                <label>Confirm New Password</label>
                <input
                  type="password"
                  value={form.confirmPassword}
                  onChange={e => set("confirmPassword", e.target.value)}
                  placeholder="••••••••"
                  autoComplete="new-password"
                />
              </div>
            </div>
          </div>

          {/* Feedback messages */}
          {error   && <p className="msg error">⚠️ {error}</p>}
          {success && <p className="msg success">✓ {success}</p>}

          {/* Submit */}
          <div className="form-footer">
            <button type="button" className="btn-ghost" onClick={() => navigate(-1)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? "Saving…" : "Save Changes"}
            </button>
          </div>
        </form>
      </div>

      {/* ── Danger zone ─────────────────────────────────────────── */}
      <div className="danger-zone">
        <button
          className="danger-toggle"
          onClick={() => setShowDanger(v => !v)}
        >
          ⚠️ Danger Zone {showDanger ? "▲" : "▼"}
        </button>
        {showDanger && (
          <div className="danger-card">
            <div>
              <p className="danger-title">Delete My Account</p>
              <p className="danger-desc">
                Permanently removes your account and all recipes you've created. This action cannot be undone.
              </p>
            </div>
            <button className="btn-danger" onClick={handleDeleteAccount}>
              Delete Account
            </button>
          </div>
        )}
      </div>

      <style>{`
        .profile-page { min-height:100vh; background:var(--bg-deep); padding-bottom:4rem; }

        .profile-layout {
          display  : grid;
          grid-template-columns: 220px 1fr;
          gap      : 2rem;
          max-width: 960px;
          margin   : 0 auto;
          padding  : 2rem;
        }
        @media (max-width: 720px) {
          .profile-layout { grid-template-columns: 1fr; }
        }

        /* Avatar panel */
        .avatar-panel {
          background: var(--bg-card); border: 1px solid var(--border);
          border-radius: 16px; padding: 1.5rem;
          display: flex; flex-direction: column; align-items: center;
          gap: 0.75rem; height: fit-content;
          position: sticky; top: 80px;
        }
        .avatar-preview {
          width:96px; height:96px; border-radius:50%;
          background:var(--accent-soft); border:3px solid var(--accent);
          overflow:hidden; display:flex; align-items:center; justify-content:center;
          font-family:var(--font-display); font-size:2.2rem; color:var(--accent);
        }
        .avatar-preview img { width:100%; height:100%; object-fit:cover; }
        .panel-name { font-family:var(--font-display); font-size:1.05rem; color:var(--text); text-align:center; }
        .panel-bio  { font-size:0.78rem; color:var(--text-muted); text-align:center; line-height:1.5; }
        .panel-links{ display:flex; flex-direction:column; gap:0.5rem; width:100%; margin-top:0.5rem; }
        .panel-link {
          display:flex; align-items:center; gap:0.5rem;
          background:var(--bg-deep); border:1px solid var(--border);
          color:var(--text-muted); border-radius:8px; padding:0.5rem 0.75rem;
          font-size:0.8rem; text-decoration:none; transition:all 0.15s;
        }
        .panel-link:hover { border-color:var(--accent); color:var(--accent); }

        /* Form */
        .profile-form { display:flex; flex-direction:column; gap:1.5rem; }

        .form-section {
          background:var(--bg-card); border:1px solid var(--border);
          border-radius:16px; padding:1.5rem; display:flex; flex-direction:column; gap:1rem;
        }
        .section-title {
          font-family:var(--font-display); font-size:0.9rem;
          color:var(--accent); text-transform:uppercase; letter-spacing:0.06em; margin:0;
        }
        .section-hint { font-size:0.8rem; color:var(--text-muted); margin:0 0 0.25rem; }
        .field        { display:flex; flex-direction:column; gap:0.35rem; }
        .field label  { font-size:0.75rem; font-weight:600; color:var(--text-muted); text-transform:uppercase; letter-spacing:0.05em; }
        .field-hint   { font-size:0.74rem; color:var(--text-muted); margin:0.25rem 0 0; }
        .row-2        { display:grid; grid-template-columns:1fr 1fr; gap:1rem; }
        @media (max-width:500px) { .row-2 { grid-template-columns:1fr; } }

        .msg { border-radius:10px; padding:0.75rem 1rem; font-size:0.88rem; margin:0; }
        .msg.error   { background:rgba(239,68,68,0.1);  color:var(--danger); }
        .msg.success { background:rgba(34,197,94,0.1);  color:var(--success); }

        .form-footer { display:flex; justify-content:flex-end; gap:0.75rem; }

        /* Danger zone */
        .danger-zone {
          max-width:960px; margin:0 auto; padding:0 2rem 3rem;
          display:flex; flex-direction:column; gap:0.6rem;
        }
        .danger-toggle {
          background:none; border:1px solid rgba(239,68,68,0.3); color:var(--danger);
          border-radius:8px; padding:0.6rem 1rem; cursor:pointer; font-size:0.85rem;
          width:fit-content; transition:background 0.2s;
        }
        .danger-toggle:hover { background:rgba(239,68,68,0.05); }
        .danger-card {
          display:flex; align-items:center; justify-content:space-between; gap:1.5rem;
          background:rgba(239,68,68,0.05); border:1px solid rgba(239,68,68,0.25);
          border-radius:12px; padding:1.25rem 1.5rem; flex-wrap:wrap;
        }
        .danger-title { color:var(--danger); font-weight:700; margin:0 0 0.25rem; font-size:0.95rem; }
        .danger-desc  { color:var(--text-muted); font-size:0.83rem; margin:0; }
        .btn-danger {
          background:var(--danger); color:#fff; border:none; border-radius:8px;
          padding:0.6rem 1.2rem; font-size:0.85rem; font-weight:700;
          cursor:pointer; white-space:nowrap; transition:opacity 0.2s;
        }
        .btn-danger:hover { opacity:0.85; }
      `}</style>
    </div>
  );
}
