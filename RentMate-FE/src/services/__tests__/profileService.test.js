import profileService from '../profileService';
import httpClient from '../httpClient';
import { API_ENDPOINTS } from '../../utils/constants';

// Mock httpClient
jest.mock('../httpClient');

describe('profileService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('getProfile', () => {
        it('should fetch user profile successfully', async () => {
            const mockProfile = { id: 1, email: 'test@example.com', firstName: 'Test', lastName: 'User' };
            httpClient.get.mockResolvedValue({ data: mockProfile });

            const result = await profileService.getProfile();

            expect(httpClient.get).toHaveBeenCalledWith(API_ENDPOINTS.ME);
            expect(result).toEqual(mockProfile);
        });

        it('should handle getProfile error', async () => {
            const error = new Error('Network error');
            httpClient.get.mockRejectedValue(error);

            await expect(profileService.getProfile()).rejects.toThrow(error);
            expect(console.error).toHaveBeenCalledWith('Get profile error:', error);
        });
    });

    describe('updateProfile', () => {
        it('should update user profile successfully', async () => {
            const profileData = { firstName: 'Updated', lastName: 'User' };
            const mockResponse = { success: true, message: 'Profile updated' };
            httpClient.put.mockResolvedValue({ data: mockResponse });

            const result = await profileService.updateProfile(profileData);

            expect(httpClient.put).toHaveBeenCalledWith(API_ENDPOINTS.UPDATE_PROFILE, profileData);
            expect(result).toEqual(mockResponse);
        });

        it('should handle updateProfile error', async () => {
            const error = new Error('Update failed');
            const profileData = { firstName: 'Updated' };
            httpClient.put.mockRejectedValue(error);

            await expect(profileService.updateProfile(profileData)).rejects.toThrow(error);
            expect(console.error).toHaveBeenCalledWith('Update profile error:', error);
        });
    });

    describe('uploadAvatar', () => {
        it('should upload avatar successfully', async () => {
            const mockFile = new File(['avatar'], 'avatar.png', { type: 'image/png' });
            const mockResponse = { data: { avatarUrl: 'http://example.com/avatar.png' } };

            httpClient.post.mockResolvedValue(mockResponse);

            const result = await profileService.uploadAvatar(mockFile);

            expect(httpClient.post).toHaveBeenCalledWith(API_ENDPOINTS.UPLOAD_AVATAR, expect.any(FormData));
            // Check if FormData contains the file (checking indirectly via mock calls if possible, or just checking calls)
            const formDataArg = httpClient.post.mock.calls[0][1];
            expect(formDataArg).toBeInstanceOf(FormData);
            expect(formDataArg.get('file')).toBe(mockFile);

            expect(result).toEqual(mockResponse);
        });

        it('should handle uploadAvatar error', async () => {
            const mockFile = new File(['avatar'], 'avatar.png', { type: 'image/png' });
            const error = new Error('Upload failed');
            httpClient.post.mockRejectedValue(error);

            await expect(profileService.uploadAvatar(mockFile)).rejects.toThrow(error);
            expect(console.error).toHaveBeenCalledWith('Upload avatar error:', error);
        });
    });

    describe('deleteAccount', () => {
        it('should delete account successfully', async () => {
            const mockResponse = { success: true };
            httpClient.delete.mockResolvedValue({ data: mockResponse });

            const result = await profileService.deleteAccount();

            expect(httpClient.delete).toHaveBeenCalledWith(API_ENDPOINTS.DELETE_ACCOUNT);
            expect(result).toEqual(mockResponse);
        });

        it('should handle deleteAccount error', async () => {
            const error = new Error('Delete failed');
            httpClient.delete.mockRejectedValue(error);

            await expect(profileService.deleteAccount()).rejects.toThrow(error);
            expect(console.error).toHaveBeenCalledWith('Delete account error:', error);
        });
    });

    describe('getPublicProfile', () => {
        it('should fetch public profile successfully', async () => {
            const userId = '123';
            const mockProfile = { id: '123', name: 'Public User' };
            httpClient.get.mockResolvedValue({ data: mockProfile });

            const result = await profileService.getPublicProfile(userId);

            expect(httpClient.get).toHaveBeenCalledWith(`${API_ENDPOINTS.PUBLIC_PROFILE}${userId}`);
            expect(result).toEqual(mockProfile);
        });

        it('should handle getPublicProfile error', async () => {
            const userId = '123';
            const error = new Error('Not found');
            httpClient.get.mockRejectedValue(error);

            await expect(profileService.getPublicProfile(userId)).rejects.toThrow(error);
            expect(console.error).toHaveBeenCalledWith('Get public profile error:', error);
        });
    });

    describe('searchUserByEmail', () => {
        it('should search user by email successfully', async () => {
            const email = 'test@example.com';
            const mockResponse = { id: 1, email: 'test@example.com' };
            httpClient.get.mockResolvedValue({ data: mockResponse });

            const result = await profileService.searchUserByEmail(email);

            expect(httpClient.get).toHaveBeenCalledWith(`${API_ENDPOINTS.PROFILE}/search?email=${encodeURIComponent(email)}`);
            expect(result).toEqual(mockResponse);
        });

        it('should handle searchUserByEmail error', async () => {
            const email = 'test@example.com';
            const error = new Error('Search failed');
            httpClient.get.mockRejectedValue(error);

            await expect(profileService.searchUserByEmail(email)).rejects.toThrow(error);
            expect(console.error).toHaveBeenCalledWith('Search user error:', error);
        });
    });
});
