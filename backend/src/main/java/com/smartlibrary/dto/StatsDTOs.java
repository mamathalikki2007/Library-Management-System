package com.smartlibrary.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public class StatsDTOs {

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class DashboardStatsResponse {
        private long totalBooks;
        private long totalStudents;
        private long activeLoans;
        private long overdueLoans;
        private BigDecimal totalFinesCollected;
        private BigDecimal pendingFines;
        private List<BookDTOs.BookResponse> topBorrowedBooks;
        private List<BookDTOs.BookResponse> lowStockBooks;
        private Map<String, Long> categoryDistribution;
        private Map<String, Long> monthlyBorrowTrends;
    }
}
