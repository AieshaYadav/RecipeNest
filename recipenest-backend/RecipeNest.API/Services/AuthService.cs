/**
 * AuthService.cs — Handles user registration and login.
 *
 * Responsibilities:
 *  - Validate that email/username are unique before registering
 *  - Hash passwords using BCrypt before storing
 *  - Verify passwords using BCrypt on login
 *  - Generate a signed JWT token containing the user's ID and email
 */
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using RecipeNest.API.Data;
using RecipeNest.API.Models;
using RecipeNest.API.Models.DTOs;

namespace RecipeNest.API.Services;

public interface IAuthService
{
    Task<AuthResponse> RegisterAsync(RegisterRequest req);
    Task<AuthResponse> LoginAsync(LoginRequest req);
}

public class AuthService(AppDbContext db, IConfiguration config) : IAuthService
{
    /// <summary>
    /// Creates a new chef account.
    /// Throws InvalidOperationException if the email or username is already taken.
    /// </summary>
    public async Task<AuthResponse> RegisterAsync(RegisterRequest req)
    {
        // Check for duplicate email (case-insensitive)
        if (await db.Users.AnyAsync(u => u.Email == req.Email.ToLower()))
            throw new InvalidOperationException("An account with this email already exists.");

        // Check for duplicate username
        if (await db.Users.AnyAsync(u => u.Username == req.Username))
            throw new InvalidOperationException("This username is already taken.");

        // Create user with BCrypt-hashed password
        var user = new User
        {
            Username = req.Username.Trim(),
            Email    = req.Email.Trim().ToLower(),
            Password = BCrypt.Net.BCrypt.HashPassword(req.Password),
        };

        db.Users.Add(user);
        await db.SaveChangesAsync();

        return BuildResponse(user);
    }

    /// <summary>
    /// Authenticates a chef by email and password.
    /// Throws UnauthorizedAccessException on invalid credentials.
    /// </summary>
    public async Task<AuthResponse> LoginAsync(LoginRequest req)
    {
        // Find the user by email (case-insensitive)
        var user = await db.Users.FirstOrDefaultAsync(u => u.Email == req.Email.ToLower())
            ?? throw new UnauthorizedAccessException("Invalid email or password.");

        // Verify the provided password against the stored BCrypt hash
        if (!BCrypt.Net.BCrypt.Verify(req.Password, user.Password))
            throw new UnauthorizedAccessException("Invalid email or password.");

        return BuildResponse(user);
    }

    // ── Private helpers ───────────────────────────────────────────────────

    /// <summary>Builds the AuthResponse containing the JWT and user DTO.</summary>
    private AuthResponse BuildResponse(User user) =>
        new(GenerateToken(user), MapToDto(user));

    /// <summary>
    /// Generates a signed JWT token.
    /// The 'sub' claim holds the user's integer ID as a string.
    /// Token expires after 7 days.
    /// </summary>
    private string GenerateToken(User user)
    {
        var jwtKey   = config["Jwt:Key"] ?? throw new InvalidOperationException("JWT key not configured.");
        var key      = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey));
        var creds    = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            // 'sub' claim is the user's ID — used to identify the caller in controllers
            new Claim(JwtRegisteredClaimNames.Sub,   user.Id.ToString()),
            new Claim(JwtRegisteredClaimNames.Email, user.Email),
            new Claim("username",                    user.Username),
            new Claim(JwtRegisteredClaimNames.Jti,   Guid.NewGuid().ToString()),
        };

        var token = new JwtSecurityToken(
            issuer             : config["Jwt:Issuer"]   ?? "RecipeNestAPI",
            audience           : config["Jwt:Audience"] ?? "RecipeNestClient",
            claims             : claims,
            expires            : DateTime.UtcNow.AddDays(7),
            signingCredentials : creds);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    /// <summary>Maps a User entity to a safe UserDto (no password).</summary>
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
