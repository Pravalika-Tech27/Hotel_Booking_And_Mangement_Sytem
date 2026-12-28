# WiproTalentNext-Backend

Complete multi-module Maven project containing all four Wipro TalentNext Backend Hands-On Lab Exercises, each cleanly isolated in its own module and Java package.

## Project Structure

```text
WiproTalentNext-Backend/
├── pom.xml
├── exercise-1-rest-api/                 (Port 8081, com.wipro.talentnext.ex1)
├── exercise-2-jpa-mysql/                (Port 8082, com.wipro.talentnext.ex2)
│   └── database/
│       ├── schema.sql
│       └── sample-data.sql
├── exercise-3-advanced-jpa/             (Port 8083, com.wipro.talentnext.ex3)
├── exercise-4-exception-validation/     (Port 8084, com.wipro.talentnext.ex4)
├── postman/
│   └── Wipro-Student-Management.postman_collection.json
├── screenshots/
│   └── README.md
└── README.md
```

## Technology Stack

- Java 21 target (compatible with JDK 21+)
- Spring Boot 3.2.5
- Maven
- Spring Web
- Spring Data JPA & Hibernate
- MySQL Connector/J (runtime) + H2 (test profile)
- Jakarta Bean Validation
- JUnit 5, Mockito & MockMvc

## Run All Tests

```powershell
cd WiproTalentNext-Backend
mvn clean test
```

## Run Each Exercise Independently

```powershell
mvn -f exercise-1-rest-api/pom.xml spring-boot:run
mvn -f exercise-2-jpa-mysql/pom.xml spring-boot:run
mvn -f exercise-3-advanced-jpa/pom.xml spring-boot:run
mvn -f exercise-4-exception-validation/pom.xml spring-boot:run
```

## Postman Testing

1. Open Postman → **Import**.
2. Select `postman/Wipro-Student-Management.postman_collection.json`.
3. Start the desired exercise module and run the requests in its folder.

## GitHub Submission Instructions

```powershell
cd WiproTalentNext-Backend
git init
git add .
git commit -m "Complete Wipro TalentNext Backend Exercises 1-4"
git branch -M main
git remote add origin https://github.com/<your-username>/WiproTalentNext-Backend.git
git push -u origin main
```
