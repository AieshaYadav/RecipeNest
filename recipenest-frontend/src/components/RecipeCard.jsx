/**
 * RecipeCard.jsx
 * Displays a single recipe in card format.
 * Features:
 *  - Expandable "Read More" toggle for description
 *  - Like / Save toggle buttons (calls API)
 *  - Social media sharing (Twitter, Facebook, copy link)
 *  - Links to full recipe detail page and chef profile
 */
import { useState } from "react";
import { Link }     from "react-router-dom";
import { likeRecipe, unlikeRecipe, saveRecipe, unsaveRecipe } from "../data/api";

// Maps difficulty label to a colour
const DIFF_COLOUR = { Easy: "#22c55e", Medium: "#f59e0b", Hard: "#ef4444" };

export default function RecipeCard({ recipe, onUpdate }) {
  // Local optimistic state for likes/saves so the UI feels instant
  const [liked,      setLiked]      = useState(recipe.isLiked   || false);
  const [saved,      setSaved]      = useState(recipe.isSaved   || false);
  const [likeCount,  setLikeCount]  = useState(recipe.likeCount || 0);
  const [saveCount,  setSaveCount]  = useState(recipe.saveCount || 0);
  const [expanded,   setExpanded]   = useState(false); // "Read More" toggle
  const [showShare,  setShowShare]  = useState(false); // share dropdown
  const [copyDone,   setCopyDone]   = useState(false); // copy-link feedback

  const recipeUrl = `${window.location.origin}/recipes/${recipe.id}`;

  // ── Like toggle ──────────────────────────────────────────────────────────
  const handleLike = async (e) => {
    e.preventDefault(); // prevent Link navigation
    const newLiked = !liked;
    // Optimistic update
    setLiked(newLiked);
    setLikeCount(c => newLiked ? c + 1 : c - 1);
    try {
      newLiked ? await likeRecipe(recipe.id) : await unlikeRecipe(recipe.id);
    } catch {
      // Revert on error
      setLiked(!newLiked);
      setLikeCount(c => newLiked ? c - 1 : c + 1);
    }
  };

  // ── Save toggle ──────────────────────────────────────────────────────────
  const handleSave = async (e) => {
    e.preventDefault();
    const newSaved = !saved;
    setSaved(newSaved);
    setSaveCount(c => newSaved ? c + 1 : c - 1);
    try {
      newSaved ? await saveRecipe(recipe.id) : await unsaveRecipe(recipe.id);
    } catch {
      setSaved(!newSaved);
      setSaveCount(c => newSaved ? c - 1 : c + 1);
    }
  };

  // ── Social sharing ───────────────────────────────────────────────────────
  const shareTwitter  = (e) => {
    e.preventDefault();
    window.open(`https://twitter.com/intent/tweet?text=Check out this recipe: ${recipe.title}&url=${encodeURIComponent(recipeUrl)}`, "_blank");
    setShowShare(false);
  };
  const shareFacebook = (e) => {
    e.preventDefault();
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(recipeUrl)}`, "_blank");
    setShowShare(false);
  };
  const copyLink = (e) => {
    e.preventDefault();
    navigator.clipboard.writeText(recipeUrl).then(() => {
      setCopyDone(true);
      setTimeout(() => setCopyDone(false), 2000);
    });
    setShowShare(false);
  };

  // Truncate description for card preview
  const desc = recipe.description || "";
  const shortDesc = desc.length > 80 ? desc.slice(0, 80) + "…" : desc;

  return (
    <div className="recipe-card">
      {/* ── Thumbnail ─────────────────────────────────────────── */}
      <Link to={`/recipes/${recipe.id}`} className="card-image-wrap">
        {recipe.imageUrl
          ? <img src={recipe.imageUrl} alt={recipe.title} className="card-img" />
          : <div className="card-img-placeholder">🍽️</div>
        }
        {/* Category badge */}
        <span className="card-category">{recipe.category}</span>
      </Link>

      {/* ── Body ──────────────────────────────────────────────── */}
      <div className="card-body">
        {/* Title */}
        <Link to={`/recipes/${recipe.id}`} className="card-title">{recipe.title}</Link>

        {/* Description with Read More */}
        {desc && (
          <p className="card-desc">
            {expanded ? desc : shortDesc}
            {desc.length > 80 && (
              <button
                className="read-more-btn"
                onClick={(e) => { e.preventDefault(); setExpanded(v => !v); }}
              >
                {expanded ? " Read Less" : " Read More"}
              </button>
            )}
          </p>
        )}

        {/* Meta row: time, difficulty, servings */}
        <div className="card-meta">
          {(recipe.prepTime > 0 || recipe.cookTime > 0) && (
            <span className="meta-chip">⏱ {recipe.prepTime + recipe.cookTime} min</span>
          )}
          <span className="meta-chip" style={{ color: DIFF_COLOUR[recipe.difficulty] }}>
            ● {recipe.difficulty}
          </span>
          {recipe.servings > 0 && (
            <span className="meta-chip">🍴 {recipe.servings} servings</span>
          )}
        </div>

        {/* Chef credit */}
        <Link to={`/chefs/${recipe.userId}`} className="card-chef">
          <div className="chef-avatar-sm">
            {recipe.authorAvatar
              ? <img src={recipe.authorAvatar} alt={recipe.author} />
              : recipe.author?.[0]?.toUpperCase() || "C"
            }
          </div>
          <span>{recipe.author}</span>
        </Link>
      </div>

      {/* ── Footer: actions ───────────────────────────────────── */}
      <div className="card-footer">
        {/* Like */}
        <button
          className={`card-action-btn ${liked ? "liked" : ""}`}
          onClick={handleLike}
          title={liked ? "Unlike" : "Like"}
        >
          {liked ? "❤️" : "🤍"} {likeCount > 0 && <span>{likeCount}</span>}
        </button>

        {/* Save */}
        <button
          className={`card-action-btn ${saved ? "saved" : ""}`}
          onClick={handleSave}
          title={saved ? "Unsave" : "Save"}
        >
          {saved ? "🔖" : "📌"} {saveCount > 0 && <span>{saveCount}</span>}
        </button>

        {/* Comments count (navigates to detail) */}
        <Link to={`/recipes/${recipe.id}`} className="card-action-btn" title="Comments">
          💬 {recipe.commentCount > 0 && <span>{recipe.commentCount}</span>}
        </Link>

        {/* Share button */}
        <div className="share-wrap">
          <button
            className="card-action-btn"
            onClick={(e) => { e.preventDefault(); setShowShare(v => !v); }}
            title="Share"
          >
            🔗 Share
          </button>
          {showShare && (
            <div className="share-dropdown">
              <button onClick={shareTwitter}>𝕏 Twitter</button>
              <button onClick={shareFacebook}>f Facebook</button>
              <button onClick={copyLink}>{copyDone ? "✅ Copied!" : "📋 Copy Link"}</button>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .recipe-card {
          background   : var(--bg-card);
          border       : 1px solid var(--border);
          border-radius: 16px;
          overflow     : hidden;
          display      : flex;
          flex-direction: column;
          transition   : transform 0.2s, box-shadow 0.2s;
        }
        .recipe-card:hover {
          transform   : translateY(-3px);
          box-shadow  : 0 12px 40px rgba(0,0,0,0.4);
          border-color: var(--border-mid);
        }

        /* Thumbnail */
        .card-image-wrap {
          position     : relative;
          height       : 180px;
          overflow     : hidden;
          display      : block;
          background   : var(--bg-deep);
        }
        .card-img {
          width  : 100%;
          height : 100%;
          object-fit: cover;
          transition: transform 0.4s;
        }
        .recipe-card:hover .card-img { transform: scale(1.04); }
        .card-img-placeholder {
          width      : 100%;
          height     : 100%;
          display    : flex;
          align-items: center;
          justify-content: center;
          font-size  : 3rem;
          background : var(--bg-deep);
        }
        .card-category {
          position     : absolute;
          top          : 10px;
          right        : 10px;
          background   : rgba(14,13,11,0.85);
          color        : var(--accent);
          border       : 1px solid var(--accent-soft);
          border-radius: 20px;
          padding      : 0.2rem 0.7rem;
          font-size    : 0.72rem;
          font-weight  : 700;
          letter-spacing: 0.03em;
          backdrop-filter: blur(4px);
        }

        /* Body */
        .card-body   { padding: 1rem 1.1rem 0.5rem; flex: 1; display: flex; flex-direction: column; gap: 0.5rem; }
        .card-title  { font-family: var(--font-display); font-size: 1.05rem; color: var(--text); font-weight: 700; line-height: 1.3; }
        .card-title:hover { color: var(--accent); }
        .card-desc   { font-size: 0.82rem; color: var(--text-soft); line-height: 1.5; }
        .read-more-btn {
          background: none; border: none; color: var(--accent);
          font-size: 0.8rem; font-weight: 600; cursor: pointer; padding: 0;
        }
        .read-more-btn:hover { text-decoration: underline; }

        .card-meta   { display: flex; flex-wrap: wrap; gap: 0.5rem; }
        .meta-chip   { font-size: 0.75rem; color: var(--text-muted); white-space: nowrap; }

        .card-chef {
          display    : flex;
          align-items: center;
          gap        : 0.5rem;
          margin-top : auto;
          padding-top: 0.5rem;
          border-top : 1px solid var(--border);
          font-size  : 0.8rem;
          color      : var(--text-muted);
        }
        .card-chef:hover { color: var(--accent); }
        .chef-avatar-sm {
          width        : 24px;
          height       : 24px;
          border-radius: 50%;
          background   : var(--accent-soft);
          color        : var(--accent);
          font-size    : 0.7rem;
          font-weight  : 700;
          display      : flex;
          align-items  : center;
          justify-content: center;
          overflow     : hidden;
          flex-shrink  : 0;
        }
        .chef-avatar-sm img { width: 100%; height: 100%; object-fit: cover; }

        /* Footer actions */
        .card-footer {
          display    : flex;
          align-items: center;
          gap        : 0.3rem;
          padding    : 0.6rem 1rem;
          border-top : 1px solid var(--border);
          background : var(--bg-deep);
          flex-wrap  : wrap;
        }
        .card-action-btn {
          background   : none;
          border       : none;
          color        : var(--text-muted);
          font-size    : 0.8rem;
          cursor       : pointer;
          padding      : 0.3rem 0.6rem;
          border-radius: 6px;
          transition   : background 0.15s, color 0.15s;
          display      : flex;
          align-items  : center;
          gap          : 0.25rem;
          text-decoration: none;
        }
        .card-action-btn:hover { background: var(--bg-hover); color: var(--text); }
        .card-action-btn.liked { color: #ef4444; }
        .card-action-btn.saved { color: var(--accent); }

        /* Share dropdown */
        .share-wrap  { position: relative; }
        .share-dropdown {
          position     : absolute;
          bottom       : calc(100% + 6px);
          right        : 0;
          background   : var(--bg-card);
          border       : 1px solid var(--border-mid);
          border-radius: 10px;
          padding      : 0.4rem;
          display      : flex;
          flex-direction: column;
          gap          : 0.2rem;
          min-width    : 140px;
          z-index      : 50;
          box-shadow   : 0 8px 30px rgba(0,0,0,0.4);
        }
        .share-dropdown button {
          background   : none;
          border       : none;
          color        : var(--text-soft);
          font-size    : 0.82rem;
          padding      : 0.45rem 0.75rem;
          border-radius: 7px;
          cursor       : pointer;
          text-align   : left;
          transition   : background 0.15s;
          width        : 100%;
        }
        .share-dropdown button:hover { background: var(--bg-hover); color: var(--text); }
      `}</style>
    </div>
  );
}
