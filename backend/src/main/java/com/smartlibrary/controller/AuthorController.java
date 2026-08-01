package com.smartlibrary.controller;

import com.smartlibrary.dto.ApiResponse;
import com.smartlibrary.dto.EntityDTOs;
import com.smartlibrary.service.AuthorService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/authors")
@RequiredArgsConstructor
public class AuthorController {

    private final AuthorService authorService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<EntityDTOs.AuthorDTO>>> getAllAuthors() {
        List<EntityDTOs.AuthorDTO> authors = authorService.getAllAuthors();
        return ResponseEntity.ok(ApiResponse.success("Authors list", authors));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<EntityDTOs.AuthorDTO>> createAuthor(@Valid @RequestBody EntityDTOs.AuthorDTO dto) {
        EntityDTOs.AuthorDTO created = authorService.createAuthor(dto);
        return ResponseEntity.ok(ApiResponse.success("Author created", created));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteAuthor(@PathVariable Long id) {
        authorService.deleteAuthor(id);
        return ResponseEntity.ok(ApiResponse.success("Author deleted"));
    }
}
