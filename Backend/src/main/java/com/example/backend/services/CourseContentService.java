package com.example.backend.services;

import com.example.backend.entities.curso.CourseContent;
import com.example.backend.entities.curso.Question;
import com.example.backend.repositories.CourseContentRepository;
import com.example.backend.repositories.QuestionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CourseContentService {

    @Autowired
    private CourseContentRepository courseContentRepository;

    @Autowired
    private QuestionRepository questionRepository;

    public List<Question> getAllQuestionsWithAnswers() {
        return questionRepository.findAll();
    }


    public List<CourseContent> getCourseContents() {
        return courseContentRepository.findAll();
    }

    public List<CourseContent> getContentsByCourse(long courseId) {
        return courseContentRepository.findByCourseId(courseId);
    }

    public CourseContent saveCourseContent(CourseContent courseContent) {
        return courseContentRepository.save(courseContent);
    }

    public CourseContent updateCourseContent(CourseContent courseContent) {
        return courseContentRepository.save(courseContent);
    }

    public void deleteCourseContent(long id) {
        courseContentRepository.deleteById(id);
    }
}