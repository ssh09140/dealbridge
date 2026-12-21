export class ApiError extends Error {
  constructor(message, status, details) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

/**
 * Spring Security에서 CSRF 보호가 활성화되어 있다.
 * POST/PUT/PATCH/DELETE 요청 전에 GET /api/auth/csrf로 토큰을 받는다.
 *
 * Spring의 HttpSessionCsrfTokenRepository 기본 응답 예:
 * { headerName: 'X-CSRF-TOKEN', parameterName: '_csrf', token: '...' }
 */
async function getCsrfHeader(baseURL, fetcher) {
  const response = await fetcher(`${baseURL}/api/auth/csrf`, {
    method: 'GET',
    credentials: 'include',
    headers: {
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    throw new ApiError('보안 토큰을 가져오지 못했습니다.', response.status);
  }

  const csrf = await response.json();

  if (!csrf?.headerName || !csrf?.token) {
    throw new ApiError('보안 토큰 응답 형식이 올바르지 않습니다.', response.status);
  }

  return csrf;
}

export function createHttpClient({
  baseURL = '',
  fetcher = fetch,
  onUnauthorized = () => {},
} = {}) {
  return async function request(path, { body, headers, ...options } = {}) {
    const method = (options.method || 'GET').toUpperCase();
    const requestHeaders = new Headers(headers);
    const isFormData = body instanceof FormData;

    requestHeaders.set('Accept', 'application/json');

    if (body !== undefined && !isFormData) {
      requestHeaders.set('Content-Type', 'application/json');
    }

    // GET 등 읽기 요청에는 CSRF 토큰을 붙이지 않는다.
    const needsCsrf = !['GET', 'HEAD', 'OPTIONS', 'TRACE'].includes(method);

    if (needsCsrf) {
      const csrf = await getCsrfHeader(baseURL, fetcher);
      // 이미 호출자가 토큰을 전달했다면 기존 헤더를 유지한다.
      if (!requestHeaders.has(csrf.headerName)) {
        requestHeaders.set(csrf.headerName, csrf.token);
      }
    }

    // 세션 쿠키(JSESSIONID)는 브라우저가 자동으로 전송한다.
    const response = await fetcher(`${baseURL}${path}`, {
      ...options,
      method,
      credentials: 'include',
      headers: requestHeaders,
      body: body === undefined
        ? undefined
        : isFormData
          ? body
          : JSON.stringify(body),
    });

    // 204 응답은 JSON 본문이 없다. Spring 로그인/로그아웃이 이에 해당한다.
    const raw = response.status === 204 ? '' : await response.text();
    let data = raw;

    if (raw && response.headers.get('content-type')?.includes('application/json')) {
      try {
        data = JSON.parse(raw);
      } catch {
        throw new ApiError('서버 응답을 읽을 수 없습니다.', response.status);
      }
    }

    if (!response.ok) {
      if (response.status === 401) {
        onUnauthorized();
      }

      const fallback = response.status === 401
        ? '로그인이 필요합니다.'
        : '요청을 처리하지 못했습니다. 다시 시도해 주세요.';

      throw new ApiError(data?.message || fallback, response.status, data);
    }

    return data || null;
  };
}
