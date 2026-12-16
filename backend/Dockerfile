# Backend ServiceDesk/RepairHub — chạy trên Render (Docker runtime)
# Build: multi-stage Maven (JDK 21) -> JRE 21 gọn nhẹ. Render tự cấp PORT qua env.

FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn -B -q dependency:go-offline
COPY src ./src
RUN mvn -B -DskipTests package && cp target/*.jar app.jar

FROM eclipse-temurin:21-jre
WORKDIR /app
RUN apt-get update \
    && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/* \
    && groupadd -r spring \
    && useradd -r -g spring spring
COPY --from=build /app/app.jar app.jar
COPY render-entrypoint.sh /app/render-entrypoint.sh
RUN chmod +x /app/render-entrypoint.sh && chown -R spring:spring /app
USER spring
EXPOSE 8080
ENTRYPOINT ["/app/render-entrypoint.sh"]
