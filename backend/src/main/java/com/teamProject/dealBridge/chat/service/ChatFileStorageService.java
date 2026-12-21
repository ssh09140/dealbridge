package com.teamProject.dealBridge.chat.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.util.unit.DataSize;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import java.util.logging.Level;
import java.util.logging.Logger;
import java.util.regex.Pattern;
import java.util.zip.ZipException;
import java.util.zip.ZipFile;

import static java.util.Map.entry;

/** 담당 B | 채팅 첨부파일 저장, 조회, 삭제 및 유효성 검증 */
@Service
public class ChatFileStorageService {

    private static final Logger log =
            Logger.getLogger(ChatFileStorageService.class.getName());

    // 1MB를 Byte 단위로 변환
    private static final long MB = 1024L * 1024;

    // 첨부파일 저장 경로
    private final Path uploadDir;

    // 최대 첨부파일 개수
    private final int maxCount;

    // 첨부파일 전체 최대 용량
    private final long maxTotalSize;

    // 개별 파일 최대 용량
    private final long maxFileSize;


    // UUID 기반 저장 파일명 형식 검증
    private static final Pattern STORED_NAME = Pattern.compile(
            "[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}[.][a-z0-9]{2,5}"
    );


    // 업로드 허용 확장자 및 MIME 타입
    private static final Map<String, String> TYPES = Map.ofEntries(

            // 이미지
            entry("jpg", "image/jpeg"),
            entry("jpeg", "image/jpeg"),
            entry("png", "image/png"),
            entry("gif", "image/gif"),
            entry("webp", "image/webp"),

            // 동영상
            entry("mp4", "video/mp4"),
            entry("mov", "video/quicktime"),
            entry("webm", "video/webm"),

            // 일반 문서
            entry("pdf", "application/pdf"),
            entry("txt", "text/plain"),
            entry("csv", "text/csv"),

            // 한글
            entry("hwp", "application/x-hwp"),
            entry("hwpx", "application/vnd.hancom.hwpx"),

            // MS Office
            entry("doc", "application/msword"),
            entry("xls", "application/vnd.ms-excel"),
            entry("ppt", "application/vnd.ms-powerpoint"),

            entry("docx",
                    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"),

            entry("xlsx",
                    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"),

            entry("pptx",
                    "application/vnd.openxmlformats-officedocument.presentationml.presentation"),

            // CAD 도면
            entry("dwg", "image/vnd.dwg"),
            entry("dxf", "image/vnd.dxf"),

            // 압축파일
            entry("zip", "application/zip")
    );


    // application.properties 설정값 주입
    public ChatFileStorageService(
            @Value("${chat.file.upload-dir}") String uploadDir,
            @Value("${chat.file.max-count}") int maxCount,
            @Value("${chat.file.max-total-size}") DataSize maxTotalSize,
            @Value("${spring.servlet.multipart.max-file-size}") DataSize maxFileSize
    ) {
        this.uploadDir = Path.of(uploadDir).toAbsolutePath().normalize();
        this.maxCount = maxCount;
        this.maxTotalSize = maxTotalSize.toBytes();
        this.maxFileSize = maxFileSize.toBytes();

        // 잘못된 파일 저장 설정 확인
        if (uploadDir.isBlank()
                || maxCount < 1
                || this.maxTotalSize < 1
                || this.maxFileSize < 1) {

            throw new IllegalArgumentException(
                    "첨부파일 저장 설정을 확인해 주세요."
            );
        }
    }


    // 실제 파일 저장 후 DB에 전달할 정보를 담는 내부 record
    public record StoredFile(
            String originalName,
            String storedName,
            String filePath,
            String contentType,
            long fileSize
    ) {}


    // 여러 첨부파일 검증 및 저장
    public List<StoredFile> storeFiles(List<MultipartFile> files) {

        // 파일 개수 검증
        if (files == null || files.isEmpty() || files.size() > maxCount) {
            throw invalid(
                    "파일은 1개부터 " + maxCount + "개까지 첨부할 수 있습니다."
            );
        }

        // 저장 실패 시 삭제할 실제 파일 경로 목록
        List<Path> created = new ArrayList<>();

        // 저장 완료된 파일 정보 목록
        List<StoredFile> result = new ArrayList<>();

        // 현재까지 저장한 파일의 전체 용량
        long total = 0;

        try {

            // 저장 폴더가 없으면 자동 생성
            Files.createDirectories(uploadDir);

            if (Files.isSymbolicLink(uploadDir)) {
                throw new IOException("잘못된 파일 저장 경로입니다.");
            }

            // 첨부파일을 하나씩 검사하고 저장
            for (MultipartFile file : files) {

                // 빈 파일 검증
                if (file == null || file.isEmpty()) {
                    throw invalid("빈 파일은 첨부할 수 없습니다.");
                }

                // 원본 파일명 가져오기
                String original = file.getOriginalFilename();

                // 파일명 유효성 검증
                if (original == null
                        || original.isBlank()
                        || original.length() > 255
                        || original.contains("/")
                        || original.contains("\\")
                        || original.codePoints().anyMatch(Character::isISOControl)) {

                    throw invalid("파일 이름을 확인해 주세요.");
                }

                // 파일 확장자 추출
                int dot = original.lastIndexOf('.');

                if (dot <= 0) {
                    throw invalid("파일 확장자가 필요합니다.");
                }

                String ext = original.substring(dot + 1)
                        .toLowerCase(Locale.ROOT);

                // 허용된 확장자인지 확인
                String type = TYPES.get(ext);

                if (type == null) {
                    throw invalid("허용되지 않은 파일 확장자입니다.");
                }

                // 개별 파일 및 전체 첨부 용량 제한 계산
                long limit = Math.min(
                        Math.min(maxFileSize, typeLimit(ext)),
                        maxTotalSize - total
                );

                if (file.getSize() > limit) {
                    throw tooLarge();
                }

                // 파일명 중복 방지를 위한 UUID 생성
                String stored = UUID.randomUUID() + "." + ext;

                // 실제 저장 경로 생성
                Path target = resolve(stored);

                long size = 0;

                // 실제 파일 저장
                try (OutputStream out = Files.newOutputStream(
                        target, StandardOpenOption.CREATE_NEW)) {

                    created.add(target);

                    try (InputStream in = file.getInputStream()) {

                        byte[] buffer = new byte[8192];
                        int n;

                        while ((n = in.read(buffer)) != -1) {

                            if (n > limit - size) {
                                throw tooLarge();
                            }

                            out.write(buffer, 0, n);
                            size += n;
                        }
                    }
                }

                // 실제 저장된 파일 용량 확인
                if (size == 0 || size != file.getSize()) {
                    throw invalid("파일 전송이 완료되지 않았습니다.");
                }

                // 확장자와 실제 파일 형식 비교
                if (!matchesFormat(target, ext)) {
                    throw invalid("파일 내용과 확장자를 확인해 주세요.");
                }

                total += size;

                // 저장한 파일 정보를 리스트에 추가
                result.add(new StoredFile(
                        original,
                        stored,
                        stored,
                        type,
                        size
                ));
            }

            // DB 트랜잭션이 롤백되면 저장된 실제 파일도 삭제
            if (TransactionSynchronizationManager.isActualTransactionActive()
                    && TransactionSynchronizationManager.isSynchronizationActive()) {

                TransactionSynchronizationManager.registerSynchronization(
                        new TransactionSynchronization() {

                            @Override
                            public void afterCompletion(int status) {

                                if (status == STATUS_ROLLED_BACK) {
                                    cleanup(created);
                                }

                                if (status == STATUS_UNKNOWN) {
                                    log.warning("DB 저장 상태 확인 필요: " + created);
                                }
                            }
                        }
                );
            }

            // 저장된 전체 파일 정보 반환
            return List.copyOf(result);

        } catch (IOException e) {

            // 저장 중 오류가 발생하면 이미 저장된 파일 삭제
            cleanup(created);

            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "파일 저장에 실패했습니다.",
                    e
            );

        } catch (RuntimeException e) {

            // 유효성 검증 실패 시에도 저장된 파일 삭제
            cleanup(created);
            throw e;
        }
    }


    // 파일 형식별 최대 용량 설정
    private long typeLimit(String ext) {

        return switch (ext) {

            // 이미지 최대 10MB
            case "jpg", "jpeg", "png", "gif", "webp" -> 10 * MB;

            // 동영상, 설계도, 압축파일 최대 100MB
            case "mp4", "mov", "webm", "dwg", "dxf", "zip" -> maxFileSize;

            // 일반 문서 최대 30MB
            default -> 30 * MB;
        };
    }


    // 다운로드 및 미리보기를 위한 실제 파일 조회
    public Resource loadFile(String filePath) {

        Path path = resolve(filePath);

        // 파일 존재 여부 및 읽기 가능 여부 확인
        if (!Files.isRegularFile(path, LinkOption.NOFOLLOW_LINKS)
                || !Files.isReadable(path)) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "파일을 찾을 수 없습니다."
            );
        }

        return new FileSystemResource(path);
    }


    // 실제 저장된 파일 삭제
    public void deleteFile(String filePath) {

        try {

            Files.deleteIfExists(resolve(filePath));

        } catch (IOException e) {

            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "파일 삭제에 실패했습니다.",
                    e
            );
        }
    }


    // 파일 저장 경로 검증
    private Path resolve(String filePath) {

        // 서버에서 생성한 UUID 형식의 파일명만 허용
        if (filePath == null
                || !STORED_NAME.matcher(filePath).matches()
                || Files.isSymbolicLink(uploadDir)) {

            throw invalid("잘못된 첨부파일 경로입니다.");
        }

        return uploadDir.resolve(filePath);
    }


    // 파일 저장 실패 또는 DB 롤백 시 파일 일괄 삭제
    private void cleanup(List<Path> files) {

        for (Path path : files) {

            try {

                Files.deleteIfExists(path);

            } catch (IOException | SecurityException e) {

                log.log(
                        Level.WARNING,
                        "첨부파일 정리 실패: " + path,
                        e
                );
            }
        }
    }


    // 파일의 기본 헤더 정보와 확장자가 일치하는지 확인
    private boolean matchesFormat(Path path, String ext) throws IOException {

        byte[] bytes;

        // 파일 앞부분의 데이터 읽기
        try (InputStream in = Files.newInputStream(path)) {
            bytes = in.readNBytes(4096);
        }

        String header = new String(bytes, StandardCharsets.ISO_8859_1);

        String hex = HexFormat.of().formatHex(
                bytes, 0, Math.min(16, bytes.length)
        );

        return switch (ext) {

            // 이미지 형식 검증
            case "jpg", "jpeg" -> hex.startsWith("ffd8ff");

            case "png" -> hex.startsWith("89504e470d0a1a0a");

            case "gif" -> header.startsWith("GIF87a")
                    || header.startsWith("GIF89a");

            case "webp" -> header.startsWith("RIFF")
                    && header.startsWith("WEBP", 8);

            // PDF 형식 검증
            case "pdf" -> header.startsWith("%PDF-");

            // 동영상 형식 검증
            case "mp4" -> header.startsWith("ftyp", 4)
                    && header.substring(8)
                    .matches("(?s)(isom|iso[0-9a-z]{1}|mp4[12]|avc1|M4V |MSNV|dash).*");

            case "mov" -> header.startsWith("ftypqt  ", 4)
                    || header.startsWith("moov", 4)
                    || header.startsWith("mdat", 4);

            case "webm" -> hex.startsWith("1a45dfa3")
                    && header.contains("webm");

            // 기존 한글 및 MS Office 문서의 공통 형식 검증
            case "hwp", "doc", "xls", "ppt" ->
                    hex.startsWith("d0cf11e0a1b11ae1");

            // CAD 도면 형식 검증
            case "dwg" -> header.matches("(?s)AC[0-9]{4}.*");

            case "dxf" -> header.startsWith("AutoCAD Binary DXF")
                    || header.contains("SECTION") && !header.contains("\0");

            // 텍스트 파일 검증
            case "txt", "csv" -> isText(path);

            // 압축 기반 문서 검증
            case "zip", "docx", "xlsx", "pptx", "hwpx" ->
                    matchesArchive(path, ext);

            default -> false;
        };
    }


    // 텍스트 파일에 바이너리 제어 문자가 포함되어 있는지 검사
    private boolean isText(Path path) throws IOException {

        try (InputStream in = new BufferedInputStream(
                Files.newInputStream(path))) {

            int ch;

            while ((ch = in.read()) != -1) {

                if (ch < 32
                        && ch != 9
                        && ch != 10
                        && ch != 13
                        && ch != 12) {

                    return false;
                }
            }

            return true;
        }
    }


    // ZIP 및 압축 기반 문서의 내부 구조 검증
    private boolean matchesArchive(Path path, String ext) throws IOException {

        try (ZipFile zip = new ZipFile(path.toFile())) {

            // 일반 압축파일
            if (ext.equals("zip")) {
                return true;
            }

            // 한글 HWPX 문서
            if (ext.equals("hwpx")) {
                return zip.getEntry("Contents/content.hpf") != null
                        && zip.getEntry("Contents/section0.xml") != null;
            }

            // MS Office 문서 공통 항목 확인
            if (zip.getEntry("[Content_Types].xml") == null) {
                return false;
            }

            return switch (ext) {

                case "docx" ->
                        zip.getEntry("word/document.xml") != null;

                case "xlsx" ->
                        zip.getEntry("xl/workbook.xml") != null;

                case "pptx" ->
                        zip.getEntry("ppt/presentation.xml") != null;

                default -> false;
            };

        } catch (ZipException | IllegalArgumentException e) {
            return false;
        }
    }


    // 일반 첨부파일 검증 실패 예외
    private ResponseStatusException invalid(String message) {

        return new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                message
        );
    }


    // 파일 용량 초과 예외
    private ResponseStatusException tooLarge() {

        return new ResponseStatusException(
                HttpStatus.PAYLOAD_TOO_LARGE,
                "첨부파일 용량 제한을 초과했습니다."
        );
    }
}