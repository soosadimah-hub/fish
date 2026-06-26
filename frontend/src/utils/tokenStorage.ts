const ACCESS_KEY = 'accessToken';
const REFRESH_KEY = 'refreshToken';
const REMEMBER_KEY = 'rememberMe';

export const tokenStorage = {
  getAccessToken(): string | null {
    return localStorage.getItem(ACCESS_KEY) || sessionStorage.getItem(ACCESS_KEY);
  },

  getRefreshToken(): string | null {
    return localStorage.getItem(REFRESH_KEY) || sessionStorage.getItem(REFRESH_KEY);
  },

  isRemembered(): boolean {
    return localStorage.getItem(REMEMBER_KEY) === 'true';
  },

  setTokens(accessToken: string, refreshToken: string, rememberMe: boolean) {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
    sessionStorage.removeItem(ACCESS_KEY);
    sessionStorage.removeItem(REFRESH_KEY);

    const storage = rememberMe ? localStorage : sessionStorage;
    storage.setItem(ACCESS_KEY, accessToken);
    storage.setItem(REFRESH_KEY, refreshToken);
    localStorage.setItem(REMEMBER_KEY, String(rememberMe));
  },

  updateTokens(accessToken: string, refreshToken: string) {
    const rememberMe = this.isRemembered();
    this.setTokens(accessToken, refreshToken, rememberMe);
  },

  clear() {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
    localStorage.removeItem(REMEMBER_KEY);
    sessionStorage.removeItem(ACCESS_KEY);
    sessionStorage.removeItem(REFRESH_KEY);
  },
};
