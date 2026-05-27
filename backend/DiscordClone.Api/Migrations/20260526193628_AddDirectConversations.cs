using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace DiscordClone.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddDirectConversations : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "DirectConversations",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_DirectConversations", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "DirectConversationParticipants",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    ConversationId = table.Column<int>(type: "integer", nullable: false),
                    UserId = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_DirectConversationParticipants", x => x.Id);
                });

            migrationBuilder.AddColumn<int>(
                name: "ConversationId",
                table: "DirectMessages",
                type: "integer",
                nullable: true);

            migrationBuilder.Sql("""
                DO $$
                BEGIN
                    IF EXISTS (SELECT 1 FROM "DirectMessages") THEN
                        CREATE TEMP TABLE direct_conversation_seed_map AS
                        SELECT ROW_NUMBER() OVER (ORDER BY "MemberId")::integer AS conversation_id,
                               "MemberId" AS member_id
                        FROM (SELECT DISTINCT "MemberId" FROM "DirectMessages") AS distinct_members;

                        INSERT INTO "DirectConversations" ("Id", "CreatedAt")
                        SELECT conversation_id, NOW()
                        FROM direct_conversation_seed_map;

                        INSERT INTO "DirectConversationParticipants" ("ConversationId", "UserId")
                        SELECT conversation_id, 'will-harper'
                        FROM direct_conversation_seed_map;

                        INSERT INTO "DirectConversationParticipants" ("ConversationId", "UserId")
                        SELECT conversation_id, member_id
                        FROM direct_conversation_seed_map
                        WHERE member_id <> 'will-harper';

                        UPDATE "DirectMessages" AS message
                        SET "ConversationId" = seed_map.conversation_id
                        FROM direct_conversation_seed_map AS seed_map
                        WHERE message."MemberId" = seed_map.member_id;

                        PERFORM setval(
                            pg_get_serial_sequence('"DirectConversations"', 'Id'),
                            COALESCE((SELECT MAX("Id") FROM "DirectConversations"), 1),
                            true
                        );
                    END IF;
                END $$;
                """);

            migrationBuilder.AlterColumn<int>(
                name: "ConversationId",
                table: "DirectMessages",
                type: "integer",
                nullable: false,
                oldClrType: typeof(int),
                oldType: "integer",
                oldNullable: true);

            migrationBuilder.DropColumn(
                name: "MemberId",
                table: "DirectMessages");

            migrationBuilder.DropColumn(
                name: "Mine",
                table: "DirectMessages");

            migrationBuilder.CreateIndex(
                name: "IX_DirectConversationParticipants_ConversationId_UserId",
                table: "DirectConversationParticipants",
                columns: new[] { "ConversationId", "UserId" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "MemberId",
                table: "DirectMessages",
                type: "text",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<bool>(
                name: "Mine",
                table: "DirectMessages",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.Sql("""
                UPDATE "DirectMessages" AS message
                SET "MemberId" = participant."UserId",
                    "Mine" = message."AuthorId" = 'will-harper'
                FROM "DirectConversationParticipants" AS participant
                WHERE participant."ConversationId" = message."ConversationId"
                  AND participant."UserId" <> 'will-harper';
                """);

            migrationBuilder.DropColumn(
                name: "ConversationId",
                table: "DirectMessages");

            migrationBuilder.DropTable(
                name: "DirectConversationParticipants");

            migrationBuilder.DropTable(
                name: "DirectConversations");
        }
    }
}
