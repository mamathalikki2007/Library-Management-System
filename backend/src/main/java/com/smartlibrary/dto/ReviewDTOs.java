package com.smartlibrary.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

public class ReviewDTOs {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ReviewRequest {
        @NotNull
        @Min(1)
        @Max(5)
        private Integer rating;

        private String comment;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ReviewResponse {
        private Long id;
        private Long userId;
        private String userName;
        private String userProfileImage;
        private Long bookId;
        private Integer rating;
        private String comment;
        private LocalDateTime createdAt;
    }
}
