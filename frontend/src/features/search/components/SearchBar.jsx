import { Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Button from '../../../shared/ui/Button';

export default function SearchBar({ initialValue = '', onSearch, large = false }) {
  const navigate = useNavigate();
  function submit(event) {
    event.preventDefault();
    const keyword = new FormData(event.currentTarget).get('keyword').trim();
    if (onSearch) onSearch(keyword);
    else navigate(`/businesses?${new URLSearchParams({ keyword })}`);
  }
  return <form className={`search-bar ${large ? 'search-bar--large' : ''}`} role="search" onSubmit={submit}>
    <Search size={22} />
    <input 
      key={initialValue} 
      name="keyword" 
      defaultValue={initialValue} 
      aria-label="거래처 검색어" 
      placeholder="원하는 상품이름으로 거래처를 검색하세요" />
    <Button type="submit" variant={large ? 'orange' : 'primary'}>검색</Button>
  </form>;
}
