package com.example.backend.dto;

public class CourseReviewDto {
    private Long courseId;
    private int rating;
    private String comment;
    private Long studentId;
    private String studentName;  // Nuevo campo para el nombre del estudiante

    public CourseReviewDto(Long courseId, int rating, String comment, Long studentId, String studentName) {
        this.courseId = courseId;
        this.rating = rating;
        this.comment = comment;
        this.studentId = studentId;
        this.studentName = studentName;
    }

    // Getters y Setters
    public String getStudentName() {
        return studentName;
    }

    public void setStudentName(String studentName) {
        this.studentName = studentName;
    }

    public Long getCourseId() {
        return courseId;
    }

    public void setCourseId(Long courseId) {
        this.courseId = courseId;
    }

    public int getRating() {
        return rating;
    }

    public void setRating(int rating) {
        this.rating = rating;
    }

    public String getComment() {
        return comment;
    }

    public void setComment(String comment) {
        this.comment = comment;
    }

    public Long getStudentId() {
        return studentId;
    }

    public void setStudentId(Long studentId) {
        this.studentId = studentId;
    }
}

