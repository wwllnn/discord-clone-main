FROM node:22-bookworm-slim AS frontend-build
WORKDIR /web

COPY package.json package-lock.json ./
RUN npm ci

COPY angular.json tsconfig.json tsconfig.app.json tsconfig.spec.json .postcssrc.json ./
COPY public/ public/
COPY src/ src/
RUN npm run build

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY backend/DiscordClone.Api/DiscordClone.Api.csproj backend/DiscordClone.Api/
RUN dotnet restore backend/DiscordClone.Api/DiscordClone.Api.csproj

COPY backend/DiscordClone.Api/ backend/DiscordClone.Api/
RUN dotnet publish backend/DiscordClone.Api/DiscordClone.Api.csproj -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app

ENV ASPNETCORE_ENVIRONMENT=Production
ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080

COPY --from=build /app/publish .
COPY --from=frontend-build /web/dist/discord-clone/browser ./wwwroot
ENTRYPOINT ["dotnet", "DiscordClone.Api.dll"]
