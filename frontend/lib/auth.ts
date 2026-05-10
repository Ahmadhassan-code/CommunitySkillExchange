import Cookies from 'js-cookie';
import { User } from '@/types';

export function saveAuth(jwt: string, user: User) {
  Cookies.set('jwt', jwt, { expires: 7, sameSite: 'strict' });
  Cookies.set('user', JSON.stringify(user), { expires: 7, sameSite: 'strict' });
}

export function clearAuth() {
  Cookies.remove('jwt');
  Cookies.remove('user');
}

export function getUser(): User | null {
  const raw = Cookies.get('user');
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export function getToken(): string | null {
  return Cookies.get('jwt') || null;
}

export function isAuthenticated(): boolean {
  return !!Cookies.get('jwt');
}

export function isAdmin(): boolean {
  const user = getUser();
  return user?.role === 'admin';
}
