package com.repairhub.backend.service;

import io.minio.*;
import io.minio.http.Method;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import java.util.*;
import java.util.concurrent.TimeUnit;

@Service
public class EvidenceStorageService {
    private final MinioClient minio;
    private final String bucket;

    public EvidenceStorageService(@Qualifier("presignedUrlMinioClient") MinioClient m,
            @Value("${app.minio.bucket}") String b) {
        minio = m;
        bucket = b;
    }

    public UploadTarget createUploadTarget(UUID ticketId, String filename, String contentType) {
        return target(ticketId.toString(), filename, contentType);
    }

    public UploadTarget createIntakeTarget(String filename, String contentType) {
        return target("intake-staging/" + UUID.randomUUID(), filename, contentType);
    }

    private UploadTarget target(String prefix, String filename, String contentType) {
        String safe = filename == null ? "evidence" : filename.replaceAll("[^A-Za-z0-9._-]", "_");
        String key = prefix + "/" + UUID.randomUUID() + "-" + safe;
        try {
            String url = minio.getPresignedObjectUrl(GetPresignedObjectUrlArgs.builder().method(Method.PUT)
                    .bucket(bucket).object(key).expiry(15, TimeUnit.MINUTES)
                    .extraHeaders(
                            Map.of("Content-Type", contentType == null ? "application/octet-stream" : contentType))
                    .build());
            return new UploadTarget(key, url, 900);
        } catch (Exception e) {
            throw new IllegalStateException("Unable to create evidence upload URL", e);
        }
    }

    public String createDownloadUrl(String key) {
        try {
            return minio.getPresignedObjectUrl(GetPresignedObjectUrlArgs.builder().method(Method.GET).bucket(bucket)
                    .object(key).expiry(5, TimeUnit.MINUTES).build());
        } catch (Exception e) {
            throw new IllegalStateException("Unable to create evidence download URL", e);
        }
    }

    public record UploadTarget(String objectKey, String uploadUrl, int expiresInSeconds) {
    }
}
