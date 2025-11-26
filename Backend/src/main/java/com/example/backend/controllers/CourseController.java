package com.example.backend.controllers;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.example.backend.dto.CourseDTO;
import com.example.backend.dto.CourseWithEnrollmentDTO;
import com.example.backend.entities.User;
import com.example.backend.entities.curso.CategoryCourse;
import com.example.backend.entities.curso.Course;
import com.example.backend.repositories.CategoryCourseRepository;
import com.example.backend.repositories.CourseRepository;
import com.example.backend.repositories.UserRepository;
import com.example.backend.services.CourseService;

@RestController
@RequestMapping("/courses")
public class CourseController {

    @Autowired
    private CourseService courseS;

    @Autowired
    private CourseRepository courseR;

    @Autowired
    private UserRepository userR;

    @Autowired
    private CategoryCourseRepository categoryR;

    @PutMapping("/{id}/finished")
    public void setFinishedTrue(@PathVariable Long id) {
        Course course = courseR.findById(id).get();
        course.setFinished(true);
        course.setApproved(null);
        courseR.save(course);
    }



    //Obtener todos los cursos con mejor rating
    @GetMapping("/top")
    public List<Course> getTopCourses() {
        return courseS.getTopCourses();
    }

    //Obtener los cursos por una categoria en especifica
    @GetMapping("/category/{categoryId}")
    public ResponseEntity<List<Course>> getCoursesByCategory(@PathVariable Long categoryId) {
        List<Course> courses = courseR.findByCategoryId(categoryId); // Cambiado a findByCategoryId
        return ResponseEntity.ok(courses);
    }

    //Obtener el isntructor de un curso en especifico
    @GetMapping("/{id}/instructor")
    public ResponseEntity<User> getCourseInstructor(@PathVariable Long id) {
        Optional<Course> courseOptional = courseR.findById(id);
        if (courseOptional.isPresent()) {
            User instructor = courseOptional.get().getInstructor();
            return ResponseEntity.ok(instructor);
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    //obtener la foto del curso
    @GetMapping("/{id}/photo")
    public ResponseEntity<byte[]> getCoursePhoto(@PathVariable Long id) {
        Course course = courseR.findById(id).orElseThrow(() -> new RuntimeException("Curso no encontrado"));
        return ResponseEntity.ok().body(course.getImg());
    }

    //Guardar un curso
    @PostMapping(consumes = { MediaType.MULTIPART_FORM_DATA_VALUE })
    public ResponseEntity<Course> saveCourse(
            @RequestParam("title") String title,
            @RequestParam("price") Long price,
            @RequestParam("dateStart") String dateStart,
            @RequestParam("dateEnd") String dateEnd,
            @RequestParam("description") String description,
            @RequestParam(value = "photo", required = false) MultipartFile photo,
            @RequestParam("status") boolean status,
            @RequestParam("approved") boolean approved,
            @RequestParam("categoryId") Long categoryId,
            @RequestParam("instructorId") Long instructorId,
            @RequestParam("cupo") Integer cupo) {

        try {
            User instructor = userR.findById(instructorId).orElseThrow(() -> new RuntimeException("Instructor no encontrado"));

            Course course = new Course();
            course.setTitle(title);
            course.setPrice(price);
            course.setDateStart(dateStart);
            course.setDateEnd(dateEnd);
            course.setDescription(description);
            course.setStatus(status);
            course.setApproved(approved);
            course.setInstructor(instructor);
            course.setCupo(cupo);

            CategoryCourse category = categoryR.findById(categoryId).orElseThrow(() -> new RuntimeException("Categoría no encontrada"));
            course.setCategory(category);

            if (photo != null && !photo.isEmpty()) {
                String fileName = StringUtils.cleanPath(photo.getOriginalFilename());

                Path directoryPath = Paths.get("imagenes/Courses");
                if (!Files.exists(directoryPath)) {
                    Files.createDirectories(directoryPath);
                }

                Path filePath = directoryPath.resolve(fileName);
                Files.write(filePath, photo.getBytes());

                course.setImg(photo.getBytes());
            }

            Course savedCourse = courseS.saveCourse(course);
            return ResponseEntity.ok(savedCourse);

        } catch (IOException e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        } catch (RuntimeException e) {
            return null;
        }
    }



    @PutMapping
    public Course updateCourse(@RequestBody Course course) {
        return courseS.updateCourse(course);
    }


    @PutMapping("/{id}/status")
    public Course updateCourseStatus(@PathVariable Long id, @RequestBody Map<String, Boolean> request) {
        return courseS.updateCourseStatus(id, request.get("status"));
    }


    @PutMapping("/{id}/approved")
    public Course approvedCourse(@PathVariable Long id) {
        return courseS.updateCourseApproved(id);
    }


    //Cursos aprobados cursos publciados
    /*Para que el admin vea todos los cursos*/
    @GetMapping("/approved")
    public ResponseEntity<List<CourseWithEnrollmentDTO>> getApprovedCourses() {
        List<CourseWithEnrollmentDTO> courses = courseS.getCoursesWithEnrollment();
        return ResponseEntity.ok(courses);
    }
    //Cursos disponibles para estudiantes (sin incluir cursos con cupo lleno)
    @GetMapping("/available")
    public ResponseEntity<List<CourseWithEnrollmentDTO>> getAvailableCourses() {
        List<CourseWithEnrollmentDTO> courses = courseS.getCoursesWithEnrollment();
        // Filtrar cursos que no han alcanzado su cupo máximo
        List<CourseWithEnrollmentDTO> availableCourses = courses.stream()
                .filter(course -> course.getEnrolledStudents() < course.getCupo())
                .collect(Collectors.toList());
        return ResponseEntity.ok(availableCourses);
    }

    //Obtener todos los cursos que an sido finaizados, por emdio del id instructor
    @GetMapping("/finished/{instructorId}")
    public List<Course> getCoursesfinishedByInstructor(@PathVariable Long instructorId) {
        return courseS.getCoursesfinishedByInstructor(instructorId);
    }

    //Para que instructor vea lso crusos publicados de el
    @GetMapping("/approved/{instructorId}")
    public List<Course> getCoursesApprovedByInstructor(@PathVariable Long instructorId) {
        return courseS.getCoursesApprovedByInstructor(instructorId);
    }

    @GetMapping("/pending")
    public List<Course> getPendingCourses() {
        return courseS.getPendingCourses();
    }

    @GetMapping("/pending/{instructorId}")
    public List<Course> getPendingCoursesByInstructor(@PathVariable Long instructorId) {
        return courseS.getPendingCoursesByInstructor(instructorId);
    }

    @GetMapping
    public List<Course> getCourses() {
        return courseS.getCourses();
    }

    //Obtener el curso pro el ID
    @GetMapping("/{id}")
    public ResponseEntity<Course> getCourseById(@PathVariable Long id) {
        Optional<Course> courseOptional = courseR.findById(id);
        if (courseOptional.isPresent()) {
            return ResponseEntity.ok(courseOptional.get());
        } else {
            return ResponseEntity.notFound().build();
        }
    } 

    @PutMapping("/{id}/details")
    public ResponseEntity<Course> updateCourseDetails(
            @PathVariable Long id,
            @RequestBody Map<String, Object> updates) {
        try {
            Course updatedCourse = courseS.updateCourseDetails(id, updates);
            return ResponseEntity.ok(updatedCourse);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build(); // Curso o categoría no encontrados
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build(); // Error del servidor
        }
    }


    //obtener todos los cursos con informacion especifica, sin img, descripcion
    @GetMapping("/all")
    public List<CourseDTO> getAllCourses() {
        List<Course> courses = courseS.getAllCourses();

        return courses.stream().map(course -> new CourseDTO(
                course.getId(),
                course.getDateStart().toString(),
                course.getDateEnd().toString(),
                course.getStatus(),
                course.getFinished(),
                course.getApproved(),
                course.getInstructor() != null ? course.getInstructor().getId() : null,
                course.getCategory() != null ? course.getCategory().getId() : null,
                course.getCupo()
        )).collect(Collectors.toList());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCourse(@PathVariable Long id) {
        try {
            courseS.deleteCourse(id);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PutMapping("/{id}/toggle-approved")
    public ResponseEntity<?> toggleCourseApproved(@PathVariable Long id) {
        try {
            Course course = courseR.findById(id).orElseThrow(() -> new RuntimeException("Curso no encontrado"));
            course.setApproved(false);
            Course updatedCourse = courseR.save(course);
            return ResponseEntity.ok().body(Map.of(
                "message", "Curso pausado exitosamente",
                "approved", updatedCourse.isApproved()
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/{id}/unapprove")
    public Course unapproveCourse(@PathVariable Long id) {
        return courseS.updateCourseUnapproved(id);
    }

}
