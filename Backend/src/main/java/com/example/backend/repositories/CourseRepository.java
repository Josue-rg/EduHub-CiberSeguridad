package com.example.backend.repositories;


import com.example.backend.entities.User;
import com.example.backend.entities.curso.Course;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface CourseRepository extends JpaRepository<Course, Long> {
    List<Course> findByApprovedFalse();
    List<Course> findByCategoryId(Long categoryId);
    @Query("SELECT c FROM Course c LEFT JOIN FETCH c.courseContents WHERE c.id = :id")
    Optional<Course> findByIdWithContents(@Param("id") Long id);
    // Método para obtener los cursos con mayor promedio de calificación
    @Query("SELECT c FROM Course c JOIN c.reviews r GROUP BY c.id ORDER BY AVG(r.rating) DESC")
    List<Course> findTopCourses();
    List<Course> findByApprovedTrue();
    List<Course> findByInstructorAndApprovedTrue(User instructor);
    List<Course> findByApprovedTrueAndInstructorId(Long instructorId);
    //Obtener una lsita de los cursos que estan finalizados por medio del id de instructor
    @Query("SELECT c FROM Course c WHERE c.finished = true AND c.instructor.id = :instructorId")
    List<Course> findFinishedCoursesByInstructorId(@Param("instructorId") Long instructorId);

    @Query("SELECT c FROM Course c WHERE c.approved = false AND c.instructor.id = :instructorId")
    List<Course> findByInstructorIdAndApprovedFalse(@Param("instructorId") Long instructorId);
}
