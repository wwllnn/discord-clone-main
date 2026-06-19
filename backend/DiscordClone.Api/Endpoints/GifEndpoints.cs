using System.Net.Http.Json;
using System.Text.Json.Serialization;

namespace DiscordClone.Api.Endpoints;

public static class GifEndpoints
{
    public static IEndpointRouteBuilder MapGifEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/api/gifs/search",
            async (IConfiguration configuration, IHttpClientFactory httpClientFactory, string? q) =>
            {
                var apiKey = configuration["Giphy:ApiKey"];

                if (string.IsNullOrWhiteSpace(apiKey))
                {
                    return Results.Problem("Missing GIPHY API key.");
                }

                var query = string.IsNullOrWhiteSpace(q) ? "excited" : q.Trim();
                var url = "https://api.giphy.com/v1/gifs/search" +
                    $"?api_key={Uri.EscapeDataString(apiKey)}" +
                    $"&q={Uri.EscapeDataString(query)}" +
                    "&limit=24&rating=pg";

                var client = httpClientFactory.CreateClient();
                var response = await client.GetFromJsonAsync<GiphySearchResponse>(url);

                var gifs = response?.Data
                    .Select(gif => new GifSearchResult(
                        gif.Id,
                        gif.Title,
                        gif.Images.FixedWidthSmall.Url,
                        gif.Images.Original.Url,
                        gif.Images.Original.Width,
                        gif.Images.Original.Height))
                    .ToArray() ?? [];

                return Results.Ok(gifs);
            })
            .RequireAuthorization();

        return app;
    }

    private sealed record GifSearchResult(
        string Id,
        string Title,
        string PreviewUrl,
        string GifUrl,
        string Width,
        string Height
    );

    private sealed record GiphySearchResponse(
        [property: JsonPropertyName("data")] GiphyGif[] Data
    );

    private sealed record GiphyGif(
        [property: JsonPropertyName("id")] string Id,
        [property: JsonPropertyName("title")] string Title,
        [property: JsonPropertyName("images")] GiphyImages Images
    );

    private sealed record GiphyImages(
        [property: JsonPropertyName("fixed_width_small")] GiphyImage FixedWidthSmall,
        [property: JsonPropertyName("original")] GiphyImage Original
    );

    private sealed record GiphyImage(
        [property: JsonPropertyName("url")] string Url,
        [property: JsonPropertyName("width")] string Width,
        [property: JsonPropertyName("height")] string Height
    );
}
