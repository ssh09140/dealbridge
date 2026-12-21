import test from 'node:test';
import assert from 'node:assert/strict';
import { createHttpClient, ApiError } from './httpClient.js';

test('POST requests fetch CSRF token and include session credentials', async () => {
  const requests = [];

  const request = createHttpClient({
    baseURL: 'https://api.example.test',
    fetcher: async (url, init) => {
      requests.push({ url, ...init });

      if (url.endsWith('/api/auth/csrf')) {
        return Response.json({
          headerName: 'X-CSRF-TOKEN',
          parameterName: '_csrf',
          token: 'session-token',
        });
      }

      return Response.json({ id: 7 });
    },
  });

  const result = await request('/api/listings', {
    method: 'POST',
    body: { active: false },
  });

  assert.equal(requests.length, 2);
  assert.equal(requests[0].url, 'https://api.example.test/api/auth/csrf');
  assert.equal(requests[1].url, 'https://api.example.test/api/listings');
  assert.equal(requests[1].credentials, 'include');
  assert.equal(requests[1].headers.get('X-CSRF-TOKEN'), 'session-token');
  assert.equal(requests[1].headers.get('Content-Type'), 'application/json');
  assert.equal(requests[1].body, '{"active":false}');
  assert.deepEqual(result, { id: 7 });
});

test('caller-provided CSRF header is preserved', async () => {
  const request = createHttpClient({
    fetcher: async (url, init) => {
      if (url === '/api/auth/csrf') {
        return Response.json({ headerName: 'X-CSRF-TOKEN', token: 'server-token' });
      }

      assert.equal(init.headers.get('X-CSRF-TOKEN'), 'custom-token');
      return new Response(null, { status: 204 });
    },
  });

  assert.equal(await request('/api/auth/login', {
    method: 'POST',
    headers: { 'X-CSRF-TOKEN': 'custom-token' },
  }), null);
});

test('401 invalidates authentication and preserves the server error', async () => {
  let expired = 0;
  const request = createHttpClient({
    fetcher: async () => Response.json({ message: '세션 만료' }, { status: 401 }),
    onUnauthorized: () => expired++,
  });

  await assert.rejects(
    request('/api/businesses/me'),
    error => error instanceof ApiError
      && error.status === 401
      && error.message === '세션 만료'
  );

  assert.equal(expired, 1);
});

test('204 responses return null and FormData preserves its content type', async () => {
  const form = new FormData();
  form.set('name', '업체');

  const request = createHttpClient({
    fetcher: async (url, init) => {
      if (url === '/api/auth/csrf') {
        return Response.json({ headerName: 'X-CSRF-TOKEN', token: 'token' });
      }

      assert.equal(init.body, form);
      assert.equal(init.headers.has('Content-Type'), false);
      return new Response(null, { status: 204 });
    },
  });

  assert.equal(await request('/api/file', { method: 'POST', body: form }), null);
});

test('GET requests do not fetch CSRF token', async () => {
  let calls = 0;
  const request = createHttpClient({
    fetcher: async () => {
      calls++;
      return Response.json({ content: [] });
    },
  });

  await request('/api/businesses');
  assert.equal(calls, 1);
});

test('HTML errors never expose the HTML document as a user-facing message', async () => {
  const request = createHttpClient({
    fetcher: async () => new Response('<html>proxy failure</html>', { status: 502 }),
  });

  await assert.rejects(
    request('/api/businesses'),
    error => error.status === 502 && !error.message.includes('<html>')
  );
});
