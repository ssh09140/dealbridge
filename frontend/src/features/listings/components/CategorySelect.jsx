import Field from '../../../shared/ui/Field';

export default function CategorySelect({ categories, ...props }) {
  return <Field label="산업 카테고리" as="select" required {...props}>
    <option value="">
      카테고리 선택
    </option>
    {categories.map(category =>
        <option key={category.id} value={category.id}>
          {category.name}
        </option>
    )
    }
  </Field>;
}
