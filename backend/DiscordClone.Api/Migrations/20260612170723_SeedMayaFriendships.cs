using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DiscordClone.Api.Migrations
{
    /// <inheritdoc />
    public partial class SeedMayaFriendships : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                INSERT INTO "Friendships" ("UserAId", "UserBId", "CreatedAtUtc")
                VALUES
                    ('maya-chen', 'sam-rivera', NOW()),
                    ('maya-chen', 'priya-shah', NOW()),
                    ('jordan-lee', 'maya-chen', NOW()),
                    ('maya-chen', 'taylor-nguyen', NOW())
                ON CONFLICT ("UserAId", "UserBId") DO NOTHING;
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                DELETE FROM "Friendships"
                WHERE ("UserAId", "UserBId") IN (
                    ('maya-chen', 'sam-rivera'),
                    ('maya-chen', 'priya-shah'),
                    ('jordan-lee', 'maya-chen'),
                    ('maya-chen', 'taylor-nguyen')
                );
                """);
        }
    }
}
