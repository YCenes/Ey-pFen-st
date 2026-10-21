FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /source
COPY EyupFenist.slnx ./
COPY EyupFenist.Domain/*.csproj EyupFenist.Domain/
COPY EyupFenist.Application/*.csproj EyupFenist.Application/
COPY EyupFenist.Infrastructure/*.csproj EyupFenist.Infrastructure/
COPY EyupFenist.Api/*.csproj EyupFenist.Api/
RUN dotnet restore EyupFenist.Api/EyupFenist.Api.csproj
COPY . .
RUN dotnet publish EyupFenist.Api/EyupFenist.Api.csproj -c Release --no-restore -o /out

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /out .
ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080
ENTRYPOINT ["dotnet", "EyupFenist.Api.dll"]
