import { useCallback, useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { reviewApi } from '../api/reviewApi';
import ReviewForm from './ReviewForm';
import ReviewCard from './ReviewCard';
import Button from '../../../shared/ui/Button';

export default function BusinessReview({
    businessId,
    myBusinessId,
    onSummaryChange
}) {
    const [reviews, setReviews] = useState([]);

    const [summary, setSummary] = useState({
        averageRating: null,
        reviewCount: 0
    });

    const [sort, setSort] = useState('recent');
    const [canWrite, setCanWrite] = useState(false);
    const [writing, setWriting] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // 로그인 여부
    const isLoggedIn = myBusinessId != null;

    // 자신의 업체인지 확인
    const isMyBusiness =
        isLoggedIn &&
        Number(myBusinessId) === Number(businessId);

    // 이미 평가를 작성했는지 확인
    const hasMyReview =
        isLoggedIn &&
        reviews.some(review =>
            Number(review.reviewerBusinessId) ===
            Number(myBusinessId)
        );

    // 평가 목록, 평균 별점, 작성 권한 조회
    const loadReviews = useCallback(async () => {
        setError('');

        try {
            const [
                reviewData,
                summaryData,
                eligibilityData
            ] = await Promise.all([

                // 평가 목록 조회
                reviewApi.list(businessId, sort),

                // 평균 별점 및 평가 개수 조회
                reviewApi.summary(businessId),

                // 로그인한 다른 업체만 작성 권한 조회
                myBusinessId != null &&
                Number(myBusinessId) !== Number(businessId)
                    ? reviewApi.eligibility(businessId)
                    : Promise.resolve(false)

            ]);

            setReviews(reviewData);
            setSummary(summaryData);
            setCanWrite(eligibilityData === true);

        } catch (error) {
            setCanWrite(false);
            setError(error.message);

        } finally {
            setLoading(false);
        }
    }, [businessId, myBusinessId, sort]);

    // 업체 또는 로그인 계정 변경 시 작성 화면 초기화
    useEffect(() => {
        setWriting(false);
        setCanWrite(false);
    }, [businessId, myBusinessId]);

    // 최초 접속 및 정렬 조건 변경 시 데이터 조회
    useEffect(() => {
        setLoading(true);
        loadReviews();
    }, [loadReviews]);

    // 평가 등록 성공
    function handleCreateSuccess() {
        setWriting(false);
        loadReviews();
        onSummaryChange?.();
    }

    // 평가 작성 취소
    function handleCancel() {
        setWriting(false);
    }

    // 평가 및 댓글 변경 후 데이터 갱신
    function handleReviewChange() {
        loadReviews();
        onSummaryChange?.();
    }

    // 평균 별점 표시
    const averageRating =
        summary.averageRating == null
            ? 0
            : Number(summary.averageRating);

    // 평가 작성 제한 안내
    function getWriteMessage() {
        if (!isLoggedIn) {
            return '로그인 후 업체 평가를 작성할 수 있습니다.';
        }

        if (isMyBusiness) {
            return '자신의 업체에는 평가를 작성할 수 없습니다.';
        }

        if (hasMyReview) {
            return '이미 평가를 작성했습니다. 기존 평가를 수정하거나 삭제할 수 있습니다.';
        }

        if (!canWrite) {
            return '해당 업체와 서로 메시지를 주고받은 후 평가를 작성할 수 있습니다.';
        }

        return '';
    }

    const writeMessage = getWriteMessage();

    return (
        <section className="business-review-section">

            {/* 평가 영역 제목 */}
            <div className="business-review-header">

                <div>
                    <h2>업체 평가</h2>

                    <p className="muted">
                        다른 업체가 작성한 평가를 확인할 수 있습니다.
                    </p>
                </div>

                {/* 평가 작성 가능 업체만 버튼 표시 */}
                {canWrite && !writing && !loading && !error && (
                    <Button
                        type="button"
                        onClick={() => setWriting(true)}
                    >
                        평가 작성
                    </Button>
                )}

            </div>

            {/* 평균 별점 및 평가 개수 */}
            <div className="review-summary">

                <div className="review-summary-score">
                    {summary.reviewCount > 0
                        ? averageRating.toFixed(1)
                        : '-'}
                </div>

                <div className="review-summary-detail">

                    <div
                        className="review-summary-stars"
                        aria-label={`평균 별점 ${averageRating.toFixed(1)}점`}
                    >

                        {[1, 2, 3, 4, 5].map(score => (
                            <Star
                                key={score}
                                size={24}
                                className={
                                    score <= Math.round(averageRating)
                                        ? 'review-display-star active'
                                        : 'review-display-star'
                                }
                                fill={
                                    score <= Math.round(averageRating)
                                        ? 'currentColor'
                                        : 'none'
                                }
                            />
                        ))}

                    </div>

                    <span className="muted">
            전체 평가 {summary.reviewCount}개
          </span>

                </div>

            </div>

            {/* 평가 작성 제한 안내 */}
            {!loading && !error && writeMessage && (
                <div className="review-write-notice">
                    {writeMessage}
                </div>
            )}

            {/* 평가 작성 화면 */}
            {writing && canWrite && (
                <ReviewForm
                    key={businessId}
                    businessId={businessId}
                    onSuccess={handleCreateSuccess}
                    onCancel={handleCancel}
                />
            )}

            {/* 평가 목록 제목 및 정렬 */}
            <div className="review-list-header">

                <h3>
                    전체 평가 ({summary.reviewCount})
                </h3>

                <select
                    className="review-sort-select"
                    aria-label="평가 정렬"
                    value={sort}
                    onChange={event => setSort(event.target.value)}
                    disabled={loading}
                >
                    <option value="recent">
                        최신순
                    </option>

                    <option value="high">
                        높은 별점순
                    </option>

                    <option value="low">
                        낮은 별점순
                    </option>
                </select>

            </div>

            {/* 로딩 상태 */}
            {loading && (
                <p className="muted">
                    업체 평가를 불러오는 중입니다.
                </p>
            )}

            {/* 오류 메시지 */}
            {error && (
                <div className="review-error">

                    <p className="form-error" role="alert">
                        {error}
                    </p>

                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                            setLoading(true);
                            loadReviews();
                        }}
                    >
                        다시 시도
                    </Button>

                </div>
            )}

            {/* 등록된 평가가 없는 경우 */}
            {!loading && !error && reviews.length === 0 && (
                <div className="review-empty">

                    <Star size={36} />

                    <h3>등록된 평가가 없습니다.</h3>

                    <p className="muted">
                        아직 해당 업체에 작성된 평가가 없습니다.
                    </p>

                </div>
            )}

            {/* 평가 목록 */}
            {!error && (
                <div className="review-list">

                    {reviews.map(review => (
                        <ReviewCard
                            key={review.id}
                            businessId={businessId}
                            review={review}
                            myBusinessId={myBusinessId}
                            onReviewChange={handleReviewChange}
                        />
                    ))}

                </div>
            )}

        </section>
    );
}