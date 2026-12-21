# DealBridge

**DealBridge는 필요한 품목과 납품 조건으로 거래처를 찾고, 1:1 채팅으로 규격과 일정을 협의하는 B2B 웹 서비스입니다.**

골판지 상자 제조사는 완제품을 판매하면서 원지를 구매합니다. DealBridge에서는 한 업체가 같은 계정으로 골판지 상자는 **공급 가능**, 원지는 **구매 희망**으로 등록하고 각각의 거래처를 찾을 수 있습니다.

4인 팀 프로젝트 · 2026.11 – 2026.12 · Java 17 · Spring Boot · React · MySQL

[데모 실행](#데모-실행) · [주요 기능](#주요-기능) · [구현 방식](#구현-방식) · [프로젝트 구조](#프로젝트-구조) · [팀 역할](#팀-역할) · [로컬 실행](#로컬-실행)

<details>
<summary>초기 홈 화면 시안 보기</summary>

![DealBridge 초기 홈 화면의 품목 검색창, 산업별 분류와 이용 가이드](docs/preview-home.jpg)

</details>

## 데모 실행

Node.js 22.12 이상과 npm이 있으면 예시 데이터로 거래처 검색을 체험할 수 있습니다. 명령어는 macOS·Linux 터미널 기준입니다.

```bash
git clone https://github.com/ssh09140/dealbridge.git
cd dealbridge
npm --prefix frontend ci
VITE_DEMO_MODE=true VITE_API_BASE_URL="" npm --prefix frontend run dev
```

1. [로컬 홈 화면](http://127.0.0.1:5173/)에서 **골판지 상자**를 검색합니다.
2. 거래 가능 지역을 **경기**, 거래 유형을 **구매 희망**, 납품 방식을 **정기 납품**으로 선택하면 **그린패키징**이 표시됩니다. 지역을 **부산**으로 바꾸면 이 업체는 결과에서 사라집니다.
3. 로그인 화면에서 **데모 계정으로 둘러보기**를 선택하면 마이페이지와 취급 품목 관리 화면도 확인할 수 있습니다.

데모는 개발 서버에서 동작하며 변경 내용을 브라우저 세션에 저장합니다. 국세청 검증, 실제 채팅 전송과 파일 공유, 평가, 신고·차단은 [서버 연동 환경](#로컬-실행)에서 확인할 수 있습니다.

## 주요 기능

| 기능 | 사용자가 할 수 있는 일 |
| --- | --- |
| 거래처 검색 | 품목명, 산업 분야, 거래 가능 지역, 공급·구매 유형, 납품 방식으로 후보 업체를 좁힙니다. 검색 조건과 페이지는 URL에 남습니다. |
| 기업 회원가입 | 사업자등록번호, 대표자명, 개업일자로 국세청 등록 정보와 영업 상태를 확인하고 업체를 등록합니다. |
| 업체·품목 관리 | 업체 소개와 연락처를 수정하고 품목별 거래 지역, 납품 방식, 공개 여부를 관리합니다. |
| 업체 비교 | 로그인 후 업체 상세에서 공개 품목, 연락처, 평가를 확인하고 관심 업체를 즐겨찾기에 저장합니다. |
| 1:1 채팅 | 규격서와 사진을 주고받고, 이전 대화와 읽지 않은 메시지 수를 확인합니다. |
| 업체 평가와 신고 | 서로 메시지를 주고받은 업체에 별점과 후기를 남깁니다. 부적절한 연락은 신고하거나 차단할 수 있습니다. |

## 구현 방식

### 한 품목이 모든 검색 조건을 만족해야 합니다

한 업체가 경기에는 일회 납품만 하고 서울에는 정기 납품을 한다고 가정합니다. 이 업체를 ‘경기 정기 납품’ 결과에 표시하면 구매자는 실제로 주문할 수 없는 조건을 보게 됩니다.

[검색 서비스](backend/src/main/java/com/teamProject/dealBridge/search/service/BusinessSearchService.java)는 공개된 거래 품목 한 건에 모든 조건을 적용합니다. 지역을 지정하면 전국 거래가 가능한 품목도 포함합니다. 일치한 품목을 찾은 뒤 업체 ID의 중복을 제거하고 업체 단위로 페이지를 나눕니다.

### 사업자 확인과 로그인

- **가입** · 국세청 `/validate` 응답에서 입력 정보의 일치 여부와 계속사업 상태를 확인합니다. 대표자명과 개업일자는 검증에만 사용합니다. 검증을 통과하면 회원과 업체를 한 트랜잭션에서 저장합니다.
- **인증** · Spring Security가 BCrypt로 비밀번호를 검증합니다. 로그인에 성공하면 기존 세션 ID를 교체하고 인증 정보를 세션에 저장합니다. React는 `GET /api/auth/me`로 회원과 업체 정보를 복원합니다.
- **요청 보호** · HTTP 상태 변경 요청과 STOMP 연결 요청에 CSRF 토큰을 전달합니다. 서버는 로그인 세션에서 요청한 업체의 ID를 확인합니다.

[회원가입 서비스](backend/src/main/java/com/teamProject/dealBridge/auth/service/AuthService.java) · [국세청 연동](backend/src/main/java/com/teamProject/dealBridge/business/service/NtsBusinessVerificationService.java) · [HTTP 보안 설정](backend/src/main/java/com/teamProject/dealBridge/security/SecurityConfig.java)

### 채팅 메시지는 DB 저장이 확정된 뒤 전달합니다

```mermaid
sequenceDiagram
    participant A as 발신 업체
    participant S as Spring Boot
    participant DB as MySQL
    participant B as 수신 업체
    A->>S: 방 번호와 메시지 전송
    S->>S: 세션에서 발신 업체 확인
    S->>DB: 방 참여 여부와 양방향 차단 상태 조회
    DB-->>S: 조회 결과
    alt 참여 중이고 양쪽 모두 차단하지 않은 경우
        S->>DB: 메시지 저장
        DB-->>S: 트랜잭션 커밋 완료
        S-->>A: 발신자 개인 큐에 전달
        S-->>B: 수신자 개인 큐에 전달
    else 미참여 또는 차단 상태
        S->>S: 저장과 발송 중단
    end
```

클라이언트는 `/ws-chat`에 접속해 `/app/chat.send`로 전송하고 `/user/queue/messages`를 구독합니다. 서버는 `AFTER_COMMIT` 시점에 두 사용자의 개인 큐로 메시지를 보냅니다. 대화 이력 조회와 첨부파일 업로드는 HTTP로 처리합니다.

[STOMP 클라이언트](frontend/src/features/chat/transport/stompTransport.js) · [메시지 권한](backend/src/main/java/com/teamProject/dealBridge/security/WebSocketSecurityConfig.java) · [메시지 저장](backend/src/main/java/com/teamProject/dealBridge/chat/service/ChatMessageService.java) · [커밋 후 전송](backend/src/main/java/com/teamProject/dealBridge/chat/event/ChatMessageSavedEventListener.java)

## 프로젝트 구조

[backend/](backend/)는 Java 17, Spring Boot 3.5.16, Spring Security, Spring Data JPA, MySQL을 사용합니다. [frontend/](frontend/)는 React 19, React Router 7, Vite 7, STOMP.js로 구성했습니다. 화면 시안은 [docs/](docs/)에 있습니다.

### 기능별 코드 위치

백엔드는 [Java 패키지](backend/src/main/java/com/teamProject/dealBridge/) 안에서 기능별로 컨트롤러, 서비스, 저장소를 나눕니다. 프론트엔드는 [features](frontend/src/features/) 아래에 각 기능의 화면과 API 호출을 모았습니다.

| 기능 | 백엔드 패키지 | 프론트엔드 폴더 |
| --- | --- | --- |
| 회원가입·로그인·접근 제어 | [auth](backend/src/main/java/com/teamProject/dealBridge/auth/) · [security](backend/src/main/java/com/teamProject/dealBridge/security/) | [auth](frontend/src/features/auth/) |
| 업체 정보·평가·신고·차단 | [business](backend/src/main/java/com/teamProject/dealBridge/business/) | [business](frontend/src/features/business/) |
| 표준 품목·거래 지역·품목 등록 | [catalog](backend/src/main/java/com/teamProject/dealBridge/catalog/) · [listing](backend/src/main/java/com/teamProject/dealBridge/listing/) | [listings](frontend/src/features/listings/) |
| 거래처 검색 | [search](backend/src/main/java/com/teamProject/dealBridge/search/) | [search](frontend/src/features/search/) |
| 관심 업체 저장 | [favorite](backend/src/main/java/com/teamProject/dealBridge/favorite/) | [favorites](frontend/src/features/favorites/) |
| 채팅방·메시지·첨부파일 | [chat](backend/src/main/java/com/teamProject/dealBridge/chat/) | [chat](frontend/src/features/chat/) |

### 공통 코드

- [backend의 common](backend/src/main/java/com/teamProject/dealBridge/common/)에서 입력 검증과 서비스 예외를 공통 오류 응답으로 변환합니다.
- [frontend의 app](frontend/src/app/)에서 라우팅, HTTP 요청, 로그인과 채팅 상태를 관리합니다.
- [shared](frontend/src/shared/)에는 공통 UI와 입력 검증 함수가, [mocks](frontend/src/mocks/)에는 데모 데이터와 브라우저 세션 저장 로직이 있습니다.

## 팀 역할

| 담당 | 주요 구현 |
| --- | --- |
| 송상혁 | 회원가입·로그인, Spring Security, WebSocket 연결·권한 설정, 국세청 API 연동, 공통 예외 처리, 업체 신고·차단, 신규 업체 조회 API |
| 황선우 | 업체 프로필·상세·연락처, 마이페이지, 채팅방과 메시지, 첨부파일, 읽음 처리 |
| 최정환 | 산업 카테고리·표준 품목·지역, 거래 품목 등록과 관리, 업체 평가와 댓글 |
| 유승찬 | 메인 화면, 거래처 검색과 필터, 업체별 결과와 페이지 처리, 즐겨찾기 |

## 로컬 실행

실제 서버를 연결하려면 **JDK 17, MySQL 8, Node.js 22.12 이상**을 준비합니다. Gradle은 저장소에 포함된 Wrapper를 사용합니다. 아래 터미널 명령은 저장소 루트에서 시작합니다. 데모 서버를 실행 중이라면 먼저 `Ctrl+C`로 종료합니다.

### 1. 데이터베이스 생성

MySQL에서 실행합니다. 애플리케이션 계정에는 아래 스키마에 테이블을 생성하고 데이터를 읽고 쓸 권한이 필요합니다.

```sql
CREATE DATABASE IF NOT EXISTS dealbridge
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. 백엔드 설정과 실행

다음 명령으로 설정 폴더를 준비하고 `backend/src/main/resources/application.properties`를 생성합니다. 이 파일은 Git에서 제외됩니다.

```bash
mkdir -p backend/src/main/resources
```

```properties
spring.application.name=dealBridge
spring.datasource.url=jdbc:mysql://localhost:3306/dealbridge?serverTimezone=Asia/Seoul&characterEncoding=UTF-8
spring.datasource.username=${DB_USERNAME}
spring.datasource.password=${DB_PASSWORD}
spring.jpa.hibernate.ddl-auto=update
spring.jpa.open-in-view=false

server.servlet.session.cookie.http-only=true
server.servlet.session.cookie.same-site=lax
server.servlet.session.cookie.secure=${COOKIE_SECURE:false}
server.error.include-message=never

nts.service-key=${NTS_SERVICE_KEY:}
spring.servlet.multipart.max-file-size=100MB
spring.servlet.multipart.max-request-size=110MB
chat.file.upload-dir=${CHAT_UPLOAD_DIR:./uploads/chat}
chat.file.max-count=5
chat.file.max-total-size=100MB
```

Spring Boot를 실행할 터미널이나 IDE 실행 구성에서 환경변수를 설정합니다.

| 환경변수 | 용도 |
| --- | --- |
| `DB_USERNAME`, `DB_PASSWORD` | 로컬 MySQL 계정과 비밀번호 |
| `NTS_SERVICE_KEY` | 공공데이터포털에서 발급받은 국세청 사업자등록정보 진위확인 서비스 키. 위 설정에서 생략하면 서버는 시작되지만 실제 회원가입 시 검증을 진행할 수 없습니다. |
| `CHAT_UPLOAD_DIR` | 첨부파일 저장 경로. 기본값은 백엔드 실행 디렉터리 아래 `uploads/chat`입니다. |

```bash
cd backend
sh gradlew bootRun
```

### 3. 첫 실행 후 기초 데이터 등록

처음 시작하면 JPA가 테이블을 만듭니다. 회원가입의 산업 분야와 소재지, 품목 등록 화면의 선택지를 채우려면 MySQL에서 다음 예시를 실행합니다.

```sql
USE dealbridge;

INSERT IGNORE INTO regions (code, name)
VALUES ('ALL', '전국'), ('SEOUL', '서울'), ('GYEONGGI', '경기');

INSERT IGNORE INTO categories (name) VALUES ('포장재');

INSERT IGNORE INTO items (category_id, name)
SELECT id, '골판지 상자' FROM categories WHERE name = '포장재';
```

[카테고리 조회](http://localhost:8080/api/categories)에서 `포장재`가 반환되면 기초 데이터가 연결된 상태입니다. 거래처 검색 결과는 가입한 업체가 거래 품목을 공개하면 나타납니다.

### 4. 프론트엔드 실행

새 터미널에서 실행합니다. 데모 실행 단계에서 의존성을 설치했다면 첫 줄은 생략할 수 있습니다.

```bash
npm --prefix frontend ci
VITE_DEMO_MODE=false VITE_API_BASE_URL="" npm --prefix frontend run dev
```

[http://127.0.0.1:5173](http://127.0.0.1:5173)에서 접속합니다. `VITE_API_BASE_URL`을 비워 두면 [Vite 개발 서버](frontend/vite.config.js)가 `/api`와 `/ws-chat` 요청을 Spring Boot의 8080 포트로 전달합니다.

## 테스트와 빌드

```bash
# HTTP 요청, 검색 필터, 메시지 병합 등 프론트엔드 테스트
npm --prefix frontend test

# React 배포 파일 생성
npm --prefix frontend run build

# Spring Boot 실행 JAR 생성
cd backend
sh gradlew bootJar
```
