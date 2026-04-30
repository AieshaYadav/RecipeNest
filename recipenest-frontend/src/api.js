/**
 * api.js — Centralised API client for RecipeNest.
 *
 * All communication with the ASP.NET Core backend goes through this file.
 * Uses the Fetch API with a JWT bearer token attached automatically.
 * On a 401 response the token is cleared and the user is redirected to /login.
 */

// Use Vite proxy — requests to /api are forwarded to http://localhost:5000/api by vite.config.js
// This avoids CORS issues since the browser sees requests staying on localhost:5173
const BASE_URL = import.meta.env.VITE_API_URL || "/api";

// ── Core fetch wrapper ────────────────────────────────────────────────────

/**
 * Performs an authenticated fetch request.
 * Attaches the stored JWT token and handles non-OK responses.
 * @param {string} path   - API path e.g. "/recipes"
 * @param {object} options - fetch options (method, body, etc.)
 * @returns {Promise<any>} - parsed JSON response
 */
async function request(path, options = {}) {
  const token = localStorage.getItem("token");

  const headers = {
    "Content-Type": "application/json",
    // Attach JWT if available
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });

  // Session expired — clear storage and redirect to login
  if (res.status === 401) {
    localStorage.clear();
    window.location.href = "/login";
    throw new Error("Session expired. Please log in again.");
  }

  // Parse response body (may be empty for 204 No Content)
  const text = await res.text();
  const data = text ? JSON.parse(text) : {};

  // Throw a meaningful error for non-OK responses
  if (!res.ok) {
    throw new Error(data.message || data.title || `Request failed (${res.status})`);
  }

  return data;
}

// ── Authentication ────────────────────────────────────────────────────────

/** Register a new chef account. Returns { token, user }. */
export const loginUser = (credentials) =>
  request("/auth/login", { method: "POST", body: JSON.stringify(credentials) });

/** Log in with email + password. Returns { token, user }. */
export const registerUser = (payload) =>
  request("/auth/register", { method: "POST", body: JSON.stringify(payload) });

// ── Users / Profiles ──────────────────────────────────────────────────────

/** Get any chef's public profile by their user ID. */
export const getChefById = (id) => request(`/users/${id}`);

/** Get all registered chefs (for the Chefs List page). */
export const getAllChefs = () => request("/users");

/** Update the current user's profile (name, bio, avatar, social links). */
export const updateProfile = (id, payload) =>
  request(`/users/${id}`, { method: "PUT", body: JSON.stringify(payload) });

/** Permanently delete the current user's account. */
export const deleteAccount = (id) =>
  request(`/users/${id}`, { method: "DELETE" });

// ── Recipes ───────────────────────────────────────────────────────────────

/** Fetch all public recipes for the community feed. */
export const getPublicRecipes = () => request("/recipes");

/** Fetch a single recipe by ID (public or the owner's private one). */
export const getRecipeById = (id) => request(`/recipes/${id}`);

/** Fetch only the current user's own recipes (public + private). */
export const getMyRecipes = () => request("/recipes/mine");

/** Fetch all public recipes belonging to a specific chef. */
export const getRecipesByChef = (userId) => request(`/recipes/user/${userId}`);

/** Create a new recipe. Requires authentication. */
export const createRecipe = (payload) =>
  request("/recipes", { method: "POST", body: JSON.stringify(payload) });

/** Update an existing recipe. Only the owner can do this. */
export const updateRecipe = (id, payload) =>
  request(`/recipes/${id}`, { method: "PUT", body: JSON.stringify(payload) });

/** Delete a recipe by ID. Only the owner can do this. */
export const deleteRecipe = (id) =>
  request(`/recipes/${id}`, { method: "DELETE" });

// ── Likes & Saves ─────────────────────────────────────────────────────────

/** Like a recipe. */
export const likeRecipe   = (id) => request(`/recipes/${id}/like`,  { method: "POST"   });
/** Remove a like from a recipe. */
export const unlikeRecipe = (id) => request(`/recipes/${id}/like`,  { method: "DELETE" });
/** Save/bookmark a recipe. */
export const saveRecipe   = (id) => request(`/recipes/${id}/save`,  { method: "POST"   });
/** Remove a saved recipe. */
export const unsaveRecipe = (id) => request(`/recipes/${id}/save`,  { method: "DELETE" });

// ── Comments ──────────────────────────────────────────────────────────────

/** Get all comments for a recipe. */
export const getComments  = (recipeId)        => request(`/recipes/${recipeId}/comments`);
/** Post a new comment on a recipe. */
export const addComment   = (recipeId, text)  => request(`/recipes/${recipeId}/comments`, {
  method: "POST", body: JSON.stringify({ text }),
});
/** Delete a comment (only the comment's author can do this). */
export const deleteComment = (recipeId, commentId) =>
  request(`/recipes/${recipeId}/comments/${commentId}`, { method: "DELETE" });
