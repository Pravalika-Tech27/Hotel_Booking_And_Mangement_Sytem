<div align="center">

<img src="./.github/wipro-talentnext-banner.jpg" alt="Wipro TalentNext — Phase 2 Banner" width="100%" />

# Wipro TalentNext — Phase 2

**Single unified repository containing all Spring Boot lab practice exercises and the full-stack Hotel Booking and Management System capstone project.**

</div>

---

## Repository Structure

```text
Wipro_Talent_Next_Phase_2/
├── Lab_Practice_Exercises/   # Spring Boot & JPA Lab Exercises (1–4)
│   ├── exercise-1-rest-api/
│   ├── exercise-2-jpa-mysql/
│   ├── exercise-3-advanced-jpa/
│   ├── exercise-4-exception-validation/
│   ├── postman/
│   ├── screenshots/
│   └── pom.xml
└── Capstone_Project/         # Hotel Booking and Management System
    ├── frontend/             # Next.js (React + TypeScript) — Port 3000
    ├── backend/              # 5 Node.js (Express) Microservices — Ports 8080–8084
    └── README.md
```

---

## Contents

### 1. [Lab_Practice_Exercises](./Lab_Practice_Exercises)

<div align="center">
  <img src="./.github/lab-exercises-overview.jpg" alt="Spring Boot Lab Exercises Overview (Exercises 1–4)" width="100%" />
</div>

- **Exercise 1:** Spring REST API Fundamentals (`exercise-1-rest-api`)
- **Exercise 2:** Spring Data JPA and MySQL (`exercise-2-jpa-mysql`)
- **Exercise 3:** Advanced Spring Data JPA Operations (`exercise-3-advanced-jpa`)
- **Exercise 4:** Exception Handling and REST API Validation (`exercise-4-exception-validation`)
- **Postman Collection:** `Lab_Practice_Exercises/postman/Wipro-Student-Management.postman_collection.json`
- **Verification Screenshots:** [Lab_Practice_Exercises/screenshots](./Lab_Practice_Exercises/screenshots)

### 2. [Capstone_Project](./Capstone_Project)

<div align="center">
  <img src="./.github/capstone-architecture.jpg" alt="MADHUPADMA Hotel Booking and Management System Architecture" width="100%" />
</div>

- **Full-stack Hotel Booking and Management System** (`MADHUPADMA`)
- See [Capstone_Project/README.md](./Capstone_Project/README.md) for architecture, ports, and setup instructions.

---

## Quick Start

### Capstone Project
```powershell
# Backend (all 5 microservices)
cd Capstone_Project/backend
npm install
npm start

# End-to-end API tests
npm run test:e2e

# Frontend
cd ../frontend
npm install
npm run dev
```

### Lab Practice Exercises
```powershell
cd Lab_Practice_Exercises
mvn test
```
