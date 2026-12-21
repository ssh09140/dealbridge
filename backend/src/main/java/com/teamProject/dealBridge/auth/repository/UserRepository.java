package com.teamProject.dealBridge.auth.repository;

import com.teamProject.dealBridge.auth.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

/** 담당 A | 초기 파일 뼈대. 기능 로직과 DTO 필드는 미구현입니다. */
public interface UserRepository extends JpaRepository<User, Long> {
    // TODO(A): add methods only when business rules are implemented.
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
}
