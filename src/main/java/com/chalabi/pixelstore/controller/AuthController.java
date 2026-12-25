package com.chalabi.pixelstore.controller;

import org.springframework.security.core.Authentication;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    public record Status(boolean admin, String header, String token) {}

    @GetMapping("/status")
    public Status status(Authentication user, CsrfToken csrf) {
        boolean admin = user != null && user.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
        return new Status(admin, csrf.getHeaderName(), csrf.getToken());
    }
}
