package com.smartlibrary.service;

import com.smartlibrary.dto.AuthDTOs;
import com.smartlibrary.entity.Role;
import com.smartlibrary.entity.User;
import com.smartlibrary.exception.BadRequestException;
import com.smartlibrary.exception.ResourceNotFoundException;
import com.smartlibrary.repository.RoleRepository;
import com.smartlibrary.repository.UserRepository;
import com.smartlibrary.security.CustomUserDetails;
import com.smartlibrary.security.JwtUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtUtils jwtUtils;
    private final ActivityLogService activityLogService;

    // Simulated OTP storage (Email -> OTP Code)
    private final Map<String, String> otpStorage = new ConcurrentHashMap<>();

    public AuthDTOs.JwtResponse login(AuthDTOs.LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new BadRequestException("Invalid email or password"));

        if (!"APPROVED".equalsIgnoreCase(user.getStatus())) {
            throw new BadRequestException("Your account registration status is: " + user.getStatus() + ". Please contact the administrator.");
        }

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtils.generateJwtToken(authentication);

        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        List<String> roles = userDetails.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.toList());

        activityLogService.log(user.getEmail(), "USER_LOGIN", "Successful login");

        return AuthDTOs.JwtResponse.builder()
                .token(jwt)
                .type("Bearer")
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .status(user.getStatus())
                .profileImage(user.getProfileImage())
                .roles(roles)
                .build();
    }

    public String register(AuthDTOs.RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email is already registered!");
        }

        Role studentRole = roleRepository.findByName("ROLE_STUDENT")
                .orElseGet(() -> roleRepository.save(Role.builder().name("ROLE_STUDENT").build()));

        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .phone(request.getPhone())
                .department(request.getDepartment())
                .studentIdCard(request.getStudentIdCard())
                .status("APPROVED") // Auto-approved for seamless testing
                .roles(Set.of(studentRole))
                .build();

        userRepository.save(user);
        activityLogService.log(user.getEmail(), "USER_REGISTER", "Registered new student account");

        return "Registration successful! Account is active.";
    }

    public String sendForgotPasswordOtp(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("No account found with email: " + email));

        String otp = String.format("%06d", new Random().nextInt(900000) + 100000);
        otpStorage.put(email, otp);

        activityLogService.log(email, "OTP_REQUEST", "Requested password reset OTP: " + otp);
        return "OTP sent successfully to " + email + ". Simulated OTP: " + otp;
    }

    public String resetPassword(AuthDTOs.ResetPasswordRequest request) {
        String storedOtp = otpStorage.get(request.getEmail());
        if (storedOtp == null || !storedOtp.equals(request.getOtp())) {
            throw new BadRequestException("Invalid or expired OTP code!");
        }

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        otpStorage.remove(request.getEmail());
        activityLogService.log(user.getEmail(), "PASSWORD_RESET", "Password successfully reset via OTP");

        return "Password successfully reset! You can now log in with your new password.";
    }
}
