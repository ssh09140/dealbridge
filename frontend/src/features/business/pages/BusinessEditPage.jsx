import { useCallback } from 'react';
import { businessApi } from '../api/businessApi';
import { useResource } from '../../../shared/hooks/useResource';
import PageHeading from '../../../shared/ui/PageHeading';
import { ErrorState, LoadingState } from '../../../shared/ui/Feedback';
import BusinessForm from '../components/BusinessForm';

export default function BusinessEditPage() {
  const { data, loading, error, reload } = useResource(useCallback(async () => {
    const business = await businessApi.me();
    return { ...business, ...await businessApi.contact(business.id) };
  }, []));
  return <div className="container page-section narrow-page"><PageHeading title="업체 정보 수정" description="업체의 정보를 최신 상태로 유지해 주세요." />{loading ? <LoadingState /> : error ? <ErrorState error={error} retry={reload} /> : <BusinessForm initial={data} />}</div>;
}
