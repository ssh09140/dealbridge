package com.teamProject.dealBridge.auth.controller;

import com.teamProject.dealBridge.auth.dto.AuthMeResponse;
import com.teamProject.dealBridge.auth.dto.LoginRequest;
import com.teamProject.dealBridge.auth.dto.SignupRequest;
import com.teamProject.dealBridge.auth.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.session.SessionAuthenticationStrategy;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;

/** 담당 A | 초기 파일 뼈대. 기능 로직과 DTO 필드는 미구현입니다. */
@RestController
@RequestMapping("/api/auth")
public class AuthController {
    // TODO(A): endpoints intentionally NOT mapped yet.
    private final AuthService authService;
    private final SessionAuthenticationStrategy sessionAuthenticationStrategy;
    private final SecurityContextRepository securityContextRepository;

    public AuthController(AuthService authService, SessionAuthenticationStrategy sessionAuthenticationStrategy, SecurityContextRepository securityContextRepository) {
        this.authService = authService;
        this.sessionAuthenticationStrategy = sessionAuthenticationStrategy;
        this.securityContextRepository = securityContextRepository;
    }

    @PostMapping("/signup")
    @ResponseStatus(HttpStatus.CREATED)
    public void signup(@Valid @RequestBody SignupRequest request) {
        authService.signup(request);
    }

    @PostMapping("/login")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void login(@Valid @RequestBody LoginRequest req, HttpServletRequest request, HttpServletResponse response) {
        // 이메일과 비밀번호 검증. 인증에 실패하면 아래 세션 저장 단계로 넘어가지 않음.
        Authentication authentication = authService.login(req);

        // 로그인 전에 사용하던 세션이 있으면 세션 ID를 교체하도록 로그인 성공 정책을 적용.
        sessionAuthenticationStrategy.onAuthentication(authentication, request, response);

        // 이번 요청에서 Spring Security가 로그인한 회원을 알 수 있도록 인증 정보를 설정.
        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(authentication);
        SecurityContextHolder.setContext(context);

        // 다음 /api/auth/me 요청에서도 같은 세션 쿠키로 회원을 찾을 수 있게 저장.
        securityContextRepository.saveContext(context, request, response);
    }

    @GetMapping("/me")
    public AuthMeResponse me(Principal principal) {
        return authService.me(principal);
    }

    @GetMapping("/csrf")
    public CsrfToken csrf(CsrfToken token) {
        return token;
    }
}
