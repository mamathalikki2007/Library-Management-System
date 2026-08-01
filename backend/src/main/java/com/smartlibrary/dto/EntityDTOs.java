package com.smartlibrary.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

public class EntityDTOs {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class AuthorDTO {
        private Long id;
        @NotBlank(message = "Author name is required")
        private String name;
        private String biography;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class PublisherDTO {
        private Long id;
        @NotBlank(message = "Publisher name is required")
        private String name;
        private String address;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class CategoryDTO {
        private Long id;
        @NotBlank(message = "Category name is required")
        private String name;
        private String description;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class NotificationDTO {
        private Long id;
        private String recipientEmail;
        private String subject;
        private String message;
        private String type; // DUE_SOON, OVERDUE, APPROVAL, RETURN_RECEIPT
        private String sentAt;
    }
}
