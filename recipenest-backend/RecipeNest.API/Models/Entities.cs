/**
 * Entities.cs — EF Core entity models for RecipeNest.
 *
 * Models:
 *  - User        : Chef account with profile, avatar, and social media links
 *  - Recipe      : A recipe owned by a User
 *  - Like        : Many-to-many: User ↔ Recipe (composite PK)
 *  - Save        : Many-to-many: User ↔ Recipe (composite PK)
 *  - Comment     : A comment left by a User on a Recipe
 */
namespace RecipeNest.API.Models;

/// <summary>
/// Represents a registered chef on the platform.
/// </summary>
public class User
{
    public int      Id          { get; set; }
    public string   Username    { get; set; } = string.Empty;
    public string   Email       { get; set; } = string.Empty;
    public string   Password    { get; set; } = string.Empty; // BCrypt hash — never stored plain

    /// <summary>Short biography shown on the chef's public profile.</summary>
    public string?  Bio         { get; set; }

    /// <summary>URL of the chef's profile picture.</summary>
    public string?  AvatarUrl   { get; set; }

    // ── Social media contact links (scenario requirement) ──────────────
    /// <summary>Chef's Instagram profile URL.</summary>
    public string?  InstagramUrl { get; set; }

    /// <summary>Chef's Twitter / X profile URL.</summary>
    public string?  TwitterUrl  { get; set; }

    /// <summary>Chef's Facebook page URL.</summary>
    public string?  FacebookUrl { get; set; }

    public DateTime CreatedAt   { get; set; } = DateTime.UtcNow;

    // Navigation properties
    public ICollection<Recipe>  Recipes  { get; set; } = [];
    public ICollection<Like>    Likes    { get; set; } = [];
    public ICollection<Save>    Saves    { get; set; } = [];
    public ICollection<Comment> Comments { get; set; } = [];
}

/// <summary>
/// A recipe created and owned by a chef.
/// Ingredients and instructions are stored as JSON arrays in a single column
/// (simpler for SQLite; swap for a join table in SQL Server if preferred).
/// </summary>
public class Recipe
{
    public int      Id               { get; set; }
    public string   Title            { get; set; } = string.Empty;
    public string?  Description      { get; set; }
    public string?  ImageUrl         { get; set; }
    public string   Category         { get; set; } = "Dinner";
    public string   Difficulty       { get; set; } = "Easy";

    /// <summary>Preparation time in minutes.</summary>
    public int      PrepTime         { get; set; }

    /// <summary>Cooking time in minutes.</summary>
    public int      CookTime         { get; set; }

    public int      Servings         { get; set; }

    /// <summary>When true the recipe appears in the public community feed.</summary>
    public bool     IsPublic         { get; set; } = true;

    public DateTime CreatedAt        { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt        { get; set; } = DateTime.UtcNow;

    /// <summary>JSON-serialised list of ingredient strings.</summary>
    public string   IngredientsJson  { get; set; } = "[]";

    /// <summary>JSON-serialised list of instruction step strings.</summary>
    public string   InstructionsJson { get; set; } = "[]";

    // Foreign key + navigation
    public int  UserId { get; set; }
    public User User   { get; set; } = null!;

    public ICollection<Like>    Likes    { get; set; } = [];
    public ICollection<Save>    Saves    { get; set; } = [];
    public ICollection<Comment> Comments { get; set; } = [];
}

/// <summary>
/// Records that a user liked a recipe.
/// Uses a composite primary key (UserId + RecipeId).
/// </summary>
public class Like
{
    public int UserId   { get; set; }
    public int RecipeId { get; set; }
    public User   User   { get; set; } = null!;
    public Recipe Recipe { get; set; } = null!;
}

/// <summary>
/// Records that a user saved/bookmarked a recipe.
/// Uses a composite primary key (UserId + RecipeId).
/// </summary>
public class Save
{
    public int UserId   { get; set; }
    public int RecipeId { get; set; }
    public User   User   { get; set; } = null!;
    public Recipe Recipe { get; set; } = null!;
}

/// <summary>
/// A comment left by a user on a recipe.
/// </summary>
public class Comment
{
    public int      Id        { get; set; }
    public string   Text      { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public int    UserId   { get; set; }
    public int    RecipeId { get; set; }
    public User   User     { get; set; } = null!;
    public Recipe Recipe   { get; set; } = null!;
}
