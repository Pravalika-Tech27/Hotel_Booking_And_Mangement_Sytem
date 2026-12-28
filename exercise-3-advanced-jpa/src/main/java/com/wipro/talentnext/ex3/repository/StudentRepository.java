package com.wipro.talentnext.ex3.repository;

import com.wipro.talentnext.ex3.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StudentRepository extends JpaRepository<Student, Long> {

    @Query("SELECT s FROM Student s WHERE LOWER(s.department.departmentName) = LOWER(:department)")
    List<Student> findByDepartmentName(@Param("department") String department);

    @Query("SELECT s FROM Student s WHERE s.marks >= :minMarks ORDER BY s.marks DESC")
    List<Student> findTopPerformers(@Param("minMarks") Double minMarks);

    @Query("SELECT DISTINCT s FROM Student s JOIN s.courses c WHERE LOWER(c.courseName) = LOWER(:courseName)")
    List<Student> findByCourseName(@Param("courseName") String courseName);

    @Query("SELECT s FROM Student s WHERE LOWER(s.address.city) = LOWER(:city)")
    List<Student> findByCity(@Param("city") String city);

    @Query("SELECT s.department.departmentName, AVG(s.marks), COUNT(s) FROM Student s GROUP BY s.department.departmentName")
    List<Object[]> getDepartmentStatistics();
}
