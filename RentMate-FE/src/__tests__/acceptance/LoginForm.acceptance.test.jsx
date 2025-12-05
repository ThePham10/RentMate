import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import LoginForm from '../../components/auth/LoginForm';

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate
  };
});

const mockLogin = vi.fn();
vi.mock('../../context/AuthContext', () => ({
  useAuth: () => ({
    login: mockLogin
  })
}));

const createStorage = () => {
  let store = {};
  return {
    getItem: (key) => (key in store ? store[key] : null),
    setItem: (key, value) => {
      store[key] = value;
    },
    removeItem: (key) => {
      delete store[key];
    }
  };
};

const renderLoginForm = () =>
  render(
    <MemoryRouter>
      <LoginForm />
    </MemoryRouter>
  );

beforeEach(() => {
  globalThis.localStorage = createStorage();
  mockLogin.mockReset();
  mockNavigate.mockReset();
});

describe('LoginForm acceptance flow', () => {
  it('routes landlords to their dashboard after a successful login', async () => {
    mockLogin.mockImplementation(async () => {
      globalThis.localStorage.setItem('user_data', JSON.stringify({ roles: ['ROLE_LANDLORD'] }));
    });

    renderLoginForm();

    await userEvent.type(screen.getByPlaceholderText('you@example.com'), 'landlord@example.com');
    await userEvent.type(screen.getByPlaceholderText('Enter your password'), 'superPass1');

    await userEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith({ email: 'landlord@example.com', password: 'superPass1' });
    });
    expect(mockNavigate).toHaveBeenCalledWith('/landlord/dashboard');
  });

  it('routes tenants to the property catalogue after login', async () => {
    mockLogin.mockImplementation(async () => {
      globalThis.localStorage.setItem('user_data', JSON.stringify({ roles: ['ROLE_TENANT'] }));
    });

    renderLoginForm();

    await userEvent.type(screen.getByPlaceholderText('you@example.com'), 'tenant@example.com');
    await userEvent.type(screen.getByPlaceholderText('Enter your password'), 'tenantPass1');

    await userEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith({ email: 'tenant@example.com', password: 'tenantPass1' });
    });
    expect(mockNavigate).toHaveBeenCalledWith('/browse-properties');
  });
});
