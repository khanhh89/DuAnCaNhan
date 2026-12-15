package com.repairhub.backend.config;
import io.minio.MinioClient; import org.springframework.beans.factory.annotation.Value; import org.springframework.context.annotation.*;
@Configuration public class MinioConfig { @Bean MinioClient minioClient(@Value("${app.minio.endpoint}") String endpoint,@Value("${app.minio.access-key}") String access,@Value("${app.minio.secret-key}") String secret){return MinioClient.builder().endpoint(endpoint).credentials(access,secret).build();} }
