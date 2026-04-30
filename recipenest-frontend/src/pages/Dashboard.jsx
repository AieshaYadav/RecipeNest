/**
 * Dashboard.jsx
 * The main community feed page showing all public recipes.
 * Features:
 *  - Live text search (title, description, chef name)
 *  - Category filter pills
 *  - Sort options: Newest, Oldest, A–Z, Most Liked
 *  - Skeleton loading states
 *  - Empty state with call to action
 */
import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import Navbar     from "../components/Navbar";
import RecipeCard from "../components/RecipeCard";
import { getPublicRecipes } from "../data/api";

const CATEGORIES = ["All","Breakfast","Lunch","Dinner","Dessert","Snack","Vegetarian","Vegan"];
const SORT_OPTIONS = [
  { value: "newest",    label: "Newest" },
  { value: "oldest",    label: "Oldest" },
  { value: "az",        label: "A–Z" },
  { value: "mostLiked", label: "Most Liked" },
];

export default function Dashboard() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [recipes,  setRecipes]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [query,    setQuery]    = useState("");
  const [category, setCategory] = useState("All");
  const [sort,     setSort]     = useState("newest");

  // Fetch all public recipes on mount
  useEffect(() => {
    getPublicRecipes()
      .then(setRecipes)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Filter + sort derived list — recalculated whenever deps change
  const filtered = useMemo(() => {
    let list = [...recipes];

    // Category filter
    if (category !== "All") list = list.filter(r => r.category === category);

    // Text search across title, description and author
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(r =>
        r.title.toLowerCase().includes(q) ||
        r.description?.toLowerCase().includes(q) ||
        r.author?.toLowerCase().includes(q)
      );
    }

    // Sorting
    switch (sort) {
      case "oldest":    list.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)); break;
      case "az":        list.sort((a, b) => a.title.localeCompare(b.title));                break;
      case "mostLiked": list.sort((a, b) => (b.likeCount || 0) - (a.likeCount || 0));      break;
      default:          list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)); // newest
    }
    return list;
  }, [recipes, query, category, sort]);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 18) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="dashboard-page">
      <Navbar />

      {/* Hero section */}
      <div className="dash-hero">
        <h2 className="dash-greeting">
          {greeting()}, <span className="accent">{user.username || "Chef"}</span> 👋
        </h2>
        <p className="dash-sub">Discover recipes shared by the community</p>

        {/* Search bar */}
        <div className="search-bar">
          <span>🔍</span>
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search recipes, ingredients, chefs…"
          />
          {query && (
            <button className="clear-search" onClick={() => setQuery("")}>✕</button>
          )}
        </div>
      </div>

      {/* Filter + Sort toolbar */}
      <div className="toolbar">
        {/* Category pills */}
        <div className="categories">
          {CATEGORIES.map(c => (
            <button
              key={c}
              className={`cat-pill ${category === c ? "active" : ""}`}
              onClick={() => setCategory(c)}
            >{c}</button>
          ))}
        </div>

        {/* Sort dropdown */}
        <div className="sort-wrap">
          <label htmlFor="sort">Sort:</label>
          <select
            id="sort"
            value={sort}
            onChange={e => setSort(e.target.value)}
            style={{ width: "auto", padding: "0.4rem 0.7rem" }}
          >
            {SORT_OPTIONS.map(o => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Results count */}
      {!loading && (
        <p className="results-count">
          {filtered.length} recipe{filtered.length !== 1 ? "s" : ""} found
        </p>
      )}

      {/* Recipe grid */}
      <div className="dash-content">
        {loading ? (
          <div className="recipe-grid">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="skeleton-card" style={{ animationDelay: `${i * 0.1}s` }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🍽️</div>
            <h3>No recipes found</h3>
            <p>{query ? `No results for "${query}"` : "Be the first to share a recipe!"}</p>
            <Link to="/add-recipe" className="btn-primary">+ Share a Recipe</Link>
          </div>
        ) : (
          <div className="recipe-grid">
            {filtered.map(recipe => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                onUpdate={updated => setRecipes(prev =>
                  prev.map(r => r.id === updated.id ? updated : r)
                )}
              />
            ))}
          </div>
        )}
      </div>

      <style>{`
        .dashboard-page { min-height: 100vh; background: var(--bg-deep); }

        .dash-hero {
          text-align: center;
          padding   : 3rem 2rem 2rem;
          max-width : 700px;
          margin    : 0 auto;
        }
        .dash-greeting { font-family: var(--font-display); font-size: 2rem; margin-bottom: 0.4rem; }
        .accent        { color: var(--accent); }
        .dash-sub      { color: var(--text-muted); margin-bottom: 1.5rem; }

        .search-bar {
          display    : flex;
          align-items: center;
          gap        : 0.75rem;
          background : var(--bg-card);
          border     : 1px solid var(--border);
          border-radius: 14px;
          padding    : 0.75rem 1.25rem;
          transition : border-color 0.2s;
        }
        .search-bar:focus-within { border-color: var(--accent); }
        .search-bar input {
          flex  : 1;
          background: none;
          border: none;
          border-radius: 0;
          padding: 0;
          font-size: 0.95rem;
        }
        .clear-search {
          background: none; border: none; color: var(--text-muted);
          cursor: pointer; font-size: 0.9rem; padding: 0;
        }
        .clear-search:hover { color: var(--text); }

        /* Toolbar */
        .toolbar {
          display    : flex;
          align-items: center;
          gap        : 1rem;
          flex-wrap  : wrap;
          padding    : 0 2rem 1rem;
          max-width  : 1200px;
          margin     : 0 auto;
        }
        .categories {
          display   : flex;
          gap       : 0.5rem;
          flex-wrap : wrap;
          flex      : 1;
        }
        .cat-pill {
          background   : var(--bg-card);
          border       : 1px solid var(--border);
          color        : var(--text-muted);
          border-radius: 20px;
          padding      : 0.35rem 0.9rem;
          font-size    : 0.8rem;
          font-weight  : 600;
          cursor       : pointer;
          transition   : all 0.15s;
          white-space  : nowrap;
        }
        .cat-pill:hover, .cat-pill.active {
          background: var(--accent); border-color: var(--accent); color: #fff;
        }
        .sort-wrap {
          display    : flex;
          align-items: center;
          gap        : 0.5rem;
          white-space: nowrap;
          font-size  : 0.85rem;
          color      : var(--text-muted);
        }

        .results-count {
          padding  : 0 2rem 0.75rem;
          max-width: 1200px;
          margin   : 0 auto;
          font-size: 0.82rem;
          color    : var(--text-muted);
        }

        .dash-content { padding: 0 2rem 4rem; max-width: 1200px; margin: 0 auto; }
        .recipe-grid  {
          display              : grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap                  : 1.5rem;
        }
        .skeleton-card {
          height       : 340px;
          background   : var(--bg-card);
          border-radius: 16px;
          border       : 1px solid var(--border);
          animation    : pulse 1.5s ease-in-out infinite;
        }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }

        .empty-state {
          text-align: center;
          padding   : 5rem 2rem;
          display   : flex;
          flex-direction: column;
          align-items: center;
          gap       : 0.75rem;
        }
        .empty-icon { font-size: 3.5rem; }
        .empty-state h3 { font-family: var(--font-display); font-size: 1.4rem; color: var(--text); }
        .empty-state p  { color: var(--text-muted); }

        @media (max-width: 640px) {
          .dash-hero { padding: 2rem 1rem 1.5rem; }
          .dash-greeting { font-size: 1.5rem; }
          .toolbar   { padding: 0 1rem 1rem; }
          .dash-content { padding: 0 1rem 3rem; }
          .results-count { padding: 0 1rem 0.5rem; }
        }
      `}</style>
    </div>
  );
}
