/**
 * UsersController.cs — Chef profile management endpoints.
 *
 * Endpoints:
 *  GET    /api/users          — List all chefs (for Chefs List page)
 *  GET    /api/users/{id}     — Get a specific chef's profile
 *  PUT    /api/users/{id}     — Update own profile (auth required)
 *  DELETE /api/users/{id}     — Delete own account (auth required)
 */
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RecipeNest.API.Models.DTOs;
using RecipeNest.API.Services;

namespace RecipeNest.API.Controllers;

[ApiController]
[Route("api/users")]
public class UsersController(IUserService userService) : ControllerBase
{
    /// <summary>
    /// Reads the authenticated user's ID from the JWT 'sub' claim.
    /// ASP.NET Core's JWT middleware maps 'sub' to ClaimTypes.NameIdentifier automatically.
    /// Falls back to reading 'sub' directly for safety.
    /// </summary>
    private int CurrentUserId =>
        int.Parse(
            User.FindFirstValue(ClaimTypes.NameIdentifier) ??  // Mapped from 'sub' by middleware
            User.FindFirstValue("sub") ??                      // Direct fallback
            throw new UnauthorizedAccessException("User ID not found in token."));

    // ── GET /api/users — Chefs List page ─────────────────────────────────

    /// <summary>
    /// Returns all registered chefs as a summary list.
    /// Used by the Chefs List page to display all chefs on the platform.
    /// </summary>
    [HttpGet]
    [Authorize]
    public async Task<IActionResult> GetAll()
    {
        var chefs = await userService.GetAllChefsAsync();
        return Ok(chefs);
    }

    // ── GET /api/users/{id} ───────────────────────────────────────────────

    /// <summary>Returns a specific chef's full profile by their ID.</summary>
    [HttpGet("{id:int}")]
    [Authorize]
    public async Task<IActionResult> GetById(int id)
    {
        var user = await userService.GetByIdAsync(id);
        return user is null ? NotFound(new { message = "Chef not found." }) : Ok(user);
    }

    // ── PUT /api/users/{id} ───────────────────────────────────────────────

    /// <summary>
    /// Updates the authenticated chef's profile.
    /// Chefs can only update their own profiles.
    /// </summary>
    [HttpPut("{id:int}")]
    [Authorize]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateUserRequest req)
    {
        if (!ModelState.IsValid)
            return ValidationProblem(ModelState);

        try
        {
            var updated = await userService.UpdateAsync(id, req, CurrentUserId);
            return Ok(updated);
        }
        catch (UnauthorizedAccessException ex)
        {
            return Forbid(ex.Message);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (KeyNotFoundException)
        {
            return NotFound(new { message = "User not found." });
        }
    }

    // ── DELETE /api/users/{id} ────────────────────────────────────────────

    /// <summary>
    /// Permanently deletes the authenticated chef's account.
    /// Chefs can only delete their own accounts.
    /// </summary>
    [HttpDelete("{id:int}")]
    [Authorize]
    public async Task<IActionResult> Delete(int id)
    {
        try
        {
            await userService.DeleteAsync(id, CurrentUserId);
            return NoContent();
        }
        catch (UnauthorizedAccessException ex)
        {
            return Forbid(ex.Message);
        }
        catch (KeyNotFoundException)
        {
            return NotFound(new { message = "User not found." });
        }
    }
}
