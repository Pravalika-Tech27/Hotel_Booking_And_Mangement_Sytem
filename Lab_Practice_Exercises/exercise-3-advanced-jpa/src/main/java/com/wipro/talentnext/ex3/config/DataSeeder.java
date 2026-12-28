package com.wipro.talentnext.ex3.config;

import com.wipro.talentnext.ex3.entity.Address;
import com.wipro.talentnext.ex3.entity.Course;
import com.wipro.talentnext.ex3.entity.Department;
import com.wipro.talentnext.ex3.entity.Student;
import com.wipro.talentnext.ex3.repository.CourseRepository;
import com.wipro.talentnext.ex3.repository.DepartmentRepository;
import com.wipro.talentnext.ex3.repository.StudentRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.Set;

@Component
public class DataSeeder implements CommandLineRunner {

    private final StudentRepository studentRepository;
    private final DepartmentRepository departmentRepository;
    private final CourseRepository courseRepository;

    public DataSeeder(StudentRepository studentRepository,
                      DepartmentRepository departmentRepository,
                      CourseRepository courseRepository) {
        this.studentRepository = studentRepository;
        this.departmentRepository = departmentRepository;
        this.courseRepository = courseRepository;
    }

    @Override
    public void run(String... args) {
        if (studentRepository.count() > 0) {
            return;
        }

        Department cse = departmentRepository.save(new Department("CSE", "Dr. Ramesh Rao"));
        Department ece = departmentRepository.save(new Department("ECE", "Dr. Kavitha Subramanian"));
        Department it = departmentRepository.save(new Department("IT", "Dr. Suresh Menon"));
        Department eee = departmentRepository.save(new Department("EEE", "Dr. Anjali Desai"));

        Course springBoot = courseRepository.save(new Course("CS301", "Spring Boot Microservices", 4));
        Course javaCore = courseRepository.save(new Course("CS201", "Core Java", 3));
        Course dbms = courseRepository.save(new Course("CS202", "Database Systems", 3));
        Course cloud = courseRepository.save(new Course("CS401", "Cloud Computing", 4));

        studentRepository.save(new Student("Aarav Sharma", "aarav.sharma@wipro.edu", 88.5,
                new Address("12 MG Road", "Bengaluru", "Karnataka", "560001"), cse, Set.of(springBoot, javaCore)));
        studentRepository.save(new Student("Priya Nair", "priya.nair@wipro.edu", 92.0,
                new Address("45 Anna Salai", "Chennai", "Tamil Nadu", "600002"), ece, Set.of(javaCore, dbms)));
        studentRepository.save(new Student("Rohan Verma", "rohan.verma@wipro.edu", 76.5,
                new Address("78 Park Street", "Hyderabad", "Telangana", "500001"), it, Set.of(springBoot, cloud)));
        studentRepository.save(new Student("Sneha Reddy", "sneha.reddy@wipro.edu", 95.0,
                new Address("21 Jubilee Hills", "Hyderabad", "Telangana", "500033"), cse, Set.of(springBoot, dbms, cloud)));
        studentRepository.save(new Student("Karthik Iyer", "karthik.iyer@wipro.edu", 81.0,
                new Address("9 Indiranagar", "Bengaluru", "Karnataka", "560038"), eee, Set.of(javaCore)));
        studentRepository.save(new Student("Divya Menon", "divya.menon@wipro.edu", 84.5,
                new Address("33 Marine Drive", "Kochi", "Kerala", "682001"), ece, Set.of(dbms, cloud)));
        studentRepository.save(new Student("Arjun Patel", "arjun.patel@wipro.edu", 69.0,
                new Address("56 SG Highway", "Ahmedabad", "Gujarat", "380015"), it, Set.of(javaCore, springBoot)));
    }
}
