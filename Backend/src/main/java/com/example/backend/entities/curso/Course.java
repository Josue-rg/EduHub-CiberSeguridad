package com.example.backend.entities.curso;

import java.util.List;

import com.example.backend.entities.User;
import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Lob;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;

@Entity
@Table(name = "course")
public class Course {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private long id;

    @Column(name = "title")
    private String title;

    @Column(name = "price")
    private long price;

    @Column(name = "date_start")
    private String dateStart;

    @Column(name = "date_end")
    private String dateEnd;

    @Column(name = "description")
    private String description;

    //Este lo maneja el admin, lo da de baja o de alta (Cuando se da baja el curso ya no debe de ser publico)
    @Column(name = "status")
    private Boolean status;

    //Este lo maneja el admin, el admin aprueba el curso (Cuando el curso esta aprobado, el curso sera publico)
    @Column(name = "approved")
    private Boolean approved;

    //Estes cambiar cuando la ficha de fnalizacion llega, es decir;
    //(Si finalizado es true, el curso ya no sera publico)
    @Column(name = "finished")
    private Boolean finished;

    @Column(name = "cupo")
    private Integer cupo;

    @Lob
    private byte[] img;

    @ManyToOne
    @JoinColumn(name = "instructor_id", referencedColumnName = "id")
    private User instructor;


    @ManyToOne
    @JoinColumn(name = "category_course_id", referencedColumnName = "id")
    private CategoryCourse category;

    @OneToMany(mappedBy = "course", cascade = CascadeType.ALL)
    @JsonIgnore
    private List<CourseContent> courseContents;

    @OneToMany(mappedBy = "course")
    @JsonIgnore
    private List<CourseReview> reviews;

    @OneToMany(mappedBy = "course", cascade = CascadeType.ALL)
    @JsonIgnore
    private List<Certificate> certificates;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    public Course() {}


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

    public Boolean getFinished() {
        return finished;
    }

    public void setFinished(Boolean finished) {
        this.finished = finished;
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

    public byte[] getImg() {
        return img;
    }

    public void setImg(byte[] img) {
        this.img = img;
    }

    public User getInstructor() {
        return instructor;
    }

    public void setInstructor(User instructor) {
        this.instructor = instructor;
    }

    public CategoryCourse getCategory() {
        return category;
    }

    public void setCategory(CategoryCourse category) {
        this.category = category;
    }

    public List<CourseContent> getCourseContents() {
        return courseContents;
    }

    public void setCourseContents(List<CourseContent> courseContents) {
        this.courseContents = courseContents;
    }

    public List<CourseReview> getReviews() {
        return reviews;
    }

    public void setReviews(List<CourseReview> reviews) {
        this.reviews = reviews;
    }

    public List<Certificate> getCertificates() {
        return certificates;
    }

    public void setCertificates(List<Certificate> certificates) {
        this.certificates = certificates;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public Integer getCupo() {
        return cupo;
    }

    public void setCupo(Integer cupo) {
        this.cupo = cupo;
    }

    public boolean isApproved() {
        return approved!= null && approved;
    }
}
