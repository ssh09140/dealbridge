import { useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { reviewApi } from '../api/reviewApi';
import Field from '../../../shared/ui/Field';
import Button from '../../../shared/ui/Button';
import { useToast } from '../../../shared/ui/ToastProvider';

export default function ReviewComments({
                                           businessId,
                                           reviewId,
                                           commentCount,
                                           myBusinessId,
                                           onCommentChange
                                       }) {
    const [expanded, setExpanded] = useState(false);
    const [comments, setComments] = useState([]);
    const [content, setContent] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [editContent, setEditContent] = useState('');
    const [loading, setLoading] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    const toast = useToast();

    // 댓글 목록 조회
    async function loadComments() {
        setLoading(true);
        setError('');

        try {
            const data = await reviewApi.comments(
                businessId,
                reviewId
            );

            setComments(data);

        } catch (error) {
            setError(error.message);

        } finally {
            setLoading(false);
        }
    }

    // 댓글 영역 펼치기 및 접기
    async function toggleComments() {
        if (expanded) {
            setExpanded(false);
            return;
        }

        setExpanded(true);
        await loadComments();
    }

    // 댓글 등록
    async function createComment(event) {
        event.preventDefault();

        if (busy || !myBusinessId) return;

        if (!content.trim()) {
            setError('댓글 내용을 입력해 주세요.');
            return;
        }

        if (content.length > 500) {
            setError('댓글은 500자 이하로 입력해 주세요.');
            return;
        }

        setBusy(true);
        setError('');

        try {
            await reviewApi.createComment(
                businessId,
                reviewId,
                {
                    content: content.trim()
                }
            );

            setContent('');

            toast('댓글을 등록했습니다.');

            await loadComments();
            onCommentChange?.();

        } catch (error) {
            setError(error.message);

        } finally {
            setBusy(false);
        }
    }

    // 댓글 수정 시작
    function startEdit(comment) {
        setEditingId(comment.id);
        setEditContent(comment.content);
        setError('');
    }

    // 댓글 수정 취소
    function cancelEdit() {
        setEditingId(null);
        setEditContent('');
        setError('');
    }

    // 댓글 수정
    async function updateComment(event) {
        event.preventDefault();

        if (busy || !myBusinessId) return;

        if (!editContent.trim()) {
            setError('댓글 내용을 입력해 주세요.');
            return;
        }

        if (editContent.length > 500) {
            setError('댓글은 500자 이하로 입력해 주세요.');
            return;
        }

        setBusy(true);
        setError('');

        try {
            await reviewApi.updateComment(
                businessId,
                reviewId,
                editingId,
                {
                    content: editContent.trim()
                }
            );

            setEditingId(null);
            setEditContent('');

            toast('댓글을 수정했습니다.');

            await loadComments();

        } catch (error) {
            setError(error.message);

        } finally {
            setBusy(false);
        }
    }

    // 댓글 삭제
    async function deleteComment(commentId) {
        if (busy || !myBusinessId) return;

        if (!window.confirm('댓글을 삭제하시겠습니까?')) {
            return;
        }

        setBusy(true);
        setError('');

        try {
            await reviewApi.removeComment(
                businessId,
                reviewId,
                commentId
            );

            if (editingId === commentId) {
                setEditingId(null);
                setEditContent('');
            }

            toast('댓글을 삭제했습니다.');

            await loadComments();
            onCommentChange?.();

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
        <div className="review-comments">

            {/* 댓글 펼치기 및 접기 버튼 */}
            <button
                type="button"
                className="review-comment-toggle"
                onClick={toggleComments}
                aria-expanded={expanded}
                disabled={loading || busy}
            >
                <MessageCircle size={17} />

                댓글 {commentCount ?? 0}개

                <span>
          {expanded ? '접기' : '보기'}
        </span>
            </button>

            {expanded && (
                <div className="review-comments-body">

                    {/* 댓글 조회 중 */}
                    {loading && (
                        <p className="muted">
                            댓글을 불러오는 중입니다.
                        </p>
                    )}

                    {/* 등록된 댓글이 없는 경우 */}
                    {!loading && !error && comments.length === 0 && (
                        <p className="muted">
                            등록된 댓글이 없습니다.
                        </p>
                    )}

                    {/* 댓글 목록 */}
                    <div className="review-comment-list">

                        {comments.map(comment => {

                            // 현재 로그인한 업체가 작성한 댓글인지 확인
                            const isOwner =
                                myBusinessId != null &&
                                Number(myBusinessId) ===
                                Number(comment.authorBusinessId);

                            return (
                                <article
                                    key={comment.id}
                                    className="review-comment-item"
                                >

                                    {/* 댓글 작성자 및 작성 날짜 */}
                                    <div className="review-comment-header">

                                        <strong>
                                            {comment.authorBusinessName}
                                        </strong>

                                        <span className="muted">
                      {formatDate(comment.createdAt)}
                    </span>

                                    </div>

                                    {/* 댓글 수정 화면 */}
                                    {editingId === comment.id ? (

                                        <form
                                            className="review-comment-form"
                                            onSubmit={updateComment}
                                        >

                                            <Field
                                                label="댓글 수정"
                                                as="textarea"
                                                rows={3}
                                                required
                                                maxLength={500}
                                                value={editContent}
                                                onChange={event =>
                                                    setEditContent(event.target.value)
                                                }
                                                hint={`${editContent.length}/500자`}
                                                disabled={busy}
                                            />

                                            <div className="review-comment-actions">

                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={cancelEdit}
                                                    disabled={busy}
                                                >
                                                    취소
                                                </Button>

                                                <Button
                                                    type="submit"
                                                    size="sm"
                                                    busy={busy}
                                                >
                                                    저장
                                                </Button>

                                            </div>

                                        </form>

                                    ) : (

                                        <>

                                            {/* 댓글 내용 */}
                                            <p className="review-comment-content">
                                                {comment.content}
                                            </p>

                                            {/* 본인 댓글만 수정 및 삭제 가능 */}
                                            {isOwner && (
                                                <div className="review-comment-actions">

                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => startEdit(comment)}
                                                        disabled={busy}
                                                    >
                                                        수정
                                                    </Button>

                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() =>
                                                            deleteComment(comment.id)
                                                        }
                                                        disabled={busy}
                                                    >
                                                        삭제
                                                    </Button>

                                                </div>
                                            )}

                                        </>

                                    )}

                                </article>
                            );
                        })}

                    </div>

                    {/* 로그인한 업체만 댓글 작성 가능 */}
                    {myBusinessId != null ? (

                        <form
                            className="review-comment-form"
                            onSubmit={createComment}
                        >

                            <Field
                                label="댓글 작성"
                                as="textarea"
                                rows={3}
                                required
                                maxLength={500}
                                placeholder="댓글을 입력해 주세요."
                                value={content}
                                onChange={event =>
                                    setContent(event.target.value)
                                }
                                hint={`${content.length}/500자`}
                                disabled={busy}
                            />

                            <div className="review-comment-actions">

                                <Button
                                    type="submit"
                                    size="sm"
                                    busy={busy}
                                    disabled={!content.trim()}
                                >
                                    댓글 등록
                                </Button>

                            </div>

                        </form>

                    ) : (

                        <p className="muted">
                            로그인 후 댓글을 작성할 수 있습니다.
                        </p>

                    )}

                    {/* 오류 메시지 */}
                    {error && (
                        <p className="form-error" role="alert">
                            {error}
                        </p>
                    )}

                </div>
            )}

        </div>
    );
}