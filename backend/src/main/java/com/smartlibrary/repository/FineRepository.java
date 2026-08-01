package com.smartlibrary.repository;

import com.smartlibrary.entity.Fine;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface FineRepository extends JpaRepository<Fine, Long> {

    Optional<Fine> findByBorrowRecordId(Long borrowRecordId);

    @Query("SELECT f FROM Fine f WHERE f.borrowRecord.user.id = :userId ORDER BY f.borrowRecord.createdAt DESC")
    List<Fine> findByUserId(@Param("userId") Long userId);

    @Query("SELECT SUM(f.amount) FROM Fine f WHERE f.paid = true")
    BigDecimal sumTotalFinesCollected();

    @Query("SELECT SUM(f.amount) FROM Fine f WHERE f.paid = false")
    BigDecimal sumTotalPendingFines();
}
