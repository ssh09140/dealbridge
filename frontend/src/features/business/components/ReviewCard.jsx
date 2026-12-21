import { useState } from 'react';
import { Star } from 'lucide-react';
import { reviewApi } from '../api/reviewApi';
import ReviewForm from './ReviewForm';
import ReviewComments from './ReviewComments';
import Button from '../../../shared/ui/Button';
import { useToast } from '../../../shared/ui/ToastProvider';

export default function ReviewCard({
                                       businessId,
                                       review,
                                       myBusinessId,
                                       onReviewChange
                                   }) {
    const [editing, setEditing] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    const toast = useToast();

    // 현재 로그인한 업체가 작성한 평가인지 확인
    const isOwner =
        myBusinessId != null &&
        Number(myBusinessId) ===
        Number(review.reviewerBusinessId);

    // 평가 수정 시작
    function startEdit() {
        setError('');
        setEditing(true);
    }

    // 평가 수정 취소
    function cancelEdit() {
        setEditing(false);
        setError('');
    }

    // 평가 수정 완료
    function handleEditSuccess() {
        setEditing(false);
        setError('');

        onReviewChange?.();
    }

    // 평가 삭제
    async function deleteReview() {
        if (busy || !isOwner) return;

        if (!window.confirm(
            '평가를 삭제하시겠습니까?\n등록된 댓글도 함께 삭제됩니다.'
        )) {
            return;
        }

        setBusy(true);
        setError('');

        try {
            await reviewApi.remove(
                businessId,
                review.id
            );

            toast('평가를 삭제했습니다.');

            onReviewChange?.();

        } catch (error) {
            setError(error.message);

        } finally {
            setBusy(false);
        }
    }

    // 날짜 표시
    function formatDate(value) {
        if (!value) return '';

        return new Date(value).toLocaleDateString('ko-KR');
    }

    return (
        <article className="review-card">

            {/* 평가 작성 업체 및 작성 날짜 */}
            <div className="review-card-header">

                <div className="review-author">
                    <strong>
                        {review.reviewerBusinessName}
                    </strong>

                    <span className="muted">
            {formatDate(review.createdAt)}
          </span>
                </div>

                {/* 본인 평가만 수정 및 삭제 가능 */}
                {isOwner && !editing && (
                    <div className="review-card-actions">

                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={startEdit}
                            disabled={busy}
                        >
                            수정
                        </Button>

                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={deleteReview}
                            busy={busy}
                        >
                            삭제
                        </Button>

                    </div>
                )}

            </div>

            {/* 평가 수정 화면 */}
            {editing ? (

                <ReviewForm
                    businessId={businessId}
                    initial={review}
                    onSuccess={handleEditSuccess}
                    onCancel={cancelEdit}
                />

            ) : (

                <>

                    {/* 별점 표시 */}
                    <div
                        className="review-card-rating"
                        aria-label={`별점 ${review.rating}점`}
                    >

                        {[1, 2, 3, 4, 5].map(score => (
                            <Star
                                key={score}
                                size={20}
                                className={
                                    score <= review.rating
                                        ? 'review-display-star active'
                                        : 'review-display-star'
                                }
                                fill={
                                    score <= review.rating
                                        ? 'currentColor'
                                        : 'none'
                                }
                            />
                        ))}

                        <span className="review-rating-value">
              {Number(review.rating).toFixed(1)}
            </span>

                    </div>

                    {/* 평가 내용 */}
                    <p className="review-card-content">
                        {review.content}
                    </p>

                </>

            )}

            {/* 오류 메시지 */}
            {error && (
                <p className="form-error" role="alert">
                    {error}
                </p>
            )}

            {/* 댓글 컴포넌트 */}
            <ReviewComments
                businessId={businessId}
                reviewId={review.id}
                commentCount={review.commentCount}
                myBusinessId={myBusinessId}
                onCommentChange={onReviewChange}
            />

        </article>
    );
}