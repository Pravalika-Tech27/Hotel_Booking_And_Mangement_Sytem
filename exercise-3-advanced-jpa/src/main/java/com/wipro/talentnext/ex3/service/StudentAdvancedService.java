package com.wipro.talentnext.ex3.service;

import com.wipro.talentnext.ex3.dto.DepartmentStatsDTO;
import com.wipro.talentnext.ex3.dto.StudentResponseDTO;
import com.wipro.talentnext.ex3.entity.Student;
import com.wipro.talentnext.ex3.repository.StudentRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.Set;

@Service
public class StudentAdvancedService {

    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of("studentId", "studentName", "email", "marks");

    private final StudentRepository studentRepository;

    public StudentAdvancedService(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    public List<StudentResponseDTO> getAllStudents() {
        return studentRepository.findAll().stream().map(this::toDTO).toList();
    }

    public Optional<StudentResponseDTO> getStudentById(Long id) {
        return studentRepository.findById(id).map(this::toDTO);
    }

    public Page<StudentResponseDTO> getStudentsByPage(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("studentId").ascending());
        return studentRepository.findAll(pageable).map(this::toDTO);
    }

    public List<StudentResponseDTO> getStudentsSorted(String field, String direction) {
        String sortField = ALLOWED_SORT_FIELDS.contains(field) ? field : "studentName";
        Sort.Direction sortDirection = "desc".equalsIgnoreCase(direction) ? Sort.Direction.DESC : Sort.Direction.ASC;
        Sort sort = Sort.by(sortDirection, sortField);
        return studentRepository.findAll(sort).stream().map(this::toDTO).toList();
    }

    public List<StudentResponseDTO> getStudentsByDepartment(String department) {
        return studentRepository.findByDepartmentName(department).stream().map(this::toDTO).toList();
    }

    public List<StudentResponseDTO> getTopPerformers(Double minMarks) {
        return studentRepository.findTopPerformers(minMarks).stream().map(this::toDTO).toList();
    }

    public List<StudentResponseDTO> getStudentsByCourse(String courseName) {
        return studentRepository.findByCourseName(courseName).stream().map(this::toDTO).toList();
    }

    public List<StudentResponseDTO> getStudentsByCity(String city) {
        return studentRepository.findByCity(city).stream().map(this::toDTO).toList();
    }

    public List<DepartmentStatsDTO> getDepartmentStatistics() {
        return studentRepository.getDepartmentStatistics().stream()
                .map(row -> new DepartmentStatsDTO(
                        (String) row[0],
                        Math.round(((Double) row[1]) * 100.0) / 100.0,
                        (Long) row[2]
                ))
                .sorted(Comparator.comparing(DepartmentStatsDTO::departmentName))
                .toList();
    }

    private StudentResponseDTO toDTO(Student student) {
        StudentResponseDTO.AddressDTO addressDTO = student.getAddress() == null ? null :
                new StudentResponseDTO.AddressDTO(
                        student.getAddress().getId(),
                        student.getAddress().getStreet(),
                        student.getAddress().getCity(),
                        student.getAddress().getState(),
                        student.getAddress().getPincode()
                );

        List<StudentResponseDTO.CourseDTO> courseDTOs = student.getCourses().stream()
                .sorted(Comparator.comparing(c -> c.getCourseCode()))
                .map(c -> new StudentResponseDTO.CourseDTO(
                        c.getId(),
                        c.getCourseCode(),
                        c.getCourseName(),
                        c.getCredits()
                ))
                .toList();

        return new StudentResponseDTO(
                student.getStudentId(),
                student.getStudentName(),
                student.getEmail(),
                student.getMarks(),
                student.getDepartment() != null ? student.getDepartment().getDepartmentName() : null,
                student.getDepartment() != null ? student.getDepartment().getHodName() : null,
                addressDTO,
                courseDTOs
        );
    }
}
