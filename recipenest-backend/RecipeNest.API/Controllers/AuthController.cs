/**
 * AuthController.cs — Handles chef registration and login.
 *
 * Endpoints:
 *  POST /api/auth/register  — Create a new chef account
 *  POST /api/auth/login     — Authenticate and receive a JWT token
 */
using Microsoft.AspNetCore.Mvc;
using RecipeNest.API.Models.DTOs;
using RecipeNest.API.Services;

namespace RecipeNest.API.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController(IAuthService authService) : ControllerBase
{
    /// <summary>
    /// Registers a new chef account.
    /// Returns 409 Conflict if the email or username is already taken.
    /// </summary>
    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterRequest req)
    {
        // Validate the request body using DataAnnotations
        if (!ModelState.IsValid)
            return ValidationProblem(ModelState);

        try
        {
            var result = await authService.RegisterAsync(req);
            return Ok(result);
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { message = ex.Message });
        }
    }

    /// <summary>
    /// Logs in an existing chef.
    /// Returns 401 Unauthorized on incorrect credentials.
    /// </summary>
    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest req)
    {
        if (!ModelState.IsValid)
            return ValidationProblem(ModelState);

        try
        {
            var result = await authService.LoginAsync(req);
            return Ok(result);
        }
        catch (UnauthorizedAccessException ex)
        {
            return Unauthorized(new { message = ex.Message });
        }
    }
}
