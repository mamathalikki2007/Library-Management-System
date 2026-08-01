package com.smartlibrary.controller;

import com.smartlibrary.dto.ApiResponse;
import com.smartlibrary.dto.EntityDTOs;
import com.smartlibrary.service.PublisherService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/publishers")
@RequiredArgsConstructor
public class PublisherController {

    private final PublisherService publisherService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<EntityDTOs.PublisherDTO>>> getAllPublishers() {
        List<EntityDTOs.PublisherDTO> publishers = publisherService.getAllPublishers();
        return ResponseEntity.ok(ApiResponse.success("Publishers list", publishers));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<EntityDTOs.PublisherDTO>> createPublisher(@Valid @RequestBody EntityDTOs.PublisherDTO dto) {
        EntityDTOs.PublisherDTO created = publisherService.createPublisher(dto);
        return ResponseEntity.ok(ApiResponse.success("Publisher created", created));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deletePublisher(@PathVariable Long id) {
        publisherService.deletePublisher(id);
        return ResponseEntity.ok(ApiResponse.success("Publisher deleted"));
    }
}
