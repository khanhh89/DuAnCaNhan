#!/bin/sh
# Render cung cấp các thành phần DATABASE_* riêng; dùng chúng thay vì đặt userinfo
# của connectionString postgresql:// vào URL JDBC.
# SPRING_DATASOURCE_URL có độ ưu tiên cao hơn spring.datasource.url trong application.yml.
set -e

if [ -n "$DATABASE_HOST" ] && [ -n "$DATABASE_PORT" ] && [ -n "$DATABASE_NAME" ] \
  && [ -n "$DATABASE_USERNAME" ] && [ -n "$DATABASE_PASSWORD" ]; then
  unset SPRING_DATASOURCE_URL
elif [ -n "$DATABASE_URL" ]; then
  case "$DATABASE_URL" in
    jdbc:*)    export SPRING_DATASOURCE_URL="$DATABASE_URL" ;;
    *)
      echo "Configure DATABASE_HOST, DATABASE_PORT, DATABASE_NAME, DATABASE_USERNAME, and DATABASE_PASSWORD; raw PostgreSQL connection strings are not JDBC URLs." >&2
      exit 1
      ;;
  esac
else
  echo "Configure DATABASE_URL as a JDBC URL or provide DATABASE_HOST, DATABASE_PORT, DATABASE_NAME, DATABASE_USERNAME, and DATABASE_PASSWORD." >&2
  exit 1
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
