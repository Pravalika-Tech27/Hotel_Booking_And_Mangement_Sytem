package com.wipro.talentnext.ex1.service;

import com.wipro.talentnext.ex1.model.Student;
import com.wipro.talentnext.ex1.repository.StudentRepository;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;
import java.util.Optional;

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

    public Optional<Student> getStudentById(Long id) {
        return studentRepository.findById(id);
    }

    public Student createStudent(Student student) {
        return studentRepository.save(student);
    }

    public Optional<Student> updateStudent(Long id, Student updatedStudent) {
        if (!studentRepository.existsById(id)) {
            return Optional.empty();
        }
        updatedStudent.setStudentId(id);
        return Optional.of(studentRepository.save(updatedStudent));
    }

    public boolean deleteStudent(Long id) {
        return studentRepository.deleteById(id);
    }
}
