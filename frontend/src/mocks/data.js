export const categories = [
    // id를 String 이 아닌 Long 으로 바꿔서 수정//
  { id: 1, name: '철강·금속', icon: 'Layers', color: 'blue' },
  { id: 2, name: '조경자재·건자재', icon: 'Sprout', color: 'green' },
  { id: 3, name: '기계·설비', icon: 'Settings', color: 'purple' },
  { id: 4, name: '전자·전기', icon: 'Cpu', color: 'blue' },
  { id: 5, name: '식품', icon: 'Utensils', color: 'orange' },
  { id: 6, name: '포장재', icon: 'Package', color: 'orange' },
    ///////////////////////////////////////////
];
export const regions = [
  { code: 'ALL', name: '전국' }, { code: 'SEOUL', name: '서울' },
  { code: 'GYEONGGI', name: '경기' }, { code: 'INCHEON', name: '인천' },
  { code: 'BUSAN', name: '부산' }, { code: 'DAEGU', name: '대구' },
  { code: 'GWANGJU', name: '광주' }, { code: 'DAEJEON', name: '대전' },
  { code: 'ULSAN', name: '울산' }, { code: 'SEJONG', name: '세종' },
  { code: 'GANGWON', name: '강원' }, { code: 'CHUNGBUK', name: '충북' },
  { code: 'CHUNGNAM', name: '충남' }, { code: 'JEONBUK', name: '전북' },
  { code: 'JEONNAM', name: '전남' }, { code: 'GYEONGBUK', name: '경북' },
  { code: 'GYEONGNAM', name: '경남' }, { code: 'JEJU', name: '제주' },
];
export const items = [
    // catrgoryId 를 위의 categories에 있는 id 번호와 동일한 물건끼리 id로 수정//
  { id: 1, categoryId: 1, name: 'H형강' },
  { id: 2, categoryId: 1, name: '철판 (SS400)' },
  { id: 3, categoryId: 1, name: '구조용 강관' },
  { id: 4, categoryId: 1, name: '스테인리스 파이프' },
  { id: 5, categoryId: 3, name: '산업용 기계' },
  { id: 6, categoryId: 6, name: '골판지 상자' },
  { id: 7, categoryId: 4, name: '산업용 센서' },
  { id: 8, categoryId: 2, name: '조경석' },
  { id: 9, categoryId: 5, name: '식품 원료' },
    ////////////////////////////////////////////////
];
export const businesses = [
  { id: 1, name: '한빛스틸(주)', industry: '철강·금속', regionCode: 'GYEONGGI', city: '시흥시', description: '건축·산업용 철강 자재를 안정적으로 공급하는 전문 유통기업입니다.', updatedAt: '2026-11-27' },
  { id: 2, name: '새온기계(주)', industry: '기계·설비', regionCode: 'INCHEON', city: '남동구', description: '현장에 맞는 산업용 기계 및 설비를 제작·공급합니다.', updatedAt: '2026-11-26' },
  { id: 3, name: '그린패키징', industry: '포장재', regionCode: 'GYEONGGI', city: '화성시', description: '제품을 안전하게 지키는 산업용·식품용 포장재를 찾고 있습니다.', updatedAt: '2026-11-25' },
  { id: 4, name: '대영이엔씨', industry: '전자·전기', regionCode: 'SEOUL', city: '금천구', description: '생산 현장을 위한 전자 부품과 산업용 센서를 공급합니다.', updatedAt: '2026-11-24' },
  { id: 5, name: '푸른조경', industry: '조경자재·건자재', regionCode: 'BUSAN', city: '강서구', description: '공간에 가치를 더하는 조경석과 건축 자재를 공급합니다.', updatedAt: '2026-11-23' },
  { id: 6, name: '이음푸드', industry: '식품', regionCode: 'GYEONGGI', city: '용인시', description: '식품 제조사를 위한 원료와 새로운 공급 파트너를 연결합니다.', updatedAt: '2026-11-22' },
];
export const seedListings = [
  { id: 1, businessId: 1, itemId: 1, title: 'H형강', listingType: 'SUPPLY', active: true, regionCodes: ['ALL'], deliveryType: 'BOTH', createdAt: '2026-11-20', description: '건축 및 산업 현장용 H형강을 공급합니다.' },
  { id: 2, businessId: 1, itemId: 2, title: '철판 (SS400)', listingType: 'SUPPLY', active: true, regionCodes: ['GYEONGGI', 'SEOUL'], deliveryType: 'REGULAR', createdAt: '2026-11-18', description: '일반 구조용 압연 강재입니다.' },
  { id: 3, businessId: 1, itemId: 3, title: '구조용 강관', listingType: 'DEMAND', active: false, regionCodes: ['GYEONGGI'], deliveryType: null, createdAt: '2026-11-12', description: '구조용 강관 공급 업체를 찾습니다.' },
  { id: 4, businessId: 1, itemId: 4, title: '스테인리스 파이프', listingType: 'SUPPLY', active: true, regionCodes: ['ALL'], deliveryType: 'ONCE', createdAt: '2026-11-10', description: '다양한 규격의 파이프를 취급합니다.' },
  { id: 5, businessId: 2, itemId: 5, title: '산업용 기계', listingType: 'SUPPLY', active: true, regionCodes: ['ALL'], deliveryType: 'BOTH', createdAt: '2026-11-19', description: '산업용 기계 제작 및 공급' },
  { id: 6, businessId: 3, itemId: 6, title: '골판지 상자', listingType: 'DEMAND', active: true, regionCodes: ['SEOUL', 'GYEONGGI'], deliveryType: 'REGULAR', createdAt: '2026-11-18', description: '산업용 포장재 구매 희망' },
  { id: 7, businessId: 4, itemId: 7, title: '산업용 센서', listingType: 'SUPPLY', active: true, regionCodes: ['ALL'], deliveryType: 'BOTH', createdAt: '2026-11-17', description: '자동화 설비용 센서' },
  { id: 8, businessId: 5, itemId: 8, title: '조경석', listingType: 'SUPPLY', active: true, regionCodes: ['BUSAN'], deliveryType: 'ONCE', createdAt: '2026-11-16', description: '조경 및 건축 자재 공급' },
  { id: 9, businessId: 6, itemId: 9, title: '식품 원료', listingType: 'DEMAND', active: true, regionCodes: ['ALL'], deliveryType: 'REGULAR', createdAt: '2026-11-15', description: '식품 제조용 원료 구매' },
];
export const demoUser = { id: 1, email: 'demo@dealbridge.test', businessId: 1, name: '한빛스틸(주)' };
export const seedRooms = [
  { roomId: 1, counterpartyBusinessId: 2, lastMessage: '견적서 확인 부탁드립니다.', updatedAt: '14:20' },
  { roomId: 2, counterpartyBusinessId: 3, lastMessage: '네, 검토 후 회신드리겠습니다.', updatedAt: '11:05' },
  { roomId: 3, counterpartyBusinessId: 4, lastMessage: '제품 관련 문의드립니다.', updatedAt: '어제' },
];
export const seedMessages = [
  { id: 1, roomId: 1, senderBusinessId: 2, content: '안녕하세요. 등록하신 H형강 관련해서 공급 조건을 문의드리고 싶습니다.', createdAt: '2026-11-27T10:24:00+09:00' },
  { id: 2, roomId: 1, senderBusinessId: 1, content: '안녕하세요. 원하시는 규격과 납기 일정이 어떻게 되실까요?', createdAt: '2026-11-27T10:27:00+09:00' },
  { id: 3, roomId: 2, senderBusinessId: 3, content: '네, 검토 후 회신드리겠습니다.', createdAt: '2026-11-27T11:05:00+09:00' },
  { id: 4, roomId: 3, senderBusinessId: 4, content: '제품 관련 문의드립니다.', createdAt: '2026-11-26T15:00:00+09:00' },
];
