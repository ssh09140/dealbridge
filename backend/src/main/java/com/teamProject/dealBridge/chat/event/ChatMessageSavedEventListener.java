package com.teamProject.dealBridge.chat.event;


import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;


// DB에 저장된 채팅 메세지를 채팅방의 두 참여자에게 전달
@Component
public class ChatMessageSavedEventListener {

    // 사용자별 STOMP 메세지를 보낼 때 사용
    private final SimpMessagingTemplate simpMessagingTemplate;

    public ChatMessageSavedEventListener(SimpMessagingTemplate simpMessagingTemplate) {
        this.simpMessagingTemplate = simpMessagingTemplate;
    }


    // 메세지 저장이 커시된 뒤에만 실행, 저장이 롤백되면 전송하지 않음
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onMessageSaved(ChatMessageSavedEvent event) {
        // 업체 ID가 작은쪽 회원에게 전송. 로그인 이메일로 수신자 찾기
        simpMessagingTemplate.convertAndSendToUser(
                event.lowUserEmail(),
                "/queue/messages", // 프론트 구독 주소는 /user/queue/messages
                event.message() // 저장된 메세지 DTO
        );


        // 업체 ID가 큰 쪽 회원에게도 같은 메세지를 전송
        simpMessagingTemplate.convertAndSendToUser(
                event.highUserEmail(),
                "/queue/messages",
                event.message()
        );
    }
    
}
