package com.wipro.talentnext.ex3;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AdvancedJpaIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void shouldPaginateStudents() throws Exception {
        mockMvc.perform(get("/students/page?page=0&size=5"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content.length()").value(5))
                .andExpect(jsonPath("$.totalElements").value(7))
                .andExpect(jsonPath("$.totalPages").value(2));
    }

    @Test
    void shouldSortStudentsByNameAndMarks() throws Exception {
        mockMvc.perform(get("/students/sort?field=studentName"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].studentName").value("Aarav Sharma"));

        mockMvc.perform(get("/students/sort?field=marks&direction=desc"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].studentName").value("Sneha Reddy"))
                .andExpect(jsonPath("$[0].marks").value(95.0));
    }

    @Test
    void shouldRetrieveStudentsByDepartmentAndRelationshipsWithoutRecursion() throws Exception {
        mockMvc.perform(get("/students/department/CSE"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].department").value("CSE"))
                .andExpect(jsonPath("$[0].address.city").exists())
                .andExpect(jsonPath("$[0].courses").isArray());
    }

    @Test
    void shouldExecuteCustomJpqlQueries() throws Exception {
        mockMvc.perform(get("/students/top-performers?minMarks=90"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].studentName").value("Sneha Reddy"));

        mockMvc.perform(get("/students/course/Spring Boot Microservices"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(4));

        mockMvc.perform(get("/students/city/Hyderabad"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2));

        mockMvc.perform(get("/students/department-stats"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(4));
    }
}
