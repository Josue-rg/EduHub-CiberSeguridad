package com.example.backend.controllers;

import java.util.List;
import java.util.Map;

import com.example.backend.dto.StudentCourseCreateDTO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.backend.dto.StudentCourseDTO;
import com.example.backend.services.StudentCourseService;

@RestController
@RequestMapping("/students")
public class StudentCourseController {

    @Autowired
    private StudentCourseService studentCourseService;

    //obtener todos los registros
    @GetMapping
    public ResponseEntity<List<StudentCourseDTO>> getAllStudentCourses() {
        List<StudentCourseDTO> studentCourses = studentCourseService.getAllStudentCourses();
        return ResponseEntity.ok(studentCourses);
    }

    // Endpoint independiente para agregar un nuevo StudentCourse
    @PostMapping
    public ResponseEntity<StudentCourseDTO> addStudentCourse(@RequestBody StudentCourseCreateDTO studentCourseCreateDTO) {
        StudentCourseDTO newStudentCourse = studentCourseService.addStudentCourse(studentCourseCreateDTO);
        return ResponseEntity.ok(newStudentCourse);
    }

    @GetMapping("/{studentId}/courses")
    public ResponseEntity<List<StudentCourseDTO>> getStudentCourses(@PathVariable Long studentId) {
        List<StudentCourseDTO> courses = studentCourseService.getCoursesByStudentId(studentId);
        return ResponseEntity.ok(courses);
    }

    @GetMapping("/courses/{courseId}")
    public ResponseEntity<List<StudentCourseDTO>> getStudentsByCourse(@PathVariable Long courseId) {
        List<StudentCourseDTO> students = studentCourseService.getStudentsByCourseId(courseId);
        return ResponseEntity.ok(students);
    }

    @PutMapping("/{studentId}/courses/{courseId}/complete")
    public ResponseEntity<StudentCourseDTO> completeCourse(
            @PathVariable Long studentId,
            @PathVariable Long courseId) {
        StudentCourseDTO updatedCourse = studentCourseService.completeCourse(studentId, courseId);
        return ResponseEntity.ok(updatedCourse);
    }

}

