import { useCallback } from 'react';
import { useParams } from 'react-router-dom';
import PageHeading from '../../../shared/ui/PageHeading';
import { ErrorState, LoadingState } from '../../../shared/ui/Feedback';
import { useResource } from '../../../shared/hooks/useResource';
import { listingApi } from '../api/listingApi';
import ListingForm from '../components/ListingForm';

function EditListing({ id }) {
  const { data, loading, error, reload } = useResource(useCallback(async () => {
    const all = await listingApi.me();
    const listing = all.find(item => item.id === Number(id));
    if (!listing) throw new Error('수정할 품목을 찾을 수 없습니다.');
    return listing;
  }, [id]));
  if (loading) return <LoadingState />;
  if (error) return <ErrorState error={error} retry={reload} />;
  return <ListingForm initial={data} />;
}
export default function ListingFormPage() {
  const { id } = useParams();
  return <div className="container page-section narrow-page"><PageHeading eyebrow="BUSINESS LISTING" title={id ? '품목 수정' : '거래 품목 등록'} description="공급하거나 구매하려는 품목으로 새로운 거래 기회를 만드세요." />{id ? <EditListing key={id} id={id} /> : <ListingForm />}</div>;
}
