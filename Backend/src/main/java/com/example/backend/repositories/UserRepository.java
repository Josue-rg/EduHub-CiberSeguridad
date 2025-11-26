package com.example.backend.repositories;

import com.example.backend.entities.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    List<User> findByRoles_Name(String roleName);
    User findByEmail(String email);
    // obtener todos los correos findAllEmails
    @Query("SELECT u.email FROM User u")
    List<String> findAllEmails();
    Optional<User> findById(Long id);
}
