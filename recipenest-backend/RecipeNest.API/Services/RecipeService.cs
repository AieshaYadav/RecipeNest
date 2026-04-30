/**
 * RecipeService.cs — Business logic for all recipe operations.
 *
 * Uses Entity Framework Core with LINQ queries throughout.
 * LINQ operations used: Where, Select, OrderBy/OrderByDescending,
 * FirstOrDefault, Any, Count, Include.
 */
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using RecipeNest.API.Data;
using RecipeNest.API.Models;
using RecipeNest.API.Models.DTOs;

namespace RecipeNest.API.Services;

public interface IRecipeService
{
    Task<List<RecipeDto>> GetPublicAsync(int? currentUserId);
    Task<List<RecipeDto>> GetByUserAsync(int userId, int? currentUserId);
    Task<RecipeDto?>      GetByIdAsync(int id, int? currentUserId);
    Task<RecipeDto>       CreateAsync(RecipeRequest req, int userId);
    Task<RecipeDto>       UpdateAsync(int id, RecipeRequest req, int userId);
    Task                  DeleteAsync(int id, int userId);
    Task<bool>            ToggleLikeAsync(int recipeId, int userId, bool like);
    Task<bool>            ToggleSaveAsync(int recipeId, int userId, bool save);
    Task<List<CommentDto>> GetCommentsAsync(int recipeId);
    Task<CommentDto>       AddCommentAsync(int recipeId, int userId, string text);
    Task                   DeleteCommentAsync(int commentId, int userId);
}

public class RecipeService(AppDbContext db) : IRecipeService
{
    // ── Read operations ───────────────────────────────────────────────────

    /// <summary>
    /// Returns all public recipes ordered by creation date (newest first).
    /// Uses LINQ: Where + OrderByDescending + Select.
    /// </summary>
    public async Task<List<RecipeDto>> GetPublicAsync(int? currentUserId)
    {
        var recipes = await db.Recipes
            .Include(r => r.User)
            .Include(r => r.Likes)
            .Include(r => r.Saves)
            .Include(r => r.Comments)
            .Where(r => r.IsPublic)                          // LINQ: filter public only
            .OrderByDescending(r => r.CreatedAt)             // LINQ: newest first
            .ToListAsync();

        return recipes.Select(r => ToDto(r, currentUserId)).ToList(); // LINQ: project to DTO
    }

    /// <summary>
    /// Returns all recipes belonging to a specific user.
    /// Public recipes only if it's someone else's profile; all recipes if own profile.
    /// Uses LINQ: Where + OrderByDescending.
    /// </summary>
    public async Task<List<RecipeDto>> GetByUserAsync(int userId, int? currentUserId)
    {
        var query = db.Recipes
            .Include(r => r.User)
            .Include(r => r.Likes)
            .Include(r => r.Saves)
            .Include(r => r.Comments)
            .Where(r => r.UserId == userId);                 // LINQ: filter by owner

        // If viewing another chef's profile, show only their public recipes
        if (currentUserId != userId)
            query = query.Where(r => r.IsPublic);            // LINQ: filter public

        var recipes = await query
            .OrderByDescending(r => r.CreatedAt)             // LINQ: sort by date
            .ToListAsync();

        return recipes.Select(r => ToDto(r, currentUserId)).ToList();
    }

    /// <summary>
    /// Returns a single recipe by ID.
    /// Private recipes are only visible to their owner.
    /// </summary>
    public async Task<RecipeDto?> GetByIdAsync(int id, int? currentUserId)
    {
        // LINQ: FirstOrDefault to find a single recipe
        var recipe = await db.Recipes
            .Include(r => r.User)
            .Include(r => r.Likes)
            .Include(r => r.Saves)
            .Include(r => r.Comments)
            .FirstOrDefaultAsync(r => r.Id == id);

        if (recipe is null) return null;
        // Block access to private recipes for non-owners
        if (!recipe.IsPublic && recipe.UserId != currentUserId) return null;

        return ToDto(recipe, currentUserId);
    }

    // ── Write operations ──────────────────────────────────────────────────

    /// <summary>Creates a new recipe for the authenticated user.</summary>
    public async Task<RecipeDto> CreateAsync(RecipeRequest req, int userId)
    {
        var recipe = new Recipe
        {
            Title            = req.Title,
            Description      = req.Description,
            ImageUrl         = req.ImageUrl,
            Category         = req.Category,
            Difficulty       = req.Difficulty,
            PrepTime         = req.PrepTime,
            CookTime         = req.CookTime,
            Servings         = req.Servings,
            IsPublic         = req.IsPublic,
            // Serialise the ingredient and instruction lists to JSON for storage
            IngredientsJson  = JsonSerializer.Serialize(req.Ingredients),
            InstructionsJson = JsonSerializer.Serialize(req.Instructions),
            UserId           = userId,
        };

        db.Recipes.Add(recipe);
        await db.SaveChangesAsync();

        // Eagerly load the User navigation property for the DTO mapping
        await db.Entry(recipe).Reference(r => r.User).LoadAsync();
        return ToDto(recipe, userId);
    }

    /// <summary>
    /// Updates an existing recipe.
    /// Only the recipe owner can update their own recipes.
    /// </summary>
    public async Task<RecipeDto> UpdateAsync(int id, RecipeRequest req, int userId)
    {
        // LINQ: FirstOrDefault with ownership check
        var recipe = await db.Recipes
            .Include(r => r.User)
            .Include(r => r.Likes)
            .Include(r => r.Saves)
            .Include(r => r.Comments)
            .FirstOrDefaultAsync(r => r.Id == id && r.UserId == userId)
            ?? throw new KeyNotFoundException("Recipe not found or you do not have permission to edit it.");

        // Apply all field updates
        recipe.Title            = req.Title;
        recipe.Description      = req.Description;
        recipe.ImageUrl         = req.ImageUrl;
        recipe.Category         = req.Category;
        recipe.Difficulty       = req.Difficulty;
        recipe.PrepTime         = req.PrepTime;
        recipe.CookTime         = req.CookTime;
        recipe.Servings         = req.Servings;
        recipe.IsPublic         = req.IsPublic;
        recipe.IngredientsJson  = JsonSerializer.Serialize(req.Ingredients);
        recipe.InstructionsJson = JsonSerializer.Serialize(req.Instructions);
        recipe.UpdatedAt        = DateTime.UtcNow;

        await db.SaveChangesAsync();
        return ToDto(recipe, userId);
    }

    /// <summary>
    /// Deletes a recipe. Only the owner can delete their recipes.
    /// </summary>
    public async Task DeleteAsync(int id, int userId)
    {
        // LINQ: FirstOrDefault with ownership check
        var recipe = await db.Recipes.FirstOrDefaultAsync(r => r.Id == id && r.UserId == userId)
            ?? throw new KeyNotFoundException("Recipe not found.");

        db.Recipes.Remove(recipe);
        await db.SaveChangesAsync();
    }

    // ── Likes ─────────────────────────────────────────────────────────────

    /// <summary>
    /// Adds or removes a like on a recipe.
    /// Idempotent — liking an already-liked recipe has no effect.
    /// </summary>
    public async Task<bool> ToggleLikeAsync(int recipeId, int userId, bool like)
    {
        var existing = await db.Likes.FindAsync(userId, recipeId);

        if (like && existing is null)
            db.Likes.Add(new Like { UserId = userId, RecipeId = recipeId });
        else if (!like && existing is not null)
            db.Likes.Remove(existing);

        await db.SaveChangesAsync();
        return like;
    }

    // ── Saves ─────────────────────────────────────────────────────────────

    /// <summary>Adds or removes a save/bookmark on a recipe.</summary>
    public async Task<bool> ToggleSaveAsync(int recipeId, int userId, bool save)
    {
        var existing = await db.Saves.FindAsync(userId, recipeId);

        if (save && existing is null)
            db.Saves.Add(new Save { UserId = userId, RecipeId = recipeId });
        else if (!save && existing is not null)
            db.Saves.Remove(existing);

        await db.SaveChangesAsync();
        return save;
    }

    // ── Comments ──────────────────────────────────────────────────────────

    /// <summary>
    /// Returns all comments for a recipe, newest first.
    /// Uses LINQ: Where + OrderByDescending + Select projection.
    /// </summary>
    public async Task<List<CommentDto>> GetCommentsAsync(int recipeId)
    {
        return await db.Comments
            .Include(c => c.User)
            .Where(c => c.RecipeId == recipeId)             // LINQ: filter by recipe
            .OrderByDescending(c => c.CreatedAt)            // LINQ: newest first
            .Select(c => new CommentDto                     // LINQ: project to DTO
            {
                Id        = c.Id,
                Text      = c.Text,
                CreatedAt = c.CreatedAt,
                UserId    = c.UserId,
                Username  = c.User.Username,
                AvatarUrl = c.User.AvatarUrl,
            })
            .ToListAsync();
    }

    /// <summary>Adds a new comment to a recipe.</summary>
    public async Task<CommentDto> AddCommentAsync(int recipeId, int userId, string text)
    {
        var comment = new Comment { Text = text, RecipeId = recipeId, UserId = userId };
        db.Comments.Add(comment);
        await db.SaveChangesAsync();

        // Load the User navigation property so we can return username/avatar
        await db.Entry(comment).Reference(c => c.User).LoadAsync();

        return new CommentDto
        {
            Id        = comment.Id,
            Text      = comment.Text,
            CreatedAt = comment.CreatedAt,
            UserId    = comment.UserId,
            Username  = comment.User.Username,
            AvatarUrl = comment.User.AvatarUrl,
        };
    }

    /// <summary>Deletes a comment. Only the comment's author can delete it.</summary>
    public async Task DeleteCommentAsync(int commentId, int userId)
    {
        // LINQ: FirstOrDefault with ownership check
        var comment = await db.Comments
            .FirstOrDefaultAsync(c => c.Id == commentId && c.UserId == userId)
            ?? throw new KeyNotFoundException("Comment not found or you do not have permission to delete it.");

        db.Comments.Remove(comment);
        await db.SaveChangesAsync();
    }

    // ── Mapping ───────────────────────────────────────────────────────────

    /// <summary>
    /// Maps a Recipe entity to a RecipeDto.
    /// Deserialises the stored JSON back to List&lt;string&gt; for ingredients and instructions.
    /// Computes IsLiked/IsSaved using LINQ: Any.
    /// </summary>
    private static RecipeDto ToDto(Recipe r, int? currentUserId)
    {
        // Deserialise the JSON arrays back to lists
        var ingredients  = JsonSerializer.Deserialize<List<string>>(r.IngredientsJson)  ?? [];
        var instructions = JsonSerializer.Deserialize<List<string>>(r.InstructionsJson) ?? [];

        return new RecipeDto
        {
            Id           = r.Id,
            Title        = r.Title,
            Description  = r.Description,
            ImageUrl     = r.ImageUrl,
            Category     = r.Category,
            Difficulty   = r.Difficulty,
            PrepTime     = r.PrepTime,
            CookTime     = r.CookTime,
            Servings     = r.Servings,
            IsPublic     = r.IsPublic,
            CreatedAt    = r.CreatedAt,
            UpdatedAt    = r.UpdatedAt,
            UserId       = r.UserId,
            Author       = r.User?.Username     ?? "",
            AuthorAvatar = r.User?.AvatarUrl,
            Ingredients  = ingredients,
            Instructions = instructions,
            LikeCount    = r.Likes?.Count    ?? 0,
            SaveCount    = r.Saves?.Count    ?? 0,
            CommentCount = r.Comments?.Count ?? 0,
            // LINQ: Any — check if the current user has liked/saved this recipe
            IsLiked = currentUserId.HasValue && (r.Likes?.Any(l => l.UserId == currentUserId.Value) ?? false),
            IsSaved = currentUserId.HasValue && (r.Saves?.Any(s => s.UserId == currentUserId.Value) ?? false),
        };
    }
}
