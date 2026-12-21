package com.teamProject.dealBridge.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.teamProject.dealBridge.common.dto.ErrorResponse;
import com.teamProject.dealBridge.common.exception.ErrorCode;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.session.ChangeSessionIdAuthenticationStrategy;
import org.springframework.security.web.authentication.session.CompositeSessionAuthenticationStrategy;
import org.springframework.security.web.authentication.session.SessionAuthenticationStrategy;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CsrfAuthenticationStrategy;
import org.springframework.security.web.csrf.CsrfTokenRepository;
import org.springframework.security.web.csrf.HttpSessionCsrfTokenRepository;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.List;

/** 담당 A | 로그인 인증과 세션 관리에 필요한 빈을 등록 */
@Configuration
public class SecurityConfig {
    // TODO(A): implement after team confirms shared authentication contract.
    // 비밀번호를 해시하고 비교하는 역할
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    // 로그인 검증 요청을 받아 인증 결과를 돌려주는 역할
    @Bean
    public AuthenticationManager authenticationManager(
            UserDetailsService userDetailsService,
            PasswordEncoder passwordEncoder
    ) {
        // 로그인할 때 회원 정보를 조회할 서비스로 CustomUserDetailsService를 연결
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider(userDetailsService);
        // 조회한 회원의 비밀번호 해시와 입력한 비밀번호를 비교할 때 BCrypt를 사용하도록 설정
        provider.setPasswordEncoder(passwordEncoder);
        // 로그인 요청이 들어오면 이 provider에 검증을 맡기는 AuthenticationManager를 반환
        return new ProviderManager(provider);
    }

    @Bean
    public CsrfTokenRepository csrfTokenRepository() {
        return new HttpSessionCsrfTokenRepository();
    }

    @Bean
    public SessionAuthenticationStrategy sessionAuthenticationStrategy(CsrfTokenRepository csrfTokenRepository) {
        return new CompositeSessionAuthenticationStrategy(List.of(new ChangeSessionIdAuthenticationStrategy(), new CsrfAuthenticationStrategy(csrfTokenRepository)));
    }

    // 로그인한 회원의 인증 정보가 담긴 SecurityContext 를 HTTP 세션에 저장하고, 다음 요청에서 다시 읽을 수 있게 하는 역할
    @Bean
    public SecurityContextRepository securityContextRepository() {
        return new HttpSessionSecurityContextRepository();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http, SecurityContextRepository securityContextRepository, CsrfTokenRepository csrfTokenRepository, ObjectMapper objectMapper) throws Exception {
        // POST 요청의 토큰을 검사할 때 위에서 등록한 세션 저장소를 사용
        http.csrf(csrf -> csrf.csrfTokenRepository(csrfTokenRepository));

        // 컨트롤러가 로그인 정보를 저장한 곳에서 다음 요청의 인증 정보도 읽도록
        // 앞에서 등록한 HttpSessionSecurityContextRepository 빈을 연결
        http.securityContext(context ->
                context.securityContextRepository(securityContextRepository)
        );

        // 요청의 HTTP 메서드와 경로에 따라 로그인 필요 여부를 정함
        http.authorizeHttpRequests(auth -> auth
                // 회원가입과 로그인 요청은 비로그인 사용자도 보낼 수 있음
                .requestMatchers(HttpMethod.POST,
                        "/api/auth/signup",
                        "/api/auth/login",
                        "/api/items"
                ).permitAll()
                // 추가: 표준 품목 수정
                .requestMatchers(HttpMethod.PUT,
                        "/api/items/{id:[0-9]+}"
                ).permitAll()

                // 추가: 표준 품목 삭제
                .requestMatchers(HttpMethod.DELETE,
                        "/api/items/{id:[0-9]+}"
                ).permitAll()

                // 가입 폼 선택지와 업체 검색 목록만 공개한다.
                // 업체 상세 GET /api/businesses/{id}는 로그인 필수.
                .requestMatchers(HttpMethod.GET,
                        "/api/auth/csrf",
                        "/api/categories",
                        "/api/items",
                        "/api/regions",
                        "/api/businesses",
                        "/api/businesses/recent",

                        // 담당 C | 업체 평가 및 댓글 공개 조회
                        "/api/businesses/{id:[0-9]+}/reviews",
                        "/api/businesses/{id:[0-9]+}/reviews/summary",
                        "/api/businesses/{id:[0-9]+}/reviews/{reviewId:[0-9]+}/comments"
                ).permitAll()

                // 위에 명시한 경로 외에는 로그인이 필요
                // 예: /api/auth/me, /api/businesses/me, /api/businesses/1/contact
                .anyRequest().authenticated()
        );

        // React가 요청했을 때 로그인 페이지로 이동하는 대신 HTTP 상태를 받도록 합니다.
        http.exceptionHandling(errors -> errors
                // 로그인하지 않은 사용자가 보호된 API를 호출했을 때
                .authenticationEntryPoint((request, response, exception) ->
                        writeSecurityError(
                                response, objectMapper,
                                HttpStatus.UNAUTHORIZED, ErrorCode.UNAUTHORIZED,
                                "로그인이 필요합니다."
                        )
                )
                // 권한이 부족하거나 CSRF 토큰 검증에 실패했을 때
                .accessDeniedHandler((request, response, exception) ->
                        writeSecurityError(
                                response, objectMapper,
                                HttpStatus.FORBIDDEN, ErrorCode.FORBIDDEN,
                                "요청이 거부되었습니다."
                        )
                )
        );

        // POST /api/auth/logout은 Spring Security가 직접 처리합니다.
        // 세션을 무효화하고 성공하면 본문 없이 204를 반환합니다.
        http.logout(logout -> logout
                .logoutUrl("/api/auth/logout")
                .invalidateHttpSession(true)
                .logoutSuccessHandler((request, response, authentication) ->
                        response.setStatus(HttpServletResponse.SC_NO_CONTENT))
        );

        // 지금까지 설정한 규칙으로 필터 체인을 만들어 빈으로 반환합니다.
        return http.build();
    }

    private void writeSecurityError(
            HttpServletResponse response,
            ObjectMapper objectMapper,
            HttpStatus status,
            ErrorCode code,
            String message
    ) throws IOException {
        // 보안 필터에서 응답을 끝내므로 상태 코드와 JSON 본문을 여기서 직접 작성한다.
        response.setStatus(status.value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());

        // 기존 GlobalExceptionHandler와 동일한 ErrorResponse 형식을 사용한다.
        ErrorResponse body = new ErrorResponse(code.name(), message);
        objectMapper.writeValue(response.getOutputStream(), body);
    }
}
