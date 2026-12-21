package com.teamProject.dealBridge.chat.service;

import com.teamProject.dealBridge.business.entity.Business;
import com.teamProject.dealBridge.business.service.BusinessBlockService;
import com.teamProject.dealBridge.chat.dto.ChatMessageResponse;
import com.teamProject.dealBridge.chat.entity.ChatAttachment;
import com.teamProject.dealBridge.chat.entity.ChatMessage;
import com.teamProject.dealBridge.chat.entity.ChatRoom;
import com.teamProject.dealBridge.chat.event.ChatMessageSavedEvent;
import com.teamProject.dealBridge.chat.repository.ChatAttachmentRepository;
import com.teamProject.dealBridge.chat.repository.ChatMessageRepository;
import com.teamProject.dealBridge.chat.repository.ChatRoomRepository;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Set;

/** 담당 B | 채팅 첨부파일 전송, 다운로드 및 미리보기 관리 */
@Service
public class ChatAttachmentService {

    // 브라우저에서 미리보기를 허용할 파일 형식
    private static final Set<String> PREVIEW_TYPES = Set.of(
            "image/jpeg",
            "image/png",
            "image/gif",
            "image/webp",
            "video/mp4",
            "video/webm",
            "video/quicktime",
            "application/pdf"
    );


    // DI
    private final ChatRoomRepository roomRepository;
    private final ChatMessageRepository messageRepository;
    private final ChatAttachmentRepository attachmentRepository;
    private final ChatFileStorageService storage;
    private final ApplicationEventPublisher publisher;
    private final BusinessBlockService businessBlockService;


    public ChatAttachmentService(ChatRoomRepository roomRepository,
                                 ChatMessageRepository messageRepository,
                                 ChatAttachmentRepository attachmentRepository,
                                 ChatFileStorageService storage,
                                 ApplicationEventPublisher publisher,
                                 BusinessBlockService businessBlockService) {

        this.roomRepository = roomRepository;
        this.messageRepository = messageRepository;
        this.attachmentRepository = attachmentRepository;
        this.storage = storage;
        this.publisher = publisher;
        this.businessBlockService = businessBlockService;
    }


    // 다운로드 및 미리보기 시 Controller에 전달할 파일 정보
    public record AttachmentFile(
            Resource resource,
            String originalName,
            String contentType,
            long fileSize
    ) {}


    // 첨부파일이 포함된 채팅 메시지 전송
    @Transactional
    public ChatMessageResponse sendAttachments(Long myBusinessId,
                                               Long roomId,
                                               String content,
                                               List<MultipartFile> files) {

        // 채팅방 조회
        ChatRoom room = roomRepository.findById(roomId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "채팅방을 찾을 수 없습니다."
                ));

        // 채팅방 참여 여부 확인 및 발신 업체 조회
        Business sender = requireParticipant(room, myBusinessId);

        // storage.storeFiles(files)가 실행되기 전에 거절해야 서버에 파일이 남지 않는다.
        businessBlockService.checkChatAllowed(
                room.getBusinessLow().getId(),
                room.getBusinessHigh().getId()
        );

        // 메시지 최대 길이 검증
        if (content != null && content.length() > 2000) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "메시지는 최대 2,000자까지 입력할 수 있습니다."
            );
        }

        // 파일만 전송하는 경우 메시지 내용은 null로 저장
        String text = content == null || content.isBlank()
                ? null
                : content.strip();

        // 채팅 메시지 객체 생성
        ChatMessage message = new ChatMessage(room, sender, text);

        // 실제 파일 검증 및 로컬 서버 저장
        List<ChatFileStorageService.StoredFile> storedFiles =
                storage.storeFiles(files);

        // 저장된 첨부파일 정보를 메시지에 연결
        for (ChatFileStorageService.StoredFile file : storedFiles) {

            message.addAttachment(
                    file.originalName(),
                    file.storedName(),
                    file.filePath(),
                    file.contentType(),
                    file.fileSize()
            );
        }

        // 채팅 메시지 및 첨부파일 정보 DB 저장
        ChatMessage saved = messageRepository.saveAndFlush(message);

        // 응답 DTO 변환
        ChatMessageResponse response = ChatMessageResponse.from(saved);

        // 채팅방에 참여한 두 회원의 이메일 조회
        String lowUserEmail = room.getBusinessLow().getUser().getEmail();
        String highUserEmail = room.getBusinessHigh().getUser().getEmail();

        // 실시간 채팅 전송을 위한 이벤트 생성
        ChatMessageSavedEvent event = new ChatMessageSavedEvent(
                response,
                lowUserEmail,
                highUserEmail
        );

        // 이벤트 발행 (DB 커밋 이후 WebSocket 전송)
        publisher.publishEvent(event);

        return response;
    }


    // 첨부파일 다운로드
    @Transactional(readOnly = true)
    public AttachmentFile download(Long myBusinessId, Long attachmentId) {

        return loadAttachment(myBusinessId, attachmentId, false);
    }


    // 첨부파일 미리보기
    @Transactional(readOnly = true)
    public AttachmentFile preview(Long myBusinessId, Long attachmentId) {

        return loadAttachment(myBusinessId, attachmentId, true);
    }


    // 다운로드 및 미리보기 공통 파일 조회
    private AttachmentFile loadAttachment(Long myBusinessId,
                                          Long attachmentId,
                                          boolean preview) {

        // 첨부파일 DB 정보 조회
        ChatAttachment attachment = attachmentRepository.findById(attachmentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "첨부파일을 찾을 수 없습니다."
                ));

        // 첨부파일이 속한 채팅방 조회
        ChatRoom room = attachment.getMessage().getRoom();

        // 현재 로그인한 업체의 접근 권한 검증
        requireParticipant(room, myBusinessId);

        // 미리보기가 지원되지 않는 파일 형식 검증
        if (preview && !PREVIEW_TYPES.contains(attachment.getContentType())) {

            throw new ResponseStatusException(
                    HttpStatus.UNSUPPORTED_MEDIA_TYPE,
                    "미리보기를 지원하지 않는 파일 형식입니다."
            );
        }

        // 서버에 저장된 실제 파일 조회
        Resource resource = storage.loadFile(attachment.getFilePath());

        // Controller에 전달할 파일 정보 반환
        return new AttachmentFile(
                resource,
                attachment.getOriginalName(),
                attachment.getContentType(),
                attachment.getFileSize()
        );
    }


    // 채팅방 참여 여부 확인 및 로그인한 업체 반환
    private Business requireParticipant(ChatRoom room, Long myBusinessId) {

        if (room.getBusinessLow().getId().equals(myBusinessId)) {

            return room.getBusinessLow();

        } else if (room.getBusinessHigh().getId().equals(myBusinessId)) {

            return room.getBusinessHigh();
        }

        throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "이 채팅방의 참여자가 아닙니다."
        );
    }
}