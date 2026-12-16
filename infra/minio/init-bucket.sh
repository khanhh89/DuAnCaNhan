#!/bin/sh
set -eu

until mc alias set repairhub http://minio:9000 "$MINIO_ROOT_USER" "$MINIO_ROOT_PASSWORD" && mc ready repairhub; do
  sleep 2
done

mc mb --ignore-existing "repairhub/$MINIO_BUCKET"
sed "s|__FRONTEND_ORIGIN__|$FRONTEND_ORIGIN|g" /config/cors.xml > /tmp/cors.xml
mc cors set "repairhub/$MINIO_BUCKET" /tmp/cors.xml
mc anonymous set none "repairhub/$MINIO_BUCKET"
