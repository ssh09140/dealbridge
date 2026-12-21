package com.teamProject.dealBridge.auth.service;

import com.teamProject.dealBridge.auth.dto.AuthMeResponse;
import com.teamProject.dealBridge.auth.dto.LoginRequest;
import com.teamProject.dealBridge.auth.dto.SignupRequest;
import com.teamProject.dealBridge.auth.entity.User;
import com.teamProject.dealBridge.auth.repository.UserRepository;
import com.teamProject.dealBridge.business.entity.Business;
import com.teamProject.dealBridge.business.repository.BusinessRepository;
import com.teamProject.dealBridge.business.service.BusinessService;
import com.teamProject.dealBridge.business.service.NtsBusinessVerificationService;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.security.Principal;
import java.util.Locale;

/** 담당 A | 초기 파일 뼈대. 기능 로직과 DTO 필드는 미구현입니다. */
@Service
public class AuthService {
    // TODO(A): add domain logic and authorization checks.
    private final UserRepository userRepository;
    private final BusinessService businessService;
    private final PasswordEncoder encoder;
    private final AuthenticationManager authenticationManager;
    private final BusinessRepository businessRepository;
    private final NtsBusinessVerificationService ntsBusinessVerificationService;

    public AuthService(UserRepository userRepository, BusinessService businessService, PasswordEncoder encoder, AuthenticationManager authenticationManager, BusinessRepository businessRepository, NtsBusinessVerificationService ntsBusinessVerificationService) {
        this.userRepository = userRepository;
        this.businessService = businessService;
        this.encoder = encoder;
        this.authenticationManager = authenticationManager;
        this.businessRepository = businessRepository;
        this.ntsBusinessVerificationService = ntsBusinessVerificationService;
    }

    @Transactional
    public void signup(SignupRequest request) {
        String email = normalizeEmail(request.email());
        if(userRepository.existsByEmail(email)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "이미 가입된 이메일입니다."
            );
        }
        // 사업자등록번호·대표자명·개업일자의 진위와 계속사업 상태 확인
        ntsBusinessVerificationService.verify(request.business());

        // 정상 사업자만 계정·업체 정보를 한 트랜잭션으로 저장
        User user = userRepository.save(new User(email, encoder.encode(request.password())));
        businessService.createBusiness(user, request.business());
    }

    public Authentication login(LoginRequest request) {
        String email = normalizeEmail(request.email());
        UsernamePasswordAuthenticationToken token = UsernamePasswordAuthenticationToken.unauthenticated(email, request.password());
        return authenticationManager.authenticate(token);
    }

    @Transactional(readOnly = true)
    public AuthMeResponse me(Principal principal) {
        if(principal == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED, "로그인이 필요합니다."
            );
        }

        User user = userRepository.findByEmail(principal.getName()).orElseThrow(
                () -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "로그인이 필요합니다.")
        );

        Long businessId = businessService.getMyBusiness(user.getId()).id();

        return new AuthMeResponse(user.getId(), user.getEmail(), businessId);
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
