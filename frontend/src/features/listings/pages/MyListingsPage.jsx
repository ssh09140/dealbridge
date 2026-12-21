import { useCallback, useState } from 'react';
import { Plus } from 'lucide-react';
import PageHeading from '../../../shared/ui/PageHeading';
import Button from '../../../shared/ui/Button';
import Modal from '../../../shared/ui/Modal';
import { useResource } from '../../../shared/hooks/useResource';
import { ErrorState, EmptyState, LoadingState } from '../../../shared/ui/Feedback';
import { useToast } from '../../../shared/ui/ToastProvider';
import { listingApi } from '../api/listingApi';
import ListingManageCard from '../components/ListingManageCard';

export default function MyListingsPage() {
  const { data, loading, error, reload } = useResource(useCallback(() => listingApi.me(), []));
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');
  const toast = useToast();
  async function mutate(action, message) {
    setBusy(true); setActionError('');
    try { await action(); setDeleting(null); toast(message); reload(); }
    catch (error) { setActionError(error.message); }
    finally { setBusy(false); }
  }
  return <>
    <PageHeading eyebrow="MY LISTINGS" title="내 등록 품목" description="우리 업체의 공급 가능·구매 희망 품목을 관리하세요." action={<Button to="/listings/new"><Plus size={18} />품목 등록</Button>} />
    <section className="panel listings-panel">
      <div className="panel-toolbar"><h2>전체 품목 <span className="count">{data?.length ?? 0}</span></h2><span className="muted">공개된 품목만 검색에 표시됩니다.</span></div>
      {loading ? <LoadingState /> : error ? <ErrorState error={error} retry={reload} /> : !data.length ? <EmptyState title="아직 등록한 품목이 없습니다." description="첫 품목을 등록하고 새로운 거래처를 만나보세요." action={<Button to="/listings/new">품목 등록</Button>} /> : <div className="table-scroll"><table className="data-table"><caption className="sr-only">내 등록 품목 및 공개 상태 관리</caption><thead><tr><th>품목명</th><th>표준 품목</th><th>거래 유형</th><th>등록일</th><th>상태</th><th>관리</th></tr></thead><tbody>{data.map(listing => <ListingManageCard key={listing.id} listing={listing} busy={busy} onDelete={value => { setActionError(''); setDeleting(value); }} onToggle={value => mutate(() => listingApi.visibility(Number(value.id), !value.active), '공개 상태를 변경했습니다.')} />)}</tbody></table></div>}
      {actionError && !deleting && <p className="form-error" role="alert">{actionError}</p>}
    </section>
    {deleting && <Modal title="등록 품목 삭제" onClose={() => { if (!busy) setDeleting(null); }}><p>‘{deleting.title}’ 품목을 삭제하시겠어요?</p><p className="muted">삭제한 품목은 검색 결과에서도 사라집니다.</p>{actionError && <p className="form-error" role="alert">{actionError}</p>}<div className="form-actions"><Button variant="outline" onClick={() => setDeleting(null)} disabled={busy}>취소</Button><Button variant="danger" busy={busy} onClick={() => mutate(() => listingApi.remove(Number(deleting.id)), '품목을 삭제했습니다.')}>삭제</Button></div></Modal>}
  </>;
}
