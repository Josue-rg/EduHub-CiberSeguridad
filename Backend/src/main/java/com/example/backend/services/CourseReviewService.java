package com.example.backend.services;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.backend.dto.CourseReviewDto;
import com.example.backend.entities.StudentCourse;
import com.example.backend.entities.User;
import com.example.backend.entities.curso.Course;
import com.example.backend.entities.curso.CourseReview;
import com.example.backend.repositories.CourseRepository;
import com.example.backend.repositories.CourseReviewRepository;
import com.example.backend.repositories.StudentCourseRepository;
import com.example.backend.repositories.UserRepository;

@Service
public class CourseReviewService {

    @Autowired
    private CourseRepository courseRepository;

    @Autowired
    private CourseReviewRepository courseReviewRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private StudentCourseRepository studentCourseRepository;

    //obtener todos los registros
    public List<CourseReviewDto> getReviewsDTO() {
        List<CourseReview> coursesReviews = courseReviewRepository.findAll();
        return coursesReviews.stream()
                .map(sc -> {
                    User student = sc.getStudent();
                    String studentName = student != null ? student.getName() : "Unknown";

                    return new CourseReviewDto(
                            sc.getCourse().getId(),
                            sc.getRating(),
                            sc.getComment(),
                            sc.getStudent().getId(),
                            studentName
                    );
                })
                .collect(Collectors.toList());
    }

    public CourseReview saveReview(CourseReviewDto dto) {
        Course course = courseRepository.findById(dto.getCourseId())
                .orElseThrow(() -> new RuntimeException("Curso no encontrado"));
        
        User student = userRepository.findById(dto.getStudentId())
                .orElseThrow(() -> new RuntimeException("Estudiante no encontrado"));

        // Actualizar el estado completed en student_course
        StudentCourse studentCourse = studentCourseRepository.findByStudentIdAndCourseId(dto.getStudentId(), dto.getCourseId())
                .orElseThrow(() -> new RuntimeException("No se encontró el registro del estudiante para este curso"));
        
        studentCourse.setCompleted(true);
        studentCourseRepository.save(studentCourse);

        // Crear y guardar la reseña sin afectar al curso
        CourseReview review = new CourseReview();
        review.setRating(dto.getRating());
        review.setComment(dto.getComment());
        review.setCourse(course);
        review.setStudent(student);

        return courseReviewRepository.save(review);
    }

    public List<CourseReview> getReviews() {
        return courseReviewRepository.findAll();
    }

    public List<CourseReview> getReviewsByCourse(long courseId) {
        return courseReviewRepository.findByCourseId(courseId);
    }

    public CourseReview updateReview(CourseReview courseReview) {
        return courseReviewRepository.save(courseReview);
    }

    public void deleteReview(long id) {
        courseReviewRepository.deleteById(id);
    }
}
