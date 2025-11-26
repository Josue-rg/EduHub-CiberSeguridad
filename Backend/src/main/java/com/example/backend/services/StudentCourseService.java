package com.example.backend.services;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.backend.dto.StudentCourseCreateDTO;
import com.example.backend.dto.StudentCourseDTO;
import com.example.backend.entities.StudentCourse;
import com.example.backend.entities.User;
import com.example.backend.entities.curso.Course;
import com.example.backend.repositories.CourseRepository;
import com.example.backend.repositories.StudentCourseRepository;
import com.example.backend.repositories.UserRepository;

@Service
public class StudentCourseService {

    @Autowired
    private StudentCourseRepository studentCourseRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CourseRepository courseRepository;

    //obtener todos los registros getAllStudentCourses
    public List<StudentCourseDTO> getAllStudentCourses() {
        List<StudentCourse> studentCourses = studentCourseRepository.findAll();
        return studentCourses.stream()
                .map(sc -> new StudentCourseDTO(
                        sc.getCourse().getId(),
                        sc.getCourse().getTitle(),
                        sc.getCompleted()))
                .collect(Collectors.toList());
    }

    public List<StudentCourseDTO> getStudentsByCourseId(Long courseId) {
        List<StudentCourse> studentCourses = studentCourseRepository.findAll();
        return studentCourses.stream()
                .filter(sc -> sc.getCourse().getId() == courseId)
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public StudentCourseDTO addStudentCourse(StudentCourseCreateDTO studentCourseCreateDTO) {
        User student = userRepository.findById(studentCourseCreateDTO.getStudentId())
                .orElseThrow(() -> new RuntimeException("Student not found"));
        Course course = courseRepository.findById(studentCourseCreateDTO.getCourseId())
                .orElseThrow(() -> new RuntimeException("Course not found"));
        StudentCourse newStudentCourse = new StudentCourse();
        newStudentCourse.setStudent(student);
        newStudentCourse.setCourse(course);
        newStudentCourse.setCompleted(studentCourseCreateDTO.getCompleted());
        StudentCourse savedStudentCourse = studentCourseRepository.save(newStudentCourse);
        return new StudentCourseDTO(
                savedStudentCourse.getCourse().getId(),
                savedStudentCourse.getCourse().getTitle(),
                savedStudentCourse.getCompleted()
        );
    }


    public List<StudentCourseDTO> getCoursesByStudentId(Long studentId) {
        List<StudentCourse> studentCourses = studentCourseRepository.findByStudentId(studentId);
        return studentCourses.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public StudentCourseDTO completeCourse(Long studentId, Long courseId) {
        StudentCourse studentCourse = studentCourseRepository.findByStudentIdAndCourseId(studentId, courseId)
                .orElseThrow(() -> new RuntimeException("No se encontró el curso para el estudiante especificado"));

        studentCourse.setCompleted(true);
        StudentCourse updatedStudentCourse = studentCourseRepository.save(studentCourse);
        return convertToDTO(updatedStudentCourse);
    }

    private StudentCourseDTO convertToDTO(StudentCourse studentCourse) {
        return new StudentCourseDTO(
                studentCourse.getCourse().getId(),
                studentCourse.getCourse().getTitle(),
                studentCourse.getCompleted()
        );
    }
}