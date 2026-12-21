import { useState } from 'react';
import { Star } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import useAuth from '../../auth/hooks/useAuth';
import useFavorites from '../hooks/useFavorites';
import { useToast } from '../../../shared/ui/ToastProvider';

// 검색 카드, 업체 상세, 즐겨찾기 목록에서 공통으로 사용한다.
export default function FavoriteButton({ businessId, onChange, showLabel = false }) {
  const { status } = useAuth();
  const { favoriteIds, loading, error, toggle } = useFavorites();
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  // 서버의 즐겨찾기 목록에 포함된 업체라면 노란 별로 표시한다.
  const isFavorite = favoriteIds.has(Number(businessId));

  async function handleClick() {
    // 비로그인 사용자는 로그인 후 원래 페이지로 돌아올 수 있게 한다.
    if (status === 'anonymous') {
      navigate('/login', {
        state: { from: location.pathname + location.search },
      });
      return;
    }

    if (status !== 'authenticated' || loading || busy || error) {
      return;
    }

    setBusy(true);

    try {
      const added = await toggle(businessId);
      toast(added ? '즐겨찾기에 추가했어.' : '즐겨찾기를 취소했어.');
      onChange?.(added);
    } catch (requestError) {
      toast(requestError.message || '즐겨찾기 변경에 실패했어.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      className={`favorite-button ${isFavorite ? 'is-active' : ''}`}
      onClick={handleClick}
      disabled={busy || status === 'loading' || (status === 'authenticated' && loading)}
      aria-pressed={isFavorite}
      aria-label={isFavorite ? '즐겨찾기 취소' : '즐겨찾기 추가'}
      title={error ? '즐겨찾기 상태를 불러오지 못했어. 페이지를 새로고침해 줘.' : undefined}
    >
      <Star
        size={19}
        fill={isFavorite ? '#F4B400' : 'none'}
        stroke={isFavorite ? '#D79500' : 'currentColor'}
      />
      {showLabel && <span>{isFavorite ? '즐겨찾기 해제' : '즐겨찾기'}</span>}
    </button>
  );
}
