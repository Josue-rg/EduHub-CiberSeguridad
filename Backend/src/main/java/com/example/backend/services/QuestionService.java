package com.example.backend.services;

import com.example.backend.entities.curso.Question;
import com.example.backend.repositories.QuestionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class QuestionService {

    @Autowired
    private QuestionRepository questionRepository;

    public List<Question> getQuestionsByCourseContent(Long courseContentId) {
        return questionRepository.findByCourseContentId(courseContentId);
    }
    public List<Question> getQuestions() {
        return questionRepository.findAll();
    }

    public Question saveQuestion(Question question) {
        return questionRepository.save(question);
    }

    public Question updateQuestion(Question question) {
        return questionRepository.save(question);
    }

    public void deleteQuestion(long id) {
        questionRepository.deleteById(id);
    }
}
