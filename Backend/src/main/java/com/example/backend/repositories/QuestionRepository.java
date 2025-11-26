package com.example.backend.repositories;

import com.example.backend.entities.curso.Question;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QuestionRepository extends JpaRepository<Question, Long> {
    List<Question> findByCourseContentId(Long courseContentId);
    List<Question> findAll();
}
