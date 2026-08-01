package com.smartlibrary.service;

import com.smartlibrary.dto.BorrowDTOs;
import com.smartlibrary.entity.*;
import com.smartlibrary.exception.BadRequestException;
import com.smartlibrary.exception.ResourceNotFoundException;
import com.smartlibrary.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BorrowService {

    private final BorrowRecordRepository borrowRecordRepository;
    private final BookRepository bookRepository;
    private final UserRepository userRepository;
    private final FineRepository fineRepository;
    private final ActivityLogService activityLogService;

    @Value("${app.library.fine-per-day:0.50}")
    private double finePerDay;

    @Value("${app.library.default-loan-days:14}")
    private int defaultLoanDays;

    @Value("${app.library.max-borrow-limit:5}")
    private int maxBorrowLimit;

    @Transactional
    public BorrowDTOs.BorrowRecordResponse issueBook(BorrowDTOs.IssueBookRequest request) {
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Book book = bookRepository.findById(request.getBookId())
                .orElseThrow(() -> new ResourceNotFoundException("Book not found"));

        if (book.getAvailableCopies() <= 0) {
            throw new BadRequestException("Book '" + book.getTitle() + "' is currently out of stock!");
        }

        long activeLoans = borrowRecordRepository.countActiveLoansByUserId(user.getId());
        if (activeLoans >= maxBorrowLimit) {
            throw new BadRequestException("Student has reached the maximum borrowing limit of " + maxBorrowLimit + " books.");
        }

        int loanDays = (request.getDays() != null && request.getDays() > 0) ? request.getDays() : defaultLoanDays;
        LocalDate today = LocalDate.now();
        LocalDate dueDate = today.plusDays(loanDays);

        // Decrement available copies
        book.setAvailableCopies(book.getAvailableCopies() - 1);
        bookRepository.save(book);

        BorrowRecord record = BorrowRecord.builder()
                .user(user)
                .book(book)
                .issueDate(today)
                .dueDate(dueDate)
                .status("ISSUED")
                .readingProgress(0)
                .build();

        BorrowRecord savedRecord = borrowRecordRepository.save(record);
        activityLogService.log(user.getEmail(), "ISSUE_BOOK", "Issued book: " + book.getTitle() + " until " + dueDate);

        return mapToBorrowRecordResponse(savedRecord);
    }

    @Transactional
    public BorrowDTOs.BorrowRecordResponse returnBook(Long recordId) {
        BorrowRecord record = borrowRecordRepository.findById(recordId)
                .orElseThrow(() -> new ResourceNotFoundException("Borrow record not found"));

        if ("RETURNED".equalsIgnoreCase(record.getStatus())) {
            throw new BadRequestException("Book has already been returned!");
        }

        LocalDate today = LocalDate.now();
        record.setReturnDate(today);
        record.setStatus("RETURNED");
        record.setReadingProgress(100);

        // Increment available copies
        Book book = record.getBook();
        book.setAvailableCopies(book.getAvailableCopies() + 1);
        bookRepository.save(book);

        // Automatic Overdue Fine Calculation
        BigDecimal fineAmount = BigDecimal.ZERO;
        if (today.isAfter(record.getDueDate())) {
            long overdueDays = ChronoUnit.DAYS.between(record.getDueDate(), today);
            fineAmount = BigDecimal.valueOf(overdueDays * finePerDay);

            Fine fine = Fine.builder()
                    .borrowRecord(record)
                    .amount(fineAmount)
                    .paid(false)
                    .build();
            fineRepository.save(fine);
        }

        BorrowRecord updatedRecord = borrowRecordRepository.save(record);
        activityLogService.log(record.getUser().getEmail(), "RETURN_BOOK", "Returned book: " + book.getTitle() + ". Fine: $" + fineAmount);

        return mapToBorrowRecordResponse(updatedRecord);
    }

    @Transactional
    public BorrowDTOs.BorrowRecordResponse renewBook(Long recordId) {
        BorrowRecord record = borrowRecordRepository.findById(recordId)
                .orElseThrow(() -> new ResourceNotFoundException("Borrow record not found"));

        if ("RETURNED".equalsIgnoreCase(record.getStatus())) {
            throw new BadRequestException("Cannot renew a returned book!");
        }

        record.setDueDate(record.getDueDate().plusDays(7));
        record.setStatus("RENEWED");

        BorrowRecord updated = borrowRecordRepository.save(record);
        activityLogService.log(record.getUser().getEmail(), "RENEW_BOOK", "Renewed book loan for 7 days: " + record.getBook().getTitle());

        return mapToBorrowRecordResponse(updated);
    }

    @Transactional
    public BorrowDTOs.BorrowRecordResponse updateReadingProgress(Long recordId, int progress) {
        BorrowRecord record = borrowRecordRepository.findById(recordId)
                .orElseThrow(() -> new ResourceNotFoundException("Borrow record not found"));

        record.setReadingProgress(Math.min(100, Math.max(0, progress)));
        BorrowRecord updated = borrowRecordRepository.save(record);
        return mapToBorrowRecordResponse(updated);
    }

    public List<BorrowDTOs.BorrowRecordResponse> getUserBorrowHistory(Long userId) {
        return borrowRecordRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::mapToBorrowRecordResponse)
                .collect(Collectors.toList());
    }

    public List<BorrowDTOs.BorrowRecordResponse> getAllBorrowRecords() {
        return borrowRecordRepository.findAll().stream()
                .map(this::mapToBorrowRecordResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public String payFine(Long fineId) {
        Fine fine = fineRepository.findById(fineId)
                .orElseThrow(() -> new ResourceNotFoundException("Fine record not found"));

        fine.setPaid(true);
        fine.setPaidAt(LocalDateTime.now());
        fineRepository.save(fine);

        activityLogService.log(fine.getBorrowRecord().getUser().getEmail(), "PAY_FINE", "Paid fine of $" + fine.getAmount());
        return "Fine payment successful!";
    }

    public BorrowDTOs.BorrowRecordResponse mapToBorrowRecordResponse(BorrowRecord record) {
        Fine fine = fineRepository.findByBorrowRecordId(record.getId()).orElse(null);

        BigDecimal fineAmt = BigDecimal.ZERO;
        Boolean finePaid = true;

        if (fine != null) {
            fineAmt = fine.getAmount();
            finePaid = fine.getPaid();
        } else if ("ISSUED".equalsIgnoreCase(record.getStatus()) || "RENEWED".equalsIgnoreCase(record.getStatus())) {
            LocalDate today = LocalDate.now();
            if (today.isAfter(record.getDueDate())) {
                long overdueDays = ChronoUnit.DAYS.between(record.getDueDate(), today);
                fineAmt = BigDecimal.valueOf(overdueDays * finePerDay);
                finePaid = false;
            }
        }

        return BorrowDTOs.BorrowRecordResponse.builder()
                .id(record.getId())
                .userId(record.getUser().getId())
                .userName(record.getUser().getName())
                .userEmail(record.getUser().getEmail())
                .bookId(record.getBook().getId())
                .bookTitle(record.getBook().getTitle())
                .bookIsbn(record.getBook().getIsbn())
                .bookCoverImage(record.getBook().getCoverImage())
                .issueDate(record.getIssueDate())
                .dueDate(record.getDueDate())
                .returnDate(record.getReturnDate())
                .status(record.getStatus())
                .readingProgress(record.getReadingProgress())
                .fineAmount(fineAmt)
                .finePaid(finePaid)
                .build();
    }
}
