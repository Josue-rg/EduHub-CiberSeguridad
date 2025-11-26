package com.example.backend.dto;

public class CourseDTO {

    private long id;
    private String dateStart;
    private String dateEnd;
    private Boolean status;
    private Boolean approved;
    private Boolean finished;
    private Long instructorId; // solo el ID
    private Long categoryId;   // solo el ID
    private Integer cupo;

    // Constructor
    public CourseDTO(long id, String dateStart, String dateEnd, Boolean status, Boolean finished, Boolean approved, Long instructorId, Long categoryId, Integer cupo) {
        this.id = id;
        this.dateStart = dateStart;
        this.dateEnd = dateEnd;
        this.status = status;
        this.finished = finished;
        this.approved = approved;
        this.instructorId = instructorId;
        this.categoryId = categoryId;
        this.cupo = cupo;
    }

    // Getters y Setters
    public long getId() {
        return id;
    }

    public void setId(long id) {
        this.id = id;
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
}
