# 🍳 RecipeNest — Full-Stack Chef Portal

**CIS051-2 Web Technologies and Platforms — Assignment 2**

RecipeNest is a full-stack web application where chefs share recipes and connect with food lovers.

---

## Tech Stack

| Layer     | Technology |
|-----------|-----------|
| Frontend  | React 18, Vite, React Router v6 |
| Backend   | ASP.NET Core 9, C# |
| Database  | SQLite via Entity Framework Core 9 |
| Auth      | JWT Bearer tokens, BCrypt password hashing |
| ORM       | Entity Framework Core (LINQ queries) |

---

## Project Structure

```
recipenest/
├── frontend/                        # React + Vite SPA
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   └── src/
│       ├── main.jsx                 # React entry point
│       ├── App.jsx                  # Router + global CSS
│       ├── data/
│       │   └── api.js               # All API calls
│       ├── components/
│       │   ├── Navbar.jsx           # Shared nav bar (with Logout)
│       │   └── RecipeCard.jsx       # Card with Like, Save, Share, Read More
│       └── pages/
│           ├── Login.jsx            # Sign in + register
│           ├── Dashboard.jsx        # Community feed (search + filter + sort)
│           ├── ChefsList.jsx        # All chefs directory
│           ├── ChefProfile.jsx      # Public chef profile + social links
│           ├── RecipeDetail.jsx     # Full recipe + comments + sharing
│           ├── MyRecipes.jsx        # Manage own recipes
│           ├── AddRecipe.jsx        # Create recipe form
│           ├── EditRecipe.jsx       # Edit recipe form
│           └── EditProfile.jsx      # Edit profile + social media links
│
└── backend/
    ├── RecipeNest.sln
    └── RecipeNest.API/
        ├── Program.cs               # App entry point, DI, middleware
        ├── appsettings.json
        ├── Controllers/
        │   ├── AuthController.cs    # POST /api/auth/register, /login
        │   ├── RecipesController.cs # Full CRUD + likes/saves/comments
        │   └── UsersController.cs   # GET all chefs, GET/PUT/DELETE profile
        ├── Services/
        │   ├── AuthService.cs       # Registration + login + JWT generation
        │   ├── RecipeService.cs     # Recipe logic (LINQ + EF Core)
        │   └── UserService.cs       # Profile management + chefs list
        ├── Models/
        │   ├── Entities.cs          # User, Recipe, Like, Save, Comment
        │   └── DTOs.cs              # Request/Response shapes + validation
        ├── Data/
        │   └── AppDbContext.cs      # EF Core DbContext + relationships
        └── Migrations/              # Auto-applied on startup
```

---

## Quick Start

### 1. Run the Backend

```bash
cd backend/RecipeNest.API

# Restore NuGet packages
dotnet restore

# Run the API (database is created automatically on first run)
dotnet run

# API runs at:  http://localhost:5000
# Swagger UI:   http://localhost:5000/swagger
```

> **Note:** The SQLite database file (`recipenest.db`) is created automatically
> in the project directory on first run. No manual migration steps needed.

### 2. Run the Frontend

```bash
cd frontend

# Install npm packages
npm install

# Start the development server
npm run dev

# App runs at: http://localhost:5173
```

### 3. Open in Browser

Navigate to **http://localhost:5173**, register a chef account, and start exploring.

---

## API Endpoints

### Authentication
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/register` | Create a new chef account |
| POST | `/api/auth/login`    | Log in, receive JWT token |

### Users / Chefs
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET    | `/api/users`      | ✅ | List all chefs (Chefs List page) |
| GET    | `/api/users/{id}` | ✅ | Get a chef's profile |
| PUT    | `/api/users/{id}` | ✅ | Update own profile + social links |
| DELETE | `/api/users/{id}` | ✅ | Delete own account |

### Recipes
| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| GET    | `/api/recipes`             | ❌ | Public community feed |
| GET    | `/api/recipes/mine`        | ✅ | My recipes (public + private) |
| GET    | `/api/recipes/user/{id}`   | ✅ | A specific chef's public recipes |
| GET    | `/api/recipes/{id}`        | ❌ | Single recipe detail |
| POST   | `/api/recipes`             | ✅ | Create a recipe |
| PUT    | `/api/recipes/{id}`        | ✅ | Update a recipe |
| DELETE | `/api/recipes/{id}`        | ✅ | Delete a recipe |
| POST   | `/api/recipes/{id}/like`   | ✅ | Like a recipe |
| DELETE | `/api/recipes/{id}/like`   | ✅ | Unlike a recipe |
| POST   | `/api/recipes/{id}/save`   | ✅ | Save/bookmark a recipe |
| DELETE | `/api/recipes/{id}/save`   | ✅ | Unsave a recipe |
| GET    | `/api/recipes/{id}/comments` | ❌ | Get comments |
| POST   | `/api/recipes/{id}/comments` | ✅ | Post a comment |
| DELETE | `/api/recipes/{id}/comments/{cId}` | ✅ | Delete own comment |

---

## Features Implemented

### Frontend Pages
- **Login / Register** — Animated toggle, form validation, JWT stored to localStorage
- **Dashboard** — Community feed with live search, category pills, sort (Newest/Oldest/A–Z/Most Liked)
- **Chefs List** — Directory of all registered chefs with search
- **Chef Profile** — Public profile with avatar, bio, social media links (Instagram/Twitter/Facebook), recipe portfolio with sorting
- **Recipe Detail** — Full recipe with ingredients, step-by-step instructions, like/save, comments, social sharing
- **My Recipes** — Manage your own recipes with filter (public/private) and sort
- **Add Recipe** — Full form with dynamic ingredient + instruction lists, visibility toggle
- **Edit Recipe** — Pre-populated version of the Add Recipe form
- **Edit Profile** — Update name, bio, avatar URL, social media links, password; danger zone for account deletion

### Interactive Features (Scenario Requirements)
- ✅ **Sorting options** — Newest, Oldest, A–Z, Most Liked on feed and profile pages
- ✅ **Read More buttons** — Expandable recipe card descriptions + full detail page
- ✅ **Social Media Sharing** — Twitter, Facebook, Copy Link on recipe cards and detail page
- ✅ **Logout** — Visible in the top navigation bar on every page
- ✅ **Social media contact links** — Instagram, Twitter, Facebook on chef profiles

### Backend
- ✅ JWT Bearer authentication (7-day tokens)
- ✅ BCrypt password hashing
- ✅ Full CRUD for recipes
- ✅ Entity Framework Core with LINQ (Where, Select, OrderBy, Any, FirstOrDefault, Count)
- ✅ Cascade delete (removing a user removes all their data)
- ✅ Input validation via DataAnnotations
- ✅ Swagger/OpenAPI documentation

---

## Production Notes

Before deploying:
1. Change `Jwt:Key` in `appsettings.json` to a long, random secret
2. Replace the SQLite connection string with SQL Server or PostgreSQL
3. Set the `VITE_API_URL` environment variable to the deployed API URL
4. Enable HTTPS in production
