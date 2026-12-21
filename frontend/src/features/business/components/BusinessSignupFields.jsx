import { useCallback } from 'react';
import Field from '../../../shared/ui/Field';
import { useResource } from '../../../shared/hooks/useResource';
import { catalogApi } from '../../listings/api/catalogApi';
import { ErrorState, LoadingState } from '../../../shared/ui/Feedback';

export default function BusinessSignupFields({ value, onChange, editing = false }) {
  const { data, loading, error, reload } = useResource(useCallback(async () => ({ categories: await catalogApi.categories(), regions: await catalogApi.regions() }), []));
  const bind = name => ({ name, value: value[name] || '', onChange: event => onChange({ ...value, [name]: event.target.value }) });
  if (loading) return <LoadingState />;
  if (error) return <ErrorState error={error} retry={reload} />;
  return <div className="form-grid">
          <Field 
            label="업체명" 
            placeholder="업체명을 입력하세요" 
            required 
            maxLength={150} 
            {...bind('name')} />
          <Field 
            label="사업자등록번호" 
            placeholder="숫자 10자리" 
            required 
            inputMode="numeric" 
            pattern="[0-9]{10}" 
            maxLength={10} 
            readOnly={editing} 
            hint={editing ? '사업자등록번호는 변경할 수 없습니다.' : undefined} 
            {...bind('businessNumber')} />
          {/* 가입할 때만 국세청 검증에 필요한 정보를 받는다. */}
          {!editing && (
            <>
              <Field
                label="대표자명"
                placeholder="사업자등록증에 기재된 대표자명"
                required
                {...bind('representativeName')}
              />
              <Field
                label="개업일자"
                type="date"
                required
                {...bind('openingDate')}
              />
            </>
          )}
          <Field 
            label="산업 분야" 
            as="select" 
            required 
            {...bind('industry')}>
            <option value="">산업 분야 선택</option>
            {data.categories.map(category => 
              <option key={category.id}>{category.name}</option>)}
          </Field>
          <Field 
            label="소재 지역" as="select" required 
            {...bind('regionCode')}>
              <option value="">지역 선택</option>
              {data.regions.filter(region => region.code !== 'ALL')
              .map(region => 
              <option key={region.code} value={region.code}>{region.name}</option>)}
          </Field>
          <Field 
            label="연락처" type="tel" 
            placeholder="032-123-4567" required {...bind('phone')} />
          <Field 
            label="담당자 이메일" 
            type="email" placeholder="contact@company.com" 
            required {...bind('contactEmail')} />
          <Field 
            label="상세 주소" placeholder="사업장 주소를 입력하세요" 
            required className="span-2" {...bind('address')} />
          <Field 
            label="업체 소개" as="textarea" 
            rows={3} maxLength={1000} placeholder="우리 업체를 소개해 주세요" 
            className="span-2" {...bind('description')} />
        </div>
}

