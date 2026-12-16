package com.repairhub.backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class RepairHubApplication {
    public static void main(String[] args) {
        SpringApplication.run(RepairHubApplication.class, args);
    }
}
