import { apiRequest, setAuthToken } from '@/lib/apiClient';
import {
  fakeAuthDb,
  shouldDisableFakeMemberFallback,
  shouldUseFakeMemberDb,
} from '@/lib/fakeMemberDb';

const withFallback = async (remoteCall, fallbackCall) => {
  if (shouldUseFakeMemberDb()) {
    return fallbackCall();
  }

  try {
    return await remoteCall();
  } catch (error) {
    if (shouldDisableFakeMemberFallback()) {
      throw error;
    }

    const shouldFallback =
      error?.status === 404 ||
      error?.message === 'Failed to fetch' ||
      error?.message?.includes('NetworkError') ||
      error?.message?.includes('Load failed');

    if (!shouldFallback) {
      throw error;
    }

    console.warn('Falling back to fake member database:', error.message);
    return fallbackCall();
  }
};

export const getCurrentMember = () =>
  withFallback(
    () => apiRequest('/me'),
    () => fakeAuthDb.getCurrentMember()
  );

export async function loginMember(email, password) {
  const data = await withFallback(
    () => apiRequest('/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
    () => fakeAuthDb.loginMember(email, password)
  );

  setAuthToken(data.token || null);
  return data;
}

export async function registerMember(email, password, options = {}) {
  const data = await withFallback(
    () => apiRequest('/register', {
      method: 'POST',
      body: JSON.stringify({
        email,
        password,
        first_name: options?.data?.first_name || '',
        last_name: options?.data?.last_name || '',
      }),
    }),
    () => fakeAuthDb.registerMember(email, password, options)
  );

  setAuthToken(data.token || null);
  return data;
}

export async function logoutMember() {
  try {
    return await withFallback(
      () => apiRequest('/logout', { method: 'POST' }),
      () => fakeAuthDb.logoutMember()
    );
  } finally {
    setAuthToken(null);
  }
}

export const requestPasswordReset = (email) =>
  withFallback(
    () => apiRequest('/reset-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),
    () => fakeAuthDb.requestPasswordReset(email)
  );

export const updateMemberProfile = (updates) =>
  withFallback(
    () => apiRequest('/profile', {
      method: 'PATCH',
      body: JSON.stringify(updates),
    }),
    () => fakeAuthDb.updateMemberProfile(updates)
  );

export const submitContactMessage = ({ name, email, message }) =>
  withFallback(
    () => apiRequest('/contact', {
      method: 'POST',
      body: JSON.stringify({ name, email, message }),
    }),
    () => fakeAuthDb.submitContactMessage({ name, email, message })
  );

export const getLatestPodcasts = () =>
  withFallback(
    () => apiRequest('/podcasts'),
    () => fakeAuthDb.getLatestPodcasts()
  );
