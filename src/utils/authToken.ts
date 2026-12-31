import Cookies from 'js-cookie';

// The token lives in sessionStorage, which belongs to one tab, so different
// accounts can be logged in side by side. A cookie is shared by every tab.
const AUTH_TOKEN_KEY = 'admin_authToken';

export const getStoredToken = (): string | null => {
  // Left by older versions, which kept the token in a shared cookie.
  Cookies.remove(AUTH_TOKEN_KEY);
  return sessionStorage.getItem(AUTH_TOKEN_KEY);
};

export const storeToken = (token: string) => sessionStorage.setItem(AUTH_TOKEN_KEY, token);

export const removeStoredToken = () => sessionStorage.removeItem(AUTH_TOKEN_KEY);
