/**
 * EditRecipe.jsx
 * Pre-populated form for editing an existing recipe.
 * Loads the recipe by ID from the API, populates the same form
 * structure used in AddRecipe, then calls updateRecipe on submit.
 * Only the recipe owner can access this page.
 */
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import { getRecipeById, updateRecipe } from "../data/api";

const CATEGORIES   = ["Breakfast","Lunch","Dinner","Dessert","Snack","Vegetarian","Vegan"];
const DIFFICULTIES = ["Easy","Medium","Hard"];

export default function EditRecipe() {
  const { id }   = useParams();
  const navigate = useNavigate();

  const [form,    setForm]    = useState(null);   // null = still loading
  const [saving,  setSaving]  = useState(false);
  const [error,   setError]   = useState("");
  const [loading, setLoading] = useState(true);

  // Load existing recipe data into the form
  useEffect(() => {
    getRecipeById(id)
      .then(r => setForm({
        title       : r.title        || "",
        description : r.description  || "",
        category    : r.category     || "Dinner",
        difficulty  : r.difficulty   || "Easy",
        prepTime    : r.prepTime     || "",
        cookTime    : r.cookTime     || "",
        servings    : r.servings     || "",
        ingredients : r.ingredients?.length  ? r.ingredients  : [""],
        instructions: r.instructions?.length ? r.instructions : [""],
        imageUrl    : r.imageUrl     || "",
        isPublic    : r.isPublic     ?? true,
      }))
      .catch(() => setError("Failed to load recipe. You may not have permission to edit it."))
      .finally(() => setLoading(false));
  }, [id]);

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  // Dynamic list helpers
  const listChange = (key, idx, val) =>
    setForm(f => { const a = [...f[key]]; a[idx] = val; return { ...f, [key]: a }; });
  const listAdd    = (key) => setForm(f => ({ ...f, [key]: [...f[key], ""] }));
  const listRemove = (key, idx) =>
    setForm(f => ({ ...f, [key]: f[key].filter((_, i) => i !== idx) }));

  const validate = () => {
    if (!form.title.trim())                     return "Recipe title is required.";
    if (form.ingredients.every(i => !i.trim())) return "Add at least one ingredient.";
    if (form.instructions.every(i => !i.trim())) return "Add at least one instruction step.";
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validate();
    if (err) return setError(err);
    setError(""); setSaving(true);
    try {
      await updateRecipe(id, {
        ...form,
        ingredients : form.ingredients.filter(Boolean),
        instructions: form.instructions.filter(Boolean),
        prepTime    : parseInt(form.prepTime)  || 0,
        cookTime    : parseInt(form.cookTime)  || 0,
        servings    : parseInt(form.servings)  || 0,
      });
      navigate("/my-recipes");
    } catch (err) {
      setError(err.message || "Failed to update recipe.");
    } finally {
      setSaving(false);
    }
  };

  // Loading spinner
  if (loading) return (
    <div className="recipe-form-page">
      <Navbar />
      <div className="load-center">
        <div className="spinner" />
        <p>Loading recipe…</p>
      </div>
      <style>{`
        .recipe-form-page { min-height:100vh; background:var(--bg-deep); }
        .load-center { display:flex; flex-direction:column; align-items:center; justify-content:center; gap:1rem; padding:6rem 2rem; color:var(--text-muted); }
        .spinner { width:40px; height:40px; border:3px solid var(--border); border-top-color:var(--accent); border-radius:50%; animation:spin 0.8s linear infinite; }
        @keyframes spin { to { transform:rotate(360deg); } }
      `}</style>
    </div>
  );

  // Error state (recipe not found or forbidden)
  if (error && !form) return (
    <div className="recipe-form-page">
      <Navbar />
      <div className="load-center">
        <p style={{ color: "var(--danger)" }}>⚠️ {error}</p>
        <button className="btn-ghost" onClick={() => navigate("/my-recipes")}>← My Recipes</button>
      </div>
    </div>
  );

  return (
    <div className="recipe-form-page">
      <Navbar />

      <div className="form-container">
        <div className="form-title-row">
          <button className="back-btn" onClick={() => navigate(-1)}>← Back</button>
          <h1 className="form-heading">Edit Recipe</h1>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {/* ── Basic info ──────────────────────────────── */}
          <div className="form-section">
            <h2 className="form-section-title">Basic Info</h2>
            <div className="field">
              <label>Recipe Title *</label>
              <input value={form.title} onChange={e => set("title", e.target.value)} required />
            </div>
            <div className="field">
              <label>Short Description</label>
              <textarea value={form.description} onChange={e => set("description", e.target.value)} rows={3} />
            </div>
            <div className="field">
              <label>Image URL</label>
              <input value={form.imageUrl} onChange={e => set("imageUrl", e.target.value)} placeholder="https://…" />
            </div>
          </div>

          {/* ── Details ─────────────────────────────────── */}
          <div className="form-section">
            <h2 className="form-section-title">Details</h2>
            <div className="row-3">
              <div className="field">
                <label>Category</label>
                <select value={form.category} onChange={e => set("category", e.target.value)}>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="field">
                <label>Difficulty</label>
                <select value={form.difficulty} onChange={e => set("difficulty", e.target.value)}>
                  {DIFFICULTIES.map(d => <option key={d}>{d}</option>)}
                </select>
              </div>
              <div className="field">
                <label>Servings</label>
                <input type="number" min="1" value={form.servings}
                  onChange={e => set("servings", e.target.value)} placeholder="4" />
              </div>
            </div>
            <div className="row-2">
              <div className="field">
                <label>Prep Time (min)</label>
                <input type="number" min="0" value={form.prepTime}
                  onChange={e => set("prepTime", e.target.value)} placeholder="15" />
              </div>
              <div className="field">
                <label>Cook Time (min)</label>
                <input type="number" min="0" value={form.cookTime}
                  onChange={e => set("cookTime", e.target.value)} placeholder="30" />
              </div>
            </div>
          </div>

          {/* ── Ingredients ─────────────────────────────── */}
          <div className="form-section">
            <h2 className="form-section-title">Ingredients</h2>
            <div className="dynamic-list">
              {form.ingredients.map((ing, idx) => (
                <div key={idx} className="list-row">
                  <span className="list-num">{idx + 1}</span>
                  <input value={ing}
                    onChange={e => listChange("ingredients", idx, e.target.value)}
                    placeholder="e.g. 2 cups plain flour" />
                  {form.ingredients.length > 1 && (
                    <button type="button" className="remove-btn"
                      onClick={() => listRemove("ingredients", idx)}>×</button>
                  )}
                </div>
              ))}
              <button type="button" className="add-row-btn"
                onClick={() => listAdd("ingredients")}>+ Add Ingredient</button>
            </div>
          </div>

          {/* ── Instructions ────────────────────────────── */}
          <div className="form-section">
            <h2 className="form-section-title">Instructions</h2>
            <div className="dynamic-list">
              {form.instructions.map((step, idx) => (
                <div key={idx} className="list-row">
                  <span className="list-num step">{idx + 1}</span>
                  <textarea value={step}
                    onChange={e => listChange("instructions", idx, e.target.value)}
                    placeholder={`Step ${idx + 1}…`} rows={2} />
                  {form.instructions.length > 1 && (
                    <button type="button" className="remove-btn"
                      onClick={() => listRemove("instructions", idx)}>×</button>
                  )}
                </div>
              ))}
              <button type="button" className="add-row-btn"
                onClick={() => listAdd("instructions")}>+ Add Step</button>
            </div>
          </div>

          {/* ── Visibility ──────────────────────────────── */}
          <div className="form-section">
            <h2 className="form-section-title">Visibility</h2>
            <div className="vis-toggle">
              <button type="button"
                className={`vis-btn ${form.isPublic ? "active" : ""}`}
                onClick={() => set("isPublic", true)}>🌍 Public</button>
              <button type="button"
                className={`vis-btn ${!form.isPublic ? "active" : ""}`}
                onClick={() => set("isPublic", false)}>🔒 Private</button>
            </div>
            <p className="vis-hint">
              {form.isPublic
                ? "Visible in the community feed and your public profile."
                : "Only you can see this recipe."}
            </p>
          </div>

          {error && <p className="form-error">⚠️ {error}</p>}

          <div className="form-footer">
            <button type="button" className="btn-ghost" onClick={() => navigate(-1)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? "Saving…" : "Save Changes"}
            </button>
          </div>
        </form>
      </div>

      <style>{`
        .recipe-form-page  { min-height:100vh; background:var(--bg-deep); padding-bottom:4rem; }
        .form-container    { max-width:760px; margin:0 auto; padding:2rem; display:flex; flex-direction:column; gap:1.5rem; }
        .form-title-row    { display:flex; align-items:center; gap:1rem; }
        .back-btn          { background:none; border:1px solid var(--border); color:var(--text-muted); border-radius:8px; padding:.45rem .9rem; cursor:pointer; font-size:.85rem; transition:all .2s; white-space:nowrap; }
        .back-btn:hover    { color:var(--text); border-color:var(--text-muted); }
        .form-heading      { font-family:var(--font-display); font-size:1.8rem; }
        .form-section      { background:var(--bg-card); border:1px solid var(--border); border-radius:16px; padding:1.5rem; display:flex; flex-direction:column; gap:1rem; }
        .form-section-title{ font-family:var(--font-display); font-size:.9rem; color:var(--accent); text-transform:uppercase; letter-spacing:.06em; margin-bottom:.25rem; }
        .field             { display:flex; flex-direction:column; gap:.35rem; }
        .field label       { font-size:.75rem; font-weight:600; color:var(--text-muted); text-transform:uppercase; letter-spacing:.05em; }
        .row-2 { display:grid; grid-template-columns:1fr 1fr; gap:1rem; }
        .row-3 { display:grid; grid-template-columns:1fr 1fr 1fr; gap:1rem; }
        @media(max-width:580px){ .row-2,.row-3{ grid-template-columns:1fr; } }
        .dynamic-list { display:flex; flex-direction:column; gap:.6rem; }
        .list-row     { display:flex; align-items:flex-start; gap:.65rem; }
        .list-num { width:28px; height:28px; border-radius:50%; flex-shrink:0; background:var(--bg-deep); border:1px solid var(--border); display:flex; align-items:center; justify-content:center; font-size:.72rem; color:var(--text-muted); margin-top:9px; }
        .list-num.step { background:var(--accent-soft); border-color:var(--accent); color:var(--accent); font-weight:700; }
        .list-row input,.list-row textarea { flex:1; resize:vertical; }
        .remove-btn { background:none; border:1px solid var(--border); color:var(--text-muted); border-radius:7px; width:30px; height:30px; cursor:pointer; font-size:1rem; flex-shrink:0; margin-top:6px; transition:all .15s; display:flex; align-items:center; justify-content:center; }
        .remove-btn:hover { border-color:var(--danger); color:var(--danger); }
        .add-row-btn { background:none; border:1px dashed var(--border); color:var(--text-muted); border-radius:9px; padding:.55rem; cursor:pointer; font-size:.83rem; text-align:left; transition:all .15s; }
        .add-row-btn:hover { border-color:var(--accent); color:var(--accent); }
        .vis-toggle { display:flex; gap:.75rem; }
        .vis-btn { flex:1; background:var(--bg-deep); border:1px solid var(--border); color:var(--text-muted); border-radius:10px; padding:.7rem; cursor:pointer; font-size:.88rem; font-weight:600; transition:all .2s; }
        .vis-btn.active { background:var(--accent-soft); border-color:var(--accent); color:var(--accent); }
        .vis-hint  { font-size:.8rem; color:var(--text-muted); margin:0; }
        .form-error{ background:rgba(239,68,68,.1); color:var(--danger); border-radius:10px; padding:.75rem 1rem; font-size:.88rem; }
        .form-footer{ display:flex; justify-content:flex-end; gap:.75rem; }
      `}</style>
    </div>
  );
}
