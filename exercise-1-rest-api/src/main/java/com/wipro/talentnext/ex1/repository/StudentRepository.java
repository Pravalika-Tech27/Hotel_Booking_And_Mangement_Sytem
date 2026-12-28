package com.wipro.talentnext.ex1.repository;

import com.wipro.talentnext.ex1.model.Student;
import org.springframework.stereotype.Repository;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

@Repository
public class StudentRepository {

    private final Map<Long, Student> store = new ConcurrentHashMap<>();
    private final AtomicLong idGenerator = new AtomicLong(100);

    public StudentRepository() {
        seedSampleData();
    }

    private void seedSampleData() {
        save(new Student(101L, "Aarav Sharma", "CSE", "aarav.sharma@wipro.edu", 88.5));
        save(new Student(102L, "Priya Nair", "ECE", "priya.nair@wipro.edu", 92.0));
        save(new Student(103L, "Rohan Verma", "IT", "rohan.verma@wipro.edu", 76.5));
        save(new Student(104L, "Sneha Reddy", "CSE", "sneha.reddy@wipro.edu", 95.0));
        save(new Student(105L, "Karthik Iyer", "EEE", "karthik.iyer@wipro.edu", 81.0));
        idGenerator.set(105L);
    }

    public List<Student> findAll() {
        return new ArrayList<>(store.values());
    }

    public Optional<Student> findById(Long id) {
        return Optional.ofNullable(store.get(id));
    }

    public Student save(Student student) {
        if (student.getStudentId() == null) {
            student.setStudentId(idGenerator.incrementAndGet());
        } else {
            idGenerator.updateAndGet(current -> Math.max(current, student.getStudentId()));
        }
        store.put(student.getStudentId(), student);
        return student;
    }

    public boolean existsById(Long id) {
        return store.containsKey(id);
    }

    public boolean deleteById(Long id) {
        return store.remove(id) != null;
    }
}
