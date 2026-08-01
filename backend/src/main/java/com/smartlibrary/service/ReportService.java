package com.smartlibrary.service;

import com.smartlibrary.entity.BorrowRecord;
import com.smartlibrary.entity.Fine;
import com.smartlibrary.repository.BorrowRecordRepository;
import com.smartlibrary.repository.FineRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.PrintWriter;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final BorrowRecordRepository borrowRecordRepository;
    private final FineRepository fineRepository;

    public byte[] generateBorrowingHistoryCsv() {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        PrintWriter writer = new PrintWriter(out);

        writer.println("Record ID,Student Name,Student Email,Book Title,ISBN,Issue Date,Due Date,Return Date,Status,Reading Progress");
        List<BorrowRecord> records = borrowRecordRepository.findAll();

        for (BorrowRecord r : records) {
            writer.printf("%d,\"%s\",\"%s\",\"%s\",\"%s\",%s,%s,%s,\"%s\",%d%%\n",
                    r.getId(),
                    r.getUser().getName(),
                    r.getUser().getEmail(),
                    r.getBook().getTitle(),
                    r.getBook().getIsbn(),
                    r.getIssueDate(),
                    r.getDueDate(),
                    r.getReturnDate() != null ? r.getReturnDate().toString() : "N/A",
                    r.getStatus(),
                    r.getReadingProgress());
        }

        writer.flush();
        return out.toByteArray();
    }

    public byte[] generateFineStatementCsv() {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        PrintWriter writer = new PrintWriter(out);

        writer.println("Fine ID,Record ID,Student Name,Book Title,Fine Amount ($),Paid Status,Paid Date");
        List<Fine> fines = fineRepository.findAll();

        for (Fine f : fines) {
            writer.printf("%d,%d,\"%s\",\"%s\",%.2f,%s,%s\n",
                    f.getId(),
                    f.getBorrowRecord().getId(),
                    f.getBorrowRecord().getUser().getName(),
                    f.getBorrowRecord().getBook().getTitle(),
                    f.getAmount(),
                    f.getPaid() ? "PAID" : "UNPAID",
                    f.getPaidAt() != null ? f.getPaidAt().toString() : "N/A");
        }

        writer.flush();
        return out.toByteArray();
    }
}
