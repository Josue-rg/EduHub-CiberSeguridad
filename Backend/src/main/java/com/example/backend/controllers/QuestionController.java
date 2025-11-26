package com.example.backend.controllers;

import com.example.backend.dto.QuestionWithAnswersDTO;
import com.example.backend.entities.curso.Question;
import com.example.backend.services.CourseContentService;
import com.example.backend.services.QuestionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/questions")
public class QuestionController {

    @Autowired
    private QuestionService questionService;
    @Autowired
    private CourseContentService courseContentS;


    //Para obtener la pregutnas con sus respuestas
    @GetMapping("/with-answers/{courseContentId}")
    public List<QuestionWithAnswersDTO> getQuestionsWithAnswersByCourseContent(@PathVariable Long courseContentId) {
        List<Question> questions = questionService.getQuestionsByCourseContent(courseContentId);
        return questions.stream().map(question -> {
            QuestionWithAnswersDTO dto = new QuestionWithAnswersDTO();
            dto.setId(question.getId());
            dto.setQuestionText(question.getQuestionText());

            List<QuestionWithAnswersDTO.AnswerDTO> answers = question.getAnswers()
                    .stream()
                    .map(answer -> {
                        QuestionWithAnswersDTO.AnswerDTO answerDTO = new QuestionWithAnswersDTO.AnswerDTO();
                        answerDTO.setId(answer.getId());
                        answerDTO.setAnswerText(answer.getAnswerText());
                        answerDTO.setCorrect(answer.isCorrect());
                        return answerDTO;
                    })
                    .toList();

            dto.setAnswers(answers);
            return dto;
        }).toList();
    }



    @GetMapping("/onlyquestions")
    public List<Question> getQuestions() {
        return questionService.getQuestions();
    }

    @GetMapping("/content/{courseContentId}")
    public List<Question> getQuestionsByCourseContent(@PathVariable Long courseContentId) {
        return questionService.getQuestionsByCourseContent(courseContentId);
    }
    @GetMapping
    public List<Question> getAllQuestionsWithAnswers() {
        return courseContentS.getAllQuestionsWithAnswers();
    }

    @PostMapping
    public Question saveQuestion(@RequestBody Question question) {
        return questionService.saveQuestion(question);
    }

    @PutMapping
    public Question updateQuestion(@RequestBody Question question) {
        return questionService.updateQuestion(question);
    }

    @DeleteMapping("/{id}")
    public void deleteQuestion(@PathVariable Long id) {
        questionService.deleteQuestion(id);
    }
}
