export interface UserPreferences {
  theme?: 'light' | 'dark';
  rememberEmail?: boolean;
  email?: string;
}

const PREFERENCES_COOKIE = 'ao_suitcase_preferences';
const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

const getCookie = (name: string): string | undefined =>
  document.cookie
    .split('; ')
    .find(cookie => cookie.startsWith(`${name}=`))
    ?.slice(name.length + 1);

export const getUserPreferences = (): UserPreferences => {
  const value = getCookie(PREFERENCES_COOKIE);
  if (!value) return {};

  try {
    return JSON.parse(decodeURIComponent(value)) as UserPreferences;
  } catch {
    document.cookie = `${PREFERENCES_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
    return {};
  }
};

export const setUserPreferences = (preferences: UserPreferences): void => {
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  const value = encodeURIComponent(JSON.stringify(preferences));

  document.cookie = `${PREFERENCES_COOKIE}=${value}; Path=/; Max-Age=${COOKIE_MAX_AGE_SECONDS}; SameSite=Lax${secure}`;
};
