package com.example.backend.repositories;

import com.example.backend.entities.StudentAnswer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StudentAnswerRepository extends JpaRepository<StudentAnswer, Long> {
    List<StudentAnswer> findByStudentIdAndCourseId(Long studentId, Long courseId);
    List<StudentAnswer> findByStudentIdAndCourseIdAndSectionNumberAndChapterNumber(
        Long studentId, Long courseId, Integer sectionNumber, Integer chapterNumber
    );

    @Modifying
    @Query("DELETE FROM StudentAnswer sa WHERE sa.student.id = :studentId AND sa.course.id = :courseId")
    void deleteByStudentIdAndCourseId(@Param("studentId") Long studentId, @Param("courseId") Long courseId);
} 