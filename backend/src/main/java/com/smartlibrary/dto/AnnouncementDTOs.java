package com.smartlibrary.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

public class AnnouncementDTOs {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AnnouncementRequest {
        @NotBlank(message = "Title is required")
        private String title;

        @NotBlank(message = "Content is required")
        private String content;

        private String priority; // LOW, NORMAL, HIGH, URGENT
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class AnnouncementResponse {
        private Long id;
        private String title;
        private String content;
        private String priority;
        private LocalDateTime createdAt;
    }
}
