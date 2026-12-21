import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { catalogApi } from '../api/catalogApi';
import { listingApi } from '../api/listingApi';
import { useResource } from '../../../shared/hooks/useResource';
import { validateListing } from '../../../shared/lib/listings';
import Field from '../../../shared/ui/Field';
import Button from '../../../shared/ui/Button';
import CategorySelect from './CategorySelect';
import ItemSelect from './ItemSelect';
import RegionMultiSelect from './RegionMultiSelect';
import { ErrorState, LoadingState } from '../../../shared/ui/Feedback';
import { useToast } from '../../../shared/ui/ToastProvider';

export default function ListingForm({ initial }) {
  ///////////////////////////////////////////////////////////////////////////////////////
  // 기존 코드에서 수정 한 부분
  const [value, setValue] = useState(initial ? { ...initial, itemId: initial.itemId != null ? Number(initial.itemId) : '' }
          :{
    title: '',
    itemId: '',
    listingType: 'SUPPLY',
    regionCodes: ['ALL'],
    deliveryType: '',
    active: true,
    description: ''
  }
  );
  const [categoryId, setCategoryId] = useState(
      initial?.item?.categoryId != null
          ? Number(initial.item.categoryId)
          : '');
  ////////////////////////////////////////////////////////////////////////////////////////////


  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();
  const resource = useResource(useCallback(async () => {
    const [categories, items, regions] = await Promise.all([catalogApi.categories(), catalogApi.items(categoryId), catalogApi.regions()]);
    return { categories, items, regions };
  }, [categoryId]));
  const bind = name => ({ value: value[name] ?? '', onChange: event => setValue({ ...value, [name]: event.target.value }) });
  async function submit(event) {
    event.preventDefault();
    const body = { title: value.title.trim(), itemId: Number(value.itemId), listingType: value.listingType, regionCodes: value.regionCodes, deliveryType: value.deliveryType || null, active: value.active, description: value.description.trim() };
    const error = validateListing(body);
    if (error) { setError(error); return; }
    setError(''); setBusy(true);
    try { await listingApi.save(body, initial?.id); toast(initial ? '품목 정보를 수정했습니다.' : '새 품목을 등록했습니다.'); navigate('/listings/me'); }
    catch (error) { setError(error.message); }
    finally { setBusy(false); }
  }
  return <form className="panel editor-form" onSubmit={submit}>
    <div className="form-section"><h2>거래 품목 정보</h2><p className="muted">취급하는 품목과 거래 유형을 등록해 주세요.</p></div>
    <fieldset className="segmented-field"><legend>거래 유형</legend><div className="segmented-control">{[['SUPPLY', '공급 가능'], ['DEMAND', '구매 희망']].map(([type, text]) => <label key={type} className={value.listingType === type ? 'active' : ''}><input type="radio" name="listingType" checked={value.listingType === type} onChange={() => setValue({ ...value, listingType: type })} />{text}</label>)}</div></fieldset>
    {resource.loading ? <LoadingState /> : resource.error ? <ErrorState error={resource.error} retry={resource.reload} /> : <>
      <div className="form-grid">
        <CategorySelect
            categories={resource.data.categories}
            value={categoryId}
            onChange={event => {
              // 수정 된 코드 //////////////////////////////////////////////////
              const selectedId = event.target.value;
              setCategoryId(selectedId === '' ? '' : Number(selectedId));
              /////////////////////////////////////////////////////////////////////
              setValue({ ...value, itemId: '' });
            }}
        />

        <ItemSelect
            items={resource.data.items}
            value={value.itemId}
            // 수정된 코드 /////////////////////////////////////////////////
            onChange={event => {const selectedId = event.target.value;

              setValue({
              ...value,
              itemId: selectedId === '' ? '' : Number(selectedId)
            });
            }}
            disabled={!categoryId}
        />
        {/* ////////////////////////////////////////////////////////// */}
      </div>
      <Field label="품목명" required maxLength={200} placeholder="예: 건축용 H형강" {...bind('title')} />
      <Field label="품목 설명" as="textarea" rows={4} maxLength={2000} placeholder="취급 품목에 대해 소개해 주세요." {...bind('description')} />
      <RegionMultiSelect regions={resource.data.regions} value={value.regionCodes} onChange={regionCodes => setValue({ ...value, regionCodes })} />
      <Field label="납품 방식" as="select" {...bind('deliveryType')}><option value="">협의 / 미선택</option><option value="REGULAR">정기 납품</option><option value="ONCE">일회 납품</option><option value="BOTH">정기·일회 모두</option></Field>
      <label className="check-label"><input type="checkbox" checked={value.active} onChange={event => setValue({ ...value, active: event.target.checked })} />검색 결과에 품목 공개</label>
    </>}
    {error && <p className="form-error" role="alert">{error}</p>}
    <div className="form-actions"><Button to="/listings/me" variant="outline">취소</Button><Button type="submit" busy={busy} disabled={resource.loading || !!resource.error}>{initial ? '수정 내용 저장' : '품목 등록'}</Button></div>
  </form>;
}
