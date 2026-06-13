using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DiscordClone.Api.Migrations
{
    /// <inheritdoc />
    public partial class SeedInitialFriendships : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                INSERT INTO "Friendships" ("UserAId", "UserBId", "CreatedAtUtc")
                VALUES
                    ('maya-chen', 'will-harper', NOW()),
                    ('sam-rivera', 'will-harper', NOW()),
                    ('alex-kim', 'will-harper', NOW()),
                    ('priya-shah', 'will-harper', NOW())
                ON CONFLICT ("UserAId", "UserBId") DO NOTHING;
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                DELETE FROM "Friendships"
                WHERE ("UserAId", "UserBId") IN (
                    ('maya-chen', 'will-harper'),
                    ('sam-rivera', 'will-harper'),
                    ('alex-kim', 'will-harper'),
                    ('priya-shah', 'will-harper')
                );
                """);
        }
    }
}
