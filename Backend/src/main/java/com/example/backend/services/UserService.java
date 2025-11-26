package com.example.backend.services;

import com.example.backend.entities.Rol;
import com.example.backend.entities.User;
import com.example.backend.repositories.RolRepository;
import com.example.backend.repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UserService {

    @Autowired
    private UserRepository userR;
    @Autowired
    private RolRepository rolR;


    public List<String> getUsersEmails() {
        return userR.findAllEmails();
    }


    public User saveUserByRolInstructor(User user) {
        Rol instructorRole = rolR.findByName("Instructor")
                .orElseThrow(() -> new RuntimeException("Rol Instructor no encontrado"));

        user.getRoles().clear();
        user.getRoles().add(instructorRole);

        return userR.save(user);
    }

    public User saveUserByRolStudent(User user) {
        Rol studentRole = rolR.findByName("Student")
                .orElseThrow(() -> new RuntimeException("Rol Student no encontrado"));

        user.getRoles().clear();
        user.getRoles().add(studentRole);

        return userR.save(user);
    }

    public List<User> getUsersByRole(String roleName) {
        return userR.findByRoles_Name(roleName);
    }

    public User authenticateUser(String email, String password) {
        User user = userR.findByEmail(email); // Busca al usuario por email
        if (user != null && user.getPassword().equals(password)) { // Compara contraseñas
            return user;
        }
        return null; // Si no encuentra al usuario o la contraseña no coincide
    }

    public List<User> getUsers() {
        return userR.findAll();
    }

    public User getUserById(Long id) {
        return userR.findById(id).orElse(null);
    }

    public User saveUser(User user) {
        return userR.save(user);
    }

    public User updateUser(User updatedUser) {
        User existingUser = userR.findById(updatedUser.getId()).orElse(null);

        if (existingUser != null) {
            existingUser.setName(updatedUser.getName());
            existingUser.setEmail(updatedUser.getEmail());
            existingUser.setBirthdate(updatedUser.getBirthdate());

            // Mantener el teléfono solo si se proporciona uno nuevo
            if (updatedUser.getPhone() != null && !updatedUser.getPhone().isEmpty()) {
                existingUser.setPhone(updatedUser.getPhone());
            }

            // Mantener la contraseña si no se proporciona una nueva
            if (updatedUser.getPassword() != null && !updatedUser.getPassword().isEmpty()) {
                existingUser.setPassword(updatedUser.getPassword());
            }

            // ✅ Evitar que status se sobrescriba con null
            if (updatedUser.getStatus() != null) {
                existingUser.setStatus(updatedUser.getStatus());
            }

            return userR.save(existingUser);
        }
        return null;
    }


    public User updateUserStatus(Long id, Boolean newStatus) {
        User user = userR.findById(id).orElse(null);
        if (user != null) {
            user.setStatus(newStatus);
            return userR.save(user);
        }
        return null;
    }

    public void deleteUser(Long id) {
        userR.deleteById(id);
    }

    public boolean changeUserPassword(Long id, String currentPassword, String newPassword) {
        User user = userR.findById(id).orElse(null);
        if (user == null) return false;

        // 🔹 Verifica que la contraseña actual es correcta
        if (!user.getPassword().equals(currentPassword)) {
            return false;
        }

        // 🔹 Actualiza la contraseña y guarda los cambios
        user.setPassword(newPassword);
        userR.save(user);
        return true;
    }

    public boolean newUserPassword(String email, String newPassword) {
        User user = userR.findByEmail(email);
        if (user == null) return false;

        // Cambia la contraseña directamente
        user.setPassword(newPassword);
        userR.save(user);
        return true;
    }
}
