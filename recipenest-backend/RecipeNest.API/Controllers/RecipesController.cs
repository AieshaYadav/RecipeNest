/**
 * RecipesController.cs — Recipe CRUD, likes, saves, and comments.
 *
 * Endpoints:
 *  GET    /api/recipes                              — Public feed
 *  GET    /api/recipes/mine                         — Own recipes (auth)
 *  GET    /api/recipes/user/{userId}                — A specific chef's recipes
 *  GET    /api/recipes/{id}                         — Single recipe
 *  POST   /api/recipes                              — Create (auth)
 *  PUT    /api/recipes/{id}                         — Update (auth, owner only)
 *  DELETE /api/recipes/{id}                         — Delete (auth, owner only)
 *  POST   /api/recipes/{id}/like                    — Like (auth)
 *  DELETE /api/recipes/{id}/like                    — Unlike (auth)
 *  POST   /api/recipes/{id}/save                    — Save (auth)
 *  DELETE /api/recipes/{id}/save                    — Unsave (auth)
 *  GET    /api/recipes/{id}/comments                — Get comments
 *  POST   /api/recipes/{id}/comments                — Post comment (auth)
 *  DELETE /api/recipes/{id}/comments/{commentId}    — Delete comment (auth, owner)
 */
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RecipeNest.API.Models.DTOs;
using RecipeNest.API.Services;

namespace RecipeNest.API.Controllers;

[ApiController]
[Route("api/recipes")]
public class RecipesController(IRecipeService recipeService) : ControllerBase
{
    /// <summary>
    /// Returns the authenticated user's ID from the JWT token.
    /// Returns null if the request is not authenticated (allows anonymous browsing).
    /// </summary>
    private int? CurrentUserId
    {
        get
        {
            if (User.Identity?.IsAuthenticated != true) return null;
            var sub = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue("sub");
            return sub is not null && int.TryParse(sub, out var id) ? id : null;
        }
    }

    // ── Public recipe feed ────────────────────────────────────────────────

    /// <summary>Returns all public recipes (community feed). No auth required.</summary>
    [HttpGet]
    public async Task<IActionResult> GetPublic()
    {
        var result = await recipeService.GetPublicAsync(CurrentUserId);
        return Ok(result);
    }

    // ── Own recipes ───────────────────────────────────────────────────────

    /// <summary>Returns the authenticated chef's own recipes (public and private).</summary>
    [HttpGet("mine")]
    [Authorize]
    public async Task<IActionResult> GetMine()
    {
        var result = await recipeService.GetByUserAsync(CurrentUserId!.Value, CurrentUserId);
        return Ok(result);
    }

    // ── Chef's public recipes ─────────────────────────────────────────────

    /// <summary>Returns all public recipes by a specific chef (for their profile page).</summary>
    [HttpGet("user/{userId:int}")]
    [Authorize]
    public async Task<IActionResult> GetByUser(int userId)
    {
        var result = await recipeService.GetByUserAsync(userId, CurrentUserId);
        return Ok(result);
    }

    // ── Single recipe ─────────────────────────────────────────────────────

    /// <summary>Returns a single recipe by ID. Private recipes only visible to owner.</summary>
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var result = await recipeService.GetByIdAsync(id, CurrentUserId);
        return result is null ? NotFound(new { message = "Recipe not found." }) : Ok(result);
    }

    // ── Create ────────────────────────────────────────────────────────────

    /// <summary>Creates a new recipe for the authenticated chef.</summary>
    [HttpPost]
    [Authorize]
    public async Task<IActionResult> Create([FromBody] RecipeRequest req)
    {
        if (!ModelState.IsValid)
            return ValidationProblem(ModelState);

        var result = await recipeService.CreateAsync(req, CurrentUserId!.Value);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    // ── Update ────────────────────────────────────────────────────────────

    /// <summary>Updates a recipe. Only the recipe's owner can do this.</summary>
    [HttpPut("{id:int}")]
    [Authorize]
    public async Task<IActionResult> Update(int id, [FromBody] RecipeRequest req)
    {
        if (!ModelState.IsValid)
            return ValidationProblem(ModelState);

        try
        {
            var result = await recipeService.UpdateAsync(id, req, CurrentUserId!.Value);
            return Ok(result);
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    // ── Delete ────────────────────────────────────────────────────────────

    /// <summary>Deletes a recipe. Only the recipe's owner can do this.</summary>
    [HttpDelete("{id:int}")]
    [Authorize]
    public async Task<IActionResult> Delete(int id)
    {
        try
        {
            await recipeService.DeleteAsync(id, CurrentUserId!.Value);
            return NoContent();
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    // ── Likes ─────────────────────────────────────────────────────────────

    /// <summary>Adds a like to a recipe.</summary>
    [HttpPost("{id:int}/like")]
    [Authorize]
    public async Task<IActionResult> Like(int id)
    {
        await recipeService.ToggleLikeAsync(id, CurrentUserId!.Value, true);
        return Ok(new { liked = true });
    }

    /// <summary>Removes a like from a recipe.</summary>
    [HttpDelete("{id:int}/like")]
    [Authorize]
    public async Task<IActionResult> Unlike(int id)
    {
        await recipeService.ToggleLikeAsync(id, CurrentUserId!.Value, false);
        return Ok(new { liked = false });
    }

    // ── Saves ─────────────────────────────────────────────────────────────

    /// <summary>Saves/bookmarks a recipe.</summary>
    [HttpPost("{id:int}/save")]
    [Authorize]
    public async Task<IActionResult> Save(int id)
    {
        await recipeService.ToggleSaveAsync(id, CurrentUserId!.Value, true);
        return Ok(new { saved = true });
    }

    /// <summary>Removes a saved recipe.</summary>
    [HttpDelete("{id:int}/save")]
    [Authorize]
    public async Task<IActionResult> Unsave(int id)
    {
        await recipeService.ToggleSaveAsync(id, CurrentUserId!.Value, false);
        return Ok(new { saved = false });
    }

    // ── Comments ──────────────────────────────────────────────────────────

    /// <summary>Returns all comments on a recipe.</summary>
    [HttpGet("{id:int}/comments")]
    public async Task<IActionResult> GetComments(int id)
    {
        var result = await recipeService.GetCommentsAsync(id);
        return Ok(result);
    }

    /// <summary>Posts a new comment on a recipe.</summary>
    [HttpPost("{id:int}/comments")]
    [Authorize]
    public async Task<IActionResult> AddComment(int id, [FromBody] AddCommentRequest req)
    {
        if (!ModelState.IsValid)
            return ValidationProblem(ModelState);

        var result = await recipeService.AddCommentAsync(id, CurrentUserId!.Value, req.Text);
        return Ok(result);
    }

    /// <summary>Deletes a comment. Only the comment's author can delete it.</summary>
    [HttpDelete("{recipeId:int}/comments/{commentId:int}")]
    [Authorize]
    public async Task<IActionResult> DeleteComment(int recipeId, int commentId)
    {
        try
        {
            await recipeService.DeleteCommentAsync(commentId, CurrentUserId!.Value);
            return NoContent();
        }
        catch (KeyNotFoundException ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }
}
