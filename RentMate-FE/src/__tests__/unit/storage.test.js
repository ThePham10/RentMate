import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getToken, getUser, removeToken, removeUser, setToken, setUser } from '../../utils/storage';

const createStorageMock = () => {
  let store = {};
  return {
    getItem: vi.fn((key) => (key in store ? store[key] : null)),
    setItem: vi.fn((key, value) => {
      store[key] = value;
    }),
    removeItem: vi.fn((key) => {
      delete store[key];
    }),
    clear: vi.fn(() => {
      store = {};
    })
  };
};

beforeEach(() => {
  globalThis.localStorage = createStorageMock();
});

describe('storage helpers', () => {
  it('persists and retrieves JWT tokens safely', () => {
    setToken('token-123');
    expect(globalThis.localStorage.setItem).toHaveBeenCalledWith('auth_token', 'token-123');
    expect(getToken()).toBe('token-123');
  });

  it('clears token data gracefully', () => {
    setToken('token-123');
    removeToken();
    expect(globalThis.localStorage.removeItem).toHaveBeenCalledWith('auth_token');
    expect(getToken()).toBeNull();
  });

  it('serializes complex user payloads', () => {
    const user = { id: 'u-1', roles: ['ROLE_TENANT'] };
    setUser(user);
    expect(globalThis.localStorage.setItem).toHaveBeenCalledWith('user_data', JSON.stringify(user));
    expect(getUser()).toEqual(user);
  });

  it('removes user payloads safely', () => {
    setUser({ id: 'u-2' });
    removeUser();
    expect(globalThis.localStorage.removeItem).toHaveBeenCalledWith('user_data');
    expect(getUser()).toBeNull();
  });
});
