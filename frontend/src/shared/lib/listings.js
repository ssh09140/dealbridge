export function validateListing(value) {
  if (!value.title?.trim())
    return '품목명을 입력해 주세요.';

  // 수정된 코드 ////////////////////////////////////////////////
  if (!Number.isSafeInteger(value.itemId) || value.itemId <= 0)
    return '표준 품목을 선택해 주세요.';
  //////////////////////////////////////////////////////////////

  if (!['SUPPLY', 'DEMAND'].includes(value.listingType))
    return '거래 유형을 선택해 주세요.';

  if (!value.regionCodes?.length)
    return '취급 지역을 선택해 주세요.';

  if (value.regionCodes.includes('ALL') && value.regionCodes.length > 1)
    return '전국은 다른 지역과 함께 선택할 수 없습니다.';

  if (
      value.deliveryType &&
      !['REGULAR', 'ONCE', 'BOTH'].includes(value.deliveryType)
  )
    return '납품 방식을 확인해 주세요.';

  return null;
}

export function matchesListing(listing, filters, catalog) {
  const item = catalog.find(
      item => Number(item.id) === Number(listing.itemId)
  );

  return listing.active &&

      (!filters.listingType ||
          listing.listingType === filters.listingType) &&

      (!filters.categoryId ||
          Number(item?.categoryId) === Number(filters.categoryId)) &&

      (!filters.itemId ||
          Number(listing.itemId) === Number(filters.itemId)) &&

      (!filters.regionCode ||
          listing.regionCodes.includes('ALL') ||
          listing.regionCodes.includes(filters.regionCode)) &&

      (!filters.deliveryType ||
          listing.deliveryType === filters.deliveryType ||
          listing.deliveryType === 'BOTH');
}
