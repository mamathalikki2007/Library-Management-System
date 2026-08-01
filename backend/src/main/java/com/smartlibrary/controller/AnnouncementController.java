package com.smartlibrary.controller;

import com.smartlibrary.dto.AnnouncementDTOs;
import com.smartlibrary.dto.ApiResponse;
import com.smartlibrary.entity.Announcement;
import com.smartlibrary.exception.ResourceNotFoundException;
import com.smartlibrary.repository.AnnouncementRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/announcements")
@RequiredArgsConstructor
public class AnnouncementController {

    private final AnnouncementRepository announcementRepository;

    @GetMapping("/public")
    public ResponseEntity<ApiResponse<List<AnnouncementDTOs.AnnouncementResponse>>> getAnnouncements() {
        List<AnnouncementDTOs.AnnouncementResponse> announcements = announcementRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(a -> AnnouncementDTOs.AnnouncementResponse.builder()
                        .id(a.getId())
                        .title(a.getTitle())
                        .content(a.getContent())
                        .priority(a.getPriority())
                        .createdAt(a.getCreatedAt())
                        .build())
                .collect(Collectors.toList());

        return ResponseEntity.ok(ApiResponse.success("Announcements list", announcements));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<AnnouncementDTOs.AnnouncementResponse>> createAnnouncement(@Valid @RequestBody AnnouncementDTOs.AnnouncementRequest request) {
        Announcement announcement = Announcement.builder()
                .title(request.getTitle())
                .content(request.getContent())
                .priority(request.getPriority() != null ? request.getPriority() : "NORMAL")
                .build();

        Announcement saved = announcementRepository.save(announcement);
        return ResponseEntity.ok(ApiResponse.success("Announcement published",
                AnnouncementDTOs.AnnouncementResponse.builder()
                        .id(saved.getId())
                        .title(saved.getTitle())
                        .content(saved.getContent())
                        .priority(saved.getPriority())
                        .createdAt(saved.getCreatedAt())
                        .build()));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteAnnouncement(@PathVariable Long id) {
        Announcement announcement = announcementRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Announcement not found"));
        announcementRepository.delete(announcement);
        return ResponseEntity.ok(ApiResponse.success("Announcement deleted"));
    }
}
