using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DiscordClone.Api.Migrations
{
    /// <inheritdoc />
    [Migration("20260620223000_RemoveAccidentalWillWillynFriendship")]
    public partial class RemoveAccidentalWillWillynFriendship : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("""
                DELETE FROM "Friendships"
                WHERE (
                    "UserAId" = 'will-harper' AND
                    "UserBId" IN ('willyn', 'william')
                )
                OR (
                    "UserAId" IN ('willyn', 'william') AND
                    "UserBId" = 'will-harper'
                );

                DELETE FROM "Friendships"
                WHERE (
                    "UserAId" IN (SELECT "Id" FROM "AspNetUsers" WHERE "UserName" = 'william1212' OR "DisplayName" IN ('will', 'william1212')) AND
                    "UserBId" IN (SELECT "Id" FROM "AspNetUsers" WHERE "UserName" IN ('willyn', 'william') OR "DisplayName" IN ('willyn', 'william'))
                )
                OR (
                    "UserAId" IN (SELECT "Id" FROM "AspNetUsers" WHERE "UserName" IN ('willyn', 'william') OR "DisplayName" IN ('willyn', 'william')) AND
                    "UserBId" IN (SELECT "Id" FROM "AspNetUsers" WHERE "UserName" = 'william1212' OR "DisplayName" IN ('will', 'william1212'))
                );
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
        }
    }
}
