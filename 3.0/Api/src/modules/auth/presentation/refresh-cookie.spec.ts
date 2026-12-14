import { clearRefreshCookie, setRefreshCookie } from './refresh-cookie';

describe('setRefreshCookie', () => {
  const ambiente = process.env.NODE_ENV;

  afterEach(() => {
    process.env.NODE_ENV = ambiente;
  });

  it.each([
    ['production', true],
    ['development', false],
  ])('should set an httpOnly cookie in %s', (nodeEnv, secure) => {
    process.env.NODE_ENV = nodeEnv;
    const res: any = { cookie: jest.fn() };

    setRefreshCookie(res, 'token');

    expect(res.cookie).toHaveBeenCalledWith('refresh_token', 'token', {
      httpOnly: true,
      secure,
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: '/auth',
    });
  });
});

describe('clearRefreshCookie', () => {
  it('should clear the cookie on the same path it was set', () => {
    const res: any = { clearCookie: jest.fn() };
    clearRefreshCookie(res);
    expect(res.clearCookie).toHaveBeenCalledWith('refresh_token', {
      path: '/auth',
    });
  });
});
