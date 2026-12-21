package com.teamProject.dealBridge.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.Message;
import org.springframework.messaging.simp.SimpMessageType;
import org.springframework.security.authorization.AuthorizationManager;
import org.springframework.security.config.annotation.web.socket.EnableWebSocketSecurity;
import org.springframework.security.messaging.access.intercept.MessageMatcherDelegatingAuthorizationManager;

/** 담당 A | 초기 파일 뼈대. 기능 로직과 DTO 필드는 미구현입니다. */
@Configuration
@EnableWebSocketSecurity // 클라이언트가 보낸 STOMP 메세지에 Spring Security를 적용
public class WebSocketSecurityConfig {
    @Bean
    public AuthorizationManager<Message<?>> messageAuthorizationManager(MessageMatcherDelegatingAuthorizationManager.Builder messages) {
        messages
                // 연결 시작·종료, 구독 취소, 연결 유지 신호는 로그인한 사용자에게 허용한다.
                // 로그인 여부는 WebSocket 연결 시 전달된 HTTP 세션의 인증 정보로 판단한다.
                .simpTypeMatchers(
                        SimpMessageType.CONNECT,
                        SimpMessageType.DISCONNECT,
                        SimpMessageType.UNSUBSCRIBE,
                        SimpMessageType.HEARTBEAT
                ).authenticated()

                // 프론트가 채팅 내용을 보낼 수 있는 주소다.
                // STOMP의 SEND 명령은 Spring에서 MESSAGE 타입으로 처리된다.
                .simpMessageDestMatchers("/app/chat.send").authenticated()

                // 프론트가 자기 앞으로 도착하는 메시지를 받기 위해 구독하는 주소다.
                // Spring은 /user 경로를 현재 사용자에 맞는 목적지로 변환한다.
                .simpSubscribeDestMatchers("/user/queue/messages").authenticated()

                // 위에서 허용한 전송·구독 규칙에 해당하지 않는 요청은 거절한다.
                .anyMessage().denyAll();

        return messages.build();
    }
}
