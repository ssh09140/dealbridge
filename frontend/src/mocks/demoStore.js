import { businesses, demoUser, items, seedListings, seedMessages, seedRooms } from './data';
import { matchesListing, validateListing } from '../shared/lib/listings';
import { ApiError } from '../app/httpClient';

const KEY = 'dealbridge:demo:v1';
const initial = () => ({ listings: structuredClone(seedListings), businesses: structuredClone(businesses), contacts: {}, rooms: structuredClone(seedRooms), messages: structuredClone(seedMessages) });
function read() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY));
    if (saved?.listings && saved?.businesses && saved?.rooms && saved?.messages) return saved;
  } catch { /* In-memory fallback when storage is unavailable. */ }
  return initial();
}
let state = read();
function save() { try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch { /* Keep working in memory. */ } }
function currentUser() {
  try { return sessionStorage.getItem('dealbridge:demo:session') === 'active' ? demoUser : null; }
  catch { return null; }
}
function requireUser() { if (!currentUser()) throw new ApiError('로그인이 필요합니다.', 401); }
function requireRoom(roomId) {
  requireUser();
  if (!state.rooms.some(room => room.roomId === Number(roomId))) throw new ApiError('채팅방을 찾을 수 없습니다.', 404);
}
const enrich = listing => ({
  ...listing,
  item: items.find(
      // 수정전에는 문자열로 전달되게 끔되었는데 이제는 문자열로 전달되더라도 해당 품목을 정상적으로 찾을 수 있다//
      item => item.id === Number(listing.itemId))
  ////////////////////////////////////////////
});

export const demoStore = {
  me: async () => currentUser(),
  login: async ({ email, password }) => {
    if (email !== demoUser.email || password !== 'Demo123!') throw new ApiError('데모 계정은 demo@dealbridge.test / Demo123! 입니다.', 401);
    sessionStorage.setItem('dealbridge:demo:session', 'active');
    return demoUser;
  },
  logout: async () => sessionStorage.removeItem('dealbridge:demo:session'),
  signup: async () => ({ demo: true }),
  search: async (filters = {}) => {
    const found = state.businesses.map(business => ({
      ...business,
      matchedItems: state.listings.filter(listing => listing.businessId === business.id && matchesListing(listing, filters, items)).map(enrich),
    })).filter(business => business.matchedItems.length && (!filters.keyword || `${business.name} ${business.industry} ${business.city} ${business.matchedItems.map(item => item.title).join(' ')}`.toLowerCase().includes(filters.keyword.toLowerCase())));
    found.sort((a, b) => filters.sort === 'name' ? a.name.localeCompare(b.name, 'ko') : b.updatedAt.localeCompare(a.updatedAt) || b.id - a.id);
    const size = Math.min(50, Math.max(1, Number(filters.size) || 4));
    const page = Math.max(0, Number(filters.page) || 0);
    return { content: found.slice(page * size, (page + 1) * size), totalElements: found.length, totalPages: Math.ceil(found.length / size), number: page };
  },
  business: async id => {
    const business = state.businesses.find(business => business.id === Number(id));
    if (!business) throw new ApiError('업체를 찾을 수 없습니다.', 404);
    return { ...business, listings: state.listings.filter(listing => listing.businessId === business.id && listing.active).map(enrich) };
  },
  contact: async id => {
    requireUser();
    const business = state.businesses.find(business => business.id === Number(id));
    if (!business) throw new ApiError('업체를 찾을 수 없습니다.', 404);
    return state.contacts?.[id] || { phone: '032-123-4567', contactEmail: `contact${id}@example.com`, address: '경기 시흥시 정왕대로 123 (시안용 예시)' };
  },
  ownBusiness: async () => { requireUser(); return { ...state.businesses.find(business => business.id === 1), businessNumber: '1234567890' }; },
  updateBusiness: async value => {
    requireUser();
    const business = state.businesses.find(business => business.id === 1);
    Object.assign(business, { name: value.name, industry: value.industry, regionCode: value.regionCode, description: value.description });
    state.contacts = { ...state.contacts, [business.id]: { phone: value.phone, contactEmail: value.contactEmail, address: value.address } };
    save();
    return business;
  },
  ownListings: async () => { requireUser(); return state.listings.filter(listing => listing.businessId === 1).map(enrich); },
  saveListing: async (value, id) => {
    requireUser();
    const error = validateListing(value);
    if (error) throw new ApiError(error, 400);
    if (id) {
      const index = state.listings.findIndex(listing => listing.id === Number(id) && listing.businessId === 1);
      if (index < 0) throw new ApiError('수정할 품목을 찾을 수 없습니다.', 404);
      state.listings[index] = { ...state.listings[index], ...value, id: Number(id), businessId: 1 };
    } else state.listings.unshift({ ...value, id: Date.now(), businessId: 1, createdAt: new Date().toISOString().slice(0, 10) });
    save();
  },
  visibility: async (id, active) => {
    requireUser();

    const listing = state.listings.find(
        // 수정전에는 문자열로 전달되게 끔되었는데 이제는 문자열로 전달되더라도 해당 품목을 정상적으로 찾을 수 있다//
        listing => listing.id === Number(id) && listing.businessId === 1
        /////////////////////////////////////////////
    );

    if (!listing)
      throw new ApiError('품목을 찾을 수 없습니다.', 404);
    listing.active = active;
    save();
  },
  deleteListing: async id => {
    requireUser();

    state.listings = state.listings.filter(
        // 수정전에는 문자열로 전달되게 끔되었는데 이제는 문자열로 전달되더라도 해당 품목을 정상적으로 찾을 수 있다//
        listing => !(listing.id === Number(id) && listing.businessId === 1)
        ////////////////////////////////////////
    );
    save();
    },
  rooms: async () => { requireUser(); return state.rooms.map(room => ({ ...room, business: state.businesses.find(business => business.id === room.counterpartyBusinessId) })); },
  startChat: async counterpartyBusinessId => {
    requireUser();
    if (Number(counterpartyBusinessId) === 1) throw new ApiError('내 업체와는 채팅할 수 없습니다.', 400);
    if (!state.businesses.some(b => b.id === Number(counterpartyBusinessId))) throw new ApiError('업체를 찾을 수 없습니다.', 404);
    let room = state.rooms.find(room => room.counterpartyBusinessId === Number(counterpartyBusinessId));
    if (!room) {
      room = { roomId: Date.now(), counterpartyBusinessId: Number(counterpartyBusinessId), lastMessage: '새로운 대화를 시작해 보세요.', updatedAt: '방금' };
      state.rooms.unshift(room);
      save();
    }
    return room;
  },
  messages: async roomId => { requireRoom(roomId); return state.messages.filter(message => message.roomId === Number(roomId)); },
  sendMessage: async (roomId, content) => {
    requireRoom(roomId);
    if (!content.trim() || content.length > 2000) throw new ApiError('메시지는 1~2,000자로 입력해 주세요.', 400);
    const message = { id: Date.now(), roomId: Number(roomId), senderBusinessId: 1, content: content.trim(), createdAt: new Date().toISOString() };
    state.messages.push(message);
    const room = state.rooms.find(room => room.roomId === Number(roomId));
    room.lastMessage = message.content;
    room.updatedAt = '방금';
    save();
    return message;
  },
};
