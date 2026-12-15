#!/bin/sh
# Render cấp DATABASE_URL dạng postgresql://user:pass@host:port/db (connectionString),
# trong khi JDBC/Hikari cần jdbc:postgresql://... — chuyển đổi tại lúc khởi động.
# SPRING_DATASOURCE_URL có độ ưu tiên cao hơn spring.datasource.url trong application.yml.
set -e

if [ -n "$DATABASE_URL" ]; then
  case "$DATABASE_URL" in
    jdbc:*)    export SPRING_DATASOURCE_URL="$DATABASE_URL" ;;
    postgres://*)  export SPRING_DATASOURCE_URL="jdbc:postgresql://${DATABASE_URL#postgres://}" ;;
    postgresql://*) export SPRING_DATASOURCE_URL="jdbc:${DATABASE_URL}" ;;
  esac
fi

# Render Key Value cấp REDIS_URL dạng redis://host:6379 (hoặc có user:pass@) —
# bóc tách thành các env chuẩn mà Spring đang dùng.
if [ -n "$REDIS_URL" ]; then
  rest="${REDIS_URL#*://}"
  hostport="${rest##*@}"
  hostport="${hostport%%/*}"
  export REDIS_HOST="${hostport%%:*}"
  case "$hostport" in
    *:*)
      export REDIS_PORT="${hostport##*:}"
      ;;
  esac
  case "$rest" in
    *@*)
      userinfo="${rest%%@*}"
      if [ -n "$userinfo" ]; then
        export REDIS_USERNAME="${userinfo%%:*}"
        case "$userinfo" in
          *:*)
            export REDIS_PASSWORD="${userinfo#*:}"
            ;;
        esac
      fi
      ;;
  esac
fi

exec java -jar /app/app.jar
