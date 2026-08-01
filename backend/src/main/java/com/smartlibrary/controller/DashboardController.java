package com.smartlibrary.controller;

import com.smartlibrary.dto.ApiResponse;
import com.smartlibrary.dto.BookDTOs;
import com.smartlibrary.dto.StatsDTOs;
import com.smartlibrary.entity.ActivityLog;
import com.smartlibrary.repository.*;
import com.smartlibrary.service.ActivityLogService;
import com.smartlibrary.service.BookService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final BookRepository bookRepository;
    private final UserRepository userRepository;
    private final BorrowRecordRepository borrowRecordRepository;
    private final FineRepository fineRepository;
    private final BookService bookService;
    private final ActivityLogService activityLogService;

    @GetMapping("/stats")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<StatsDTOs.DashboardStatsResponse>> getDashboardStats() {
        long totalBooks = bookRepository.count();
        long totalStudents = userRepository.count();
        long activeLoans = borrowRecordRepository.findAll().stream()
                .filter(b -> "ISSUED".equalsIgnoreCase(b.getStatus()) || "RENEWED".equalsIgnoreCase(b.getStatus()))
                .count();

        LocalDate today = LocalDate.now();
        long overdueLoans = borrowRecordRepository.findOverdueRecords(today).size();

        BigDecimal collectedFines = fineRepository.sumTotalFinesCollected();
        BigDecimal pendingFines = fineRepository.sumTotalPendingFines();

        List<BookDTOs.BookResponse> topBorrowed = bookService.getTopBorrowedBooks();

        List<BookDTOs.BookResponse> lowStock = bookRepository.findLowStockBooks().stream()
                .map(bookService::mapToBookResponse)
                .collect(Collectors.toList());

        Map<String, Long> categoryDist = new HashMap<>();
        bookRepository.findAll().forEach(b -> {
            String cat = b.getCategory() != null ? b.getCategory().getName() : "Uncategorized";
            categoryDist.put(cat, categoryDist.getOrDefault(cat, 0L) + 1);
        });

        Map<String, Long> monthlyBorrowTrends = new HashMap<>();
        borrowRecordRepository.findAll().forEach(br -> {
            String month = br.getIssueDate().getMonth().name().substring(0, 3);
            monthlyBorrowTrends.put(month, monthlyBorrowTrends.getOrDefault(month, 0L) + 1);
        });

        StatsDTOs.DashboardStatsResponse stats = StatsDTOs.DashboardStatsResponse.builder()
                .totalBooks(totalBooks)
                .totalStudents(totalStudents)
                .activeLoans(activeLoans)
                .overdueLoans(overdueLoans)
                .totalFinesCollected(collectedFines != null ? collectedFines : BigDecimal.ZERO)
                .pendingFines(pendingFines != null ? pendingFines : BigDecimal.ZERO)
                .topBorrowedBooks(topBorrowed)
                .lowStockBooks(lowStock)
                .categoryDistribution(categoryDist)
                .monthlyBorrowTrends(monthlyBorrowTrends)
                .build();

        return ResponseEntity.ok(ApiResponse.success("Dashboard metrics retrieved", stats));
    }

    @GetMapping("/audit-logs")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<ActivityLog>>> getAuditLogs() {
        List<ActivityLog> logs = activityLogService.getRecentLogs();
        return ResponseEntity.ok(ApiResponse.success("Audit activity logs", logs));
    }
}
