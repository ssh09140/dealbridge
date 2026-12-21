import { Pencil, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import Badge, { ListingBadge } from '../../../shared/ui/Badge';

export default function ListingManageCard({ listing, onDelete, onToggle, busy }) {
  return <tr>
    <th scope="row">{listing.title}</th><td>{listing.item?.name || '—'}</td><td><ListingBadge type={listing.listingType} /></td><td className="date-cell">{listing.createdAt?.slice(0, 10)}</td>
    <td><button className="badge-button" onClick={() => onToggle(listing)} disabled={busy} aria-label={`${listing.title} ${listing.active ? '비공개로 전환' : '공개로 전환'}`}><Badge tone={listing.active ? 'green' : 'gray'}>{listing.active ? '공개' : '비공개'}</Badge></button></td>
    <td><div className="table-actions"><Link className="icon-button bordered" to={`/listings/${listing.id}/edit`} aria-label={`${listing.title} 수정`}><Pencil size={16} /></Link><button className="icon-button bordered danger" aria-label={`${listing.title} 삭제`} disabled={busy} onClick={() => onDelete(listing)}><Trash2 size={16} /></button></div></td>
  </tr>;
}
