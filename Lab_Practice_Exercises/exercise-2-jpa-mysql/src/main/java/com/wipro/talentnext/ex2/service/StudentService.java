package com.wipro.talentnext.ex2.service;

import com.wipro.talentnext.ex2.entity.Student;
import com.wipro.talentnext.ex2.repository.StudentRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class StudentService {

    private final StudentRepository studentRepository;

    public StudentService(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    public Student save(Student student) {
        return studentRepository.save(student);
    }

    public List<Student> findAll() {
        return studentRepository.findAll();
    }

    public Optional<Student> findById(Long id) {
        return studentRepository.findById(id);
    }

    public Optional<Student> update(Long id, Student updated) {
        return studentRepository.findById(id).map(existing -> {
            existing.setStudentName(updated.getStudentName());
            existing.setDepartment(updated.getDepartment());
            existing.setEmail(updated.getEmail());
            existing.setMarks(updated.getMarks());
            return studentRepository.save(existing);
        });
    }

    public boolean deleteById(Long id) {
        if (!studentRepository.existsById(id)) {
            return false;
        }
        studentRepository.deleteById(id);
        return true;
    }

    public List<Student> findByDepartment(String department) {
        return studentRepository.findByDepartment(department);
    }

    public List<Student> findByStudentName(String studentName) {
        return studentRepository.findByStudentName(studentName);
    }

    public List<Student> findByMarksGreaterThan(Double marks) {
        return studentRepository.findByMarksGreaterThan(marks);
    }
}
