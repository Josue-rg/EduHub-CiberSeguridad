package com.example.backend.controllers;

import java.io.File;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.example.backend.entities.PaymentReceipt;
import com.example.backend.repositories.CourseRepository;
import com.example.backend.repositories.UserRepository;
import com.example.backend.services.PaymentReceiptService;

@RestController
@RequestMapping("/api/payment-receipts")
@CrossOrigin(origins = "*")
public class PaymentReceiptController {

    @Autowired
    private PaymentReceiptService paymentReceiptService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CourseRepository courseRepository;

    @GetMapping
    public ResponseEntity<List<PaymentReceipt>> getAllReceipts() {
        List<PaymentReceipt> receipts = paymentReceiptService.getAllReceipts();
        return new ResponseEntity<>(receipts, HttpStatus.OK);
    }

    @GetMapping("/{id}")
    public ResponseEntity<PaymentReceipt> getReceiptById(@PathVariable Long id) {
        Optional<PaymentReceipt> receipt = paymentReceiptService.getReceiptById(id);
        return receipt.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/student/{studentId}")
    public ResponseEntity<List<PaymentReceipt>> getReceiptsByStudent(@PathVariable Long studentId) {
        List<PaymentReceipt> receipts = paymentReceiptService.getReceiptsByStudent(studentId);
        return ResponseEntity.ok(receipts);
    }

    @GetMapping("/course/{courseId}")
    public ResponseEntity<List<PaymentReceipt>> getReceiptsByCourseId(@PathVariable Long courseId) {
        List<PaymentReceipt> receipts = paymentReceiptService.getReceiptsByCourseId(courseId);
        return new ResponseEntity<>(receipts, HttpStatus.OK);
    }

    @PostMapping
    public ResponseEntity<PaymentReceipt> createReceipt(
            @RequestParam("studentId") Long studentId,
            @RequestParam("courseId") Long courseId,
            @RequestParam("amount") double amount,
            @RequestParam("transactionId") String transactionId,
            @RequestParam(value = "file", required = false) MultipartFile file,
            @RequestParam(value = "image", required = false) MultipartFile image) {
        
        try {
            PaymentReceipt receipt = paymentReceiptService.createReceipt(
                studentId, courseId, amount, transactionId, file, image);
            return ResponseEntity.status(HttpStatus.CREATED).body(receipt);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteReceipt(@PathVariable Long id) {
        paymentReceiptService.deleteReceipt(id);
        return new ResponseEntity<>(HttpStatus.NO_CONTENT);
    }

    @GetMapping("/download/{id}")
    public ResponseEntity<Resource> downloadReceipt(@PathVariable Long id) {
        try {
            File file = paymentReceiptService.getReceiptFile(id);
            if (file == null || !file.exists()) {
                return ResponseEntity.notFound().build();
            }

            Resource resource = new FileSystemResource(file);
            return ResponseEntity.ok()
                    .contentType(MediaType.APPLICATION_PDF)
                    .header(HttpHeaders.CONTENT_DISPOSITION, 
                            "attachment; filename=\"" + file.getName() + "\"")
                    .body(resource);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/{id}/image")
    public ResponseEntity<String> getReceiptImage(@PathVariable Long id) {
        String imageBase64 = paymentReceiptService.getReceiptImageBase64(id);
        if (imageBase64 != null) {
            return ResponseEntity.ok(imageBase64);
        }
        return ResponseEntity.notFound().build();
    }

    @PostMapping("/{id}/image")
    public ResponseEntity<Void> updateReceiptImage(
            @PathVariable Long id,
            @RequestParam("image") MultipartFile image) {
        try {
            paymentReceiptService.updateReceiptImage(id, image);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
} 