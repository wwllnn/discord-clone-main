using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DiscordClone.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddChannelMessageLookupIndex : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateIndex(
                name: "IX_ChannelMessages_ServerId_ChannelName_Id",
                table: "ChannelMessages",
                columns: new[] { "ServerId", "ChannelName", "Id" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_ChannelMessages_ServerId_ChannelName_Id",
                table: "ChannelMessages");
        }
    }
}
