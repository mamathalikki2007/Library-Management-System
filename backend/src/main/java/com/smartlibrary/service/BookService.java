package com.smartlibrary.service;

import com.smartlibrary.dto.BookDTOs;
import com.smartlibrary.dto.ReviewDTOs;
import com.smartlibrary.entity.*;
import com.smartlibrary.exception.BadRequestException;
import com.smartlibrary.exception.ResourceNotFoundException;
import com.smartlibrary.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BookService {

    private final BookRepository bookRepository;
    private final AuthorRepository authorRepository;
    private final PublisherRepository publisherRepository;
    private final CategoryRepository categoryRepository;
    private final ReviewRepository reviewRepository;
    private final WishlistRepository wishlistRepository;
    private final FavoriteRepository favoriteRepository;
    private final UserRepository userRepository;
    private final ActivityLogService activityLogService;

    public Page<BookDTOs.BookResponse> searchBooks(String query, Long categoryId, int page, int size, String sortBy) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.ASC, sortBy != null ? sortBy : "title"));
        Page<Book> books = bookRepository.searchBooks(query, categoryId, pageable);
        return books.map(this::mapToBookResponse);
    }

    public BookDTOs.BookResponse getBookById(Long id) {
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Book not found with ID: " + id));
        return mapToBookResponse(book);
    }

    @Transactional
    public BookDTOs.BookResponse createBook(BookDTOs.BookRequest request) {
        if (bookRepository.findByIsbn(request.getIsbn()).isPresent()) {
            throw new BadRequestException("Book with ISBN " + request.getIsbn() + " already exists!");
        }

        Author author = null;
        if (request.getAuthorId() != null) {
            author = authorRepository.findById(request.getAuthorId()).orElse(null);
        } else if (request.getAuthorName() != null && !request.getAuthorName().isBlank()) {
            author = authorRepository.findByName(request.getAuthorName())
                    .orElseGet(() -> authorRepository.save(Author.builder().name(request.getAuthorName()).build()));
        }

        Publisher publisher = null;
        if (request.getPublisherId() != null) {
            publisher = publisherRepository.findById(request.getPublisherId()).orElse(null);
        } else if (request.getPublisherName() != null && !request.getPublisherName().isBlank()) {
            publisher = publisherRepository.findByName(request.getPublisherName())
                    .orElseGet(() -> publisherRepository.save(Publisher.builder().name(request.getPublisherName()).build()));
        }

        Category category = null;
        if (request.getCategoryId() != null) {
            category = categoryRepository.findById(request.getCategoryId()).orElse(null);
        } else if (request.getCategoryName() != null && !request.getCategoryName().isBlank()) {
            category = categoryRepository.findByName(request.getCategoryName())
                    .orElseGet(() -> categoryRepository.save(Category.builder().name(request.getCategoryName()).build()));
        }

        Book book = Book.builder()
                .isbn(request.getIsbn())
                .title(request.getTitle())
                .author(author)
                .publisher(publisher)
                .category(category)
                .language(request.getLanguage() != null ? request.getLanguage() : "English")
                .edition(request.getEdition())
                .publicationYear(request.getPublicationYear())
                .shelfNumber(request.getShelfNumber())
                .coverImage(request.getCoverImage())
                .description(request.getDescription())
                .totalCopies(request.getTotalCopies())
                .availableCopies(request.getTotalCopies())
                .build();

        Book savedBook = bookRepository.save(book);
        activityLogService.log("SYSTEM", "CREATE_BOOK", "Added new book: " + savedBook.getTitle());

        return mapToBookResponse(savedBook);
    }

    @Transactional
    public BookDTOs.BookResponse updateBook(Long id, BookDTOs.BookRequest request) {
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Book not found with ID: " + id));

        if (request.getTitle() != null) book.setTitle(request.getTitle());
        if (request.getIsbn() != null) book.setIsbn(request.getIsbn());
        if (request.getLanguage() != null) book.setLanguage(request.getLanguage());
        if (request.getEdition() != null) book.setEdition(request.getEdition());
        if (request.getPublicationYear() != null) book.setPublicationYear(request.getPublicationYear());
        if (request.getShelfNumber() != null) book.setShelfNumber(request.getShelfNumber());
        if (request.getCoverImage() != null) book.setCoverImage(request.getCoverImage());
        if (request.getDescription() != null) book.setDescription(request.getDescription());

        if (request.getTotalCopies() != null) {
            int diff = request.getTotalCopies() - book.getTotalCopies();
            book.setTotalCopies(request.getTotalCopies());
            book.setAvailableCopies(Math.max(0, book.getAvailableCopies() + diff));
        }

        Book updatedBook = bookRepository.save(book);
        return mapToBookResponse(updatedBook);
    }

    public void deleteBook(Long id) {
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Book not found"));
        bookRepository.delete(book);
        activityLogService.log("ADMIN", "DELETE_BOOK", "Deleted book: " + book.getTitle());
    }

    public List<BookDTOs.BookResponse> getTopBorrowedBooks() {
        List<Book> books = bookRepository.findTopBorrowedBooks(PageRequest.of(0, 6));
        return books.stream().map(this::mapToBookResponse).collect(Collectors.toList());
    }

    // Reviews & Ratings
    @Transactional
    public ReviewDTOs.ReviewResponse addReview(Long bookId, String userEmail, ReviewDTOs.ReviewRequest request) {
        Book book = bookRepository.findById(bookId)
                .orElseThrow(() -> new ResourceNotFoundException("Book not found"));
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Review review = Review.builder()
                .book(book)
                .user(user)
                .rating(request.getRating())
                .comment(request.getComment())
                .build();

        Review saved = reviewRepository.save(review);
        return ReviewDTOs.ReviewResponse.builder()
                .id(saved.getId())
                .userId(user.getId())
                .userName(user.getName())
                .userProfileImage(user.getProfileImage())
                .bookId(book.getId())
                .rating(saved.getRating())
                .comment(saved.getComment())
                .createdAt(saved.getCreatedAt())
                .build();
    }

    public List<ReviewDTOs.ReviewResponse> getBookReviews(Long bookId) {
        return reviewRepository.findByBookIdOrderByCreatedAtDesc(bookId).stream()
                .map(r -> ReviewDTOs.ReviewResponse.builder()
                        .id(r.getId())
                        .userId(r.getUser().getId())
                        .userName(r.getUser().getName())
                        .userProfileImage(r.getUser().getProfileImage())
                        .bookId(r.getBook().getId())
                        .rating(r.getRating())
                        .comment(r.getComment())
                        .createdAt(r.getCreatedAt())
                        .build())
                .collect(Collectors.toList());
    }

    // Wishlist & Favorites
    @Transactional
    public boolean toggleWishlist(String userEmail, Long bookId) {
        User user = userRepository.findByEmail(userEmail).orElseThrow();
        if (wishlistRepository.existsByUserIdAndBookId(user.getId(), bookId)) {
            wishlistRepository.deleteByUserIdAndBookId(user.getId(), bookId);
            return false;
        } else {
            Book book = bookRepository.findById(bookId).orElseThrow();
            wishlistRepository.save(Wishlist.builder().user(user).book(book).build());
            return true;
        }
    }

    public List<BookDTOs.BookResponse> getUserWishlist(String userEmail) {
        User user = userRepository.findByEmail(userEmail).orElseThrow();
        return wishlistRepository.findByUserIdOrderByCreatedAtDesc(user.getId()).stream()
                .map(w -> mapToBookResponse(w.getBook()))
                .collect(Collectors.toList());
    }

    @Transactional
    public boolean toggleFavorite(String userEmail, Long bookId) {
        User user = userRepository.findByEmail(userEmail).orElseThrow();
        if (favoriteRepository.existsByUserIdAndBookId(user.getId(), bookId)) {
            favoriteRepository.deleteByUserIdAndBookId(user.getId(), bookId);
            return false;
        } else {
            Book book = bookRepository.findById(bookId).orElseThrow();
            favoriteRepository.save(Favorite.builder().user(user).book(book).build());
            return true;
        }
    }

    public List<BookDTOs.BookResponse> getUserFavorites(String userEmail) {
        User user = userRepository.findByEmail(userEmail).orElseThrow();
        return favoriteRepository.findByUserIdOrderByCreatedAtDesc(user.getId()).stream()
                .map(f -> mapToBookResponse(f.getBook()))
                .collect(Collectors.toList());
    }

    public BookDTOs.BookResponse mapToBookResponse(Book book) {
        Double avgRating = reviewRepository.getAverageRatingForBook(book.getId());
        long totalReviews = reviewRepository.countByBookId(book.getId());

        return BookDTOs.BookResponse.builder()
                .id(book.getId())
                .isbn(book.getIsbn())
                .title(book.getTitle())
                .authorId(book.getAuthor() != null ? book.getAuthor().getId() : null)
                .authorName(book.getAuthor() != null ? book.getAuthor().getName() : "Unknown Author")
                .publisherId(book.getPublisher() != null ? book.getPublisher().getId() : null)
                .publisherName(book.getPublisher() != null ? book.getPublisher().getName() : "General Publisher")
                .categoryId(book.getCategory() != null ? book.getCategory().getId() : null)
                .categoryName(book.getCategory() != null ? book.getCategory().getName() : "General")
                .language(book.getLanguage())
                .edition(book.getEdition())
                .publicationYear(book.getPublicationYear())
                .shelfNumber(book.getShelfNumber())
                .coverImage(book.getCoverImage())
                .description(book.getDescription())
                .totalCopies(book.getTotalCopies())
                .availableCopies(book.getAvailableCopies())
                .availabilityStatus(book.getAvailabilityStatus())
                .averageRating(avgRating != null ? Math.round(avgRating * 10.0) / 10.0 : 0.0)
                .totalReviews(totalReviews)
                .build();
    }
}
