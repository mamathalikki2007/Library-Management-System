package com.smartlibrary.repository;

import com.smartlibrary.entity.BorrowRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface BorrowRecordRepository extends JpaRepository<BorrowRecord, Long> {

    List<BorrowRecord> findByUserIdOrderByCreatedAtDesc(Long userId);

    List<BorrowRecord> findByUserIdAndStatus(Long userId, String status);

    @Query("SELECT COUNT(br) FROM BorrowRecord br WHERE br.user.id = :userId AND br.status IN ('ISSUED', 'RENEWED')")
    long countActiveLoansByUserId(@Param("userId") Long userId);

    @Query("SELECT br FROM BorrowRecord br WHERE br.status IN ('ISSUED', 'RENEWED') AND br.dueDate < :today")
    List<BorrowRecord> findOverdueRecords(@Param("today") LocalDate today);

    @Query("SELECT br.book.category.id, COUNT(br) FROM BorrowRecord br WHERE br.user.id = :userId GROUP BY br.book.category.id ORDER BY COUNT(br) DESC")
    List<Object[]> findUserCategoryPreferences(@Param("userId") Long userId);

    List<BorrowRecord> findTop10ByOrderByCreatedAtDesc();

    @Query("SELECT br.issueDate, COUNT(br) FROM BorrowRecord br GROUP BY br.issueDate ORDER BY br.issueDate ASC")
    List<Object[]> findBorrowTrends();
}
