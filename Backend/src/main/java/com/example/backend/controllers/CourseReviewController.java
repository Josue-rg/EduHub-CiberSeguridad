package com.example.backend.controllers;

import com.example.backend.dto.CourseReviewDto;
import com.example.backend.dto.StudentCourseDTO;
import com.example.backend.entities.curso.CourseReview;
import com.example.backend.services.CourseReviewService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/course-reviews")
public class CourseReviewController {

    @Autowired
    private CourseReviewService courseReviewService;

    public CourseReviewController(CourseReviewService courseReviewService) {
        this.courseReviewService = courseReviewService;
    }

    @GetMapping("/all")
    public ResponseEntity<List<CourseReviewDto>> getAllStudentCourses() {
        List<CourseReviewDto> coursesReviews = courseReviewService.getReviewsDTO();
        if (coursesReviews.isEmpty()) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(coursesReviews);
    }


    @PostMapping
    public CourseReview saveReview(@RequestBody CourseReviewDto reviewDto) {
        return courseReviewService.saveReview(reviewDto);
    }


    @GetMapping
    public List<CourseReview> getReviews() {
        return courseReviewService.getReviews();
    }

    @GetMapping("/course/{courseId}")
    public List<CourseReview> getReviewsByCourse(@PathVariable Long courseId) {
        return courseReviewService.getReviewsByCourse(courseId);
    }

    @PutMapping
    public CourseReview updateReview(@RequestBody CourseReview courseReview) {
        return courseReviewService.updateReview(courseReview);
    }

    @DeleteMapping("/{id}")
    public void deleteReview(@PathVariable Long id) {
        courseReviewService.deleteReview(id);
    }
}
