package com.example.backend.services;

import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.backend.entities.Progress;
import com.example.backend.repositories.ProgressRepository;

@Service
public class ProgressService {

    @Autowired
    private ProgressRepository progressRepository;

    @Transactional
    public Progress saveOrUpdateProgress(Progress progress) {
        Optional<Progress> existingProgress = progressRepository.findByStudentIdAndCourseId(
            progress.getStudent().getId(),
            progress.getCourse().getId()
        );

        if (existingProgress.isPresent()) {
            Progress currentProgress = existingProgress.get();
            currentProgress.setCurrentSection(progress.getCurrentSection());
            currentProgress.setCurrentChapter(progress.getCurrentChapter());
            currentProgress.setSelectedAnswers(progress.getSelectedAnswers());
            currentProgress.setProgressPercentage(progress.getProgressPercentage());
            return progressRepository.save(currentProgress);
        }

        return progressRepository.save(progress);
    }

    public Optional<Progress> getProgress(Long studentId, Long courseId) {
        return progressRepository.findByStudentIdAndCourseId(studentId, courseId);
    }

    @Transactional
    public void deleteProgress(Long studentId, Long courseId) {
        progressRepository.deleteByStudentIdAndCourseId(studentId, courseId);
    }

    public Progress saveProgress(Progress progress) {
        return progressRepository.save(progress);
    }

    @Transactional
    public Progress updateProgressCompleted(Long studentId, Long courseId, Boolean completed) {
        Progress progress = progressRepository.findByStudentIdAndCourseId(studentId, courseId)
                .orElseThrow(() -> new RuntimeException("Progreso no encontrado"));
        
        progress.setCompleted(completed);
        return progressRepository.save(progress);
    }

    @Transactional
    public Progress updateProgress(Long studentId, Long courseId, Progress newProgress) {
        Progress existingProgress = progressRepository.findByStudentIdAndCourseId(studentId, courseId)
                .orElseThrow(() -> new RuntimeException("Progreso no encontrado"));
        
        existingProgress.setCurrentSection(newProgress.getCurrentSection());
        existingProgress.setCurrentChapter(newProgress.getCurrentChapter());
        existingProgress.setProgressPercentage(newProgress.getProgressPercentage());
        existingProgress.setCompleted(newProgress.getCompleted());
        
        return progressRepository.save(existingProgress);
    }
} 