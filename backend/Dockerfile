FROM node:22-alpine AS frontend-build
WORKDIR /frontend
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY index.html vite.config.ts tsconfig*.json ./
COPY src ./src
COPY public ./public
ARG VITE_WHATSAPP_NUMBER=""
ENV VITE_WHATSAPP_NUMBER=${VITE_WHATSAPP_NUMBER}
RUN npm run build

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS api-build
WORKDIR /source
COPY backend/EyupFenist.slnx ./backend/
COPY backend/EyupFenist.Domain/*.csproj ./backend/EyupFenist.Domain/
COPY backend/EyupFenist.Application/*.csproj ./backend/EyupFenist.Application/
COPY backend/EyupFenist.Infrastructure/*.csproj ./backend/EyupFenist.Infrastructure/
COPY backend/EyupFenist.Api/*.csproj ./backend/EyupFenist.Api/
RUN dotnet restore backend/EyupFenist.Api/EyupFenist.Api.csproj
COPY backend ./backend
RUN dotnet publish backend/EyupFenist.Api/EyupFenist.Api.csproj -c Release --no-restore -o /out

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=api-build /out .
COPY --from=frontend-build /frontend/dist ./wwwroot
ENV ASPNETCORE_URLS=http://+:10000
EXPOSE 10000
ENTRYPOINT ["dotnet", "EyupFenist.Api.dll"]
