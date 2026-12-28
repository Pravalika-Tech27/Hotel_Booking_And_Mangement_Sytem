package com.wipro.talentnext.ex4.service;

import com.wipro.talentnext.ex4.exception.DuplicateStudentException;
import com.wipro.talentnext.ex4.exception.InvalidMarksException;
import com.wipro.talentnext.ex4.exception.StudentNotFoundException;
import com.wipro.talentnext.ex4.model.Student;
import com.wipro.talentnext.ex4.repository.StudentRepository;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;

@Service
public class StudentService {

    private final StudentRepository studentRepository;

    public StudentService(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    public List<Student> getAllStudents() {
        return studentRepository.findAll().stream()
                .sorted(Comparator.comparing(Student::getStudentId))
                .toList();
    }

    public Student getStudentById(Long id) {
        return studentRepository.findById(id)
                .orElseThrow(() -> new StudentNotFoundException("Student not found with ID: " + id));
    }

    public Student createStudent(Student student) {
        validateMarks(student.getMarks());
        if (student.getStudentId() != null && studentRepository.existsById(student.getStudentId())) {
            throw new DuplicateStudentException("Student already exists with ID: " + student.getStudentId());
        }
        if (studentRepository.existsByEmailIgnoreCase(student.getEmail())) {
            throw new DuplicateStudentException("Student already exists with email: " + student.getEmail());
        }
        return studentRepository.save(student);
    }

    public Student updateStudent(Long id, Student updated) {
        Student existing = getStudentById(id);
        validateMarks(updated.getMarks());
        existing.setStudentName(updated.getStudentName());
        existing.setDepartment(updated.getDepartment());
        existing.setEmail(updated.getEmail());
        existing.setMarks(updated.getMarks());
        return studentRepository.save(existing);
    }

    public Student updateMarks(Long id, Double marks) {
        Student existing = getStudentById(id);
        validateMarks(marks);
        existing.setMarks(marks);
        return studentRepository.save(existing);
    }

    public void deleteStudent(Long id) {
        if (!studentRepository.existsById(id)) {
            throw new StudentNotFoundException("Student not found with ID: " + id);
        }
        studentRepository.deleteById(id);
    }

    private void validateMarks(Double marks) {
        if (marks == null || marks < 0 || marks > 100) {
            throw new InvalidMarksException("Marks must be between 0 and 100. Provided: " + marks);
        }
    }
}
