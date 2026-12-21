import { useContext } from 'react';
import { FavoriteContext } from '../FavoriteContext';

export default function useFavorites() {
  const context = useContext(FavoriteContext);

  if (!context) {
    throw new Error('useFavorites는 FavoriteProvider 안에서 사용해야 합니다.');
  }

  return context;
}
