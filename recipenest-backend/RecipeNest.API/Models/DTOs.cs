/**
 * DTOs.cs — Data Transfer Objects for RecipeNest API.
 *
 * These classes define the shapes of data flowing in and out of the API.
 * DataAnnotations provide server-side input validation.
 */
using System.ComponentModel.DataAnnotations;

namespace RecipeNest.API.Models.DTOs;

// ── Authentication ────────────────────────────────────────────────────────

/// <summary>Request body for POST /api/auth/register</summary>
public class RegisterRequest
{
    [Required(ErrorMessage = "Username is required.")]
    [StringLength(64, MinimumLength = 2, ErrorMessage = "Username must be 2–64 characters.")]
    public string Username { get; set; } = "";

    [Required(ErrorMessage = "Email is required.")]
    [EmailAddress(ErrorMessage = "Please provide a valid email address.")]
    public string Email { get; set; } = "";

    [Required(ErrorMessage = "Password is required.")]
    [MinLength(6, ErrorMessage = "Password must be at least 6 characters.")]
    public string Password { get; set; } = "";
}

/// <summary>Request body for POST /api/auth/login</summary>
public class LoginRequest
{
    [Required(ErrorMessage = "Email is required.")]
    [EmailAddress]
    public string Email { get; set; } = "";

    [Required(ErrorMessage = "Password is required.")]
    public string Password { get; set; } = "";
}

/// <summary>Response returned by both login and register endpoints.</summary>
public record AuthResponse(string Token, UserDto User);

// ── Users ─────────────────────────────────────────────────────────────────

/// <summary>Safe user representation — never includes the password hash.</summary>
public class UserDto
{
    public int      Id           { get; set; }
    public string   Username     { get; set; } = "";
    public string   Email        { get; set; } = "";
    public string?  Bio          { get; set; }
    public string?  AvatarUrl    { get; set; }
    // Social media links (scenario requirement)
    public string?  InstagramUrl { get; set; }
    public string?  TwitterUrl   { get; set; }
    public string?  FacebookUrl  { get; set; }
    public DateTime CreatedAt    { get; set; }
}

/// <summary>
/// Public chef summary used in the Chefs List page.
/// Includes recipe count but not email (private).
/// </summary>
public class ChefSummaryDto
{
    public int     Id          { get; set; }
    public string  Username    { get; set; } = "";
    public string? Bio         { get; set; }
    public string? AvatarUrl   { get; set; }
    public string? InstagramUrl{ get; set; }
    public string? TwitterUrl  { get; set; }
    public string? FacebookUrl { get; set; }
    public int     RecipeCount { get; set; }
}

/// <summary>Request body for PUT /api/users/{id}</summary>
public class UpdateUserRequest
{
    [StringLength(64, MinimumLength = 2)]
    public string?  Username        { get; set; }

    [EmailAddress]
    public string?  Email           { get; set; }

    public string?  Bio             { get; set; }
    public string?  AvatarUrl       { get; set; }
    // Social media contact links
    public string?  InstagramUrl    { get; set; }
    public string?  TwitterUrl      { get; set; }
    public string?  FacebookUrl     { get; set; }
    // Password change (optional)
    public string?  CurrentPassword { get; set; }
    [MinLength(6)]
    public string?  NewPassword     { get; set; }
}

// ── Recipes ───────────────────────────────────────────────────────────────

/// <summary>Request body for POST /api/recipes and PUT /api/recipes/{id}</summary>
public class RecipeRequest
{
    [Required(ErrorMessage = "Recipe title is required.")]
    [StringLength(200, MinimumLength = 1)]
    public string  Title        { get; set; } = "";

    public string? Description  { get; set; }
    public string? ImageUrl     { get; set; }
    public string  Category     { get; set; } = "Dinner";
    public string  Difficulty   { get; set; } = "Easy";

    [Range(0, 1440, ErrorMessage = "Prep time must be between 0 and 1440 minutes.")]
    public int     PrepTime     { get; set; }

    [Range(0, 1440, ErrorMessage = "Cook time must be between 0 and 1440 minutes.")]
    public int     CookTime     { get; set; }

    [Range(0, 1000)]
    public int     Servings     { get; set; }

    public bool    IsPublic     { get; set; } = true;

    [MinLength(1, ErrorMessage = "At least one ingredient is required.")]
    public List<string> Ingredients  { get; set; } = [];

    [MinLength(1, ErrorMessage = "At least one instruction step is required.")]
    public List<string> Instructions { get; set; } = [];
}

/// <summary>Full recipe data returned by the API, including computed fields.</summary>
public class RecipeDto
{
    public int      Id           { get; set; }
    public string   Title        { get; set; } = "";
    public string?  Description  { get; set; }
    public string?  ImageUrl     { get; set; }
    public string   Category     { get; set; } = "";
    public string   Difficulty   { get; set; } = "";
    public int      PrepTime     { get; set; }
    public int      CookTime     { get; set; }
    public int      Servings     { get; set; }
    public bool     IsPublic     { get; set; }
    public DateTime CreatedAt    { get; set; }
    public DateTime UpdatedAt    { get; set; }
    public int      UserId       { get; set; }
    public string   Author       { get; set; } = "";
    public string?  AuthorAvatar { get; set; }
    public List<string> Ingredients  { get; set; } = [];
    public List<string> Instructions { get; set; } = [];
    // Social counts
    public int  LikeCount    { get; set; }
    public int  SaveCount    { get; set; }
    public int  CommentCount { get; set; }
    // Current user's interaction state
    public bool IsLiked      { get; set; }
    public bool IsSaved      { get; set; }
}

// ── Comments ──────────────────────────────────────────────────────────────

/// <summary>Request body for POST /api/recipes/{id}/comments</summary>
public class AddCommentRequest
{
    [Required(ErrorMessage = "Comment text cannot be empty.")]
    [StringLength(1000, MinimumLength = 1)]
    public string Text { get; set; } = "";
}

/// <summary>Comment data returned by the API.</summary>
public class CommentDto
{
    public int      Id        { get; set; }
    public string   Text      { get; set; } = "";
    public DateTime CreatedAt { get; set; }
    public int      UserId    { get; set; }
    public string   Username  { get; set; } = "";
    public string?  AvatarUrl { get; set; }
}
