package com.example.backend.controllers;

import com.example.backend.entities.curso.CategoryCourse;
import com.example.backend.services.CategoryCourseService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/categoryCourses")
public class CategoryCourseController {

    @Autowired
    private CategoryCourseService categoryCourseService;

    @GetMapping
    public List<CategoryCourse> getAllCategories() {
        return categoryCourseService.getAllCategories();
    }

    @GetMapping("/{id}")
    public CategoryCourse getCategoryById(@PathVariable Long id) {
        return categoryCourseService.getCategoryById(id);
    }

    @PostMapping
    public CategoryCourse saveCategory(@RequestBody CategoryCourse category) {
        return categoryCourseService.saveCategory(category);
    }

    @DeleteMapping("/{id}")
    public void deleteCategory(@PathVariable Long id) {
        categoryCourseService.deleteCategory(id);
    }
}
