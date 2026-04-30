/**
 * Navbar.jsx — Shared navigation bar component.
 *
 * Technologies demonstrated:
 *  - React      : Functional component, hooks (useNavigate, useLocation)
 *  - JavaScript : handleLogout function clears localStorage, active link logic
 *  - HTML       : <nav>, <div>, <a>, <button>, <img> semantic elements
 *  - CSS        : Styles defined in index.css (.site-nav, .nav-logo, etc.)
 *
 * Rendered on every authenticated page via import in each page component.
 * Contains: logo, Feed/Chefs/My Recipes links, + New Recipe button,
 *           avatar (links to profile), and a Logout button.
 */
import { Link, useNavigate, useLocation } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  // Read logged-in user from localStorage (set on login)
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  /**
   * Returns "active" CSS class if the current URL starts with the given path.
   * Used to highlight the current page link in the navigation.
   * @param {string} path - Route path to check
   */
  const active = (path) => location.pathname.startsWith(path) ? "active" : "";

  /**
   * Logs the user out by clearing all auth data from localStorage
   * and redirecting to the login page.
   */
  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    /* nav element — semantic HTML landmark for navigation */
    <nav className="site-nav">

      {/* Brand logo — links back to the main feed */}
      <Link to="/dashboard" className="nav-logo">
        🍳 RecipeNest
      </Link>

      {/* Centre navigation links — Feed, Chefs, My Recipes */}
      <div className="nav-links">
        <Link to="/dashboard"  className={active("/dashboard")}>Feed</Link>
        <Link to="/chefs"      className={active("/chefs")}>Chefs</Link>
        <Link to="/my-recipes" className={active("/my-recipes")}>My Recipes</Link>
      </div>

      {/* Right-side actions: Add Recipe, Avatar, Logout */}
      <div className="nav-actions">

        {/* Quick-access button to create a new recipe */}
        <Link to="/add-recipe" className="nav-add">+ New Recipe</Link>

        {/* Avatar circle — links to the edit profile page */}
        <Link to="/profile" className="nav-avatar" title="Edit Profile">
          {user.avatarUrl
            ? <img src={user.avatarUrl} alt={user.username} />
            : (user.username?.[0]?.toUpperCase() || "C")
          }
        </Link>

        {/* Logout button — clears session and redirects to login */}
        <button
          className="nav-logout"
          onClick={handleLogout}
          title="Logout"
        >
          Logout
        </button>
      </div>
    </nav>
  );
}
