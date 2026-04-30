/**
 * AppDbContext.cs — Entity Framework Core database context for RecipeNest.
 *
 * Configures:
 *  - Unique indexes on User.Email and User.Username
 *  - Composite primary keys for Like and Save (User × Recipe)
 *  - Cascade delete rules (deleting a user removes all their recipes/likes/comments)
 */
using Microsoft.EntityFrameworkCore;
using RecipeNest.API.Models;

namespace RecipeNest.API.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    // ── DbSets (mapped to database tables) ───────────────────────────────
    public DbSet<User>    Users    => Set<User>();
    public DbSet<Recipe>  Recipes  => Set<Recipe>();
    public DbSet<Like>    Likes    => Set<Like>();
    public DbSet<Save>    Saves    => Set<Save>();
    public DbSet<Comment> Comments => Set<Comment>();

    protected override void OnModelCreating(ModelBuilder mb)
    {
        // ── User ──────────────────────────────────────────────────────────
        mb.Entity<User>(e =>
        {
            // Email and username must be unique across all accounts
            e.HasIndex(u => u.Email).IsUnique();
            e.HasIndex(u => u.Username).IsUnique();
        });

        // ── Recipe ────────────────────────────────────────────────────────
        mb.Entity<Recipe>(e =>
        {
            e.HasOne(r => r.User)
             .WithMany(u => u.Recipes)
             .HasForeignKey(r => r.UserId)
             .OnDelete(DeleteBehavior.Cascade); // deleting a user deletes their recipes
        });

        // ── Like (composite PK: UserId + RecipeId) ────────────────────────
        mb.Entity<Like>(e =>
        {
            e.HasKey(l => new { l.UserId, l.RecipeId });
            e.HasOne(l => l.User)
             .WithMany(u => u.Likes)
             .HasForeignKey(l => l.UserId)
             .OnDelete(DeleteBehavior.Cascade);
            e.HasOne(l => l.Recipe)
             .WithMany(r => r.Likes)
             .HasForeignKey(l => l.RecipeId)
             .OnDelete(DeleteBehavior.Cascade);
        });

        // ── Save (composite PK: UserId + RecipeId) ────────────────────────
        mb.Entity<Save>(e =>
        {
            e.HasKey(s => new { s.UserId, s.RecipeId });
            e.HasOne(s => s.User)
             .WithMany(u => u.Saves)
             .HasForeignKey(s => s.UserId)
             .OnDelete(DeleteBehavior.Cascade);
            e.HasOne(s => s.Recipe)
             .WithMany(r => r.Saves)
             .HasForeignKey(s => s.RecipeId)
             .OnDelete(DeleteBehavior.Cascade);
        });

        // ── Comment ───────────────────────────────────────────────────────
        mb.Entity<Comment>(e =>
        {
            e.HasOne(c => c.User)
             .WithMany(u => u.Comments)
             .HasForeignKey(c => c.UserId)
             .OnDelete(DeleteBehavior.Cascade);
            e.HasOne(c => c.Recipe)
             .WithMany(r => r.Comments)
             .HasForeignKey(c => c.RecipeId)
             .OnDelete(DeleteBehavior.Cascade);
        });
    }
}
