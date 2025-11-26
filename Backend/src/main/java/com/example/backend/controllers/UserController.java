package com.example.backend.controllers;

import ch.qos.logback.core.model.Model;
import com.example.backend.dto.UserCredentialsDTO;
import com.example.backend.dto.UserSummaryDTO;
import com.example.backend.entities.User;
import com.example.backend.entities.curso.Course;
import com.example.backend.repositories.UserRepository;
import com.example.backend.services.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.*;

@RestController
@RequestMapping("/users")
public class UserController {

    @Autowired
    private UserService userS;

    @Autowired
    private UserRepository userR;

    //Obtener todos los names, phones y emails que existen en la base de datos
    @GetMapping("/all")
    public ResponseEntity<List<UserSummaryDTO>> getAllUsers() {
        List<User> users = userR.findAll();
        List<UserSummaryDTO> userSummaryDTOs = new ArrayList<>();

        // Mapeo de usuarios a DTO
        for (User user : users) {
            userSummaryDTOs.add(new UserSummaryDTO(user.getName(), user.getPhone(), user.getEmail()));
        }

        return ResponseEntity.ok(userSummaryDTOs);
    }


    //endpoint para buscar usuario por correo electronico y solo traer sus correo y la contraseña
    @GetMapping("/email/{email}")
    public ResponseEntity<UserCredentialsDTO> getUserByEmail(@PathVariable String email) {
        User user = userR.findByEmail(email);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(null);
        }
        UserCredentialsDTO userCredentials = new UserCredentialsDTO(user.getEmail(), user.getPassword());

        return ResponseEntity.ok(userCredentials);
    }



    //Curso completado por el studiante
    @GetMapping("/user/courses/{userId}")
    public ResponseEntity<List<Course>> getUserCourses(@PathVariable Long userId) {
        User user = userR.findById(userId).orElse(null);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(null);
        }

        // Depuración: Verificar los cursos del usuario
        System.out.println("Usuario encontrado: " + user.getName());
        List<Course> courses = user.getCourses();
        if (courses == null || courses.isEmpty()) {
            System.out.println("El usuario no tiene cursos asociados.");
        } else {
            System.out.println("Cursos asociados: " + courses.size());
        }

        return ResponseEntity.ok(courses);
    }





    @PostMapping("/{id}/upload-photo")
    public ResponseEntity<User> uploadPhoto(@PathVariable Long id,
                                            @RequestParam("img") MultipartFile file) {
        try {
            User user = userS.getUserById(id);
            if (user == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(null);
            }
            String fileName = StringUtils.cleanPath(file.getOriginalFilename());
            byte[] imgBytes = file.getBytes();
            Path directoryPath = Paths.get("imagenes/Perfil");
            if (!Files.exists(directoryPath)) {
                Files.createDirectories(directoryPath);
            }
            Path filePath = Paths.get("imagenes/Perfil/" + fileName);
            Files.write(filePath, imgBytes);
            user.setImg(imgBytes);
            userS.saveUser(user);

            return ResponseEntity.ok(user);
        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
        }
    }

    @GetMapping("/{id}/photo")
    public ResponseEntity<byte[]> getUserPhoto(@PathVariable Long id) {
        try {
            User user = userS.getUserById(id);
            if (user == null || user.getImg() == null) {
                return ResponseEntity.notFound().build();
            }
            byte[] imageBytes = user.getImg();
            String contentType = "image/jpeg";
            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(contentType))
                    .body(imageBytes);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/{id}")
    public User getUserById(@PathVariable Long id) {
        return userS.getUserById(id);
    }

    @PutMapping
    public User updateUser(@RequestBody User user) {
        return userS.updateUser(user);
    }

    // Guardar usuario con rol Estudiante
    /*@PostMapping("/save/student")
    public User saveUserAsStudent(@RequestBody User user) {
        return userS.saveUserByRolStudent(user);
    }*/



    // Guardar usuario con rol Instructor
    @PostMapping("/save/instructor")
    public User saveUserAsInstructor(@RequestBody User user) {
        return userS.saveUserByRolInstructor(user);
    }

    @PostMapping("/login")
    public ResponseEntity<?> loginUser(@RequestBody Map<String, String> credentials) {
        String email = credentials.get("email");
        String password = credentials.get("password");

        User user = userS.authenticateUser(email, password);
        if (user != null) {
            if (user.getStatus()) {
                // Si el estatus es true, el usuario está activo
                Map<String, Object> response = new HashMap<>();
                response.put("id", user.getId());
                response.put("name", user.getName());
                response.put("email", user.getEmail());
                response.put("birthdate", user.getBirthdate());
                response.put("phone", user.getPhone());
                response.put("status", user.getStatus());
                response.put("roles", user.getRoles());
                return ResponseEntity.ok(response);
            } else {
                // Si el estatus es false, el usuario está inactivo
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body("El usuario se encuentra inactivo");
            }
        } else {
            // Credenciales inválidas
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Credenciales inválidas");
        }
    }

    @GetMapping
    public List<User> getUsers() {
        return userS.getUsers();
    }


    @GetMapping("/emails")
    public List<String> getUsersEmails() {
        return userS.getUsersEmails();
    }




    @GetMapping("/role/{roleName}")
    public List<User> getUsersByRole(@PathVariable String roleName) {
        return userS.getUsersByRole(roleName);
    }

    @PostMapping
    public User saveUser(@RequestBody User user) {
        return userS.saveUser(user);
    }

    @PutMapping("/{id}/status")
    public User updateUserStatus(@PathVariable Long id, @RequestBody Map<String, Boolean> request) {
        Boolean newStatus = request.get("status");
        return userS.updateUserStatus(id, newStatus);
    }

    @DeleteMapping("/{id}")
    public void deleteUser(@PathVariable Long id) {
        userS.deleteUser(id);
    }

    @PutMapping("/{id}/change-password")
    public ResponseEntity<Map<String, String>> changePassword(
            @PathVariable Long id,
            @RequestBody Map<String, String> requestBody) {

        String currentPassword = requestBody.get("currentPassword");
        String newPassword = requestBody.get("newPassword");

        boolean isUpdated = userS.changeUserPassword(id, currentPassword, newPassword);

        Map<String, String> response = new HashMap<>();
        if (isUpdated) {
            response.put("message", "Contraseña actualizada correctamente.");
            return ResponseEntity.ok(response);
        } else {
            response.put("message", "La contraseña actual no es correcta.");
            return ResponseEntity.badRequest().body(response);
        }
    }

    @PutMapping("/new-password")
    public ResponseEntity<?> newPassword(@RequestBody Map<String, String> request) {
        try {
            String email = request.get("email");
            String newPassword = request.get("newPassword");

            // Validaciones más estrictas
            if (email == null || email.isEmpty()) {
                return ResponseEntity.badRequest().body("El email es requerido");
            }

            if (newPassword == null || newPassword.length() < 8) {
                return ResponseEntity.badRequest().body("La contraseña debe tener al menos 8 caracteres");
            }

            boolean passwordUpdated = userS.newUserPassword(email, newPassword);

            if (passwordUpdated) {
                return ResponseEntity.ok(Map.of("message", "Contraseña cambiada correctamente"));
            } else {
                return ResponseEntity.badRequest().body("No se pudo actualizar la contraseña. Usuario no encontrado.");
            }
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Error interno: " + e.getMessage());
        }
    }

    @PostMapping("/save/student")
    public ResponseEntity<?> saveUserAsStudent(@RequestBody Map<String, Object> userData) {
        try {
            // Validar que los campos necesarios estén presentes
            if (userData.get("name") == null || userData.get("birthdate") == null ||
                    userData.get("phone") == null || userData.get("email") == null ||
                    userData.get("password") == null) {
                return ResponseEntity.badRequest().body("Todos los campos son obligatorios");
            }

            // Convertir `birthdate` de String a LocalDate
            String birthdateStr = (String) userData.get("birthdate");
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");
            LocalDate birthdate = LocalDate.parse(birthdateStr, formatter);

            // Crear usuario con los datos proporcionados
            User user = new User();
            user.setName((String) userData.get("name"));
            user.setBirthdate(birthdate);
            user.setPhone((String) userData.get("phone"));
            user.setEmail((String) userData.get("email"));
            user.setPassword((String) userData.get("password"));
            user.setStatus(true); // Establecer status como true por defecto
            user.setRoles(new HashSet<>()); // Inicializar el conjunto de roles

            // Guardar el usuario con rol "STUDENT" (en mayúsculas)
            User savedUser = userS.saveUserByRolStudent(user);
            return ResponseEntity.ok(savedUser);

        } catch (DateTimeParseException e) {
            return ResponseEntity.badRequest().body("Formato de fecha inválido. Usa 'yyyy-MM-dd'.");
        } catch (Exception e) {
            e.printStackTrace(); // Imprimir stack trace para debugging
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error al registrar usuario: " + e.getMessage());
        }
    }

    //Cambair contraseña con email
    @PutMapping("/{id}/reset-password")
    public ResponseEntity<String> resetPassword(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {

        String newPassword = body.get("newPassword");

        userR.findById(id).ifPresent(user -> {
            user.setPassword(newPassword);
            userR.save(user);
        });

        return ResponseEntity.ok("Contraseña actualizada");
    }


}
