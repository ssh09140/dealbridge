import { apiClient } from '../../../app/apiClient';

export const reviewApi = {

    // 업체 평가 목록 조회
    list: (businessId, sort = 'recent') =>
        apiClient(
            `/api/businesses/${businessId}/reviews?sort=${sort}`
        ),

    // 업체 평균 별점 및 평가 개수 조회
    summary: businessId =>
        apiClient(
            `/api/businesses/${businessId}/reviews/summary`
        ),

    // 현재 로그인한 업체의 평가 작성 가능 여부 조회
    eligibility: businessId =>
        apiClient(
            `/api/businesses/${businessId}/reviews/eligibility`
        ),

    // 업체 평가 등록
    create: (businessId, body) =>
        apiClient(
            `/api/businesses/${businessId}/reviews`,
            {
                method: 'POST',
                body,
            }
        ),

    // 업체 평가 수정
    update: (businessId, reviewId, body) =>
        apiClient(
            `/api/businesses/${businessId}/reviews/${reviewId}`,
            {
                method: 'PUT',
                body,
            }
        ),

    // 업체 평가 삭제
    remove: (businessId, reviewId) =>
        apiClient(
            `/api/businesses/${businessId}/reviews/${reviewId}`,
            {
                method: 'DELETE',
            }
        ),

    // 평가에 등록된 댓글 목록 조회
    comments: (businessId, reviewId) =>
        apiClient(
            `/api/businesses/${businessId}/reviews/${reviewId}/comments`
        ),

    // 댓글 등록
    createComment: (businessId, reviewId, body) =>
        apiClient(
            `/api/businesses/${businessId}/reviews/${reviewId}/comments`,
            {
                method: 'POST',
                body,
            }
        ),

    // 댓글 수정
    updateComment: (businessId, reviewId, commentId, body) =>
        apiClient(
            `/api/businesses/${businessId}/reviews/${reviewId}/comments/${commentId}`,
            {
                method: 'PUT',
                body,
            }
        ),

    // 댓글 삭제
    removeComment: (businessId, reviewId, commentId) =>
        apiClient(
            `/api/businesses/${businessId}/reviews/${reviewId}/comments/${commentId}`,
            {
                method: 'DELETE',
            }
        ),
};