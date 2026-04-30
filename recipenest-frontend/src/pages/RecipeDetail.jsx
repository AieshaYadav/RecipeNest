/**
 * RecipeDetail.jsx
 * Full single-recipe page — the destination when users click "Read More"
 * or a recipe title/link from any card.
 *
 * Shows:
 *  - Full recipe info (image, description, timing, difficulty)
 *  - Complete ingredients list
 *  - Step-by-step instructions
 *  - Like / Save buttons
 *  - Social media sharing (Twitter, Facebook, copy link)
 *  - Comments section (view, post, delete own)
 */
import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import {
  getRecipeById, likeRecipe, unlikeRecipe, saveRecipe, unsaveRecipe,
  getComments, addComment, deleteComment,
} from "../data/api";

const DIFF_COLOUR = { Easy: "#22c55e", Medium: "#f59e0b", Hard: "#ef4444" };

export default function RecipeDetail() {
  const { id }     = useParams();
  const navigate   = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");

  const [recipe,   setRecipe]   = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [posting,  setPosting]  = useState(false);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState("");
  const [liked,    setLiked]    = useState(false);
  const [saved,    setSaved]    = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [saveCount, setSaveCount] = useState(0);
  const [copied,   setCopied]   = useState(false);

  // Load recipe and comments on mount
  useEffect(() => {
    Promise.all([getRecipeById(id), getComments(id)])
      .then(([r, c]) => {
        setRecipe(r);
        setLiked(r.isLiked);
        setSaved(r.isSaved);
        setLikeCount(r.likeCount);
        setSaveCount(r.saveCount);
        setComments(c);
      })
      .catch(() => setError("Recipe not found."))
      .finally(() => setLoading(false));
  }, [id]);

  // ── Like toggle ───────────────────────────────────────────────────────────
  const handleLike = async () => {
    const newLiked = !liked;
    setLiked(newLiked);
    setLikeCount(c => newLiked ? c + 1 : c - 1);
    try {
      newLiked ? await likeRecipe(id) : await unlikeRecipe(id);
    } catch {
      setLiked(!newLiked);
      setLikeCount(c => newLiked ? c - 1 : c + 1);
    }
  };

  // ── Save toggle ───────────────────────────────────────────────────────────
  const handleSave = async () => {
    const newSaved = !saved;
    setSaved(newSaved);
    setSaveCount(c => newSaved ? c + 1 : c - 1);
    try {
      newSaved ? await saveRecipe(id) : await unsaveRecipe(id);
    } catch {
      setSaved(!newSaved);
      setSaveCount(c => newSaved ? c - 1 : c + 1);
    }
  };

  // ── Copy link ─────────────────────────────────────────────────────────────
  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // ── Share to Twitter ──────────────────────────────────────────────────────
  const shareTwitter  = () =>
    window.open(`https://twitter.com/intent/tweet?text=Check out: ${recipe.title}&url=${encodeURIComponent(window.location.href)}`, "_blank");

  // ── Share to Facebook ─────────────────────────────────────────────────────
  const shareFacebook = () =>
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`, "_blank");

  // ── Post comment ──────────────────────────────────────────────────────────
  const handleComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setPosting(true);
    try {
      const c = await addComment(id, newComment.trim());
      setComments(prev => [c, ...prev]);
      setNewComment("");
    } catch { /* silently fail */ }
    finally { setPosting(false); }
  };

  // ── Delete comment ────────────────────────────────────────────────────────
  const handleDeleteComment = async (commentId) => {
    if (!window.confirm("Delete this comment?")) return;
    try {
      await deleteComment(id, commentId);
      setComments(prev => prev.filter(c => c.id !== commentId));
    } catch { /* silently fail */ }
  };

  const totalTime = recipe ? recipe.prepTime + recipe.cookTime : 0;

  if (loading) return (
    <div className="detail-page"><Navbar />
      <div className="center-screen"><div className="spinner" /><p>Loading recipe…</p></div>
    </div>
  );

  if (error || !recipe) return (
    <div className="detail-page"><Navbar />
      <div className="center-screen">
        <p>😕 {error || "Recipe not found."}</p>
        <Link to="/dashboard" className="btn-ghost">← Back to Feed</Link>
      </div>
    </div>
  );

  return (
    <div className="detail-page">
      <Navbar />

      <div className="detail-inner">
        {/* Back link */}
        <button className="back-link" onClick={() => navigate(-1)}>← Back</button>

        {/* ── Hero image ──────────────────────────────────────── */}
        {recipe.imageUrl && (
          <div className="detail-hero-img">
            <img src={recipe.imageUrl} alt={recipe.title} />
          </div>
        )}

        {/* ── Title & meta ────────────────────────────────────── */}
        <div className="detail-header">
          <div>
            <span className="detail-category">{recipe.category}</span>
            <h1 className="detail-title">{recipe.title}</h1>
            {recipe.description && (
              <p className="detail-desc">{recipe.description}</p>
            )}

            {/* Chef credit */}
            <Link to={`/chefs/${recipe.userId}`} className="detail-chef">
              <div className="chef-avatar-sm">
                {recipe.authorAvatar
                  ? <img src={recipe.authorAvatar} alt={recipe.author} />
                  : recipe.author?.[0]?.toUpperCase()
                }
              </div>
              By <strong>{recipe.author}</strong>
            </Link>
          </div>

          {/* Action buttons */}
          <div className="detail-actions">
            <button className={`action-btn ${liked ? "active-like" : ""}`} onClick={handleLike}>
              {liked ? "❤️" : "🤍"} {likeCount > 0 ? likeCount : ""} Like
            </button>
            <button className={`action-btn ${saved ? "active-save" : ""}`} onClick={handleSave}>
              {saved ? "🔖" : "📌"} {saveCount > 0 ? saveCount : ""} Save
            </button>
            {recipe.userId === currentUser.id && (
              <Link to={`/edit-recipe/${recipe.id}`} className="action-btn">✏️ Edit</Link>
            )}
          </div>
        </div>

        {/* ── Quick stats ─────────────────────────────────────── */}
        <div className="quick-stats">
          {totalTime > 0 && (
            <div className="qs-item"><span className="qs-val">{totalTime} min</span><span className="qs-lbl">Total Time</span></div>
          )}
          {recipe.prepTime > 0 && (
            <div className="qs-item"><span className="qs-val">{recipe.prepTime} min</span><span className="qs-lbl">Prep</span></div>
          )}
          {recipe.cookTime > 0 && (
            <div className="qs-item"><span className="qs-val">{recipe.cookTime} min</span><span className="qs-lbl">Cook</span></div>
          )}
          {recipe.servings > 0 && (
            <div className="qs-item"><span className="qs-val">{recipe.servings}</span><span className="qs-lbl">Servings</span></div>
          )}
          <div className="qs-item">
            <span className="qs-val" style={{ color: DIFF_COLOUR[recipe.difficulty] }}>{recipe.difficulty}</span>
            <span className="qs-lbl">Difficulty</span>
          </div>
        </div>

        <div className="detail-body">
          {/* ── Ingredients ──────────────────────────────────── */}
          {recipe.ingredients?.length > 0 && (
            <section className="detail-section">
              <h2 className="section-heading">🧂 Ingredients</h2>
              <ul className="ingredient-list">
                {recipe.ingredients.map((ing, i) => (
                  <li key={i} className="ingredient-item">
                    <span className="ing-dot" />
                    {ing}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* ── Instructions ─────────────────────────────────── */}
          {recipe.instructions?.length > 0 && (
            <section className="detail-section">
              <h2 className="section-heading">📋 Instructions</h2>
              <ol className="instruction-list">
                {recipe.instructions.map((step, i) => (
                  <li key={i} className="instruction-step">
                    <span className="step-num">{i + 1}</span>
                    <p>{step}</p>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>

        {/* ── Share section ────────────────────────────────────── */}
        <section className="share-section">
          <h3 className="share-title">Share this recipe</h3>
          <div className="share-btns">
            <button className="share-btn twitter"  onClick={shareTwitter}>𝕏 Share on Twitter</button>
            <button className="share-btn facebook" onClick={shareFacebook}>f Share on Facebook</button>
            <button className="share-btn copy"     onClick={copyLink}>
              {copied ? "✅ Copied!" : "📋 Copy Link"}
            </button>
          </div>
        </section>

        {/* ── Comments ─────────────────────────────────────────── */}
        <section className="comments-section">
          <h3 className="comments-title">💬 Comments ({comments.length})</h3>

          {/* Post a comment */}
          <form className="comment-form" onSubmit={handleComment}>
            <textarea
              value={newComment}
              onChange={e => setNewComment(e.target.value)}
              placeholder="Share your thoughts on this recipe…"
              rows={3}
            />
            <button
              type="submit"
              className="btn-primary"
              disabled={posting || !newComment.trim()}
            >
              {posting ? "Posting…" : "Post Comment"}
            </button>
          </form>

          {/* Comments list */}
          <div className="comments-list">
            {comments.length === 0 ? (
              <p className="no-comments">No comments yet. Be the first!</p>
            ) : (
              comments.map(comment => (
                <div key={comment.id} className="comment-item">
                  <div className="comment-avatar">
                    {comment.avatarUrl
                      ? <img src={comment.avatarUrl} alt={comment.username} />
                      : comment.username?.[0]?.toUpperCase()
                    }
                  </div>
                  <div className="comment-body">
                    <div className="comment-header">
                      <Link to={`/chefs/${comment.userId}`} className="comment-author">
                        {comment.username}
                      </Link>
                      <span className="comment-date">
                        {new Date(comment.createdAt).toLocaleDateString()}
                      </span>
                      {/* Show delete only for own comments */}
                      {comment.userId === currentUser.id && (
                        <button
                          className="comment-delete"
                          onClick={() => handleDeleteComment(comment.id)}
                        >Delete</button>
                      )}
                    </div>
                    <p className="comment-text">{comment.text}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      <style>{`
        .detail-page  { min-height: 100vh; background: var(--bg-deep); }
        .detail-inner { max-width: 800px; margin: 0 auto; padding: 2rem; }

        .center-screen {
          display: flex; flex-direction: column; align-items: center;
          justify-content: center; gap: 1rem; padding: 6rem 2rem;
          color: var(--text-muted);
        }
        .spinner {
          width: 40px; height: 40px;
          border: 3px solid var(--border); border-top-color: var(--accent);
          border-radius: 50%; animation: spin 0.8s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        .back-link {
          background: none; border: none; color: var(--text-muted);
          font-size: 0.88rem; cursor: pointer; padding: 0 0 1.5rem;
          display: block; transition: color 0.2s;
        }
        .back-link:hover { color: var(--accent); }

        /* Hero image */
        .detail-hero-img {
          width: 100%; height: 360px; border-radius: 18px;
          overflow: hidden; margin-bottom: 1.75rem;
          background: var(--bg-card);
        }
        .detail-hero-img img { width: 100%; height: 100%; object-fit: cover; }

        /* Header */
        .detail-header {
          display: flex; justify-content: space-between;
          align-items: flex-start; gap: 1.5rem; flex-wrap: wrap;
          margin-bottom: 1.5rem;
        }
        .detail-category {
          display: inline-block;
          background: var(--accent-soft); color: var(--accent);
          border: 1px solid var(--accent); border-radius: 20px;
          padding: 0.2rem 0.8rem; font-size: 0.75rem; font-weight: 700;
          margin-bottom: 0.75rem; letter-spacing: 0.04em;
        }
        .detail-title { font-family: var(--font-display); font-size: 2rem; line-height: 1.2; margin-bottom: 0.75rem; }
        .detail-desc  { color: var(--text-soft); line-height: 1.7; margin-bottom: 1rem; }
        .detail-chef  {
          display: inline-flex; align-items: center; gap: 0.5rem;
          font-size: 0.85rem; color: var(--text-muted); text-decoration: none;
        }
        .detail-chef:hover { color: var(--accent); }
        .chef-avatar-sm {
          width: 28px; height: 28px; border-radius: 50%;
          background: var(--accent-soft); color: var(--accent);
          display: flex; align-items: center; justify-content: center;
          font-size: 0.75rem; font-weight: 700; overflow: hidden; flex-shrink: 0;
        }
        .chef-avatar-sm img { width: 100%; height: 100%; object-fit: cover; }

        .detail-actions { display: flex; flex-wrap: wrap; gap: 0.6rem; }
        .action-btn {
          display: flex; align-items: center; gap: 0.4rem;
          background: var(--bg-card); border: 1px solid var(--border);
          color: var(--text-muted); border-radius: 8px;
          padding: 0.55rem 1rem; font-size: 0.85rem; cursor: pointer;
          transition: all 0.2s; text-decoration: none; white-space: nowrap;
        }
        .action-btn:hover { border-color: var(--accent); color: var(--accent); }
        .action-btn.active-like { border-color: #ef4444; color: #ef4444; background: rgba(239,68,68,0.08); }
        .action-btn.active-save { border-color: var(--accent); color: var(--accent); background: var(--accent-soft); }

        /* Quick stats */
        .quick-stats {
          display: flex; flex-wrap: wrap; gap: 0;
          background: var(--bg-card); border: 1px solid var(--border);
          border-radius: 14px; overflow: hidden; margin-bottom: 2rem;
        }
        .qs-item {
          flex: 1; min-width: 80px;
          display: flex; flex-direction: column; align-items: center;
          padding: 1rem 0.5rem; border-right: 1px solid var(--border);
          gap: 0.3rem;
        }
        .qs-item:last-child { border-right: none; }
        .qs-val  { font-family: var(--font-display); font-size: 1.3rem; color: var(--accent); font-weight: 700; }
        .qs-lbl  { font-size: 0.7rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.05em; }

        /* Body sections */
        .detail-body { display: flex; flex-direction: column; gap: 2rem; margin-bottom: 2.5rem; }
        .detail-section {
          background: var(--bg-card); border: 1px solid var(--border);
          border-radius: 14px; padding: 1.5rem;
        }
        .section-heading {
          font-family: var(--font-display); font-size: 1.15rem;
          color: var(--text); margin-bottom: 1rem;
        }

        /* Ingredients */
        .ingredient-list { list-style: none; display: flex; flex-direction: column; gap: 0.6rem; }
        .ingredient-item { display: flex; align-items: center; gap: 0.75rem; font-size: 0.92rem; }
        .ing-dot {
          width: 8px; height: 8px; border-radius: 50%;
          background: var(--accent); flex-shrink: 0;
        }

        /* Instructions */
        .instruction-list { list-style: none; display: flex; flex-direction: column; gap: 1rem; }
        .instruction-step { display: flex; align-items: flex-start; gap: 1rem; }
        .step-num {
          width: 32px; height: 32px; border-radius: 50%;
          background: var(--accent); color: #fff;
          display: flex; align-items: center; justify-content: center;
          font-weight: 700; font-size: 0.85rem; flex-shrink: 0; margin-top: 2px;
        }
        .instruction-step p { line-height: 1.6; color: var(--text-soft); margin: 0; }

        /* Share section */
        .share-section {
          background: var(--bg-card); border: 1px solid var(--border);
          border-radius: 14px; padding: 1.5rem; margin-bottom: 2rem;
        }
        .share-title { font-family: var(--font-display); font-size: 1.1rem; margin-bottom: 1rem; }
        .share-btns  { display: flex; gap: 0.75rem; flex-wrap: wrap; }
        .share-btn {
          padding: 0.6rem 1.1rem; border-radius: 8px;
          font-size: 0.85rem; font-weight: 600; cursor: pointer;
          border: 1px solid; transition: opacity 0.2s;
          background: none;
        }
        .share-btn:hover { opacity: 0.75; }
        .share-btn.twitter  { border-color: #1da1f2; color: #1da1f2; }
        .share-btn.facebook { border-color: #1877f2; color: #1877f2; }
        .share-btn.copy     { border-color: var(--border-mid); color: var(--text-soft); }

        /* Comments */
        .comments-section { margin-bottom: 3rem; }
        .comments-title  { font-family: var(--font-display); font-size: 1.2rem; margin-bottom: 1.25rem; }
        .comment-form    { display: flex; flex-direction: column; gap: 0.75rem; margin-bottom: 1.5rem; }
        .comment-form textarea { resize: vertical; }

        .comments-list  { display: flex; flex-direction: column; gap: 1rem; }
        .no-comments    { color: var(--text-muted); font-size: 0.88rem; text-align: center; padding: 2rem; }

        .comment-item {
          display: flex; gap: 0.75rem;
          background: var(--bg-card); border: 1px solid var(--border);
          border-radius: 12px; padding: 1rem;
        }
        .comment-avatar {
          width: 36px; height: 36px; border-radius: 50%;
          background: var(--accent-soft); color: var(--accent);
          display: flex; align-items: center; justify-content: center;
          font-weight: 700; font-size: 0.82rem; overflow: hidden; flex-shrink: 0;
        }
        .comment-avatar img { width: 100%; height: 100%; object-fit: cover; }
        .comment-body   { flex: 1; }
        .comment-header { display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; margin-bottom: 0.4rem; }
        .comment-author { font-weight: 600; font-size: 0.88rem; color: var(--accent); text-decoration: none; }
        .comment-author:hover { text-decoration: underline; }
        .comment-date   { font-size: 0.75rem; color: var(--text-muted); }
        .comment-delete {
          background: none; border: none; color: var(--text-muted);
          font-size: 0.75rem; cursor: pointer; margin-left: auto;
          transition: color 0.2s;
        }
        .comment-delete:hover { color: var(--danger); }
        .comment-text   { font-size: 0.88rem; color: var(--text-soft); line-height: 1.6; }

        @media (max-width: 640px) {
          .detail-inner { padding: 1rem; }
          .detail-title { font-size: 1.5rem; }
          .detail-hero-img { height: 220px; }
          .quick-stats { gap: 0; }
          .qs-item { padding: 0.75rem 0.3rem; }
        }
      `}</style>
    </div>
  );
}
