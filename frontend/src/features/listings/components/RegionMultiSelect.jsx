export default function RegionMultiSelect({ regions, value, onChange }) {
  function toggle(code) {
    if (value.includes(code)) onChange(value.filter(item => item !== code));
    else if (code === 'ALL') onChange(['ALL']);
    else onChange([...value.filter(item => item !== 'ALL'), code]);
  }
  return <fieldset className="region-field"><legend>취급 지역 <span className="required">*</span></legend><p className="muted">여러 지역을 선택할 수 있습니다. 전국 선택 시 다른 지역은 해제됩니다.</p><div className="region-options">{regions.map(region => <label className={value.includes(region.code) ? 'selected' : ''} key={region.code}><input type="checkbox" checked={value.includes(region.code)} onChange={() => toggle(region.code)} />{region.name}</label>)}</div></fieldset>;
}
