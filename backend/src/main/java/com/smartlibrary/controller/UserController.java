package com.smartlibrary.controller;

import com.smartlibrary.dto.ApiResponse;
import com.smartlibrary.dto.UserDTOs;
import com.smartlibrary.entity.User;
import com.smartlibrary.exception.ResourceNotFoundException;
import com.smartlibrary.repository.UserRepository;
import com.smartlibrary.service.ActivityLogService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
public class UserController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final ActivityLogService activityLogService;

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<UserDTOs.UserResponse>> getProfile(Authentication authentication) {
        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return ResponseEntity.ok(ApiResponse.success("User profile", mapToUserResponse(user)));
    }

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<UserDTOs.UserResponse>> updateProfile(
            Authentication authentication,
            @RequestBody UserDTOs.ProfileUpdateRequest request) {
        User user = userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (request.getName() != null) user.setName(request.getName());
        if (request.getPhone() != null) user.setPhone(request.getPhone());
        if (request.getDepartment() != null) user.setDepartment(request.getDepartment());
        if (request.getProfileImage() != null) user.setProfileImage(request.getProfileImage());

        User updated = userRepository.save(user);
        activityLogService.log(user.getEmail(), "UPDATE_PROFILE", "Updated user profile info");

        return ResponseEntity.ok(ApiResponse.success("Profile updated successfully", mapToUserResponse(updated)));
    }

    @PutMapping("/change-password")
    public ResponseEntity<ApiResponse<String>> changePassword(
            Authentication authentication,
            @RequestBody Map<String, String> passwords) {
        User user = userRepository.findByEmail(authentication.getName()).orElseThrow();
        String oldPass = passwords.get("oldPassword");
        String newPass = passwords.get("newPassword");

        if (!passwordEncoder.matches(oldPass, user.getPassword())) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Current password is incorrect"));
        }

        user.setPassword(passwordEncoder.encode(newPass));
        userRepository.save(user);
        activityLogService.log(user.getEmail(), "CHANGE_PASSWORD", "Changed password successfully");

        return ResponseEntity.ok(ApiResponse.success("Password changed successfully!"));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<UserDTOs.UserResponse>>> getAllUsers() {
        List<UserDTOs.UserResponse> users = userRepository.findAll().stream()
                .map(this::mapToUserResponse)
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.success("All registered users", users));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<UserDTOs.UserResponse>> updateUserStatus(
            @PathVariable Long id,
            @RequestBody UserDTOs.UserStatusUpdateRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        user.setStatus(request.getStatus());
        User updated = userRepository.save(user);
        activityLogService.log("ADMIN", "UPDATE_USER_STATUS", "Updated user " + user.getEmail() + " status to " + request.getStatus());

        return ResponseEntity.ok(ApiResponse.success("User status updated", mapToUserResponse(updated)));
    }

    private UserDTOs.UserResponse mapToUserResponse(User user) {
        return UserDTOs.UserResponse.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .department(user.getDepartment())
                .studentIdCard(user.getStudentIdCard())
                .status(user.getStatus())
                .profileImage(user.getProfileImage())
                .roles(user.getRoles().stream().map(r -> r.getName()).collect(Collectors.toList()))
                .createdAt(user.getCreatedAt())
                .build();
    }
}
