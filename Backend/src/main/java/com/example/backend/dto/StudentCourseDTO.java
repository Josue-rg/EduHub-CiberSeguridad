package com.example.backend.dto;

public class StudentCourseDTO {
    private Long courseId;
    private String courseName;
    private Boolean completed;

    public StudentCourseDTO(Long courseId, String courseName, Boolean completed) {
        this.courseId = courseId;
        this.courseName = courseName;
        this.completed = completed;
    }

    public Long getCourseId() {
        return courseId;
    }

    public void setCourseId(Long courseId) {
        this.courseId = courseId;
    }

    public String getCourseName() {
        return courseName;
    }

    public void setCourseName(String courseName) {
        this.courseName = courseName;
    }

    public Boolean getCompleted() {
        return completed;
    }

    public void setCompleted(Boolean completed) {
        this.completed = completed;
    }
}

