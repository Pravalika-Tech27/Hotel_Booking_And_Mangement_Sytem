# Exercise 4: Exception Handling and REST API Validation

- **Package:** `com.wipro.talentnext.ex4`
- **Port:** `8084`

## Custom Exceptions & HTTP Status Codes

| Exception | HTTP Status | Trigger |
|-----------|-------------|---------|
| `StudentNotFoundException` | `404 Not Found` | Missing student ID on GET / PUT / PATCH / DELETE |
| `DuplicateStudentException` | `409 Conflict` | Duplicate `studentId` or duplicate `email` on POST |
| `InvalidMarksException` | `400 Bad Request` | Marks outside `0`–`100` (e.g. `PATCH /students/101/marks?marks=-5`) |
| `MethodArgumentNotValidException` | `400 Bad Request` | Bean validation failures (`@NotBlank`, `@Email`, `@Min`, `@Max`, `@NotNull`) |

## Sample Validation Error Response (`400 Bad Request`)

```json
{
  "timestamp": "2026-12-28T10:50:00",
  "status": 400,
  "error": "Validation Failed",
  "message": "One or more fields failed validation",
  "path": "/students",
  "validationErrors": {
    "studentName": "Student name cannot be empty",
    "email": "Email must be a valid email address",
    "marks": "Marks must not exceed 100"
  }
}
```

## Run & Test

```powershell
# Run tests (JUnit 5 + Mockito + MockMvc)
mvn -f exercise-4-exception-validation/pom.xml clean test

# Run application
mvn -f exercise-4-exception-validation/pom.xml spring-boot:run
```
