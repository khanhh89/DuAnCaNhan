# Architecture Diagram

Tài liệu này tóm tắt kiến trúc hiện tại của RepairHub Enterprise để dùng làm điểm bắt đầu khi làm việc sau này. Nội dung được tổng hợp từ source code, manifest và cấu hình hiện có; cần cập nhật khi các thành phần hoặc luồng tích hợp thay đổi.

## Application Architecture

<!-- mermaid-checked: no \n, no em-dash/en-dash, no {} in labels, subgraphs are id["label"], arrows are -->|"label"|, all subgraphs closed by end, ids unique -->
```mermaid
flowchart TD
    subgraph ClientLayer["Client Layer"]
        Browser["Web browser"]
    end
    subgraph FrontendLayer["Frontend - React and TypeScript"]
        PublicUI["Customer portal and public pages"]
        StaffUI["Staff operations pages"]
        ApiClient["Axios API client"]
    end
    subgraph BackendLayer["Backend - Spring Boot 3.4.5 and Java 21"]
        RestApi["REST controllers"]
        Auth["JWT security and RBAC"]
        Business["Services and scheduled monitoring"]
        Repos["Spring Data JPA repositories"]
        Socket["STOMP WebSocket notifications"]
    end
    subgraph StorageLayer["Data and file storage"]
        Postgres[("PostgreSQL 16")]
        Redis[("Redis 7")]
        Minio[("MinIO evidence objects")]
    end
    subgraph OptionalServices["Optional and operational services"]
        OCR["FastAPI OCR service"]
        Prometheus["Prometheus metrics"]
        Grafana["Grafana dashboards"]
    end

    Browser -->|"loads web application"| PublicUI
    Browser -->|"staff workflows"| StaffUI
    PublicUI -->|"HTTP API"| ApiClient
    StaffUI -->|"HTTP API"| ApiClient
    ApiClient -->|"REST and bearer JWT"| RestApi
    RestApi -->|"authenticate and authorize"| Auth
    RestApi -->|"delegate business operations"| Business
    Business -->|"queries and transactions"| Repos
    Repos -->|"JPA and SQL"| Postgres
    Business -->|"cache and runtime state"| Redis
    Business -->|"presigned evidence upload"| Minio
    Browser -->|"direct evidence transfer"| Minio
    StaffUI -.->|"optional serial OCR"| OCR
    RestApi -->|"health and metrics endpoint"| Prometheus
    Prometheus -->|"data source"| Grafana
    Business -->|"real-time updates"| Socket
    Socket -->|"STOMP over WebSocket"| Browser
```

### Technology Stack Summary

| Layer | Technology | Version | Purpose |
|---|---|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS | React 18.3.1; TypeScript 5.7; Vite 6 | Public customer pages and staff workflows |
| Frontend API | Axios, React Router | Axios 1.7; Router 7 | API calls, token refresh, navigation and role-gated routes |
| Backend | Java, Spring Boot, Maven | Java 21; Spring Boot 3.4.5 | REST API, validation, security and business services |
| Persistence | Spring Data JPA, Flyway, PostgreSQL | PostgreSQL 16 in Docker Compose | Relational persistence and schema migrations |
| Cache and messaging | Spring Data Redis; Spring WebSocket/STOMP | Redis 7 | Runtime cache/state and real-time notifications |
| Object storage | MinIO Java SDK | MinIO image configured in Compose | Evidence files using browser-facing presigned URLs |
| AI service | Python, FastAPI, PaddleOCR, OpenCV | Python 3.11 per README; FastAPI 0.115.12 | Optional serial/IMEI OCR and rule-based diagnosis suggestions |
| Observability | Spring Actuator, Micrometer Prometheus, Prometheus, Grafana | Prometheus 2.53; Grafana 11.2 | Health, metrics collection and dashboards |

### Data Storage & External Services

PostgreSQL stores the application records and Flyway migrations are under `backend/src/main/resources/db/migration`. Redis is configured for the backend's cache/runtime state. MinIO stores repair evidence; the backend issues presigned URLs so the browser transfers files directly. The optional FastAPI service provides OCR and diagnostic suggestions. Prometheus scrapes backend metrics and Grafana is configured as the visualization service. Payment webhook handling exists in the backend, but a concrete external payment provider is not identified by the reviewed repository configuration.

### Key Architectural Decisions

- The frontend is a separate React SPA; API calls are centralized through `frontend/src/api/client.ts`, which attaches JWTs and coordinates refresh on 401 responses.
- The backend follows a Controller → Service → Repository structure, with Spring Security/JWT and role-aware frontend routes.
- Docker Compose defines the local multi-service runtime; OCR is opt-in under the `ai` profile, while PostgreSQL, Redis and MinIO use named volumes.

## Component Relationships

<!-- mermaid-checked: no \n, no em-dash/en-dash, no {} in labels, subgraphs are id["label"], arrows are -->|"label"|, all subgraphs closed by end, ids unique -->
```mermaid
flowchart LR
    subgraph cPresentation["Presentation"]
        cPublic["Public pages and customer portal"]
        cStaff["Staff pages and StaffLayout"]
        cRoutes["AppRoutes role guards"]
        cApi["API modules and Axios client"]
    end
    subgraph cBusiness["Backend business logic"]
        cControllers["REST controllers"]
        cSecurity["JWT filter and security config"]
        cServices["Domain services"]
        cNotify["Notification service and scheduler"]
        cSocket["WebSocket configuration"]
    end
    subgraph cData["Data access"]
        cRepositories["Spring Data repositories"]
        cEntities["JPA entities"]
        cDatabase[("PostgreSQL")]
    end
    subgraph cInfrastructure["Infrastructure"]
        cRedis[("Redis")]
        cObjectStore[("MinIO")]
        cAi["FastAPI OCR endpoints"]
        cMetrics["Actuator and Prometheus"]
    end

    cPublic -->|"navigation"| cRoutes
    cStaff -->|"navigation"| cRoutes
    cRoutes -->|"authenticated requests"| cApi
    cApi -->|"REST calls"| cControllers
    cSecurity -.->|"validates bearer token"| cControllers
    cControllers -->|"delegates"| cServices
    cControllers -->|"auth operations"| cSecurity
    cServices -->|"query and persist"| cRepositories
    cRepositories -->|"maps"| cEntities
    cEntities -->|"stored in"| cDatabase
    cServices -->|"cache operations"| cRedis
    cServices -->|"presigned upload links"| cObjectStore
    cStaff -.->|"optional OCR call"| cAi
    cServices -->|"notification events"| cNotify
    cNotify -->|"publishes updates"| cSocket
    cSocket -->|"STOMP delivery"| cStaff
    cMetrics -.->|"scraped metrics"| cRepositories
```

### Component Inventory

| Component | Layer | Type | Responsibility |
|---|---|---|---|
| `AppRoutes` | Presentation | Router and role guards | Routes public/staff screens and gates staff areas by role |
| `StaffLayout` | Presentation | Layout/navigation | Hosts staff navigation and shared staff shell |
| `frontend/src/api/*` | Presentation | API modules | Groups auth, tickets, portal, warranty, evidence, inventory, monitoring and directory calls |
| `AuthContext` | Presentation | React context | Shares authenticated user/session state |
| Controllers in `backend/.../controller` | Business logic | REST boundary | Exposes authentication, directory, tickets, portal, payments, notifications, SLA, reviews and warranties APIs |
| `SecurityConfig`, `JwtAuthenticationFilter` | Business logic | Security configuration/filter | Enforces JWT authentication and API authorization rules |
| Services in `backend/.../service` | Business logic | Domain services | Implements auth, ticket, portal, warranty, directory, payment, audit, evidence and dashboard workflows |
| `MonitoringScheduler`, `NotificationService` | Business logic | Scheduled worker/service | Monitors tickets and creates notification events |
| `WebSocketConfig` | Business logic | Messaging configuration | Configures STOMP/WebSocket delivery for realtime updates |
| Repositories in `backend/.../repository` | Data access | Spring Data repositories | Reads and writes domain entities using JPA |
| Entities in `backend/.../domain` | Data access | JPA entities | Models branches, users, devices, tickets, inventory, quotes, payments, warranties and audit data |
| PostgreSQL and Flyway | Infrastructure | Database and migrations | Persistent relational storage and versioned schema management |
| Redis | Infrastructure | Cache/runtime service | Backend cache/runtime state integration |
| MinIO and `EvidenceStorageService` | Infrastructure | Object storage | Stores repair evidence and supports presigned transfers |
| `ai-service/main.py` and `ocr_service.py` | Infrastructure | FastAPI service | OCR for serial/IMEI and diagnostic suggestions; optional Compose profile |
| Actuator, Prometheus and Grafana | Infrastructure | Observability | Health/metrics endpoints, collection and dashboards |
