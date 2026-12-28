# Exercise 3: Spring Data JPA Advanced Operations

- **Package:** `com.wipro.talentnext.ex3`
- **Port:** `8083`
- **Database:** MySQL (`studentdb`) — automated tests use H2 (`test` profile)
- **Seed Data:** Automatically seeded via `DataSeeder` (`CommandLineRunner`) when the database is empty.

## Entity Relationships

- **One-to-One:** `Student` ↔ `Address` (`@OneToOne`, `@JoinColumn(name = "address_id")`)
- **One-to-Many / Many-to-One:** `Department` ↔ `Student` (`@OneToMany(mappedBy = "department")` / `@ManyToOne`, `@JoinColumn(name = "department_id")`)
- **Many-to-Many:** `Student` ↔ `Course` (`@ManyToMany`, `@JoinTable(name = "student_courses")`)
- **Recursion Prevention:** Uses both Jackson annotations (`@JsonManagedReference`, `@JsonBackReference`, `@JsonIgnore`) and `StudentResponseDTO`.

## Custom JPQL Queries (`@Query`)

- `findByDepartmentName(String department)`
- `findTopPerformers(Double minMarks)`
- `findByCourseName(String courseName)`
- `findByCity(String city)`
- `getDepartmentStatistics()`

## Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/students` | List all students with relationships |
| `GET` | `/students/{id}` | Get student by ID |
| `GET` | `/students/page?page=0&size=5` | Paginated student list (`Pageable`/`PageRequest`) |
| `GET` | `/students/sort?field=studentName` | Sort by `studentName` |
| `GET` | `/students/sort?field=marks&direction=desc` | Sort by `marks` |
| `GET` | `/students/department/{department}` | Filter by department |
| `GET` | `/students/top-performers?minMarks=85` | JPQL query for top performers |
| `GET` | `/students/course/{courseName}` | JPQL join query by course |
| `GET` | `/students/city/{city}` | JPQL query by address city |
| `GET` | `/students/department-stats` | JPQL aggregation (`AVG`, `COUNT`, `GROUP BY`) |

## Run & Test

```powershell
# Run tests
mvn -f exercise-3-advanced-jpa/pom.xml clean test

# Run application against MySQL
mvn -f exercise-3-advanced-jpa/pom.xml spring-boot:run
```
