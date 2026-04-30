/**
 * UserService.cs — Business logic for user/chef profile management.
 *
 * Operations:
 *  - GetAllChefs     : Returns all users as ChefSummaryDto list (for Chefs List page)
 *  - GetByIdAsync    : Returns a single chef's full profile
 *  - UpdateAsync     : Updates profile fields including social media links
 *  - DeleteAsync     : Permanently deletes a user account
 */
using Microsoft.EntityFrameworkCore;
using RecipeNest.API.Data;
using RecipeNest.API.Models;
using RecipeNest.API.Models.DTOs;

namespace RecipeNest.API.Services;

public interface IUserService
{
    Task<List<ChefSummaryDto>> GetAllChefsAsync();
    Task<UserDto?>             GetByIdAsync(int id);
    Task<UserDto>              UpdateAsync(int id, UpdateUserRequest req, int requestingUserId);
    Task                       DeleteAsync(int id, int requestingUserId);
}

public class UserService(AppDbContext db) : IUserService
{
    /// <summary>
    /// Returns all registered chefs as a summary list for the Chefs List page.
    /// Uses LINQ to project each user and count their public recipes.
    /// </summary>
    public async Task<List<ChefSummaryDto>> GetAllChefsAsync()
    {
        // LINQ projection with recipe count — all in one database query
        return await db.Users
            .OrderBy(u => u.Username)
            .Select(u => new ChefSummaryDto
            {
                Id           = u.Id,
                Username     = u.Username,
                Bio          = u.Bio,
                AvatarUrl    = u.AvatarUrl,
                InstagramUrl = u.InstagramUrl,
                TwitterUrl   = u.TwitterUrl,
                FacebookUrl  = u.FacebookUrl,
                // Count only the chef's public recipes
                RecipeCount  = u.Recipes.Count(r => r.IsPublic),
            })
            .ToListAsync();
    }

    /// <summary>
    /// Returns a single chef's full profile by their user ID.
    /// Returns null if the chef is not found.
    /// </summary>
    public async Task<UserDto?> GetByIdAsync(int id)
    {
        var user = await db.Users.FindAsync(id);
        return user is null ? null : MapToDto(user);
    }

    /// <summary>
    /// Updates the profile of a chef.
    /// Only the authenticated user can update their own profile.
    /// Password is only changed if NewPassword is provided.
    /// </summary>
    public async Task<UserDto> UpdateAsync(int id, UpdateUserRequest req, int requestingUserId)
    {
        // Authorisation check — users can only edit their own profile
        if (id != requestingUserId)
            throw new UnauthorizedAccessException("You can only edit your own profile.");

        var user = await db.Users.FindAsync(id)
            ?? throw new KeyNotFoundException("User not found.");

        // Handle password change if requested
        if (!string.IsNullOrWhiteSpace(req.NewPassword))
        {
            // Current password must be provided and must match
            if (string.IsNullOrWhiteSpace(req.CurrentPassword) ||
                !BCrypt.Net.BCrypt.Verify(req.CurrentPassword, user.Password))
                throw new InvalidOperationException("Current password is incorrect.");

            user.Password = BCrypt.Net.BCrypt.HashPassword(req.NewPassword);
        }

        // Apply profile field updates (only overwrite if a new value was supplied)
        if (!string.IsNullOrWhiteSpace(req.Username)) user.Username     = req.Username.Trim();
        if (!string.IsNullOrWhiteSpace(req.Email))    user.Email        = req.Email.Trim().ToLower();
        if (req.Bio          is not null)              user.Bio          = req.Bio;
        if (req.AvatarUrl    is not null)              user.AvatarUrl    = req.AvatarUrl;
        if (req.InstagramUrl is not null)              user.InstagramUrl = req.InstagramUrl;
        if (req.TwitterUrl   is not null)              user.TwitterUrl   = req.TwitterUrl;
        if (req.FacebookUrl  is not null)              user.FacebookUrl  = req.FacebookUrl;

        await db.SaveChangesAsync();
        return MapToDto(user);
    }

    /// <summary>
    /// Permanently deletes a user account and all related data (cascade delete handles recipes/comments).
    /// Only the account owner can do this.
    /// </summary>
    public async Task DeleteAsync(int id, int requestingUserId)
    {
        if (id != requestingUserId)
            throw new UnauthorizedAccessException("You can only delete your own account.");

        var user = await db.Users.FindAsync(id)
            ?? throw new KeyNotFoundException("User not found.");

        db.Users.Remove(user);
        await db.SaveChangesAsync();
    }

    // ── Private helpers ───────────────────────────────────────────────────

    /// <summary>Maps a User entity to a UserDto.</summary>
    private static UserDto MapToDto(User u) => new()
    {
        Id           = u.Id,
        Username     = u.Username,
        Email        = u.Email,
        Bio          = u.Bio,
        AvatarUrl    = u.AvatarUrl,
        InstagramUrl = u.InstagramUrl,
        TwitterUrl   = u.TwitterUrl,
        FacebookUrl  = u.FacebookUrl,
        CreatedAt    = u.CreatedAt,
    };
}
