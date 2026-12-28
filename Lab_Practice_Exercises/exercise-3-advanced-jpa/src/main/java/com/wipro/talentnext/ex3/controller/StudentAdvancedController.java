package com.wipro.talentnext.ex3.controller;

import com.wipro.talentnext.ex3.dto.DepartmentStatsDTO;
import com.wipro.talentnext.ex3.dto.StudentResponseDTO;
import com.wipro.talentnext.ex3.service.StudentAdvancedService;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/students")
public class StudentAdvancedController {

    private final StudentAdvancedService studentAdvancedService;

    public StudentAdvancedController(StudentAdvancedService studentAdvancedService) {
        this.studentAdvancedService = studentAdvancedService;
    }

    @GetMapping
    public ResponseEntity<List<StudentResponseDTO>> getAllStudents() {
        return ResponseEntity.ok(studentAdvancedService.getAllStudents());
    }

    @GetMapping("/{id}")
    public ResponseEntity<StudentResponseDTO> getStudentById(@PathVariable Long id) {
        return studentAdvancedService.getStudentById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND).build());
    }

    @GetMapping("/page")
    public ResponseEntity<Page<StudentResponseDTO>> getStudentsByPage(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size) {
        return ResponseEntity.ok(studentAdvancedService.getStudentsByPage(page, size));
    }

    @GetMapping("/sort")
    public ResponseEntity<List<StudentResponseDTO>> getStudentsSorted(
            @RequestParam(defaultValue = "studentName") String field,
            @RequestParam(defaultValue = "asc") String direction) {
        return ResponseEntity.ok(studentAdvancedService.getStudentsSorted(field, direction));
    }

    @GetMapping("/department/{department}")
    public ResponseEntity<List<StudentResponseDTO>> getStudentsByDepartment(@PathVariable String department) {
        return ResponseEntity.ok(studentAdvancedService.getStudentsByDepartment(department));
    }

    @GetMapping("/top-performers")
    public ResponseEntity<List<StudentResponseDTO>> getTopPerformers(
            @RequestParam(defaultValue = "85") Double minMarks) {
        return ResponseEntity.ok(studentAdvancedService.getTopPerformers(minMarks));
    }

    @GetMapping("/course/{courseName}")
    public ResponseEntity<List<StudentResponseDTO>> getStudentsByCourse(@PathVariable String courseName) {
        return ResponseEntity.ok(studentAdvancedService.getStudentsByCourse(courseName));
    }

    @GetMapping("/city/{city}")
    public ResponseEntity<List<StudentResponseDTO>> getStudentsByCity(@PathVariable String city) {
        return ResponseEntity.ok(studentAdvancedService.getStudentsByCity(city));
    }

    @GetMapping("/department-stats")
    public ResponseEntity<List<DepartmentStatsDTO>> getDepartmentStatistics() {
        return ResponseEntity.ok(studentAdvancedService.getDepartmentStatistics());
    }
}
