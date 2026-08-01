package com.smartlibrary.controller;

import com.smartlibrary.dto.ApiResponse;
import com.smartlibrary.dto.BookDTOs;
import com.smartlibrary.dto.ReviewDTOs;
import com.smartlibrary.service.BookService;
import com.smartlibrary.service.RecommendationService;
import com.smartlibrary.util.BarcodeGenerator;
import com.smartlibrary.util.QRCodeGenerator;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/books")
@RequiredArgsConstructor
public class BookController {

    private final BookService bookService;
    private final RecommendationService recommendationService;

    @GetMapping("/public/search")
    public ResponseEntity<ApiResponse<Page<BookDTOs.BookResponse>>> searchBooks(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size,
            @RequestParam(defaultValue = "title") String sortBy) {
        Page<BookDTOs.BookResponse> books = bookService.searchBooks(query, categoryId, page, size, sortBy);
        return ResponseEntity.ok(ApiResponse.success("Books retrieved", books));
    }

    @GetMapping("/public/{id}")
    public ResponseEntity<ApiResponse<BookDTOs.BookResponse>> getBookById(@PathVariable Long id) {
        BookDTOs.BookResponse book = bookService.getBookById(id);
        return ResponseEntity.ok(ApiResponse.success("Book details", book));
    }

    @GetMapping("/public/trending")
    public ResponseEntity<ApiResponse<List<BookDTOs.BookResponse>>> getTrendingBooks() {
        List<BookDTOs.BookResponse> trending = bookService.getTopBorrowedBooks();
        return ResponseEntity.ok(ApiResponse.success("Trending books", trending));
    }

    @GetMapping("/recommendations")
    public ResponseEntity<ApiResponse<List<BookDTOs.BookResponse>>> getRecommendations(
            Authentication authentication,
            @RequestParam(defaultValue = "6") int limit) {
        String email = authentication != null ? authentication.getName() : "";
        List<BookDTOs.BookResponse> recommended = recommendationService.getPersonalizedRecommendations(email, limit);
        return ResponseEntity.ok(ApiResponse.success("AI Personalized Recommendations", recommended));
    }

    // QR Code Image Generation Endpoint
    @GetMapping(value = "/qr/{isbn}", produces = MediaType.IMAGE_PNG_VALUE)
    public ResponseEntity<byte[]> getBookQRCode(@PathVariable String isbn) throws Exception {
        byte[] qrBytes = QRCodeGenerator.generateQRCodeImage("LMS-BOOK-ISBN:" + isbn, 250, 250);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"qr_" + isbn + ".png\"")
                .body(qrBytes);
    }

    // Barcode Image Generation Endpoint
    @GetMapping(value = "/barcode/{isbn}", produces = MediaType.IMAGE_PNG_VALUE)
    public ResponseEntity<byte[]> getBookBarcode(@PathVariable String isbn) throws Exception {
        byte[] barcodeBytes = BarcodeGenerator.generateBarcodeImage(isbn, 300, 100);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"barcode_" + isbn + ".png\"")
                .body(barcodeBytes);
    }

    // CRUD (Admin only)
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<BookDTOs.BookResponse>> createBook(@Valid @RequestBody BookDTOs.BookRequest request) {
        BookDTOs.BookResponse created = bookService.createBook(request);
        return ResponseEntity.ok(ApiResponse.success("Book created successfully", created));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<BookDTOs.BookResponse>> updateBook(@PathVariable Long id, @RequestBody BookDTOs.BookRequest request) {
        BookDTOs.BookResponse updated = bookService.updateBook(id, request);
        return ResponseEntity.ok(ApiResponse.success("Book updated successfully", updated));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteBook(@PathVariable Long id) {
        bookService.deleteBook(id);
        return ResponseEntity.ok(ApiResponse.success("Book deleted successfully"));
    }

    // Reviews
    @PostMapping("/{id}/reviews")
    public ResponseEntity<ApiResponse<ReviewDTOs.ReviewResponse>> addReview(
            @PathVariable Long id,
            Authentication authentication,
            @Valid @RequestBody ReviewDTOs.ReviewRequest request) {
        ReviewDTOs.ReviewResponse review = bookService.addReview(id, authentication.getName(), request);
        return ResponseEntity.ok(ApiResponse.success("Review added", review));
    }

    @GetMapping("/public/{id}/reviews")
    public ResponseEntity<ApiResponse<List<ReviewDTOs.ReviewResponse>>> getReviews(@PathVariable Long id) {
        List<ReviewDTOs.ReviewResponse> reviews = bookService.getBookReviews(id);
        return ResponseEntity.ok(ApiResponse.success("Book reviews", reviews));
    }

    // Wishlist & Favorites
    @PostMapping("/{id}/wishlist")
    public ResponseEntity<ApiResponse<Boolean>> toggleWishlist(@PathVariable Long id, Authentication authentication) {
        boolean isAdded = bookService.toggleWishlist(authentication.getName(), id);
        return ResponseEntity.ok(ApiResponse.success(isAdded ? "Added to Wishlist" : "Removed from Wishlist", isAdded));
    }

    @GetMapping("/wishlist")
    public ResponseEntity<ApiResponse<List<BookDTOs.BookResponse>>> getUserWishlist(Authentication authentication) {
        List<BookDTOs.BookResponse> wishlist = bookService.getUserWishlist(authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("User wishlist", wishlist));
    }

    @PostMapping("/{id}/favorite")
    public ResponseEntity<ApiResponse<Boolean>> toggleFavorite(@PathVariable Long id, Authentication authentication) {
        boolean isAdded = bookService.toggleFavorite(authentication.getName(), id);
        return ResponseEntity.ok(ApiResponse.success(isAdded ? "Added to Favorites" : "Removed from Favorites", isAdded));
    }

    @GetMapping("/favorites")
    public ResponseEntity<ApiResponse<List<BookDTOs.BookResponse>>> getUserFavorites(Authentication authentication) {
        List<BookDTOs.BookResponse> favorites = bookService.getUserFavorites(authentication.getName());
        return ResponseEntity.ok(ApiResponse.success("User favorites", favorites));
    }
}
