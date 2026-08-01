package com.smartlibrary.service;

import com.smartlibrary.entity.ActivityLog;
import com.smartlibrary.repository.ActivityLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ActivityLogService {

    private final ActivityLogRepository activityLogRepository;

    public void log(String email, String action, String details) {
        ActivityLog log = ActivityLog.builder()
                .userEmail(email)
                .action(action)
                .details(details)
                .build();
        activityLogRepository.save(log);
    }

    public List<ActivityLog> getRecentLogs() {
        return activityLogRepository.findTop50ByOrderByCreatedAtDesc();
    }
}
