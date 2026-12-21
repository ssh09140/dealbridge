package com.teamProject.dealBridge.business.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.teamProject.dealBridge.business.dto.BusinessSignupRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;

@Service
public class NtsBusinessVerificationService {

    private final RestClient client;
    private final String serviceKey;

    public NtsBusinessVerificationService(
            RestClient.Builder builder,
            @Value("${nts.service-key}") String serviceKey
    ) {
        // 국세청 응답이 지연돼도 가입 요청이 계속 대기하지 않도록 제한한다.
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(3000);
        factory.setReadTimeout(5000);

        this.client = builder
                .baseUrl("https://api.odcloud.kr/api/nts-businessman/v1")
                .requestFactory(factory)
                .build();
        this.serviceKey = serviceKey;
    }

    public void verify(BusinessSignupRequest business) {
        if (serviceKey == null || serviceKey.isBlank()) {
            throw verificationUnavailable();
        }

        // 국세청이 요구하는 필드명과 날짜 형식으로 변환한다.
        Map<String, String> businessInfo = Map.of(
                "b_no", business.businessNumber(),
                "p_nm", business.representativeName().trim(),
                "start_dt", business.openingDate().format(DateTimeFormatter.BASIC_ISO_DATE)
        );

        JsonNode response;
        try {
            // 한 업체만 확인하더라도 국세청은 businesses 배열로 받는다.
            response = client.post()
                    .uri("/validate?serviceKey={key}", serviceKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .accept(MediaType.APPLICATION_JSON)
                    .body(Map.of("businesses", List.of(businessInfo)))
                    .retrieve()
                    .body(JsonNode.class);
        } catch (RestClientException ex) {
            // 통신 장애나 인증키 오류를 사용자의 입력 오류와 구분한다.
            throw verificationUnavailable();
        }

        if (response == null || !"OK".equals(response.path("status_code").asText())) {
            throw verificationUnavailable();
        }

        JsonNode result = response.path("data").path(0);
        if (!business.businessNumber().equals(result.path("b_no").asText())) {
            throw verificationUnavailable();
        }

        // valid는 '번호·대표자명·개업일자가 국세청 정보와 일치하는가'를 나타낸다.
        String valid = result.path("valid").asText();
        if ("02".equals(valid)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "사업자등록번호, 대표자명, 개업일자가 일치하는지 확인해주세요.");
        }
        if (!"01".equals(valid)) {
            throw verificationUnavailable();
        }

        // 진위확인에 성공한 뒤, 같은 응답 안에서 영업 상태까지 확인한다.
        String status = result.path("status").path("b_stt_cd").asText();
        switch (status) {
            case "01" -> { return; } // 계속사업자이므로 가입을 진행한다.
            case "02" -> throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "휴업 중인 사업자는 가입할 수 없습니다.");
            case "03" -> throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "폐업한 사업자는 가입할 수 없습니다.");
            default -> throw verificationUnavailable();
        }
    }

    private ResponseStatusException verificationUnavailable() {
        return new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                "현재 국세청 사업자 정보를 확인할 수 없습니다. 잠시 후 다시 시도해주세요.");
    }
}