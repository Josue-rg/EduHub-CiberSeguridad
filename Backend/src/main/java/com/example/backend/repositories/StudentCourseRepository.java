package com.example.backend.repositories;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.backend.entities.StudentCourse;

public interface StudentCourseRepository extends JpaRepository<StudentCourse, Long> {
    List<StudentCourse> findByStudentId(Long studentId);
    
    Optional<StudentCourse> findByStudentIdAndCourseId(Long studentId, Long courseId);

    List<StudentCourse> findByCourseId(Long courseId);
}

