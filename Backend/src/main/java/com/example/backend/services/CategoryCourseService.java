package com.example.backend.services;

import com.example.backend.entities.curso.CategoryCourse;
import com.example.backend.repositories.CategoryCourseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CategoryCourseService {

    @Autowired
    private CategoryCourseRepository categoryCourseRepository;

    public CategoryCourse saveCategory(CategoryCourse category) {
        return categoryCourseRepository.save(category);
    }

    public CategoryCourse getCategoryById(long id) {
        return categoryCourseRepository.findById(id).orElse(null);
    }

    public void deleteCategory(long id) {
        categoryCourseRepository.deleteById(id);
    }

    public List<CategoryCourse> getAllCategories() {
        return categoryCourseRepository.findAll();
    }
}
