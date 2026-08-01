package com.smartlibrary.service;

import com.smartlibrary.dto.BookDTOs;
import com.smartlibrary.entity.Book;
import com.smartlibrary.entity.User;
import com.smartlibrary.repository.BookRepository;
import com.smartlibrary.repository.BorrowRecordRepository;
import com.smartlibrary.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RecommendationService {

    private final BorrowRecordRepository borrowRecordRepository;
    private final BookRepository bookRepository;
    private final UserRepository userRepository;
    private final BookService bookService;

    /**
     * Hybrid Content + Collaborative Filtering Recommendation Algorithm:
     * 1. Evaluates user's top borrowed category preferences.
     * 2. Finds books in those categories that the user hasn't borrowed yet.
     * 3. Combines with overall trending & top-rated books as fallbacks.
     */
    public List<BookDTOs.BookResponse> getPersonalizedRecommendations(String userEmail, int limit) {
        Optional<User> userOpt = userRepository.findByEmail(userEmail);
        if (userOpt.isEmpty()) {
            return getFallbackRecommendations(limit);
        }

        User user = userOpt.get();
        List<Object[]> userPrefs = borrowRecordRepository.findUserCategoryPreferences(user.getId());

        Set<Long> userBorrowedBookIds = borrowRecordRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(br -> br.getBook().getId())
                .collect(Collectors.toSet());

        List<Book> recommendedBooks = new ArrayList<>();

        // Category affinity recommendations
        for (Object[] pref : userPrefs) {
            Long categoryId = (Long) pref[0];
            List<Book> categoryBooks = bookRepository.findByCategoryId(categoryId);
            for (Book b : categoryBooks) {
                if (!userBorrowedBookIds.contains(b.getId()) && !recommendedBooks.contains(b)) {
                    recommendedBooks.add(b);
                }
                if (recommendedBooks.size() >= limit) break;
            }
            if (recommendedBooks.size() >= limit) break;
        }

        // Fill remaining slots with top borrowed / popular books
        if (recommendedBooks.size() < limit) {
            List<Book> topBorrowed = bookRepository.findTopBorrowedBooks(PageRequest.of(0, limit * 2));
            for (Book b : topBorrowed) {
                if (!userBorrowedBookIds.contains(b.getId()) && !recommendedBooks.contains(b)) {
                    recommendedBooks.add(b);
                }
                if (recommendedBooks.size() >= limit) break;
            }
        }

        // Final fallback: latest added books
        if (recommendedBooks.size() < limit) {
            List<Book> allBooks = bookRepository.findAll();
            for (Book b : allBooks) {
                if (!userBorrowedBookIds.contains(b.getId()) && !recommendedBooks.contains(b)) {
                    recommendedBooks.add(b);
                }
                if (recommendedBooks.size() >= limit) break;
            }
        }

        return recommendedBooks.stream()
                .limit(limit)
                .map(bookService::mapToBookResponse)
                .collect(Collectors.toList());
    }

    private List<BookDTOs.BookResponse> getFallbackRecommendations(int limit) {
        return bookRepository.findAll(PageRequest.of(0, limit))
                .getContent()
                .stream()
                .map(bookService::mapToBookResponse)
                .collect(Collectors.toList());
    }
}
