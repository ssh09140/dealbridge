import Field from '../../../shared/ui/Field';

export default function ItemSelect({ items, ...props }) {
  return <Field label="표준 품목" as="select" required {...props}><option value="">품목 선택</option>{items.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</Field>;
}
