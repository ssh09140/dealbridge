/** 검색어와 일치하는 글자만 mark로 표시한다. HTML 문자열을 직접 삽입하지 않는다. */
export default function HighlightText({ text, keyword = '' }) {
  const value = String(text ?? '');
  const query = String(keyword ?? '').trim();

  if (!query) {
    return value;
  }

  const lowerValue = value.toLocaleLowerCase();
  const lowerQuery = query.toLocaleLowerCase();
  const parts = [];
  let cursor = 0;
  let matchIndex = lowerValue.indexOf(lowerQuery, cursor);

  while (matchIndex !== -1) {
    if (matchIndex > cursor) {
      parts.push(value.slice(cursor, matchIndex));
    }

    const end = matchIndex + query.length;
    parts.push(<mark key={matchIndex} className="search-keyword-mark">{value.slice(matchIndex, end)}</mark>);
    cursor = end;
    matchIndex = lowerValue.indexOf(lowerQuery, cursor);
  }

  parts.push(value.slice(cursor));
  return <>{parts}</>;
}
