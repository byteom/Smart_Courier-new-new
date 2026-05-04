# Smart Courier — Complete Setup Guide

> **Stack:** React 19 + Vite + Tailwind CSS frontend | Spring Boot 3 + Java 21 microservices backend | MySQL + RabbitMQ + Docker

---

## Table of Contents

1. [Prerequisites](#1-prerequisites)
2. [Clone the Repository](#2-clone-the-repository)
3. [Project Structure](#3-project-structure)
4. [Backend Setup](#4-backend-setup)
5. [Frontend Setup](#5-frontend-setup)
6. [Run Everything (Docker — Recommended)](#6-run-everything-docker--recommended)
7. [Run Without Docker (Maven)](#7-run-without-docker-maven)
8. [Admin Seeding](#8-admin-seeding)
9. [OTP / Email Setup (Gmail)](#9-otp--email-setup-gmail)
10. [Verify Everything is Running](#10-verify-everything-is-running)
11. [Troubleshooting](#11-troubleshooting)

---

## 1. Prerequisites

| Tool | Version | Purpose |
|------|---------|---------|
| **Git** | Any | Clone repository |
| **Node.js** | 20+ | Frontend (Vite) |
| **Java JDK** | 21 LTS | Backend (Spring Boot) |
| **Maven** | 3.9+ | Build Java services |
| **Docker Desktop** | Latest | Run all infrastructure (MySQL, RabbitMQ, Zipkin, Eureka, etc.) |

**Windows — set JAVA_HOME:**
Make sure `JAVA_HOME` points to your JDK 21 folder, e.g. `C:\Program Files\Microsoft\jdk-21.0.10.7-hotspot`. Open a **new** terminal after changing it. Verify:

```powershell
java -version
mvn -version
node -v
npm -v
docker --version
```

---

## 2. Clone the Repository

```bash
git clone <your-repo-url> Smart_Courier
cd Smart_Courier
```

---

## 3. Project Structure

```
Smart_Courier/
├── frontend/               # React 19 + Vite + Tailwind CSS
│   ├── src/
│   ├── package.json
│   └── .env                # API base URL
├── backend/                # Spring Boot microservices (Java 21)
│   ├── docker-compose.yml  # All infrastructure + services
│   ├── pom.xml             # Root Maven POM
│   ├── .env                # DB + SMTP credentials (gitignored!)
│   ├── .env.example        # Template for .env
│   ├── run-smart-courier-docker.ps1     # Start script
│   ├── stop-smart-courier-docker.ps1    # Stop script
│   ├── SETUP.md            # Detailed backend-only guide
│   ├── auth-service/       # Port 8081 — Auth, OTP, 2FA
│   ├── delivery-service/   # Port 8082 — Shipments, tracking
│   ├── tracking-service/   # Port 8083 — Tracking events
│   ├── admin-service/      # Port 8084 — Admin APIs, reports
│   ├── notification-service/ # Port 8085 — Email/SMS notifications
│   ├── support-service/    # Port 8086 — Tickets, comments
│   ├── gateway-service/    # Port 8080 — API Gateway
│   ├── discovery-server/   # Port 8761 — Eureka
│   └── config-server/      # Port 8888 — Config Server
├── seed-admins.ps1         # Seed admin users (Windows)
├── seed-admins.sh          # Seed admin users (Linux/Mac)
├── .gitignore
└── .gitattributes
```

---

## 4. Backend Setup

### 4.1 Build the Backend

```powershell
cd backend
mvn clean install -DskipTests
```

This compiles all 9 microservices. First build may take 3-5 minutes as Maven downloads dependencies.

### 4.2 Create the `.env` file

The `.env` file is **required** and is already gitignored. Copy the example:

**Windows:**
```powershell
cd backend
Copy-Item .env.example .env
```

**Linux/Mac:**
```bash
cd backend
cp .env.example .env
```

Open `backend/.env` and update at minimum these values:

```env
# MySQL (local Docker — default, works out of the box)
DB_HOST=mysql
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=root
DB_USE_SSL=false

# OR — Aiven / cloud MySQL (comment above, uncomment below)
# DB_HOST=mysql-xxxx.a.aivencloud.com
# DB_PORT=24515
# DB_USERNAME=avnadmin
# DB_PASSWORD=your-aiven-password-here
# DB_USE_SSL=true

# Gmail SMTP — needed for OTP emails
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_16_char_app_password

# TOTP secret for deterministic OTP generation
TOTP_SECRET=your-random-secret-string
```

> **Gmail App Password:** Google Account → Security → 2-Step Verification → App Passwords → generate 16-char password. **Do NOT use your Gmail account password.**

---

## 5. Frontend Setup

```powershell
cd frontend
npm install
```

The frontend `.env` file already exists and is committed:

```env
VITE_API_BASE_URL=/gateway
```

This works with the Vite proxy in `vite.config.ts` (routes `/gateway` → `http://localhost:8080`).

---

## 6. Run Everything (Docker — Recommended)

### Option A: PowerShell Script (Easiest — Windows)

```powershell
cd backend
.\run-smart-courier-docker.ps1
```

This script will:
1. Check Docker is running
2. Build all Docker images
3. Start all containers (detached by default)
4. Wait for Zipkin and SonarQube to be ready
5. Print all URLs

**Foreground mode** (logs in terminal):
```powershell
.\run-smart-courier-docker.ps1 -Foreground
```

### Option B: Direct Docker Compose

```powershell
cd backend
docker compose up --build -d
```

**Stop everything:**
```powershell
cd backend
.\stop-smart-courier-docker.ps1
# OR
docker compose down
```

**Stop + delete volumes (wipes MySQL data):**
```powershell
.\stop-smart-courier-docker.ps1 -Volumes
# OR
docker compose down -v
```

### What Docker Compose Starts

| Service | Port | Description |
|---------|------|-------------|
| API Gateway | `8080` | All frontend requests go here |
| Auth Service | `8081` | Signup, login, OTP, 2FA, password reset |
| Delivery Service | `8082` | Shipments, pricing |
| Tracking Service | `8083` | Tracking events, status updates |
| Admin Service | `8084` | Reports, admin APIs |
| Notification Service | `8085` | Email/SMS notifications via RabbitMQ |
| Support Service | `8086` | Support tickets, comments |
| Eureka | `8761` | Service discovery |
| Config Server | `8888` | Central configuration |
| Zipkin | `9411` | Distributed tracing |
| RabbitMQ | `5672` / `15672` | Message broker / management UI |
| MySQL | `3306` | Database (root / root) |
| SonarQube | `9000` | Code quality (optional, disabled by default) |

**First startup takes 4-6 minutes.** Auth service takes the longest (~3 min) because it waits for MySQL, Config Server, and Eureka.

---

## 7. Run Without Docker (Maven)

If you prefer running services directly on your machine (for debugging):

### 7.1 Start Infrastructure

You still need MySQL and RabbitMQ. Easiest way — run just those in Docker:

```powershell
cd backend
docker compose up mysql rabbitmq zipkin -d
```

### 7.2 Start Services in Order

Open a **separate terminal for each service** and run in this exact order:

```powershell
# Terminal 1 — Eureka (wait until fully started)
cd backend\discovery-server
mvn spring-boot:run

# Terminal 2 — Config Server
cd backend\config-server
mvn spring-boot:run

# Terminal 3 — Auth Service (wait until DB connected)
cd backend\auth-service
mvn spring-boot:run

# Terminal 4 — Delivery Service
cd backend\delivery-service
mvn spring-boot:run

# Terminal 5 — Tracking Service
cd backend\tracking-service
mvn spring-boot:run

# Terminal 6 — Admin Service
cd backend\admin-service
mvn spring-boot:run

# Terminal 7 — Notification Service
cd backend\notification-service
mvn spring-boot:run

# Terminal 8 — Support Service
cd backend\support-service
mvn spring-boot:run

# Terminal 9 — Gateway (last)
cd backend\gateway-service
mvn spring-boot:run
```

Each service needs the ones before it to be fully up. Hibernate `ddl-auto: update` will auto-create tables on first startup.

---

## 8. Admin Seeding

After the backend is running, seed admin users so you can log into the admin panel:

**Windows:**
```powershell
cd Smart_Courier
.\seed-admins.ps1
```

**Linux/Mac:**
```bash
cd Smart_Courier
chmod +x seed-admins.sh
./seed-admins.sh
```

This creates:
- **Super Admin:** `admin@smartcourier.com` / `Admin@123`
- **Delivery Manager:** `delivery@smartcourier.com` / `Delivery@123`

Use these to log in at `http://localhost:5173/login` and access `/admin`.

---

## 9. OTP / Email Setup (Gmail)

For OTP-based signup/login, forgot password, and 2FA to work, you **must** configure Gmail SMTP:

1. Go to [Google Account Security](https://myaccount.google.com/security)
2. Enable **2-Step Verification**
3. Go to **App Passwords** → Generate
4. Copy the 16-character password (e.g. `abcd efgh ijkl mnop`)
5. Paste it into `backend/.env`:
   ```env
   SMTP_USER=your_email@gmail.com
   SMTP_PASS=your_16_char_app_password
   ```
6. **Remove spaces** from the password in `.env`
7. Restart auth-service: `docker compose restart auth-service`

> **Important:** If OTP emails fail with 535 authentication error, your Gmail password or App Password is wrong. If you get 403 from the gateway, the auth-service endpoints are blocked by Spring Security — check `SecurityConfig.java`.

---

## 10. Verify Everything is Running

### Check URLs

| URL | What to See |
|-----|-------------|
| `http://localhost:8080` | Gateway (404 is normal for root) |
| `http://localhost:8081/swagger-ui.html` | Auth API docs |
| `http://localhost:8761` | Eureka dashboard — all services UP |
| `http://localhost:15672` | RabbitMQ UI (guest / guest) |
| `http://localhost:9411` | Zipkin tracing UI |

### Frontend Dev Server

```powershell
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser.

### Quick API Test (PowerShell)

```powershell
# Test gateway health
Invoke-WebRequest http://localhost:8080/actuator/health

# Test signup OTP request
Invoke-WebRequest -Uri http://localhost:8080/gateway/auth/signup/otp-request -Method POST -ContentType "application/json" -Body '{"fullName":"Test User","email":"test@test.com","password":"Test1234","phoneNumber":"9876543210"}'
```

---

## 11. Troubleshooting

| Problem | Solution |
|---------|----------|
| `docker compose up` fails with "500 Internal Server Error" | Docker daemon is stuck. Wait 30-60 seconds, or restart Docker Desktop. |
| Auth service 403 on `/signup/otp-request` | Check `SecurityConfig.java` — `/api/auth/signup/**` must be `permitAll()` using `AntPathRequestMatcher`, NOT `requestMatchers(HttpMethod.POST, ...)`. Also add `/error` to `permitAll()`. |
| `mvn clean install` fails | Another process has `target/` open. Close IDE, stop running services, then retry. |
| Frontend shows "502 Bad Gateway" | Backend services are still starting. Wait 2-3 minutes, especially for auth-service. |
| OTP email not sent (no error) | Check `backend/.env` SMTP_PASS. Make sure it's an **App Password** (16 chars, no spaces), not your Gmail password. |
| "Invalid email or password" after password reset | The old auth-service Docker image doesn't have new endpoints. Run `docker compose build auth-service && docker compose up -d --force-recreate auth-service`. |
| SonarQube takes forever | First start indexes everything (2-5 min normal). Docker needs ~4GB RAM. |
| `git status` shows thousands of `.m2` files | Run `git rm -r --cached backend/.m2` then commit the updated `.gitignore`. |

---

## Summary Commands

```powershell
# One-liner: clone, build backend, install frontend, run Docker
git clone <repo-url> Smart_Courier
cd Smart_Courier\backend && mvn clean install -DskipTests
cd ..\frontend && npm install
cd ..\backend && .\run-smart-courier-docker.ps1

# Seed admins (in another terminal, after services are UP)
cd Smart_Courier && .\seed-admins.ps1

# Start frontend dev server
cd Smart_Courier\frontend && npm run dev
```

---

## Ports Reference

| Port | Service |
|------|---------|
| 5173 | Frontend dev server (Vite) |
| 8080 | API Gateway |
| 8081 | Auth Service |
| 8082 | Delivery Service |
| 8083 | Tracking Service |
| 8084 | Admin Service |
| 8085 | Notification Service |
| 8086 | Support Service |
| 8761 | Eureka |
| 8888 | Config Server |
| 9411 | Zipkin |
| 15672 | RabbitMQ Management |
| 3306 | MySQL |
| 9000 | SonarQube |







