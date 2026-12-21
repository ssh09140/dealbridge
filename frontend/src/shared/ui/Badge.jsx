export default function Badge({ children, tone = 'blue' }) {
  return <span className={`badge badge--${tone}`}>{children}</span>;
}

export function ListingBadge({ type }) {
  return <Badge tone={type === 'DEMAND' ? 'orange' : 'blue'}>{type === 'DEMAND' ? '구매 희망' : '공급 가능'}</Badge>;
}
