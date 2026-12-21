import { useState } from 'react';
import { Star } from 'lucide-react';
import { reviewApi } from '../api/reviewApi';
import Field from '../../../shared/ui/Field';
import Button from '../../../shared/ui/Button';
import { useToast } from '../../../shared/ui/ToastProvider';

export default function ReviewForm({
                                       businessId,
                                       initial,
                                       onSuccess,
                                       onCancel
                                   }) {
    const [rating, setRating] = useState(initial?.rating ?? 0);
    const [content, setContent] = useState(initial?.content ?? '');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    const toast = useToast();

    // 평가 등록 및 수정
    async function submit(event) {
        event.preventDefault();

        if (busy) return;

        // 별점 유효성 검사
        if (rating < 1 || rating > 5) {
            setError('별점을 선택해 주세요.');
            return;
        }

        // 평가 내용 유효성 검사
        if (!content.trim()) {
            setError('평가 내용을 입력해 주세요.');
            return;
        }

        if (content.length > 500) {
            setError('평가 내용은 500자 이하로 입력해 주세요.');
            return;
        }

        const body = {
            rating,
            content: content.trim()
        };

        setError('');
        setBusy(true);

        try {
            if (initial) {
                await reviewApi.update(
                    businessId,
                    initial.id,
                    body
                );
            } else {
                await reviewApi.create(
                    businessId,
                    body
                );
            }

            toast(
                initial
                    ? '평가를 수정했습니다.'
                    : '평가를 등록했습니다.'
            );

            onSuccess?.();

        } catch (error) {
            setError(error.message);

        } finally {
            setBusy(false);
        }
    }

    return (
        <form
            className="review-form"
            onSubmit={submit}
        >
            <div className="form-section">
                <h3>
                    {initial ? '평가 수정' : '업체 평가 작성'}
                </h3>

                <p className="muted">
                    해당 업체에 대한 평가를 작성해 주세요.
                </p>
            </div>

            {/* 별점 선택 */}
            <fieldset
                className="review-rating-field"
                disabled={busy}
            >
                <legend>별점 선택</legend>

                <div className="review-rating-input">
                    {[1, 2, 3, 4, 5].map(score => (
                        <button
                            key={score}
                            type="button"
                            className={
                                score <= rating
                                    ? 'review-star active'
                                    : 'review-star'
                            }
                            onClick={() => setRating(score)}
                            aria-label={`${score}점`}
                            aria-pressed={rating === score}
                        >
                            <Star
                                size={30}
                                fill={
                                    score <= rating
                                        ? 'currentColor'
                                        : 'none'
                                }
                            />
                        </button>
                    ))}

                    <span className="review-rating-value">
            {rating} / 5
          </span>
                </div>
            </fieldset>

            {/* 평가 내용 입력 */}
            <Field
                label="평가 내용"
                as="textarea"
                rows={5}
                required
                maxLength={500}
                placeholder="해당 업체에 대한 평가를 작성해 주세요."
                value={content}
                onChange={event => setContent(event.target.value)}
                disabled={busy}
                hint={`${content.length}/500자`}
            />

            {/* 오류 메시지 */}
            {error && (
                <p className="form-error" role="alert">
                    {error}
                </p>
            )}

            {/* 취소 및 등록 버튼 */}
            <div className="form-actions">
                <Button
                    type="button"
                    variant="outline"
                    onClick={onCancel}
                    disabled={busy}
                >
                    취소
                </Button>

                <Button
                    type="submit"
                    busy={busy}
                >
                    {initial ? '수정 내용 저장' : '평가 등록'}
                </Button>
            </div>
        </form>
    );
}