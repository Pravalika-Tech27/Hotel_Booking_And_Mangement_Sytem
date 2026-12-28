package com.wipro.talentnext.ex4;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.wipro.talentnext.ex4.exception.DuplicateStudentException;
import com.wipro.talentnext.ex4.exception.InvalidMarksException;
import com.wipro.talentnext.ex4.exception.StudentNotFoundException;
import com.wipro.talentnext.ex4.model.Student;
import com.wipro.talentnext.ex4.repository.StudentRepository;
import com.wipro.talentnext.ex4.service.StudentService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class StudentValidationExceptionTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void shouldReturn404ForMissingStudentId() throws Exception {
        mockMvc.perform(get("/students/9999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.message").value("Student not found with ID: 9999"));
    }

    @Test
    void shouldReturn409ForDuplicateStudentId() throws Exception {
        Student duplicate = new Student(101L, "Duplicate User", "CSE", "dup@wipro.edu", 75.0);

        mockMvc.perform(post("/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(duplicate)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409))
                .andExpect(jsonPath("$.message").value("Student already exists with ID: 101"));
    }

    @Test
    void shouldReturn400ForInvalidEmailAndEmptyNameAndOutOfRangeMarks() throws Exception {
        Student invalid = new Student(null, "   ", "CSE", "not-an-email", 120.0);

        mockMvc.perform(post("/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalid)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.validationErrors.studentName").value("Student name cannot be empty"))
                .andExpect(jsonPath("$.validationErrors.email").value("Email must be a valid email address"))
                .andExpect(jsonPath("$.validationErrors.marks").value("Marks must not exceed 100"));
    }

    @Test
    void shouldReturn400ViaInvalidMarksExceptionOnPatch() throws Exception {
        mockMvc.perform(patch("/students/101/marks?marks=-5"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value("Marks must be between 0 and 100. Provided: -5.0"));
    }

    @Test
    void shouldCreateAndDeleteValidStudent() throws Exception {
        Student valid = new Student(250L, "Ananya Gupta", "IT", "ananya.gupta@wipro.edu", 86.0);

        mockMvc.perform(post("/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(valid)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.studentId").value(250))
                .andExpect(jsonPath("$.studentName").value("Ananya Gupta"));

        mockMvc.perform(delete("/students/250"))
                .andExpect(status().isNoContent());
    }

    @ExtendWith(MockitoExtension.class)
    static class StudentServiceUnitTest {

        @Mock
        private StudentRepository studentRepository;

        @InjectMocks
        private StudentService studentService;

        @Test
        void shouldThrowWhenStudentNotFound() {
            when(studentRepository.findById(500L)).thenReturn(Optional.empty());

            assertThatThrownBy(() -> studentService.getStudentById(500L))
                    .isInstanceOf(StudentNotFoundException.class)
                    .hasMessageContaining("500");
        }

        @Test
        void shouldThrowOnDuplicateStudentId() {
            Student s = new Student(101L, "Test", "CSE", "test@wipro.edu", 80.0);
            when(studentRepository.existsById(101L)).thenReturn(true);

            assertThatThrownBy(() -> studentService.createStudent(s))
                    .isInstanceOf(DuplicateStudentException.class);
        }

        @Test
        void shouldThrowOnInvalidMarks() {
            Student existing = new Student(101L, "Aarav", "CSE", "a@wipro.edu", 80.0);
            when(studentRepository.findById(101L)).thenReturn(Optional.of(existing));

            assertThatThrownBy(() -> studentService.updateMarks(101L, 105.0))
                    .isInstanceOf(InvalidMarksException.class);
        }

        @Test
        void shouldDeleteExistingStudent() {
            when(studentRepository.existsById(101L)).thenReturn(true);

            studentService.deleteStudent(101L);

            verify(studentRepository).deleteById(101L);
        }

        @Test
        void shouldReturnExistingStudent() {
            Student existing = new Student(101L, "Aarav", "CSE", "a@wipro.edu", 80.0);
            when(studentRepository.findById(101L)).thenReturn(Optional.of(existing));

            Student found = studentService.getStudentById(101L);
            assertThat(found.getStudentName()).isEqualTo("Aarav");
        }
    }
}
