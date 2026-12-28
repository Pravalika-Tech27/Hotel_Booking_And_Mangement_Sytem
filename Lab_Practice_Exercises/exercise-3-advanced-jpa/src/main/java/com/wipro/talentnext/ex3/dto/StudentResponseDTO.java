package com.wipro.talentnext.ex3.dto;

import java.util.List;

public record StudentResponseDTO(
        Long studentId,
        String studentName,
        String email,
        Double marks,
        String department,
        String hodName,
        AddressDTO address,
        List<CourseDTO> courses
) {
    public record AddressDTO(Long id, String street, String city, String state, String pincode) {
    }

    public record CourseDTO(Long id, String courseCode, String courseName, Integer credits) {
    }
}
