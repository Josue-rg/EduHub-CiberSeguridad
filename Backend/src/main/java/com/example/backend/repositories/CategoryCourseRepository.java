package com.example.backend.repositories;

import com.example.backend.entities.curso.CategoryCourse;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CategoryCourseRepository extends JpaRepository<CategoryCourse, Long> {
}
