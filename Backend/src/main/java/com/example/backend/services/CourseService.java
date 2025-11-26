package com.example.backend.services;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.backend.dto.CourseWithEnrollmentDTO;
import com.example.backend.entities.curso.CategoryCourse;
import com.example.backend.entities.curso.Course;
import com.example.backend.entities.curso.CourseReview;
import com.example.backend.repositories.CategoryCourseRepository;
import com.example.backend.repositories.CourseRepository;
import com.example.backend.repositories.StudentCourseRepository;
import com.example.backend.repositories.UserRepository;

@Service
public class CourseService {

    @Autowired
    private CourseRepository courseR;

    @Autowired
    private CategoryCourseRepository categoryCR;
    
    @Autowired
    private UserRepository userR;

    @Autowired
    private StudentCourseRepository studentCourseRepository;

    public List<Course> getTopCourses() {
        List<Course> approvedCourses = courseR.findByApprovedTrue();
        List<Course> topRatedCourses = new ArrayList<>();
        for (Course course : approvedCourses) {
            int maxRating = 0;
            for (CourseReview review : course.getReviews()) {
                maxRating = Math.max(maxRating, review.getRating());
            }
            if (maxRating > 0) {
                topRatedCourses.add(course);
            }
        }

        return topRatedCourses;
    }


    public Course findById(Long id) {
        return courseR.findById(id).orElse(null); // Si no se encuentra, devuelve null
    }

    public List<Course> getCoursesfinishedByInstructor(Long instructorId) {
        return courseR.findFinishedCoursesByInstructorId(instructorId);
    }
    public List<Course> getCoursesApprovedByInstructor(Long instructorId) {
        return courseR.findByApprovedTrueAndInstructorId(instructorId);
    }


    public Course getCourseById(long id) {
        return courseR.findById(id).orElse(null);
    }

    public List<Course> getCourses() {
        return courseR.findAll();
    }

    //getAllCourses
    public List<Course> getAllCourses() {
        return courseR.findAll();
    }

    public Course saveCourse(Course course) {
        return courseR.save(course);
    }

    public Course updateCourse(Course course) {
        return courseR.save(course);
    }

    public Course updateCourseStatus(long id, Boolean newStatus) {
        return courseR.findById(id).map(course -> {
            course.setStatus(newStatus);
            return courseR.save(course);
        }).orElse(null);
    }

    public Course updateCourseApproved(long id) {
        return courseR.findById(id).map(course -> {
            if (!course.isApproved()) {
                course.setApproved(true);
                course.setStatus(true);
                course.setFinished(null);
                return courseR.save(course);
            }
            return course;
        }).orElse(null);
    }

    public List<Course> getCoursesApproved() {
        return courseR.findByApprovedTrue();
    }

    public List<Course> getPendingCourses() {
        return courseR.findByApprovedFalse();
    }

    public List<Course> getPendingCoursesByInstructor(Long instructorId) {
        return courseR.findByInstructorIdAndApprovedFalse(instructorId);
    }

    public void deleteCourse(long id) {
        courseR.deleteById(id);
    }

    public Course updateCourseDetails(Long id, Map<String, Object> updates) {
        Course existingCourse = courseR.findById(id)
                .orElseThrow(() -> new RuntimeException("Curso no encontrado"));

        // Mantener la categoría existente
        CategoryCourse existingCategory = existingCourse.getCategory();

        // Actualizar solo los campos recibidos
        if (updates.containsKey("title")) {
            existingCourse.setTitle(updates.get("title").toString());
        }

        if (updates.containsKey("price")) {
            existingCourse.setPrice(Long.valueOf(updates.get("price").toString()));
        }

        if (updates.containsKey("dateStart")) {
            existingCourse.setDateStart(updates.get("dateStart").toString());
        }

        if (updates.containsKey("dateEnd")) {
            existingCourse.setDateEnd(updates.get("dateEnd").toString());
        }

        if (updates.containsKey("cupo")) {
            existingCourse.setCupo(Integer.valueOf(updates.get("cupo").toString()));
        }

        // Asegurar que la categoría se mantenga
        existingCourse.setCategory(existingCategory);

        return courseR.save(existingCourse);
    }

    public void deleteCourse(Long id) {
        courseR.deleteById(id);
    }

    //Para reactivar el curso
    public Course updateCourseUnapproved(long id) {
        return courseR.findById(id).map(course -> {
            course.setApproved(false);
            course.setFinished(null);
            return courseR.save(course);
        }).orElse(null);
    }

    public List<CourseWithEnrollmentDTO> getCoursesWithEnrollment() {
        List<Course> courses = courseR.findByApprovedTrue();
        return courses.stream()
                .map(course -> {
                    int enrolledStudents = studentCourseRepository.findByCourseId(course.getId()).size();
                    return new CourseWithEnrollmentDTO(
                            course.getId(),
                            course.getTitle(),
                            course.getPrice(),
                            course.getDateStart(),
                            course.getDateEnd(),
                            course.getDescription(),
                            course.getStatus(),
                            course.getApproved(),
                            course.getFinished(),
                            course.getInstructor() != null ? course.getInstructor().getId() : null,
                            course.getCategory() != null ? course.getCategory().getId() : null,
                            course.getCupo(),
                            enrolledStudents
                    );
                })
                .collect(Collectors.toList());
    }
}
