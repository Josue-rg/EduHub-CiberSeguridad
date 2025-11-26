package com.example.backend.dto;

public class CourseWithEnrollmentDTO {
    private long id;
    private String title;
    private long price;
    private String dateStart;
    private String dateEnd;
    private String description;
    private Boolean status;
    private Boolean approved;
    private Boolean finished;
    private Long instructorId;
    private Long categoryId;
    private Integer cupo;
    private Integer enrolledStudents;

    public CourseWithEnrollmentDTO(long id, String title, long price, String dateStart, String dateEnd, 
                                 String description, Boolean status, Boolean approved, Boolean finished,
                                 Long instructorId, Long categoryId, Integer cupo, Integer enrolledStudents) {
        this.id = id;
        this.title = title;
        this.price = price;
        this.dateStart = dateStart;
        this.dateEnd = dateEnd;
        this.description = description;
        this.status = status;
        this.approved = approved;
        this.finished = finished;
        this.instructorId = instructorId;
        this.categoryId = categoryId;
        this.cupo = cupo;
        this.enrolledStudents = enrolledStudents;
    }

    // Getters y Setters
    public long getId() {
        return id;
    }

    public void setId(long id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public long getPrice() {
        return price;
    }

    public void setPrice(long price) {
        this.price = price;
    }

    public String getDateStart() {
        return dateStart;
    }

    public void setDateStart(String dateStart) {
        this.dateStart = dateStart;
    }

    public String getDateEnd() {
        return dateEnd;
    }

    public void setDateEnd(String dateEnd) {
        this.dateEnd = dateEnd;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Boolean getStatus() {
        return status;
    }

    public void setStatus(Boolean status) {
        this.status = status;
    }

    public Boolean getApproved() {
        return approved;
    }

    public void setApproved(Boolean approved) {
        this.approved = approved;
    }

    public Boolean getFinished() {
        return finished;
    }

    public void setFinished(Boolean finished) {
        this.finished = finished;
    }

    public Long getInstructorId() {
        return instructorId;
    }

    public void setInstructorId(Long instructorId) {
        this.instructorId = instructorId;
    }

    public Long getCategoryId() {
        return categoryId;
    }

    public void setCategoryId(Long categoryId) {
        this.categoryId = categoryId;
    }

    public Integer getCupo() {
        return cupo;
    }

    public void setCupo(Integer cupo) {
        this.cupo = cupo;
    }

    public Integer getEnrolledStudents() {
        return enrolledStudents;
    }

    public void setEnrolledStudents(Integer enrolledStudents) {
        this.enrolledStudents = enrolledStudents;
    }
} 