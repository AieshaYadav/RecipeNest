/**
 * ChefProfile.jsx
 * Public profile page for a chef — visible to all authenticated users.
 * Required by the scenario: "Build a profile page for chefs to showcase
 * who they are, their picture, and how food lovers can connect with them."
 *
 * Displays:
 *  - Chef avatar, name, bio
 *  - Social media contact links (Instagram, Twitter, Facebook)
 *  - The chef's public recipe portfolio
 *  - Recipe sorting options
 * Responsive design for mobile and desktop.
 */
import { useState, useEffect } from "react";
import { useParams, Link }     from "react-router-dom";
import Navbar                  from "../components/Navbar";
import RecipeCard              from "../components/RecipeCard";
import { getChefById, getRecipesByChef } from "../data/api";

const SORT_OPTIONS = [
  { value: "newest",    label: "Newest First" },
  { value: "oldest",    label: "Oldest First" },
  { value: "az",        label: "A–Z" },
  { value: "mostLiked", label: "Most Liked" },
];

export default function ChefProfile() {
  const { id } = useParams();

  const [chef,    setChef]    = useState(null);
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState("");
  const [sort,    setSort]    = useState("newest");

  // Load chef profile and their public recipes
  useEffect(() => {
    setLoading(true);
    Promise.all([getChefById(id), getRecipesByChef(id)])
      .then(([chefData, recipeData]) => {
        setChef(chefData);
        setRecipes(recipeData);
      })
      .catch(() => setError("Chef not found or unavailable."))
      .finally(() => setLoading(false));
  }, [id]);

  // Sort recipes client-side
  const sorted = [...recipes].sort((a, b) => {
    switch (sort) {
      case "oldest":    return new Date(a.createdAt) - new Date(b.createdAt);
      case "az":        return a.title.localeCompare(b.title);
      case "mostLiked": return (b.likeCount || 0) - (a.likeCount || 0);
      default:          return new Date(b.createdAt) - new Date(a.createdAt);
    }
  });

  const initials = chef?.username?.[0]?.toUpperCase() || "C";

  if (loading) return (
    <div className="chef-profile-page">
      <Navbar />
      <div className="loading-screen">
        <div className="spinner" />
        <p>Loading chef profile…</p>
      </div>
    </div>
  );

  if (error) return (
    <div className="chef-profile-page">
      <Navbar />
      <div className="error-screen">
        <p>😕 {error}</p>
        <Link to="/chefs" className="btn-ghost">← Back to Chefs</Link>
      </div>
    </div>
  );

  return (
    <div className="chef-profile-page">
      <Navbar />

      {/* ── Profile hero ────────────────────────────────────────────── */}
      <div className="profile-hero">
        <div className="hero-inner">
          {/* Avatar */}
          <div className="profile-avatar">
            {chef.avatarUrl
              ? <img src={chef.avatarUrl} alt={chef.username} />
              : <span>{initials}</span>
            }
          </div>

          {/* Info */}
          <div className="profile-info">
            <h1 className="profile-name">{chef.username}</h1>
            {chef.bio && <p className="profile-bio">{chef.bio}</p>}

            {/* Stats */}
            <div className="profile-stats">
              <div className="stat-item">
                <span className="stat-num">{recipes.length}</span>
                <span className="stat-label">Recipes</span>
              </div>
              <div className="stat-divider" />
              <div className="stat-item">
                <span className="stat-num">
                  {recipes.reduce((sum, r) => sum + (r.likeCount || 0), 0)}
                </span>
                <span className="stat-label">Total Likes</span>
              </div>
              <div className="stat-divider" />
              <div className="stat-item">
                <span className="stat-num">
                  {[...new Set(recipes.map(r => r.category))].length}
                </span>
                <span className="stat-label">Categories</span>
              </div>
            </div>

            {/* Social media contact links */}
            {(chef.instagramUrl || chef.twitterUrl || chef.facebookUrl) && (
              <div className="social-links">
                <p className="social-label">Connect with {chef.username}:</p>
                <div className="social-btns">
                  {chef.instagramUrl && (
                    <a href={chef.instagramUrl} target="_blank" rel="noreferrer" className="social-btn instagram">
                      📷 Instagram
                    </a>
                  )}
                  {chef.twitterUrl && (
                    <a href={chef.twitterUrl} target="_blank" rel="noreferrer" className="social-btn twitter">
                      𝕏 Twitter
                    </a>
                  )}
                  {chef.facebookUrl && (
                    <a href={chef.facebookUrl} target="_blank" rel="noreferrer" className="social-btn facebook">
                      f Facebook
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Recipe portfolio ────────────────────────────────────────── */}
      <div className="portfolio-section">
        <div className="portfolio-header">
          <h2 className="portfolio-title">
            Recipe Portfolio
            <span className="count-badge">{recipes.length}</span>
          </h2>

          {/* Sort control */}
          {recipes.length > 1 && (
            <div className="sort-wrap">
              <label htmlFor="sort-select">Sort:</label>
              <select
                id="sort-select"
                value={sort}
                onChange={e => setSort(e.target.value)}
                style={{ width: "auto", padding: "0.4rem 0.7rem" }}
              >
                {SORT_OPTIONS.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        {sorted.length === 0 ? (
          <div className="no-recipes">
            <span>🍳</span>
            <p>{chef.username} hasn't shared any recipes yet.</p>
          </div>
        ) : (
          <div className="recipe-grid">
            {sorted.map(recipe => (
              <RecipeCard key={recipe.id} recipe={recipe} />
            ))}
          </div>
        )}
      </div>

      <style>{`
        .chef-profile-page { min-height: 100vh; background: var(--bg-deep); }

        /* Loading / Error screens */
        .loading-screen, .error-screen {
          display       : flex;
          flex-direction: column;
          align-items   : center;
          justify-content: center;
          gap           : 1rem;
          padding       : 6rem 2rem;
          color         : var(--text-muted);
        }
        .spinner {
          width : 40px; height: 40px;
          border: 3px solid var(--border);
          border-top-color: var(--accent);
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        /* Profile hero */
        .profile-hero {
          background    : var(--bg-card);
          border-bottom : 1px solid var(--border);
          padding       : 3rem 2rem;
        }
        .hero-inner {
          max-width : 900px;
          margin    : 0 auto;
          display   : flex;
          gap       : 2.5rem;
          align-items: flex-start;
        }
        @media (max-width: 640px) {
          .hero-inner   { flex-direction: column; align-items: center; text-align: center; }
          .social-btns  { justify-content: center; }
          .profile-stats { justify-content: center; }
        }

        .profile-avatar {
          width        : 120px;
          height       : 120px;
          border-radius: 50%;
          background   : var(--accent-soft);
          border       : 4px solid var(--accent);
          display      : flex;
          align-items  : center;
          justify-content: center;
          font-family  : var(--font-display);
          font-size    : 3rem;
          color        : var(--accent);
          overflow     : hidden;
          flex-shrink  : 0;
        }
        .profile-avatar img { width: 100%; height: 100%; object-fit: cover; }

        .profile-info   { flex: 1; display: flex; flex-direction: column; gap: 1rem; }
        .profile-name   { font-family: var(--font-display); font-size: 2rem; margin: 0; }
        .profile-bio    { color: var(--text-soft); line-height: 1.6; margin: 0; }

        .profile-stats  { display: flex; align-items: center; gap: 1.5rem; }
        .stat-item      { display: flex; flex-direction: column; align-items: center; }
        .stat-num       { font-family: var(--font-display); font-size: 1.6rem; color: var(--accent); }
        .stat-label     { font-size: 0.72rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em; }
        .stat-divider   { width: 1px; height: 36px; background: var(--border); }

        /* Social links */
        .social-links  { display: flex; flex-direction: column; gap: 0.5rem; }
        .social-label  { font-size: 0.8rem; color: var(--text-muted); }
        .social-btns   { display: flex; gap: 0.6rem; flex-wrap: wrap; }
        .social-btn {
          padding      : 0.45rem 1rem;
          border-radius: 8px;
          font-size    : 0.82rem;
          font-weight  : 600;
          text-decoration: none;
          transition   : opacity 0.2s;
          border       : 1px solid;
        }
        .social-btn:hover { opacity: 0.8; }
        .social-btn.instagram { border-color: #e1306c; color: #e1306c; background: rgba(225,48,108,0.08); }
        .social-btn.twitter   { border-color: #1da1f2; color: #1da1f2; background: rgba(29,161,242,0.08); }
        .social-btn.facebook  { border-color: #1877f2; color: #1877f2; background: rgba(24,119,242,0.08); }

        /* Portfolio section */
        .portfolio-section {
          max-width: 1200px;
          margin   : 0 auto;
          padding  : 2.5rem 2rem 4rem;
        }
        .portfolio-header {
          display        : flex;
          align-items    : center;
          justify-content: space-between;
          margin-bottom  : 1.5rem;
          gap            : 1rem;
          flex-wrap      : wrap;
        }
        .portfolio-title {
          font-family : var(--font-display);
          font-size   : 1.5rem;
          display     : flex;
          align-items : center;
          gap         : 0.6rem;
        }
        .count-badge {
          background   : var(--accent-soft);
          color        : var(--accent);
          border       : 1px solid var(--accent);
          border-radius: 20px;
          padding      : 0.1rem 0.6rem;
          font-size    : 0.8rem;
          font-weight  : 700;
          font-family  : var(--font-body);
        }
        .sort-wrap {
          display    : flex;
          align-items: center;
          gap        : 0.5rem;
          font-size  : 0.85rem;
          color      : var(--text-muted);
        }

        .no-recipes {
          text-align : center;
          padding    : 4rem;
          color      : var(--text-muted);
          display    : flex;
          flex-direction: column;
          align-items: center;
          gap        : 0.75rem;
        }
        .no-recipes span { font-size: 3rem; }

        .recipe-grid {
          display              : grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap                  : 1.5rem;
        }
        @media (max-width: 640px) {
          .portfolio-section { padding: 2rem 1rem 3rem; }
        }
      `}</style>
    </div>
  );
}
