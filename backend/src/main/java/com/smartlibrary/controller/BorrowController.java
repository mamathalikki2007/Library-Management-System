package com.smartlibrary.controller;

import com.smartlibrary.dto.ApiResponse;
import com.smartlibrary.dto.BorrowDTOs;
import com.smartlibrary.entity.User;
import com.smartlibrary.repository.UserRepository;
import com.smartlibrary.service.BorrowService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/borrows")
@RequiredArgsConstructor
public class BorrowController {

    private final BorrowService borrowService;
    private final UserRepository userRepository;

    @PostMapping("/issue")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<BorrowDTOs.BorrowRecordResponse>> issueBook(@Valid @RequestBody BorrowDTOs.IssueBookRequest request) {
        BorrowDTOs.BorrowRecordResponse response = borrowService.issueBook(request);
        return ResponseEntity.ok(ApiResponse.success("Book issued successfully", response));
    }

    @PostMapping("/return/{recordId}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('STUDENT')")
    public ResponseEntity<ApiResponse<BorrowDTOs.BorrowRecordResponse>> returnBook(@PathVariable Long recordId) {
        BorrowDTOs.BorrowRecordResponse response = borrowService.returnBook(recordId);
        return ResponseEntity.ok(ApiResponse.success("Book returned successfully", response));
    }

    @PostMapping("/renew/{recordId}")
    public ResponseEntity<ApiResponse<BorrowDTOs.BorrowRecordResponse>> renewBook(@PathVariable Long recordId) {
        BorrowDTOs.BorrowRecordResponse response = borrowService.renewBook(recordId);
        return ResponseEntity.ok(ApiResponse.success("Book loan renewed for 7 days", response));
    }

    @PatchMapping("/{recordId}/progress")
    public ResponseEntity<ApiResponse<BorrowDTOs.BorrowRecordResponse>> updateProgress(
            @PathVariable Long recordId,
            @Valid @RequestBody BorrowDTOs.ProgressUpdateRequest request) {
        BorrowDTOs.BorrowRecordResponse response = borrowService.updateReadingProgress(recordId, request.getProgress());
        return ResponseEntity.ok(ApiResponse.success("Reading progress updated to " + request.getProgress() + "%", response));
    }

    @GetMapping("/my-history")
    public ResponseEntity<ApiResponse<List<BorrowDTOs.BorrowRecordResponse>>> getMyBorrowHistory(Authentication authentication) {
        User user = userRepository.findByEmail(authentication.getName()).orElseThrow();
        List<BorrowDTOs.BorrowRecordResponse> history = borrowService.getUserBorrowHistory(user.getId());
        return ResponseEntity.ok(ApiResponse.success("User borrow history", history));
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<BorrowDTOs.BorrowRecordResponse>>> getAllBorrowRecords() {
        List<BorrowDTOs.BorrowRecordResponse> allRecords = borrowService.getAllBorrowRecords();
        return ResponseEntity.ok(ApiResponse.success("All borrow records", allRecords));
    }

    @PostMapping("/pay-fine/{fineId}")
    public ResponseEntity<ApiResponse<String>> payFine(@PathVariable Long fineId) {
        String msg = borrowService.payFine(fineId);
        return ResponseEntity.ok(ApiResponse.success(msg));
    }
}
