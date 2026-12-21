package com.teamProject.dealBridge.chat.transport;

import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

@Configuration
@EnableWebSocketMessageBroker // WebSocket 연결 위에서 STOMP 메세지를 처리하도록 활성화
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        // 브라우저가 처음 WebSocket 연결을 맺을 주소를 등록한다.
        // 현재 Vite가 /ws-chat 요청을 Spring Boot의 8080 포트로 전달한다.
        registry.addEndpoint("/ws-chat");
    }

    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {
        // 프론트가 /app/chat.send로 보내면 Spring이 /app을 떼고
        // B 담당 컨트롤러의 @MessageMapping("/chat.send") 메서드를 찾는다.
        registry.setApplicationDestinationPrefixes("/app");

        // Spring 내장 브로커가 /queue로 시작하는 목적지의 메시지를
        // 해당 목적지를 구독 중인 클라이언트에게 전달한다.
        registry.enableSimpleBroker("/queue");

        // 프론트가 /user/queue/messages를 구독하면 Spring이
        // 현재 사용자 세션에 해당하는 /queue 목적지로 변환한다.
        registry.setUserDestinationPrefix("/user");
    }
}
