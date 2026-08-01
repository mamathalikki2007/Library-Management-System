package com.smartlibrary.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDate;

public class BorrowDTOs {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class IssueBookRequest {
        @NotNull(message = "User ID is required")
        private Long userId;

        @NotNull(message = "Book ID is required")
        private Long bookId;

        private Integer days; // Optional custom duration, default 14
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProgressUpdateRequest {
        @NotNull
        @Min(0)
        @Max(100)
        private Integer progress;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class BorrowRecordResponse {
        private Long id;
        private Long userId;
        private String userName;
        private String userEmail;
        private Long bookId;
        private String bookTitle;
        private String bookIsbn;
        private String bookCoverImage;
        private LocalDate issueDate;
        private LocalDate dueDate;
        private LocalDate returnDate;
        private String status; // ISSUED, RETURNED, OVERDUE, RENEWED
        private Integer readingProgress;
        private BigDecimal fineAmount;
        private Boolean finePaid;
    }
}
