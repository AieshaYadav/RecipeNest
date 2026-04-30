/**
 * App.jsx — Root application component.
 *
 * Technologies demonstrated:
 *  - React  : Component-based architecture, JSX syntax
 *  - JavaScript : Route guard logic, localStorage check
 *  - HTML   : Rendered via JSX — BrowserRouter wraps all page components
 *  - CSS    : Global styles loaded via index.css (imported in main.jsx)
 *
 * Sets up all client-side routes using React Router v6.
 * Protected routes redirect unauthenticated users to /login.
 */
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login        from "./pages/Login";
import Dashboard    from "./pages/Dashboard";
import ChefsList    from "./pages/ChefsList";
import ChefProfile  from "./pages/ChefProfile";
import MyRecipes    from "./pages/MyRecipes";
import AddRecipe    from "./pages/AddRecipe";
import EditRecipe   from "./pages/EditRecipe";
import RecipeDetail from "./pages/RecipeDetail";
import EditProfile  from "./pages/EditProfile";

/**
 * Private route guard component.
 * Checks for a JWT token in localStorage.
 * If no token exists, redirects to the login page.
 * If token exists, renders the protected child component.
 *
 * @param {object} props
 * @param {React.ReactNode} props.children - The protected page component
 */
function Private({ children }) {
  const token = localStorage.getItem("token");
  return token ? children : <Navigate to="/login" replace />;
}

/**
 * Root App component — defines the complete routing structure.
 *
 * Route structure:
 *  /login          — Authentication page (public)
 *  /dashboard      — Community recipe feed (protected)
 *  /chefs          — All chefs directory (protected)
 *  /chefs/:id      — Individual chef public profile (protected)
 *  /recipes/:id    — Full recipe detail page (protected)
 *  /my-recipes     — Chef's own recipe management (protected)
 *  /add-recipe     — Create new recipe form (protected)
 *  /edit-recipe/:id— Edit existing recipe form (protected)
 *  /profile        — Edit own profile (protected)
 */
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* ── Public routes ─────────────────────────── */}
        <Route path="/login"           element={<Login />} />

        {/* ── Protected routes ──────────────────────── */}
        <Route path="/dashboard"       element={<Private><Dashboard /></Private>} />
        <Route path="/chefs"           element={<Private><ChefsList /></Private>} />
        <Route path="/chefs/:id"       element={<Private><ChefProfile /></Private>} />
        <Route path="/recipes/:id"     element={<Private><RecipeDetail /></Private>} />
        <Route path="/my-recipes"      element={<Private><MyRecipes /></Private>} />
        <Route path="/add-recipe"      element={<Private><AddRecipe /></Private>} />
        <Route path="/edit-recipe/:id" element={<Private><EditRecipe /></Private>} />
        <Route path="/profile"         element={<Private><EditProfile /></Private>} />

        {/* ── Default redirects ─────────────────────── */}
        <Route path="/"  element={<Navigate to="/dashboard" replace />} />
        <Route path="*"  element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
