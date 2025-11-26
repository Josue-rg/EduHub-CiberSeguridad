package com.example.backend.controllers;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.backend.entities.curso.CourseContent;
import com.example.backend.services.CourseContentService;

@RestController
@RequestMapping("/courseContents")
public class CourseContentController {

    @Autowired
    private CourseContentService courseContentService;

    @GetMapping
    public List<CourseContent> getCourseContents() {
        return courseContentService.getCourseContents();
    }

    @GetMapping("/course/{courseId}")
    public List<CourseContent> getContentsByCourse(@PathVariable Long courseId) {
        return courseContentService.getContentsByCourse(courseId);
    }

    @PostMapping
    public CourseContent saveCourseContent(@RequestBody CourseContent courseContent) {
        return courseContentService.saveCourseContent(courseContent);
    }

    @PutMapping
    public CourseContent updateCourseContent(@RequestBody CourseContent courseContent) {
        return courseContentService.updateCourseContent(courseContent);
    }

    @DeleteMapping("/{id}")
    public void deleteCourseContent(@PathVariable Long id) {
        courseContentService.deleteCourseContent(id);
    }

}
