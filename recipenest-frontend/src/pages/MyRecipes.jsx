/**
 * MyRecipes.jsx
 * Displays the currently logged-in chef's own recipes (both public and private).
 * Allows the chef to:
 *  - See all their recipes in a sorted/filtered grid
 *  - Edit any recipe (links to EditRecipe page)
 *  - Delete any recipe (with confirmation)
 *  - See public/private visibility status
 *  - View stats (total, public, private count)
 */
import { useState, useEffect } from "react";
import { Link, useNavigate }   from "react-router-dom";
import Navbar                  from "../components/Navbar";
import RecipeCard              from "../components/RecipeCard";
import { getMyRecipes, deleteRecipe } from "../data/api";

export default function MyRecipes() {
  const navigate = useNavigate();

  const [recipes,  setRecipes]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [deleting, setDeleting] = useState(null); // ID of recipe being deleted
  const [toast,    setToast]    = useState("");
  const [filter,   setFilter]   = useState("all"); // "all" | "public" | "private"
  const [sort,     setSort]     = useState("newest");

  // Load chef's recipes on mount
  useEffect(() => {
    getMyRecipes()
      .then(setRecipes)
      .catch(() => showToast("Failed to load recipes."))
      .finally(() => setLoading(false));
  }, []);

  // Stats derived from recipe list
  const stats = {
    total:   recipes.length,
    public:  recipes.filter(r => r.isPublic).length,
    private: recipes.filter(r => !r.isPublic).length,
  };

  // Filter then sort
  const displayed = [...recipes]
    .filter(r => {
      if (filter === "public")  return r.isPublic;
      if (filter === "private") return !r.isPublic;
      return true;
    })
    .sort((a, b) => {
      switch (sort) {
        case "oldest":    return new Date(a.createdAt) - new Date(b.createdAt);
        case "az":        return a.title.localeCompare(b.title);
        case "mostLiked": return (b.likeCount || 0) - (a.likeCount || 0);
        default:          return new Date(b.createdAt) - new Date(a.createdAt);
      }
    });

  // Delete a recipe after confirmation
  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
    setDeleting(id);
    try {
      await deleteRecipe(id);
      setRecipes(prev => prev.filter(r => r.id !== id));
      showToast("Recipe deleted.");
    } catch {
      showToast("Failed to delete recipe.");
    } finally {
      setDeleting(null);
    }
  };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  return (
    <div className="my-recipes-page">
      <Navbar />

      {/* Page header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">My Recipes</h1>
          <p className="page-sub">Manage your full recipe portfolio</p>
        </div>
        <Link to="/add-recipe" className="btn-primary">+ New Recipe</Link>
      </div>

      {/* Stats bar */}
      <div className="stats-bar">
        <button
          className={`stat-btn ${filter === "all" ? "active" : ""}`}
          onClick={() => setFilter("all")}
        >
          <span className="stat-num">{stats.total}</span>
          <span className="stat-lbl">All</span>
        </button>
        <div className="stat-divider" />
        <button
          className={`stat-btn ${filter === "public" ? "active" : ""}`}
          onClick={() => setFilter("public")}
        >
          <span className="stat-num">{stats.public}</span>
          <span className="stat-lbl">🌍 Public</span>
        </button>
        <div className="stat-divider" />
        <button
          className={`stat-btn ${filter === "private" ? "active" : ""}`}
          onClick={() => setFilter("private")}
        >
          <span className="stat-num">{stats.private}</span>
          <span className="stat-lbl">🔒 Private</span>
        </button>

        {/* Sort control */}
        <div className="sort-wrap">
          <label htmlFor="sort-my">Sort:</label>
          <select
            id="sort-my"
            value={sort}
            onChange={e => setSort(e.target.value)}
            style={{ width: "auto", padding: "0.4rem 0.7rem" }}
          >
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="az">A–Z</option>
            <option value="mostLiked">Most Liked</option>
          </select>
        </div>
      </div>

      {/* Grid */}
      <div className="my-content">
        {loading ? (
          <div className="recipe-grid">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="skeleton-card" style={{ animationDelay: `${i * 0.1}s` }} />
            ))}
          </div>
        ) : displayed.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📝</div>
            <h3>
              {filter !== "all"
                ? `No ${filter} recipes`
                : "No recipes yet"
              }
            </h3>
            <p>Start building your recipe portfolio!</p>
            <Link to="/add-recipe" className="btn-primary">Create Your First Recipe</Link>
          </div>
        ) : (
          <div className="recipe-grid">
            {displayed.map(recipe => (
              <div key={recipe.id} className="recipe-wrapper">
                <RecipeCard recipe={recipe} />
                {/* Edit / Delete overlay row */}
                <div className="recipe-mgmt">
                  <span className={`vis-badge ${recipe.isPublic ? "pub" : "priv"}`}>
                    {recipe.isPublic ? "🌍 Public" : "🔒 Private"}
                  </span>
                  <div className="mgmt-btns">
                    <Link
                      to={`/edit-recipe/${recipe.id}`}
                      className="mgmt-btn edit"
                    >✏️ Edit</Link>
                    <button
                      className="mgmt-btn delete"
                      onClick={() => handleDelete(recipe.id, recipe.title)}
                      disabled={deleting === recipe.id}
                    >
                      {deleting === recipe.id ? "…" : "🗑️ Delete"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Toast notification */}
      {toast && <div className="toast">{toast}</div>}

      <style>{`
        .my-recipes-page { min-height: 100vh; background: var(--bg-deep); }

        .page-header {
          display: flex; align-items: center; justify-content: space-between;
          padding: 2rem 2rem 1.25rem; max-width: 1200px; margin: 0 auto; flex-wrap: wrap; gap: 1rem;
        }
        .page-title { font-family: var(--font-display); font-size: 1.9rem; margin: 0; }
        .page-sub   { color: var(--text-muted); font-size: 0.88rem; margin: 0.2rem 0 0; }

        /* Stats bar */
        .stats-bar {
          display: flex; align-items: center; gap: 1rem;
          padding: 1rem 2rem; max-width: 1200px; margin: 0 auto;
          background: var(--bg-card); border-top: 1px solid var(--border);
          border-bottom: 1px solid var(--border); flex-wrap: wrap;
        }
        .stat-btn {
          display: flex; flex-direction: column; align-items: center;
          background: none; border: none; cursor: pointer; padding: 0.25rem 0.5rem;
          border-radius: 8px; transition: background 0.15s; gap: 0.1rem;
        }
        .stat-btn:hover, .stat-btn.active { background: var(--accent-soft); }
        .stat-num  { font-family: var(--font-display); font-size: 1.4rem; color: var(--accent); }
        .stat-lbl  { font-size: 0.72rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em; white-space: nowrap; }
        .stat-divider { width: 1px; height: 36px; background: var(--border); }
        .sort-wrap { display: flex; align-items: center; gap: 0.5rem; font-size: 0.85rem; color: var(--text-muted); margin-left: auto; }

        .my-content { padding: 2rem; max-width: 1200px; margin: 0 auto; }
        .recipe-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 1.5rem;
        }
        .skeleton-card {
          height: 340px; background: var(--bg-card);
          border-radius: 16px; border: 1px solid var(--border);
          animation: pulse 1.5s ease-in-out infinite;
        }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }

        /* Management row below each card */
        .recipe-wrapper { display: flex; flex-direction: column; }
        .recipe-mgmt {
          background: var(--bg-card); border: 1px solid var(--border);
          border-top: none; border-radius: 0 0 14px 14px;
          padding: 0.6rem 0.9rem;
          display: flex; align-items: center; justify-content: space-between;
        }
        .vis-badge {
          font-size: 0.73rem; font-weight: 600;
          padding: 0.2rem 0.6rem; border-radius: 20px;
        }
        .vis-badge.pub  { background: rgba(34,197,94,0.1);  color: var(--success); }
        .vis-badge.priv { background: rgba(133,126,114,0.1); color: var(--text-muted); }
        .mgmt-btns { display: flex; gap: 0.4rem; }
        .mgmt-btn {
          background: none; border: 1px solid var(--border); color: var(--text-muted);
          border-radius: 7px; padding: 0.3rem 0.65rem; font-size: 0.78rem;
          cursor: pointer; text-decoration: none; transition: all 0.15s;
          display: inline-flex; align-items: center; gap: 0.3rem;
        }
        .mgmt-btn.edit:hover   { border-color: var(--accent); color: var(--accent); }
        .mgmt-btn.delete:hover { border-color: var(--danger); color: var(--danger); }
        .mgmt-btn:disabled     { opacity: 0.4; cursor: not-allowed; }

        /* Empty state */
        .empty-state {
          text-align: center; padding: 5rem 2rem;
          display: flex; flex-direction: column; align-items: center; gap: 0.75rem;
        }
        .empty-icon { font-size: 3.5rem; }
        .empty-state h3 { font-family: var(--font-display); font-size: 1.4rem; }
        .empty-state p  { color: var(--text-muted); }

        /* Toast */
        .toast {
          position: fixed; bottom: 2rem; left: 50%; transform: translateX(-50%);
          background: var(--bg-card); border: 1px solid var(--border-mid);
          color: var(--text); padding: 0.75rem 1.5rem; border-radius: 12px;
          font-size: 0.88rem; box-shadow: 0 8px 30px rgba(0,0,0,0.35);
          animation: slideUp 0.3s ease; z-index: 1000;
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateX(-50%) translateY(10px); }
          to   { opacity: 1; transform: translateX(-50%) translateY(0); }
        }

        @media (max-width: 640px) {
          .page-header { padding: 1.5rem 1rem 1rem; }
          .stats-bar   { padding: 0.75rem 1rem; }
          .my-content  { padding: 1.5rem 1rem 3rem; }
        }
      `}</style>
    </div>
  );
}
