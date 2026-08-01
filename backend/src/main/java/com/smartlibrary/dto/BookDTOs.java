package com.smartlibrary.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

public class BookDTOs {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class BookRequest {
        @NotBlank(message = "ISBN is required")
        private String isbn;

        @NotBlank(message = "Title is required")
        private String title;

        private Long authorId;
        private String authorName;

        private Long publisherId;
        private String publisherName;

        private Long categoryId;
        private String categoryName;

        private String language;
        private String edition;
        private Integer publicationYear;
        private String shelfNumber;
        private String coverImage;
        private String description;

        @NotNull
        @Min(1)
        private Integer totalCopies;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class BookResponse {
        private Long id;
        private String isbn;
        private String title;
        private Long authorId;
        private String authorName;
        private Long publisherId;
        private String publisherName;
        private Long categoryId;
        private String categoryName;
        private String language;
        private String edition;
        private Integer publicationYear;
        private String shelfNumber;
        private String coverImage;
        private String description;
        private Integer totalCopies;
        private Integer availableCopies;
        private String availabilityStatus; // AVAILABLE, FEW_LEFT, OUT_OF_STOCK
        private Double averageRating;
        private Long totalReviews;
    }
}
