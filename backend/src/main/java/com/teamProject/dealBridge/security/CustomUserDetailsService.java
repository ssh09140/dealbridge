package com.teamProject.dealBridge.security;

import com.teamProject.dealBridge.auth.entity.User;
import com.teamProject.dealBridge.auth.repository.UserRepository;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

/** 담당 A | 초기 파일 뼈대. 기능 로직과 DTO 필드는 미구현입니다. */
@Service
// Spring Security에서 사용할 회원 조회 기능을 제공하기 위해 UserDetailsService implements 함. UserDetailsService의 loadByUsername 메서드 구현
public class CustomUserDetailsService implements UserDetailsService {
    private final UserRepository userRepository;

    public CustomUserDetailsService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        User user = userRepository.findByEmail(username).orElseThrow(
                () -> new UsernameNotFoundException("회원을 찾을 수 없습니다.")
        );
        // user 정보를 Spring Security가 로그인 검증에 사용할 UserDetails 객체로 만드는 코드
        return org.springframework.security.core.userdetails.User.withUsername(user.getEmail()).password(user.getPasswordHash()).roles("USER").build();
    }
}
