# Exercise 2: Spring Data JPA and MySQL

- **Package:** `com.wipro.talentnext.ex2`
- **Port:** `8082`
- **Database:** MySQL (`studentdb`) — automated tests use H2 in MySQL compatibility mode (`test` profile)

## MySQL Setup Instructions

1. Ensure MySQL Server is running on `localhost:3306`.
2. Run the SQL scripts in order:
   ```sql
   SOURCE database/schema.sql;
   SOURCE database/sample-data.sql;
   ```
3. Set database credentials as environment variables (never hardcode passwords):
   ```powershell
   $env:DB_URL="jdbc:mysql://localhost:3306/studentdb?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
   $env:DB_USERNAME="root"
   $env:DB_PASSWORD="your_mysql_password"
   ```
4. Verify persisted records:
   ```sql
   USE studentdb;
   SELECT * FROM students;
   ```

## Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/students` | Save a student (`save()`) |
| `GET` | `/students` | List all students (`findAll()`) |
| `GET` | `/students/{id}` | Find student by ID (`findById()`) |
| `PUT` | `/students/{id}` | Update student record |
| `DELETE` | `/students/{id}` | Delete student (`deleteById()`) |
| `GET` | `/students/department/{department}` | Custom method `findByDepartment()` |
| `GET` | `/students/name/{studentName}` | Custom method `findByStudentName()` |
| `GET` | `/students/marks/above/{marks}` | Custom method `findByMarksGreaterThan()` |

## Run & Test

```powershell
# Run tests (uses H2 in-memory MySQL mode)
mvn -f exercise-2-jpa-mysql/pom.xml clean test

# Run application against MySQL
mvn -f exercise-2-jpa-mysql/pom.xml spring-boot:run
```
