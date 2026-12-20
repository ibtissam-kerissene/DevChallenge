FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn -q -B dependency:go-offline -DexcludeArtifactIds=liberty-maven-plugin || true
COPY src ./src
RUN mvn -q -B package -DskipTests

FROM openliberty/open-liberty:full-java17-openj9-ubi

COPY --chown=1001:0 src/main/liberty/config/server.xml /config/server.xml
COPY --chown=1001:0 --from=build /app/target/lib/ /config/lib/
COPY --chown=1001:0 --from=build /app/target/devchallenge.war /config/apps/devchallenge.war

EXPOSE 9080
