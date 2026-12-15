# Single-container image for the hosted demo: the React build is served by the Spring Boot API,
# so the app and /api share one origin (no CORS, one service to host).
# For the two-container setup with nginx and PostgreSQL, see compose.deploy.yml.

FROM node:24-bookworm-slim AS frontend
WORKDIR /frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM maven:3.9-eclipse-temurin-17 AS backend
WORKDIR /build
COPY backend/pom.xml .
RUN mvn -B -q dependency:go-offline
COPY backend/src ./src
COPY --from=frontend /frontend/dist/ ./src/main/resources/static/
RUN mvn -B -DskipTests package

FROM eclipse-temurin:17-jre
WORKDIR /app
RUN mkdir /app/keystore && chown 10001:10001 /app/keystore
COPY --from=backend /build/target/traceguard-backend-*.jar /app/traceguard.jar
USER 10001:10001
ENV TRACEGUARD_KEYSTORE_DIR=/app/keystore \
    JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=70 -XX:+UseSerialGC -Xss512k"
EXPOSE 8080
# Hosts such as Render pass the port to listen on in $PORT.
ENTRYPOINT ["sh", "-c", "exec java -Dserver.port=${PORT:-8080} -jar /app/traceguard.jar"]
