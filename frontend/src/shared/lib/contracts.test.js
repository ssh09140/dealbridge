import test from 'node:test';
import assert from 'node:assert/strict';
import { matchesListing, validateListing } from './listings.js';
import { queryString, safeReturnPath } from './query.js';
import { mergeMessages } from '../../features/chat/types/chatDtos.js';

const catalog = [{ id: 1, categoryId: 'metal' }];
const supply = { title: 'H형강', itemId: 1, listingType: 'SUPPLY', active: true, regionCodes: ['ALL'], deliveryType: 'BOTH' };

test('ALL and BOTH match a specific region and either delivery type', () => {
  assert.equal(matchesListing(supply, { regionCode: 'SEOUL', deliveryType: 'REGULAR' }, catalog), true);
  assert.equal(matchesListing(supply, { regionCode: 'BUSAN', deliveryType: 'ONCE' }, catalog), true);
});
test('inactive listings are excluded even without filters', () => {
  assert.equal(matchesListing({ ...supply, active: false }, {}, catalog), false);
});
test('null delivery type is excluded only when a delivery filter is present', () => {
  assert.equal(matchesListing({ ...supply, deliveryType: null }, {}, catalog), true);
  assert.equal(matchesListing({ ...supply, deliveryType: null }, { deliveryType: 'REGULAR' }, catalog), false);
});
test('all conditions must match the same listing', () => {
  const listings = [supply, { ...supply, listingType: 'DEMAND', regionCodes: ['BUSAN'] }];
  assert.equal(listings.some(listing => matchesListing(listing, { listingType: 'DEMAND', regionCode: 'SEOUL' }, catalog)), false);
});
test('ALL is exclusive, an empty region selection is invalid', () => {
  assert.equal(validateListing(supply), null);
  assert.ok(validateListing({ ...supply, regionCodes: ['ALL', 'SEOUL'] }));
  assert.ok(validateListing({ ...supply, regionCodes: [] }));
});
test('REST and socket messages merge by message ID in stable order', () => {
  assert.deepEqual(mergeMessages([{ id: 2, content: 'old' }, { id: 1 }], [{ id: 2, content: 'new' }, { id: 3 }]), [{ id: 1 }, { id: 2, content: 'new' }, { id: 3 }]);
});
test('query serialization preserves false and zero without empty filters', () => {
  assert.equal(queryString({ page: 0, active: false, regionCode: '', itemId: null }), 'page=0&active=false');
});
test('post-login destinations stay inside the app', () => {
  assert.equal(safeReturnPath('/chat/1'), '/chat/1');
  assert.equal(safeReturnPath('//evil.test'), '/mypage');
  assert.equal(safeReturnPath('/\\evil.test'), '/mypage');
  assert.equal(safeReturnPath('https://evil.test'), '/mypage');
});
