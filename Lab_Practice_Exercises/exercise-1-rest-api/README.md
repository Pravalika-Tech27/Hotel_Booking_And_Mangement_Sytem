# Exercise 1: Spring REST API Fundamentals

- **Package:** `com.wipro.talentnext.ex1`
- **Port:** `8081`
- **Storage:** In-memory `ConcurrentHashMap` pre-seeded with 5 sample students (`101`–`105`)

## Endpoints

| Method | Endpoint | Status Codes | Description |
|--------|----------|--------------|-------------|
| `GET` | `/students` | `200 OK` | Retrieve all students |
| `GET` | `/students/{id}` | `200 OK`, `404 Not Found` | Retrieve student by ID |
| `POST` | `/students` | `201 Created` | Create a new student |
| `PUT` | `/students/{id}` | `200 OK`, `404 Not Found` | Update an existing student |
| `DELETE` | `/students/{id}` | `204 No Content`, `404 Not Found` | Delete a student |

## Sample Request (`POST /students`)

```json
{
  "studentName": "Meera Krishnan",
  "department": "CSE",
  "email": "meera.k@wipro.edu",
  "marks": 90.5
}
```

## Sample Response (`201 Created`)

```json
{
  "studentId": 106,
  "studentName": "Meera Krishnan",
  "department": "CSE",
  "email": "meera.k@wipro.edu",
  "marks": 90.5
}
```

## Run & Test

```powershell
# Run tests
mvn -f exercise-1-rest-api/pom.xml clean test

# Run application
mvn -f exercise-1-rest-api/pom.xml spring-boot:run
```
