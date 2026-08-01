package com.smartlibrary.repository;

import com.smartlibrary.entity.Book;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface BookRepository extends JpaRepository<Book, Long> {

    Optional<Book> findByIsbn(String isbn);

    @Query("SELECT b FROM Book b WHERE " +
           "(:query IS NULL OR LOWER(b.title) LIKE LOWER(CONCAT('%', :query, '%')) " +
           "OR LOWER(b.isbn) LIKE LOWER(CONCAT('%', :query, '%')) " +
           "OR LOWER(b.author.name) LIKE LOWER(CONCAT('%', :query, '%')) " +
           "OR LOWER(b.publisher.name) LIKE LOWER(CONCAT('%', :query, '%')) " +
           "OR LOWER(b.category.name) LIKE LOWER(CONCAT('%', :query, '%'))) " +
           "AND (:categoryId IS NULL OR b.category.id = :categoryId)")
    Page<Book> searchBooks(@Param("query") String query, @Param("categoryId") Long categoryId, Pageable pageable);

    @Query("SELECT b FROM Book b JOIN BorrowRecord br ON b.id = br.book.id GROUP BY b.id ORDER BY COUNT(br.id) DESC")
    List<Book> findTopBorrowedBooks(Pageable pageable);

    List<Book> findByCategoryId(Long categoryId);

    @Query("SELECT b FROM Book b WHERE b.availableCopies <= 2 ORDER BY b.availableCopies ASC")
    List<Book> findLowStockBooks();
}
