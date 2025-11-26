package com.example.backend.controllers;

import com.example.backend.entities.StudentAnswer;
import com.example.backend.services.StudentAnswerService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/student-answers")
public class StudentAnswerController {

    @Autowired
    private StudentAnswerService studentAnswerService;

    @PostMapping
    public ResponseEntity<StudentAnswer> saveStudentAnswer(@RequestBody StudentAnswer studentAnswer) {
        return ResponseEntity.ok(studentAnswerService.saveStudentAnswer(studentAnswer));
    }

    @PostMapping("/batch")
    public ResponseEntity<List<StudentAnswer>> saveStudentAnswers(@RequestBody List<StudentAnswer> studentAnswers) {
        return ResponseEntity.ok(studentAnswerService.saveStudentAnswers(studentAnswers));
    }

    @GetMapping("/student/{studentId}/course/{courseId}")
    public ResponseEntity<List<StudentAnswer>> getStudentAnswers(
        @PathVariable Long studentId,
        @PathVariable Long courseId
    ) {
        return ResponseEntity.ok(studentAnswerService.getStudentAnswers(studentId, courseId));
    }

    @DeleteMapping("/student/{studentId}/course/{courseId}")
    public ResponseEntity<Void> deleteAllStudentAnswers(
        @PathVariable Long studentId,
        @PathVariable Long courseId
    ) {
        studentAnswerService.deleteAllStudentAnswers(studentId, courseId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/student/{studentId}/course/{courseId}/section/{sectionNumber}/chapter/{chapterNumber}")
    public ResponseEntity<List<StudentAnswer>> getStudentAnswersBySectionAndChapter(
        @PathVariable Long studentId,
        @PathVariable Long courseId,
        @PathVariable Integer sectionNumber,
        @PathVariable Integer chapterNumber
    ) {
        try {
            List<StudentAnswer> answers = studentAnswerService.getStudentAnswersBySectionAndChapter(
                studentId, courseId, sectionNumber, chapterNumber);
            return ResponseEntity.ok(answers);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
} 