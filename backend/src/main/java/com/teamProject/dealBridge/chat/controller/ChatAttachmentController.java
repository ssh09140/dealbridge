package com.teamProject.dealBridge.chat.controller;

import com.teamProject.dealBridge.auth.service.AuthService;
import com.teamProject.dealBridge.chat.dto.ChatMessageResponse;
import com.teamProject.dealBridge.chat.service.ChatAttachmentService;
import com.teamProject.dealBridge.chat.service.ChatAttachmentService.AttachmentFile;
import org.springframework.core.io.Resource;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.charset.StandardCharsets;
import java.security.Principal;
import java.util.List;

/** 담당 B | 채팅 첨부파일 업로드, 다운로드 및 미리보기 API */
@RestController
@RequestMapping("/api/chat")
public class ChatAttachmentController {

    // DI
    private final ChatAttachmentService chatAttachmentService;
    private final AuthService authService;

    public ChatAttachmentController(ChatAttachmentService chatAttachmentService,
                                    AuthService authService) {
        this.chatAttachmentService = chatAttachmentService;
        this.authService = authService;
    }


    // 첨부파일 및 채팅 메시지 전송
    @PostMapping(
            value = "/rooms/{roomId}/attachments",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    @ResponseStatus(HttpStatus.CREATED)
    public ChatMessageResponse sendAttachments(
            Principal principal,
            @PathVariable Long roomId,
            @RequestParam(value = "content", required = false) String content,
            @RequestParam("files") List<MultipartFile> files) {

        // 로그인한 회원의 업체 ID 조회
        Long myBusinessId = authService.me(principal).businessId();

        // 첨부파일 및 메시지 저장
        return chatAttachmentService.sendAttachments(
                myBusinessId,
                roomId,
                content,
                files
        );
    }


    // 첨부파일 다운로드
    @GetMapping("/attachments/{attachmentId}")
    public ResponseEntity<Resource> download(
            Principal principal,
            @PathVariable Long attachmentId) {

        // 로그인한 회원의 업체 ID 조회
        Long myBusinessId = authService.me(principal).businessId();

        // 채팅방 참여 권한 확인 및 파일 조회
        AttachmentFile file = chatAttachmentService.download(
                myBusinessId,
                attachmentId
        );

        // 다운로드 방식으로 파일 반환
        return fileResponse(file, false);
    }


    // 이미지, 동영상, PDF 미리보기
    @GetMapping("/attachments/{attachmentId}/preview")
    public ResponseEntity<Resource> preview(
            Principal principal,
            @PathVariable Long attachmentId) {

        // 로그인한 회원의 업체 ID 조회
        Long myBusinessId = authService.me(principal).businessId();

        // 채팅방 참여 권한 및 미리보기 가능 여부 확인
        AttachmentFile file = chatAttachmentService.preview(
                myBusinessId,
                attachmentId
        );

        // 미리보기 방식으로 파일 반환
        return fileResponse(file, true);
    }


    // 다운로드 및 미리보기 공통 응답 처리
    private ResponseEntity<Resource> fileResponse(
            AttachmentFile file,
            boolean preview) {

        // 미리보기 또는 다운로드 방식 결정
        // UTF-8을 적용하여 한글 파일명 깨짐 방지
        ContentDisposition disposition = (
                preview
                        ? ContentDisposition.inline()
                        : ContentDisposition.attachment()
        )
                .filename(file.originalName(), StandardCharsets.UTF_8)
                .build();

        // 미리보기는 실제 MIME 타입 사용
        // 다운로드는 일반 바이너리 파일로 처리
        MediaType type = preview
                ? MediaType.parseMediaType(file.contentType())
                : MediaType.APPLICATION_OCTET_STREAM;

        return ResponseEntity.ok()
                .contentType(type)
                .cacheControl(CacheControl.noStore())
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        disposition.toString()
                )
                .header("X-Content-Type-Options", "nosniff")
                .body(file.resource());
    }
}