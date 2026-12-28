package com.wipro.talentnext.ex1;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.wipro.talentnext.ex1.model.Student;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class StudentControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void shouldReturnSeededStudents() throws Exception {
        mockMvc.perform(get("/students"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].studentId").value(101))
                .andExpect(jsonPath("$[0].studentName").value("Aarav Sharma"));
    }

    @Test
    void shouldPerformFullCrudLifecycle() throws Exception {
        Student newStudent = new Student(null, "Meera Krishnan", "CSE", "meera.k@wipro.edu", 90.5);

        String createdResponse = mockMvc.perform(post("/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(newStudent)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.studentName").value("Meera Krishnan"))
                .andReturn()
                .getResponse()
                .getContentAsString();

        Long createdId = objectMapper.readTree(createdResponse).get("studentId").asLong();

        mockMvc.perform(get("/students/{id}", createdId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.department").value("CSE"));

        Student updated = new Student(createdId, "Meera Krishnan", "IT", "meera.it@wipro.edu", 94.0);
        mockMvc.perform(put("/students/{id}", createdId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updated)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.department").value("IT"))
                .andExpect(jsonPath("$.marks").value(94.0));

        mockMvc.perform(delete("/students/{id}", createdId))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/students/{id}", createdId))
                .andExpect(status().isNotFound());
    }

    @Test
    void shouldReturn404ForMissingStudent() throws Exception {
        mockMvc.perform(get("/students/9999"))
                .andExpect(status().isNotFound());
    }
}
