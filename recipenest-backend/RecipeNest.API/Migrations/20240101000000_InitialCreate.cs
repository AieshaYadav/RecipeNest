using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace RecipeNest.API.Migrations;

/// <inheritdoc />
public partial class InitialCreate : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "Users",
            columns: table => new
            {
                Id           = table.Column<int>(nullable: false)
                                    .Annotation("Sqlite:Autoincrement", true),
                Username     = table.Column<string>(maxLength: 64,  nullable: false),
                Email        = table.Column<string>(maxLength: 256, nullable: false),
                Password     = table.Column<string>(nullable: false),
                Bio          = table.Column<string>(nullable: true),
                AvatarUrl    = table.Column<string>(nullable: true),
                // Social media contact links
                InstagramUrl = table.Column<string>(nullable: true),
                TwitterUrl   = table.Column<string>(nullable: true),
                FacebookUrl  = table.Column<string>(nullable: true),
                CreatedAt    = table.Column<DateTime>(nullable: false,
                                    defaultValueSql: "CURRENT_TIMESTAMP"),
            },
            constraints: table => table.PrimaryKey("PK_Users", x => x.Id));

        migrationBuilder.CreateIndex("IX_Users_Email",    "Users", "Email",    unique: true);
        migrationBuilder.CreateIndex("IX_Users_Username", "Users", "Username", unique: true);

        migrationBuilder.CreateTable(
            name: "Recipes",
            columns: table => new
            {
                Id               = table.Column<int>(nullable: false)
                                        .Annotation("Sqlite:Autoincrement", true),
                Title            = table.Column<string>(maxLength: 200, nullable: false),
                Description      = table.Column<string>(nullable: true),
                ImageUrl         = table.Column<string>(nullable: true),
                Category         = table.Column<string>(maxLength: 50,  nullable: false, defaultValue: "Dinner"),
                Difficulty       = table.Column<string>(maxLength: 20,  nullable: false, defaultValue: "Easy"),
                PrepTime         = table.Column<int>(nullable: false, defaultValue: 0),
                CookTime         = table.Column<int>(nullable: false, defaultValue: 0),
                Servings         = table.Column<int>(nullable: false, defaultValue: 0),
                IsPublic         = table.Column<bool>(nullable: false, defaultValue: true),
                CreatedAt        = table.Column<DateTime>(nullable: false,
                                        defaultValueSql: "CURRENT_TIMESTAMP"),
                UpdatedAt        = table.Column<DateTime>(nullable: false,
                                        defaultValueSql: "CURRENT_TIMESTAMP"),
                IngredientsJson  = table.Column<string>(nullable: false, defaultValue: "[]"),
                InstructionsJson = table.Column<string>(nullable: false, defaultValue: "[]"),
                UserId           = table.Column<int>(nullable: false),
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Recipes", x => x.Id);
                table.ForeignKey(
                    name       : "FK_Recipes_Users_UserId",
                    column     : x => x.UserId,
                    principalTable: "Users",
                    principalColumn: "Id",
                    onDelete   : ReferentialAction.Cascade);
            });

        migrationBuilder.CreateIndex("IX_Recipes_UserId", "Recipes", "UserId");

        migrationBuilder.CreateTable(
            name: "Likes",
            columns: table => new
            {
                UserId   = table.Column<int>(nullable: false),
                RecipeId = table.Column<int>(nullable: false),
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Likes", x => new { x.UserId, x.RecipeId });
                table.ForeignKey("FK_Likes_Users_UserId",     x => x.UserId,   "Users",   "Id", onDelete: ReferentialAction.Cascade);
                table.ForeignKey("FK_Likes_Recipes_RecipeId", x => x.RecipeId, "Recipes", "Id", onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateIndex("IX_Likes_RecipeId", "Likes", "RecipeId");

        migrationBuilder.CreateTable(
            name: "Saves",
            columns: table => new
            {
                UserId   = table.Column<int>(nullable: false),
                RecipeId = table.Column<int>(nullable: false),
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Saves", x => new { x.UserId, x.RecipeId });
                table.ForeignKey("FK_Saves_Users_UserId",     x => x.UserId,   "Users",   "Id", onDelete: ReferentialAction.Cascade);
                table.ForeignKey("FK_Saves_Recipes_RecipeId", x => x.RecipeId, "Recipes", "Id", onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateIndex("IX_Saves_RecipeId", "Saves", "RecipeId");

        migrationBuilder.CreateTable(
            name: "Comments",
            columns: table => new
            {
                Id        = table.Column<int>(nullable: false)
                                 .Annotation("Sqlite:Autoincrement", true),
                Text      = table.Column<string>(nullable: false),
                CreatedAt = table.Column<DateTime>(nullable: false,
                                 defaultValueSql: "CURRENT_TIMESTAMP"),
                UserId    = table.Column<int>(nullable: false),
                RecipeId  = table.Column<int>(nullable: false),
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_Comments", x => x.Id);
                table.ForeignKey("FK_Comments_Users_UserId",     x => x.UserId,   "Users",   "Id", onDelete: ReferentialAction.Cascade);
                table.ForeignKey("FK_Comments_Recipes_RecipeId", x => x.RecipeId, "Recipes", "Id", onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateIndex("IX_Comments_UserId",   "Comments", "UserId");
        migrationBuilder.CreateIndex("IX_Comments_RecipeId", "Comments", "RecipeId");
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable("Comments");
        migrationBuilder.DropTable("Likes");
        migrationBuilder.DropTable("Saves");
        migrationBuilder.DropTable("Recipes");
        migrationBuilder.DropTable("Users");
    }
}
