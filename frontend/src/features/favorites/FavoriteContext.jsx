import { createContext, useCallback, useEffect, useRef, useState } from 'react';
import useAuth from '../auth/hooks/useAuth';
import { favoriteApi } from './api/favoriteApi';

export const FavoriteContext = createContext(null);

// 검색 카드와 상세 페이지가 같은 즐겨찾기 상태를 공유한다.
export function FavoriteProvider({ children }) {
  const { status, user } = useAuth();
  const [favoriteIds, setFavoriteIds] = useState(new Set());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [version, setVersion] = useState(0);
  const requestId = useRef(0);
  const userId = status === 'authenticated' ? user?.id : null;

  const reload = useCallback(async () => {
    const currentRequest = ++requestId.current;

    if (userId == null) {
      setFavoriteIds(new Set());
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // 별도의 즐겨찾기 여부 조회 API가 없으므로 기존 목록 API를 재사용한다.
      // size 최대값 50을 지키며 다음 페이지까지 읽어 ID 집합을 만든다.
      const ids = new Set();
      let page = 0;
      let totalPages = 1;

      while (page < totalPages) {
        const result = await favoriteApi.list({ page, size: 50 });

        for (const favorite of result.content ?? []) {
          ids.add(Number(favorite.businessId));
        }

        totalPages = result.totalPages ?? 0;
        page += 1;
      }

      if (currentRequest === requestId.current) {
        setFavoriteIds(ids);
      }
    } catch (loadError) {
      if (currentRequest === requestId.current) {
        setError(loadError);
      }
    } finally {
      if (currentRequest === requestId.current) {
        setLoading(false);
      }
    }
  }, [userId]);

  useEffect(() => {
    reload();

    return () => {
      // 로그아웃 또는 사용자 변경 후 이전 응답이 도착해도 무시한다.
      ++requestId.current;
    };
  }, [reload]);

  const toggle = useCallback(async businessId => {
    if (userId == null) {
      throw new Error('로그인이 필요합니다.');
    }

    const id = Number(businessId);
    const existed = favoriteIds.has(id);

    if (existed) {
      await favoriteApi.remove(id);
    } else {
      await favoriteApi.add(id);
    }

    // 서버에서 성공한 다음에만 UI의 별 상태를 바꾼다.
    setFavoriteIds(previous => {
      const next = new Set(previous);
      if (existed) next.delete(id);
      else next.add(id);
      return next;
    });

    // 즐겨찾기 페이지의 목록도 새로 불러오도록 변경 번호를 올린다.
    setVersion(previous => previous + 1);
    return !existed;
  }, [favoriteIds, userId]);

  return (
    <FavoriteContext.Provider
      value={{ favoriteIds, loading, error, reload, toggle, version }}
    >
      {children}
    </FavoriteContext.Provider>
  );
}
