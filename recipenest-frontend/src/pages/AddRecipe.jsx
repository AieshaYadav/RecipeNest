/**
 * AddRecipe.jsx
 * Form for creating a new recipe.
 * Sections: Basic Info, Details (category/difficulty/times), Ingredients,
 * Instructions, Visibility toggle.
 * Dynamic ingredient and instruction lists allow adding/removing rows.
 * Client-side validation before submission.
 */
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { createRecipe } from "../data/api";

const CATEGORIES  = ["Breakfast","Lunch","Dinner","Dessert","Snack","Vegetarian","Vegan"];
const DIFFICULTIES = ["Easy","Medium","Hard"];

const EMPTY_FORM = {
  title: "", description: "", category: "Dinner",
  difficulty: "Easy", prepTime: "", cookTime: "", servings: "",
  ingredients: [""], instructions: [""],
  imageUrl: "", isPublic: true,
};

export default function AddRecipe() {
  const navigate = useNavigate();
  const [form,    setForm]    = useState(EMPTY_FORM);
  const [saving,  setSaving]  = useState(false);
  const [error,   setError]   = useState("");

  // Generic field setter
  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  // Dynamic list helpers (ingredients / instructions)
  const listChange = (key, idx, val) =>
    setForm(f => { const a = [...f[key]]; a[idx] = val; return { ...f, [key]: a }; });
  const listAdd    = (key) => setForm(f => ({ ...f, [key]: [...f[key], ""] }));
  const listRemove = (key, idx) =>
    setForm(f => ({ ...f, [key]: f[key].filter((_, i) => i !== idx) }));

  // Client-side validation
  const validate = () => {
    if (!form.title.trim())                             return "Recipe title is required.";
    if (form.ingredients.every(i => !i.trim()))         return "Add at least one ingredient.";
    if (form.instructions.every(i => !i.trim()))        return "Add at least one instruction step.";
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validate();
    if (err) return setError(err);
    setError(""); setSaving(true);
    try {
      await createRecipe({
        ...form,
        ingredients : form.ingredients.filter(Boolean),
        instructions: form.instructions.filter(Boolean),
        prepTime    : parseInt(form.prepTime)  || 0,
        cookTime    : parseInt(form.cookTime)  || 0,
        servings    : parseInt(form.servings)  || 0,
      });
      navigate("/my-recipes");
    } catch (err) {
      setError(err.message || "Failed to save recipe.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="recipe-form-page">
      <Navbar />

      <div className="form-container">
        <div className="form-title-row">
          <button className="back-btn" onClick={() => navigate(-1)}>← Back</button>
          <h1 className="form-heading">New Recipe</h1>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {/* ── Basic info ──────────────────────────────── */}
          <FormSection title="Basic Info">
            <Field label="Recipe Title *">
              <input
                value={form.title}
                onChange={e => set("title", e.target.value)}
                placeholder="e.g. Creamy Garlic Pasta"
                required
              />
            </Field>
            <Field label="Short Description">
              <textarea
                value={form.description}
                onChange={e => set("description", e.target.value)}
                placeholder="A few words about this dish…"
                rows={3}
              />
            </Field>
            <Field label="Image URL">
              <input
                value={form.imageUrl}
                onChange={e => set("imageUrl", e.target.value)}
                placeholder="https://…"
              />
            </Field>
          </FormSection>

          {/* ── Details ─────────────────────────────────── */}
          <FormSection title="Details">
            <div className="row-3">
              <Field label="Category">
                <select value={form.category} onChange={e => set("category", e.target.value)}>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </Field>
              <Field label="Difficulty">
                <select value={form.difficulty} onChange={e => set("difficulty", e.target.value)}>
                  {DIFFICULTIES.map(d => <option key={d}>{d}</option>)}
                </select>
              </Field>
              <Field label="Servings">
                <input type="number" min="1" value={form.servings}
                  onChange={e => set("servings", e.target.value)} placeholder="4" />
              </Field>
            </div>
            <div className="row-2">
              <Field label="Prep Time (min)">
                <input type="number" min="0" value={form.prepTime}
                  onChange={e => set("prepTime", e.target.value)} placeholder="15" />
              </Field>
              <Field label="Cook Time (min)">
                <input type="number" min="0" value={form.cookTime}
                  onChange={e => set("cookTime", e.target.value)} placeholder="30" />
              </Field>
            </div>
          </FormSection>

          {/* ── Ingredients ─────────────────────────────── */}
          <FormSection title="Ingredients">
            <DynamicList
              items={form.ingredients}
              placeholder="e.g. 2 cups plain flour"
              onChange={(idx, val) => listChange("ingredients", idx, val)}
              onAdd={() => listAdd("ingredients")}
              onRemove={idx => listRemove("ingredients", idx)}
              addLabel="+ Add Ingredient"
            />
          </FormSection>

          {/* ── Instructions ────────────────────────────── */}
          <FormSection title="Instructions">
            <DynamicList
              items={form.instructions}
              placeholder="Describe this step…"
              textarea
              onChange={(idx, val) => listChange("instructions", idx, val)}
              onAdd={() => listAdd("instructions")}
              onRemove={idx => listRemove("instructions", idx)}
              addLabel="+ Add Step"
              stepNumbers
            />
          </FormSection>

          {/* ── Visibility ──────────────────────────────── */}
          <FormSection title="Visibility">
            <div className="vis-toggle">
              <button type="button"
                className={`vis-btn ${form.isPublic ? "active" : ""}`}
                onClick={() => set("isPublic", true)}
              >🌍 Public</button>
              <button type="button"
                className={`vis-btn ${!form.isPublic ? "active" : ""}`}
                onClick={() => set("isPublic", false)}
              >🔒 Private</button>
            </div>
            <p className="vis-hint">
              {form.isPublic
                ? "This recipe will appear in the community feed and on your public profile."
                : "Only you can see this recipe — it will not appear in the community feed."}
            </p>
          </FormSection>

          {/* Error message */}
          {error && <p className="form-error">⚠️ {error}</p>}

          {/* Submit */}
          <div className="form-footer">
            <button type="button" className="btn-ghost" onClick={() => navigate(-1)}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? "Saving…" : "Publish Recipe"}
            </button>
          </div>
        </form>
      </div>

      <FormStyles />
    </div>
  );
}

// ── Shared sub-components ──────────────────────────────────────────────────

/** Collapsible form section with a title */
function FormSection({ title, children }) {
  return (
    <div className="form-section">
      <h2 className="form-section-title">{title}</h2>
      {children}
    </div>
  );
}

/** Labelled field wrapper */
function Field({ label, children }) {
  return (
    <div className="field">
      <label>{label}</label>
      {children}
    </div>
  );
}

/**
 * Dynamic list of text inputs (or textareas).
 * Used for both ingredients and instructions.
 */
function DynamicList({ items, placeholder, textarea, onChange, onAdd, onRemove, addLabel, stepNumbers }) {
  return (
    <div className="dynamic-list">
      {items.map((item, idx) => (
        <div key={idx} className="list-row">
          <span className={`list-num ${stepNumbers ? "step" : ""}`}>{idx + 1}</span>
          {textarea
            ? <textarea
                value={item}
                onChange={e => onChange(idx, e.target.value)}
                placeholder={placeholder}
                rows={2}
              />
            : <input
                value={item}
                onChange={e => onChange(idx, e.target.value)}
                placeholder={placeholder}
              />
          }
          {items.length > 1 && (
            <button type="button" className="remove-btn" onClick={() => onRemove(idx)}>×</button>
          )}
        </div>
      ))}
      <button type="button" className="add-row-btn" onClick={onAdd}>{addLabel}</button>
    </div>
  );
}

/** CSS scoped to the form pages (shared by AddRecipe + EditRecipe) */
function FormStyles() {
  return (
    <style>{`
      .recipe-form-page { min-height: 100vh; background: var(--bg-deep); padding-bottom: 4rem; }
      .form-container   { max-width: 760px; margin: 0 auto; padding: 2rem; display: flex; flex-direction: column; gap: 1.5rem; }
      .form-title-row   { display: flex; align-items: center; gap: 1rem; }
      .back-btn {
        background: none; border: 1px solid var(--border); color: var(--text-muted);
        border-radius: 8px; padding: 0.45rem 0.9rem; cursor: pointer; font-size: 0.85rem;
        transition: all 0.2s; white-space: nowrap;
      }
      .back-btn:hover  { color: var(--text); border-color: var(--text-muted); }
      .form-heading    { font-family: var(--font-display); font-size: 1.8rem; }

      .form-section    {
        background: var(--bg-card); border: 1px solid var(--border);
        border-radius: 16px; padding: 1.5rem; display: flex; flex-direction: column; gap: 1rem;
      }
      .form-section-title {
        font-family: var(--font-display); font-size: 0.9rem;
        color: var(--accent); text-transform: uppercase; letter-spacing: 0.06em;
        margin-bottom: 0.25rem;
      }
      .field         { display: flex; flex-direction: column; gap: 0.35rem; }
      .field label   { font-size: 0.75rem; font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em; }
      .row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
      .row-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1rem; }
      @media (max-width: 580px) { .row-2, .row-3 { grid-template-columns: 1fr; } }

      .dynamic-list  { display: flex; flex-direction: column; gap: 0.6rem; }
      .list-row      { display: flex; align-items: flex-start; gap: 0.65rem; }
      .list-num {
        width: 28px; height: 28px; border-radius: 50%; flex-shrink: 0;
        background: var(--bg-deep); border: 1px solid var(--border);
        display: flex; align-items: center; justify-content: center;
        font-size: 0.72rem; color: var(--text-muted); margin-top: 9px;
      }
      .list-num.step { background: var(--accent-soft); border-color: var(--accent); color: var(--accent); font-weight: 700; }
      .list-row input, .list-row textarea {
        flex: 1; resize: vertical;
      }
      .remove-btn {
        background: none; border: 1px solid var(--border); color: var(--text-muted);
        border-radius: 7px; width: 30px; height: 30px; cursor: pointer; font-size: 1rem;
        flex-shrink: 0; margin-top: 6px; transition: all 0.15s;
        display: flex; align-items: center; justify-content: center;
      }
      .remove-btn:hover { border-color: var(--danger); color: var(--danger); }
      .add-row-btn {
        background: none; border: 1px dashed var(--border);
        color: var(--text-muted); border-radius: 9px; padding: 0.55rem;
        cursor: pointer; font-size: 0.83rem; text-align: left; transition: all 0.15s;
      }
      .add-row-btn:hover { border-color: var(--accent); color: var(--accent); }

      .vis-toggle { display: flex; gap: 0.75rem; }
      .vis-btn {
        flex: 1; background: var(--bg-deep); border: 1px solid var(--border);
        color: var(--text-muted); border-radius: 10px; padding: 0.7rem;
        cursor: pointer; font-size: 0.88rem; font-weight: 600; transition: all 0.2s;
      }
      .vis-btn.active { background: var(--accent-soft); border-color: var(--accent); color: var(--accent); }
      .vis-hint { font-size: 0.8rem; color: var(--text-muted); margin: 0; }

      .form-error {
        background: rgba(239,68,68,0.1); color: var(--danger);
        border-radius: 10px; padding: 0.75rem 1rem; font-size: 0.88rem;
      }
      .form-footer { display: flex; justify-content: flex-end; gap: 0.75rem; }
    `}</style>
  );
}
