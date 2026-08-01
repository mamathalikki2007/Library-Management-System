package com.smartlibrary.service;

import com.smartlibrary.dto.EntityDTOs;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final List<EntityDTOs.NotificationDTO> mockNotifications = new ArrayList<>(List.of(
        EntityDTOs.NotificationDTO.builder()
            .id(1L)
            .recipientEmail("student@library.com")
            .subject("Loan Reminder: Clean Code is Due Soon")
            .message("Dear Sophia, your borrowed volume 'Clean Code' is due in 3 days. Please return or renew online.")
            .type("DUE_SOON")
            .sentAt(LocalDateTime.now().minusHours(2).toString())
            .build(),
        EntityDTOs.NotificationDTO.builder()
            .id(2L)
            .recipientEmail("student@library.com")
            .subject("Return Receipt Confirmation")
            .message("Thank you for returning 'Designing Data-Intensive Applications'. Receipt ID #REC-2026.")
            .type("RETURN_RECEIPT")
            .sentAt(LocalDateTime.now().minusDays(1).toString())
            .build()
    ));

    public List<EntityDTOs.NotificationDTO> getUserNotifications(String email) {
        return mockNotifications;
    }

    public String sendNotification(String email, String subject, String message, String type) {
        EntityDTOs.NotificationDTO notification = EntityDTOs.NotificationDTO.builder()
                .id((long) (mockNotifications.size() + 1))
                .recipientEmail(email)
                .subject(subject)
                .message(message)
                .type(type)
                .sentAt(LocalDateTime.now().toString())
                .build();
        mockNotifications.add(0, notification);
        return "Notification sent successfully to " + email;
    }
}
