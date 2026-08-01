package com.smartlibrary.config;

import com.smartlibrary.entity.*;
import com.smartlibrary.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;
import java.util.Set;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final AuthorRepository authorRepository;
    private final PublisherRepository publisherRepository;
    private final BookRepository bookRepository;
    private final BorrowRecordRepository borrowRecordRepository;
    private final AnnouncementRepository announcementRepository;
    private final ReviewRepository reviewRepository;

    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        if (roleRepository.count() > 0) return; // Skip if already initialized

        // 1. Roles
        Role adminRole = roleRepository.save(Role.builder().name("ROLE_ADMIN").build());
        Role studentRole = roleRepository.save(Role.builder().name("ROLE_STUDENT").build());

        // 2. Users
        User admin = User.builder()
                .name("Alexander Vance (Admin)")
                .email("admin@library.com")
                .password(passwordEncoder.encode("Admin@123"))
                .phone("+1 555-0192")
                .department("Library Administration")
                .status("APPROVED")
                .profileImage("https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80")
                .roles(Set.of(adminRole))
                .build();
        userRepository.save(admin);

        User student = User.builder()
                .name("Sophia Martinez")
                .email("student@library.com")
                .password(passwordEncoder.encode("Student@123"))
                .phone("+1 555-0144")
                .department("Computer Science & AI")
                .studentIdCard("CS-2025-0891")
                .status("APPROVED")
                .profileImage("https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80")
                .roles(Set.of(studentRole))
                .build();
        userRepository.save(student);

        // 3. Categories
        Category catSoftware = categoryRepository.save(Category.builder().name("Software Engineering").description("Design patterns, clean code, & system architecture").build());
        Category catAI = categoryRepository.save(Category.builder().name("Data Science & AI").description("Machine learning, deep learning, & neural networks").build());
        Category catBiz = categoryRepository.save(Category.builder().name("Business & Innovation").description("Entrepreneurship, strategy, and leadership").build());
        Category catSci = categoryRepository.save(Category.builder().name("Physics & Cosmology").description("Space, astrophysics, and quantum dynamics").build());

        // 4. Authors
        Author authRobert = authorRepository.save(Author.builder().name("Robert C. Martin").biography("Software veteran known as 'Uncle Bob', author of Clean Code.").build());
        Author authFowler = authorRepository.save(Author.builder().name("Martin Fowler").biography("ThoughtWorks chief scientist, expert in refactoring & software design.").build());
        Author authBloch = authorRepository.save(Author.builder().name("Joshua Bloch").biography("Former chief Java architect at Google and Sun Microsystems.").build());
        Author authIsaacson = authorRepository.save(Author.builder().name("Walter Isaacson").biography("Acclaimed biographer of Steve Jobs, Elon Musk, and Albert Einstein.").build());

        // 5. Publishers
        Publisher pubAddison = publisherRepository.save(Publisher.builder().name("Addison-Wesley").address("Boston, MA, USA").build());
        Publisher pubOReilly = publisherRepository.save(Publisher.builder().name("O'Reilly Media").address("Sebastopol, CA, USA").build());
        Publisher pubPrentice = publisherRepository.save(Publisher.builder().name("Prentice Hall").address("Upper Saddle River, NJ, USA").build());

        // 6. Books
        Book b1 = Book.builder()
                .isbn("978-0132350884")
                .title("Clean Code: A Handbook of Agile Software Craftsmanship")
                .author(authRobert)
                .publisher(pubPrentice)
                .category(catSoftware)
                .language("English")
                .edition("1st Edition")
                .publicationYear(2008)
                .shelfNumber("SHELF-A1-04")
                .coverImage("https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=600&q=80")
                .description("Even bad code can function. But if code isn't clean, it can bring a development organization to its knees. Every year, countless hours and significant resources are lost because of poorly written code.")
                .totalCopies(5)
                .availableCopies(3)
                .build();

        Book b2 = Book.builder()
                .isbn("978-0134757599")
                .title("Refactoring: Improving the Design of Existing Code")
                .author(authFowler)
                .publisher(pubAddison)
                .category(catSoftware)
                .language("English")
                .edition("2nd Edition")
                .publicationYear(2018)
                .shelfNumber("SHELF-A1-09")
                .coverImage("https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80")
                .description("For more than twenty years, serious programmers have relied on Martin Fowler's Refactoring to improve the design of existing code and to enhance software maintainability.")
                .totalCopies(4)
                .availableCopies(2)
                .build();

        Book b3 = Book.builder()
                .isbn("978-0134685991")
                .title("Effective Java")
                .author(authBloch)
                .publisher(pubAddison)
                .category(catSoftware)
                .language("English")
                .edition("3rd Edition")
                .publicationYear(2017)
                .shelfNumber("SHELF-B2-01")
                .coverImage("https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=600&q=80")
                .description("The definitive guide to Java platform best practices—updated for Java 9 through 17+. Essential techniques for writing clean, efficient, and robust Java code.")
                .totalCopies(6)
                .availableCopies(4)
                .build();

        Book b4 = Book.builder()
                .isbn("978-1449355739")
                .title("Designing Data-Intensive Applications")
                .author(authFowler)
                .publisher(pubOReilly)
                .category(catAI)
                .language("English")
                .edition("1st Edition")
                .publicationYear(2017)
                .shelfNumber("SHELF-C3-12")
                .coverImage("https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=600&q=80")
                .description("Data is at the center of many challenges in system design today. Key issues like scalability, consistency, reliability, and partitioning explained thoroughly.")
                .totalCopies(3)
                .availableCopies(1) // 🟡 Few Left
                .build();

        Book b5 = Book.builder()
                .isbn("978-1501139154")
                .title("Leonardo da Vinci & Innovators")
                .author(authIsaacson)
                .publisher(pubAddison)
                .category(catBiz)
                .language("English")
                .edition("1st Edition")
                .publicationYear(2017)
                .shelfNumber("SHELF-D4-05")
                .coverImage("https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&w=600&q=80")
                .description("Based on thousands of pages from Leonardo da Vinci's astonishing notebooks and new discoveries, Walter Isaacson weaves a narrative connecting science to art.")
                .totalCopies(2)
                .availableCopies(0) // 🔴 Out of Stock
                .build();

        bookRepository.saveAll(List.of(b1, b2, b3, b4, b5));

        // 7. Borrow Records
        BorrowRecord br1 = BorrowRecord.builder()
                .user(student)
                .book(b1)
                .issueDate(LocalDate.now().minusDays(10))
                .dueDate(LocalDate.now().plusDays(4))
                .status("ISSUED")
                .readingProgress(65)
                .build();

        BorrowRecord br2 = BorrowRecord.builder()
                .user(student)
                .book(b4)
                .issueDate(LocalDate.now().minusDays(20))
                .dueDate(LocalDate.now().minusDays(6))
                .status("ISSUED")
                .readingProgress(40)
                .build();

        borrowRecordRepository.saveAll(List.of(br1, br2));

        // 8. Reviews
        reviewRepository.save(Review.builder()
                .user(student)
                .book(b1)
                .rating(5)
                .comment("Absolute masterclass in software engineering. Must-read for every developer!")
                .build());

        // 9. Announcements
        announcementRepository.save(Announcement.builder()
                .title("Welcome to AuraLib Digital Library 2026")
                .content("We are thrilled to announce our newly upgraded digital catalog featuring instant QR scannable book passes, AI recommendation engine, and automatic fine calculation.")
                .priority("HIGH")
                .build());

        announcementRepository.save(Announcement.builder()
                .title("Weekend Extended Hours")
                .content("The central reading hall will remain open until 11:00 PM every Friday and Saturday for research students.")
                .priority("NORMAL")
                .build());
    }
}
