package com.example.backend.controllers;


import java.util.List;
import java.util.Map;
import java.util.Optional;

import com.example.backend.repositories.ProgressRepository;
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

import com.example.backend.entities.Progress;
import com.example.backend.services.ProgressService;

@RestController
@RequestMapping("/api/progress")
public class ProgressController {

    @Autowired
    private ProgressService progressService;

    @Autowired
    private ProgressRepository progressRepository;

    @GetMapping
    public ResponseEntity<List<Progress>> getAllProgress() {
        return ResponseEntity.ok(progressRepository.findAll());
    }

    @PostMapping
    public ResponseEntity<Progress> saveProgress(@RequestBody Progress progress) {
        return ResponseEntity.ok(progressService.saveOrUpdateProgress(progress));
    }

    @GetMapping("/student/{studentId}/course/{courseId}")
    public ResponseEntity<Progress> getProgress(
            @PathVariable Long studentId,
            @PathVariable Long courseId) {
        Optional<Progress> progress = progressService.getProgress(studentId, courseId);
        return progress.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/student/{studentId}/course/{courseId}")
    public ResponseEntity<Void> deleteProgress(
            @PathVariable Long studentId,
            @PathVariable Long courseId) {
        progressService.deleteProgress(studentId, courseId);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/student/{studentId}/course/{courseId}/complete")
    public ResponseEntity<Progress> updateProgressCompleted(
            @PathVariable Long studentId,
            @PathVariable Long courseId,
            @RequestBody Map<String, Boolean> request) {
        Progress updatedProgress = progressService.updateProgressCompleted(studentId, courseId, request.get("completed"));
        return ResponseEntity.ok(updatedProgress);
    }

    @PutMapping("/student/{studentId}/course/{courseId}")
    public ResponseEntity<Progress> updateProgress(
            @PathVariable Long studentId,
            @PathVariable Long courseId,
            @RequestBody Progress progress) {
        return ResponseEntity.ok(progressService.updateProgress(studentId, courseId, progress));
    }
} 