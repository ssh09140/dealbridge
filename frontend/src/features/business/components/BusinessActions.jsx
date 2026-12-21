import { useCallback, useState } from 'react';
import { businessApi } from '../api/businessApi';
import { useResource } from '../../../shared/hooks/useResource';
import Button from '../../../shared/ui/Button';
import { useToast } from '../../../shared/ui/ToastProvider';
import Field from '../../../shared/ui/Field';
import Modal from '../../../shared/ui/Modal';

export default function BusinessActions({ businessId }) {
  const toast = useToast();
  const [changingBlock, setChangingBlock] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reporting, setReporting] = useState(false);

  // 상세 페이지에 들어올 때 DB에 저장된 내 차단 상태를 조회한다.
  const { data, loading, error, reload } = useResource(
    useCallback(() => businessApi.blockStatus(businessId), [businessId])
  );

  async function toggleBlock() {
    setChangingBlock(true);
    try {
      if (data.blocked) {
        await businessApi.unblock(businessId);
        toast('차단을 해제했습니다.');
      } else {
        await businessApi.block(businessId);
        toast('업체를 차단했습니다.');
      }

      // PUT과 DELETE는 본문 없이 204를 반환하므로, 저장된 상태를 다시 조회한다.
      reload();
    } catch (err) {
      toast(err.message);
    } finally {
      setChangingBlock(false);
    }
  }

  async function submitReport(event) {
    event.preventDefault(); // 폼 제출 시 페이지가 새로고침되는 것을 막는다.

    // 아래 input, textarea의 name으로 입력값을 꺼낸다.
    const form = new FormData(event.currentTarget);
    const reason = form.get('reason').trim();
    const detail = form.get('detail').trim();

    if (!reason) {
      toast('신고 사유를 입력해 주세요.');
      return;
    }

    setReporting(true);
    try {
      await businessApi.report(businessId, { reason, detail });
      toast('신고가 접수되었습니다.');
      setReportOpen(false); // 성공한 경우에만 폼을 닫아 실패 시 입력값을 유지한다.
    } catch (err) {
      toast(err.message);
    } finally {
      setReporting(false);
    }
  }

  return (
    <div>
      <div className="row wrap">
        {error ? (
          <Button variant="outline" onClick={reload}>차단 상태 다시 조회</Button>
        ) : (
          <Button
            variant="outline"
            disabled={loading}
            busy={changingBlock}
            onClick={toggleBlock}
          >
            {loading ? '차단 상태 확인 중…' : data?.blocked ? '차단 해제' : '차단'}
          </Button>
        )}

        <Button
            variant="outline"
            aria-haspopup="dialog"
            disabled={reporting}
            onClick={() => setReportOpen(true)}
            >
            신고하기
        </Button>
      </div>

      {reportOpen && (
        <Modal title="업체 신고" onClose={() => setReportOpen(false)}>
            {/* 공통 Modal이 화면 중앙에 뜨므로 폼이 업체 카드 높이에 영향을 주지 않는다. */}
            <form className="business-report-form" onSubmit={submitReport}>
            <Field
                label="신고 사유"
                name="reason"
                placeholder="신고 사유를 입력해 주세요"
                maxLength={50}
                required
            />

            <Field
                as="textarea"
                label="상세 내용 (선택)"
                name="detail"
                maxLength={1000}
                rows={4}
            />

            <Button type="submit" busy={reporting}>신고 접수</Button>
            </form>
        </Modal>
        )}
    </div>
  );
}