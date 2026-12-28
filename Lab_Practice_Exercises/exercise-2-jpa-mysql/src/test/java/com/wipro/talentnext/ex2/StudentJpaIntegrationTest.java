package com.wipro.talentnext.ex2;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.wipro.talentnext.ex2.entity.Student;
import com.wipro.talentnext.ex2.repository.StudentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class StudentJpaIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private ObjectMapper objectMapper;

    @BeforeEach
    void setUp() {
        studentRepository.deleteAll();
        studentRepository.save(new Student("Aarav Sharma", "CSE", "aarav.sharma@wipro.edu", 88.5));
        studentRepository.save(new Student("Priya Nair", "ECE", "priya.nair@wipro.edu", 92.0));
        studentRepository.save(new Student("Sneha Reddy", "CSE", "sneha.reddy@wipro.edu", 95.0));
    }

    @Test
    void shouldTestCustomRepositoryMethods() {
        assertThat(studentRepository.findByDepartment("CSE")).hasSize(2);
        assertThat(studentRepository.findByStudentName("Priya Nair")).hasSize(1);
        assertThat(studentRepository.findByMarksGreaterThan(90.0)).hasSize(2);
    }

    @Test
    void shouldPersistAndQueryStudentsViaRestApi() throws Exception {
        Student student = new Student("Vikram Joshi", "IT", "vikram.joshi@wipro.edu", 79.5);

        String response = mockMvc.perform(post("/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(student)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.studentName").value("Vikram Joshi"))
                .andReturn()
                .getResponse()
                .getContentAsString();

        Long id = objectMapper.readTree(response).get("studentId").asLong();

        mockMvc.perform(get("/students/department/CSE"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2));

        mockMvc.perform(get("/students/name/Priya Nair"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].department").value("ECE"));

        mockMvc.perform(get("/students/marks/above/90"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2));

        mockMvc.perform(delete("/students/{id}", id))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/students/{id}", id))
                .andExpect(status().isNotFound());
    }
}
