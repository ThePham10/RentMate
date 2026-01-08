import authService from '../authServices';
import httpClient from '../httpClient';
import profileService from '../profileService';
import { setToken, getToken, removeToken, setUser, getUser, removeUser, setUserID, getUserID, removeUserID } from '../../utils/storage';
import { API_ENDPOINTS } from '../../utils/constants';

// Mock dependencies
jest.mock('../httpClient');
jest.mock('../profileService');
jest.mock('../../utils/storage');

describe('authService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('login', () => {
        it('should login successfully and set token/user data', async () => {
            const credentials = { email: 'test@example.com', password: 'password' };
            const mockLoginResponse = { accessToken: 'fake-token' };
            const mockUserProfile = { email: 'test@example.com' };
            const mockUserId = { userId: '123' };

            httpClient.post.mockResolvedValue({ data: mockLoginResponse });
            // authService.getCurrentUser calls httpClient.get(API_ENDPOINTS.ME)
            httpClient.get.mockResolvedValue({ data: mockUserProfile });

            // Need to mock fetchUserID behavior indirectly or rely on mocked searchUserByEmail if isolate
            // However fetchUserID calls profileService.searchUserByEmail
            profileService.searchUserByEmail.mockResolvedValue(mockUserId);

            const result = await authService.login(credentials);

            expect(httpClient.post).toHaveBeenCalledWith(API_ENDPOINTS.LOGIN, credentials);
            expect(setToken).toHaveBeenCalledWith('fake-token');
            // Verify profile loading flow
            // Note: We can't easily spy on internal methods of the same object (authService.getCurrentUser called by authService.login)
            // unless we redesign how we export or how we verify.
            // But we can verify side effects (localStorage calls)

            // Since we mocked httpClient.get for getCurrentUser:
            expect(httpClient.get).toHaveBeenCalledWith(API_ENDPOINTS.ME);

            expect(result).toEqual(mockLoginResponse);
        });

        it('should handle login error', async () => {
            const credentials = { email: 'test@example.com', password: 'wrong' };
            const error = new Error('Login failed');
            httpClient.post.mockRejectedValue(error);

            await expect(authService.login(credentials)).rejects.toThrow(error);
            expect(setToken).not.toHaveBeenCalled();
        });
    });

    describe('register', () => {
        it('should register successfully', async () => {
            const userData = { fullName: 'Test User', email: 'test@example.com', password: 'password', role: 'Tenant' };
            const mockResponse = { success: true };
            httpClient.post.mockResolvedValue({ data: mockResponse });

            const result = await authService.register(userData);

            expect(httpClient.post).toHaveBeenCalledWith(API_ENDPOINTS.REGISTER, {
                fullName: userData.fullName,
                email: userData.email,
                password: userData.password,
                roleName: userData.role
            });
            expect(result).toEqual(mockResponse);
        });

        it('should handle register error', async () => {
            const userData = { email: 'test@example.com' };
            const error = new Error('Register failed');
            httpClient.post.mockRejectedValue(error);

            await expect(authService.register(userData)).rejects.toThrow(error);
        });
    });

    describe('logout', () => {
        it('should logout and clear storage', async () => {
            httpClient.post.mockResolvedValue({});

            await authService.logout();

            expect(httpClient.post).toHaveBeenCalledWith(API_ENDPOINTS.LOGOUT);
            expect(removeToken).toHaveBeenCalled();
            expect(removeUser).toHaveBeenCalled();
            expect(removeUserID).toHaveBeenCalled();
        });

        it('should clear storage even if api call fails', async () => {
            httpClient.post.mockRejectedValue(new Error('Network error'));

            await authService.logout();

            expect(removeToken).toHaveBeenCalled();
            expect(removeUser).toHaveBeenCalled();
        });
    });

    describe('getCurrentUser', () => {
        it('should fetch current user and update storage', async () => {
            const mockUser = { email: 'test@example.com' };
            httpClient.get.mockResolvedValue({ data: mockUser });
            profileService.searchUserByEmail.mockResolvedValue({ userId: '123' });

            const result = await authService.getCurrentUser();

            expect(httpClient.get).toHaveBeenCalledWith(API_ENDPOINTS.ME);
            expect(setUser).toHaveBeenCalledWith(mockUser);
            // setUserID should be called via internal fetchUserID
            expect(profileService.searchUserByEmail).toHaveBeenCalledWith(mockUser.email);
            expect(result).toEqual(mockUser);
        });

        it('should return null on error', async () => {
            httpClient.get.mockRejectedValue(new Error('Not found'));

            const result = await authService.getCurrentUser();

            expect(result).toBeNull();
        });
    });

    describe('fetchUserID', () => {
        it('should fetch user ID via profile service', async () => {
            const user = { email: 'test@example.com' };
            profileService.searchUserByEmail.mockResolvedValue({ userId: '123' });

            const result = await authService.fetchUserID(user);

            expect(profileService.searchUserByEmail).toHaveBeenCalledWith(user.email);
            expect(result).toBe('123');
        });

        it('should return null if search fails', async () => {
            profileService.searchUserByEmail.mockRejectedValue(new Error('Error'));
            const result = await authService.fetchUserID({ email: 'test@example.com' });
            expect(result).toBeNull();
        });
    });

    describe('isAuthenticated', () => {
        it('should return true if token exists', () => {
            getToken.mockReturnValue('valid-token');
            expect(authService.isAuthenticated()).toBe(true);
        });

        it('should return false if token does not exist', () => {
            getToken.mockReturnValue(null);
            expect(authService.isAuthenticated()).toBe(false);
        });
    });

    describe('getUser', () => {
        it('should return user from storage', () => {
            const mockUser = { name: 'Test' };
            getUser.mockReturnValue(mockUser);
            expect(authService.getUser()).toEqual(mockUser);
        });
    });

    describe('getUserID', () => {
        it('should return userID from storage', () => {
            getUserID.mockReturnValue('123');
            expect(authService.getUserID()).toBe('123');
        });
    });

    describe('getToken', () => {
        it('should return token from storage', () => {
            getToken.mockReturnValue('jwt-token');
            expect(authService.getToken()).toBe('jwt-token');
        });
    });
});
