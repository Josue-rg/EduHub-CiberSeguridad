package com.example.backend.services;

import com.example.backend.entities.StudentAnswer;
import com.example.backend.repositories.StudentAnswerRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class StudentAnswerService {

    @Autowired
    private StudentAnswerRepository studentAnswerRepository;

    @Transactional
    public StudentAnswer saveStudentAnswer(StudentAnswer studentAnswer) {
        return studentAnswerRepository.save(studentAnswer);
    }

    @Transactional
    public List<StudentAnswer> saveStudentAnswers(List<StudentAnswer> studentAnswers) {
        return studentAnswerRepository.saveAll(studentAnswers);
    }

    public List<StudentAnswer> getStudentAnswers(Long studentId, Long courseId) {
        return studentAnswerRepository.findByStudentIdAndCourseId(studentId, courseId);
    }

    public List<StudentAnswer> getStudentAnswersBySectionAndChapter(
        Long studentId, Long courseId, Integer sectionNumber, Integer chapterNumber
    ) {
        return studentAnswerRepository.findByStudentIdAndCourseIdAndSectionNumberAndChapterNumber(
            studentId, courseId, sectionNumber, chapterNumber
        );
    }

    @Transactional
    public void deleteAllStudentAnswers(Long studentId, Long courseId) {
        studentAnswerRepository.deleteByStudentIdAndCourseId(studentId, courseId);
    }
} 