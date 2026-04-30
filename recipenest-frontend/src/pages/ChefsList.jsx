/**
 * ChefsList.jsx
 * Displays all registered chefs on the platform.
 * Required by the scenario: "Create a webpage that displays a list of chefs
 * with a brief description for each."
 *
 * Features:
 *  - Search chefs by name or bio
 *  - Click any chef card to view their full public profile
 */
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import { getAllChefs } from "../data/api";

export default function ChefsList() {
  const [chefs,   setChefs]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [query,   setQuery]   = useState("");

  // Load all chefs on mount
  useEffect(() => {
    getAllChefs()
      .then(setChefs)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Filter chefs by search query
  const filtered = chefs.filter(c => {
    const q = query.toLowerCase();
    return (
      c.username.toLowerCase().includes(q) ||
      c.bio?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="chefs-page">
      <Navbar />

      <div className="chefs-header">
        <h1 className="chefs-title">Meet the Chefs</h1>
        <p className="chefs-sub">Browse all the talented chefs sharing their recipes on RecipeNest.</p>

        {/* Search bar */}
        <div className="search-bar">
          <span>🔍</span>
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search chefs by name or bio…"
          />
          {query && (
            <button className="clear-btn" onClick={() => setQuery("")}>✕</button>
          )}
        </div>
      </div>

      <div className="chefs-content">
        {loading ? (
          // Skeleton loading state
          <div className="chefs-grid">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="chef-skeleton" style={{ animationDelay: `${i * 0.08}s` }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <span>👨‍🍳</span>
            <h3>No chefs found</h3>
            <p>{query ? `No results for "${query}"` : "No chefs have joined yet."}</p>
          </div>
        ) : (
          <>
            <p className="results-count">{filtered.length} chef{filtered.length !== 1 ? "s" : ""}</p>
            <div className="chefs-grid">
              {filtered.map(chef => (
                <ChefCard key={chef.id} chef={chef} />
              ))}
            </div>
          </>
        )}
      </div>

      <style>{`
        .chefs-page    { min-height: 100vh; background: var(--bg-deep); }

        .chefs-header  {
          text-align: center;
          padding   : 3rem 2rem 2rem;
          max-width : 640px;
          margin    : 0 auto;
        }
        .chefs-title { font-family: var(--font-display); font-size: 2.2rem; margin-bottom: 0.5rem; }
        .chefs-sub   { color: var(--text-muted); margin-bottom: 1.5rem; }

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
          flex: 1; background: none; border: none;
          border-radius: 0; padding: 0; font-size: 0.95rem;
        }
        .clear-btn { background: none; border: none; color: var(--text-muted); cursor: pointer; }
        .clear-btn:hover { color: var(--text); }

        .chefs-content { padding: 0 2rem 4rem; max-width: 1200px; margin: 0 auto; }
        .results-count { color: var(--text-muted); font-size: 0.82rem; margin-bottom: 1.25rem; }

        .chefs-grid {
          display              : grid;
          grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
          gap                  : 1.25rem;
        }
        .chef-skeleton {
          height       : 200px;
          background   : var(--bg-card);
          border-radius: 16px;
          border       : 1px solid var(--border);
          animation    : pulse 1.5s ease-in-out infinite;
        }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }

        .empty-state {
          text-align: center;
          padding   : 5rem;
          display   : flex;
          flex-direction: column;
          align-items: center;
          gap       : 0.6rem;
        }
        .empty-state span { font-size: 3rem; }
        .empty-state h3   { font-family: var(--font-display); font-size: 1.4rem; }
        .empty-state p    { color: var(--text-muted); }

        @media (max-width: 640px) {
          .chefs-header  { padding: 2rem 1rem 1.5rem; }
          .chefs-content { padding: 0 1rem 3rem; }
        }
      `}</style>
    </div>
  );
}

/**
 * Individual chef card displayed in the grid.
 * Shows avatar, name, bio snippet, and recipe count.
 * Links to the chef's full public profile.
 */
function ChefCard({ chef }) {
  const initials = chef.username?.[0]?.toUpperCase() || "C";

  return (
    <Link to={`/chefs/${chef.id}`} className="chef-card">
      {/* Avatar */}
      <div className="chef-avatar">
        {chef.avatarUrl
          ? <img src={chef.avatarUrl} alt={chef.username} />
          : <span>{initials}</span>
        }
      </div>

      {/* Info */}
      <div className="chef-info">
        <h3 className="chef-name">{chef.username}</h3>
        {chef.bio && (
          <p className="chef-bio">
            {chef.bio.length > 90 ? chef.bio.slice(0, 90) + "…" : chef.bio}
          </p>
        )}
        <div className="chef-stats">
          <span>🍳 {chef.recipeCount ?? 0} recipe{chef.recipeCount !== 1 ? "s" : ""}</span>
          <span className="view-profile">View Profile →</span>
        </div>
      </div>

      <style>{`
        .chef-card {
          background   : var(--bg-card);
          border       : 1px solid var(--border);
          border-radius: 16px;
          padding      : 1.5rem;
          display      : flex;
          flex-direction: column;
          align-items  : center;
          text-align   : center;
          gap          : 1rem;
          transition   : transform 0.2s, box-shadow 0.2s, border-color 0.2s;
          text-decoration: none;
        }
        .chef-card:hover {
          transform   : translateY(-3px);
          box-shadow  : 0 10px 35px rgba(0,0,0,0.35);
          border-color: var(--accent);
        }
        .chef-avatar {
          width        : 72px;
          height       : 72px;
          border-radius: 50%;
          background   : var(--accent-soft);
          border       : 3px solid var(--accent);
          display      : flex;
          align-items  : center;
          justify-content: center;
          overflow     : hidden;
          font-family  : var(--font-display);
          font-size    : 1.8rem;
          color        : var(--accent);
          flex-shrink  : 0;
        }
        .chef-avatar img { width: 100%; height: 100%; object-fit: cover; }

        .chef-info  { display: flex; flex-direction: column; gap: 0.4rem; width: 100%; }
        .chef-name  { font-family: var(--font-display); font-size: 1.1rem; color: var(--text); }
        .chef-bio   { font-size: 0.82rem; color: var(--text-muted); line-height: 1.5; }
        .chef-stats {
          display        : flex;
          justify-content: space-between;
          align-items    : center;
          font-size      : 0.78rem;
          color          : var(--text-muted);
          margin-top     : 0.25rem;
          padding-top    : 0.5rem;
          border-top     : 1px solid var(--border);
        }
        .view-profile { color: var(--accent); font-weight: 600; }
      `}</style>
    </Link>
  );
}
