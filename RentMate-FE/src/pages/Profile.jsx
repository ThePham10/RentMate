import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { profileService } from '../services/profileService';
import AppLayout from '../components/common/AppLayout';
import Button from '../components/common/Button';
import Input from '../components/common/Input';

const Profile = () => {
  const navigate = useNavigate();
  const { user, logout, updateUser } = useAuth();
  const toast = useToast();
  const hasFetchedRef = useRef(false);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [profileData, setProfileData] = useState({
    fullName: '',
    email: '',
    phoneNumber: '',
    address: '',
    streetNumber: '',
    streetName: '',
    ward: '',
    district: '',
    city: '',
    latitude: 0,
    longitude: 0,
  });

  const [editData, setEditData] = useState({
    fullName: '',
    phoneNumber: '',
    address: '',
    streetNumber: '',
    streetName: '',
    ward: '',
    district: '',
    city: '',
    avatarUrl: ''
  });

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);
      const data = await profileService.getProfile();

      const profile = {
        fullName: data.fullName || '',
        email: data.email || '',
        phoneNumber: data.phoneNumber || '',
        address: data.address || '',
        streetNumber: data.streetNumber || '',
        streetName: data.streetName || '',
        ward: data.ward || '',
        district: data.district || '',
        city: data.city || '',
        latitude: data.latitude || 0,
        longitude: data.longitude || 0,
        avatarUrl: data.avatarUrl || ''
      };

      setProfileData(profile);

      setEditData({
        fullName: profile.fullName,
        phoneNumber: profile.phoneNumber,
        address: profile.address,
        streetNumber: profile.streetNumber,
        streetName: profile.streetName,
        ward: profile.ward,
        district: profile.district,
        city: profile.city,
        avatarUrl: profile.avatarUrl
      });

    } catch (error) {
      console.error('Error fetching profile:', error);
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  }, [updateUser]);

  useEffect(() => {
    if (hasFetchedRef.current) return;
    hasFetchedRef.current = true;
    fetchProfile();
  }, [fetchProfile]);


  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5MB');
      return;
    }

    try {
      setUploading(true);
      setMessage({ type: '', text: '' });

      const previewUrl = URL.createObjectURL(file);

      setEditData(prev => ({
        ...prev,
        avatarUrl: previewUrl,
        avatarFile: file
      }));

      toast.info('Image selected. Click "Save Changes" to upload.');
    } catch (error) {
      console.error('Error selecting image:', error);
      toast.error('Failed to select image');
    } finally {
      setUploading(false);
    }
  };

  const handleEditClick = () => {
    setIsEditing(true);
    setEditData({
      fullName: profileData.fullName,
      phoneNumber: profileData.phoneNumber,
      address: profileData.address,
      streetNumber: profileData.streetNumber,
      streetName: profileData.streetName,
      ward: profileData.ward,
      district: profileData.district,
      city: profileData.city,
      avatarUrl: profileData.avatarUrl
    });
    setMessage({ type: '', text: '' });
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditData({
      fullName: profileData.fullName,
      phoneNumber: profileData.phoneNumber,
      address: profileData.address,
      streetNumber: profileData.streetNumber,
      streetName: profileData.streetName,
      ward: profileData.ward,
      district: profileData.district,
      city: profileData.city,
      avatarUrl: profileData.avatarUrl
    });
    setMessage({ type: '', text: '' });

    if (editData.avatarFile) {
      URL.revokeObjectURL(editData.avatarUrl);
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();

    if (
      editData.phoneNumber &&
      (editData.phoneNumber.length < 6 || editData.phoneNumber.length > 11)
    ) {
      toast.error('Phone number must be between 6 and 11 digits.');
      return;
    }
    try {
      setLoading(true);

      let newAvatarUrl = editData.avatarUrl;
      if (editData.avatarFile) {
        try {
          toast.info('Uploading avatar...');
          const uploadResponse = await profileService.uploadAvatar(editData.avatarFile);
          newAvatarUrl = uploadResponse.avatarUrl;
          updateUser({ avatarUrl: newAvatarUrl });
          if (editData.avatarUrl && editData.avatarUrl.startsWith('blob:')) {
            URL.revokeObjectURL(editData.avatarUrl);
          }
        } catch (uploadError) {
          console.error('Avatar upload failed:', uploadError);
          toast.error('Failed to upload avatar: ' + (uploadError.message || 'Unknown error'));
          setLoading(false);
          return;
        }
      }

      const profilePayload = {
        fullName: editData.fullName,
        phoneNumber: editData.phoneNumber ? editData.phoneNumber : null,
        address: editData.address ? editData.address : null,
        streetNumber: editData.streetNumber || null,
        streetName: editData.streetName || null,
        ward: editData.ward || null,
        district: editData.district || null,
        city: editData.city || null
      };


      const updatedProfileResponse = await profileService.updateProfile(profilePayload);

      const returned = (updatedProfileResponse && updatedProfileResponse.data) ? updatedProfileResponse.data : updatedProfileResponse || {};

      const updatedFullProfile = {
        fullName: returned.fullName ?? profilePayload.fullName,
        phoneNumber: returned.phoneNumber ?? profilePayload.phoneNumber,
        address: returned.address ?? profilePayload.address,
        streetNumber: returned.streetNumber ?? profilePayload.streetNumber,
        streetName: returned.streetName ?? profilePayload.streetName,
        ward: returned.ward ?? profilePayload.ward,
        district: returned.district ?? profilePayload.district,
        city: returned.city ?? profilePayload.city,
        latitude: returned.latitude ?? profileData.latitude,
        longitude: returned.longitude ?? profileData.longitude,
        avatarUrl: newAvatarUrl ?? returned.avatarUrl ?? profileData.avatarUrl,
        email: returned.email ?? profileData.email
      };

      // Update auth context and local storage with the new values
      updateUser({
        fullName: updatedFullProfile.fullName,
        avatarUrl: updatedFullProfile.avatarUrl,
        phoneNumber: updatedFullProfile.phoneNumber,
        address: updatedFullProfile.address
      });

      // Update local profile state so the UI shows the new address/phone immediately
      setProfileData(updatedFullProfile);


      toast.success('Profile updated successfully!');
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error(error.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };


  const handlePasswordUpdate = async (e) => {
    e.preventDefault();

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    if (passwordData.newPassword.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }

    try {
      setLoading(true);


      toast.success('Password updated successfully!');
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
      setShowPasswordForm(false);
    } catch (error) {
      console.error('Error updating password:', error);
      toast.error(error.message || 'Failed to update password');
    } finally {
      setLoading(false);
    }
  };


  const handleDeleteAccount = async () => {
    if (!window.confirm('Are you sure you want to delete your account?')) return;

    try {
      setLoading(true);
      await profileService.deleteAccount();

      logout();
      navigate('/login', { replace: true });

    } catch (error) {
      toast.error(error.message || 'Failed to delete account');
      setLoading(false);
    }
  };


  if (loading && !profileData.email) {
    return (
      <AppLayout>
        <div className="flex justify-center items-center min-h-[400px]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-gray-600 hover:text-gray-800 mb-6 transition-colors"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Dashboard
        </button>

        {/* Message Alert */}
        {message.text && (
          <div className={`mb-6 p-4 rounded-lg ${message.type === 'success'
            ? 'bg-green-50 text-green-800 border border-green-200'
            : message.type === 'info'
              ? 'bg-blue-50 text-blue-800 border border-blue-200'
              : 'bg-red-50 text-red-800 border border-red-200'
            }`}>
            {message.text}
          </div>
        )}

        {/* Profile Card */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-6">
          {/* Header Section - Purple Background */}
          <div className="bg-gradient-to-r from-purple-600 to-purple-700 p-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-6">
                {/* Avatar */}
                <div className="relative">
                  <div className="w-28 h-28 rounded-full overflow-hidden bg-purple-400/30 border-4 border-white/20 backdrop-blur-sm">
                    {uploading ? (
                      <div className="w-full h-full flex items-center justify-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
                      </div>
                    ) : (isEditing ? editData.avatarUrl : profileData.avatarUrl) ? (
                      <img
                        src={isEditing ? editData.avatarUrl : profileData.avatarUrl}
                        alt="Profile"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'flex';
                        }}
                      />
                    ) : null}
                    <div className="w-full h-full flex items-center justify-center bg-purple-500" style={{ display: (isEditing ? editData.avatarUrl : profileData.avatarUrl) ? 'none' : 'flex' }}>
                      <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                      </svg>
                    </div>
                  </div>

                  {/* Camera Button */}
                  {isEditing && (
                    <label
                      htmlFor="avatar-upload"
                      className={`absolute bottom-0 right-0 bg-white rounded-full p-2 cursor-pointer hover:bg-gray-50 shadow-lg transition-all ${uploading ? 'opacity-50 cursor-not-allowed' : ''
                        }`}
                      title="Upload photo"
                    >
                      <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <input
                        id="avatar-upload"
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarChange}
                        disabled={uploading}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>

                {/* User Info */}
                <div className="text-white">
                  <h1 className="text-3xl font-bold mb-1">
                    {profileData.fullName || 'User'}
                  </h1>
                  <p className="text-purple-100">{profileData.email}</p>
                </div>
              </div>

              {/* Edit Button */}
              {!isEditing && (
                <button
                  onClick={handleEditClick}
                  className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-6 py-2.5 rounded-lg backdrop-blur-sm border border-white/20 transition-all"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                  Edit Profile
                </button>
              )}
            </div>
          </div>

          {/* Content Section */}
          <div className="p-8">
            {isEditing ? (
              /* Edit Mode - Form */
              <form onSubmit={handleProfileUpdate}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Email Address */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <input
                        type="email"
                        value={profileData.email}
                        disabled
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg bg-gray-50 text-gray-500 cursor-not-allowed"
                      />
                    </div>
                  </div>

                  {/* Full Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Full Name
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                      </div>
                      <input
                        type="text"
                        value={editData.fullName}
                        onChange={(e) => setEditData({ ...editData, fullName: e.target.value })}
                        placeholder="Enter your full name"
                        required
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      />
                    </div>
                  </div>

                  {/* Phone Number */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phone Number
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                      </div>
                      <input
                        type="tel"
                        value={editData.phoneNumber}
                        onChange={(e) => setEditData({ ...editData, phoneNumber: e.target.value })}
                        placeholder="Enter your phone number"
                        className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      />
                    </div>
                  </div>

                  {/* Structured Address Fields */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Address
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Street Number */}
                      <div>
                        <input
                          type="text"
                          value={editData.streetNumber}
                          onChange={(e) => setEditData({ ...editData, streetNumber: e.target.value })}
                          placeholder="Street Number (e.g., 1014)"
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        />
                      </div>

                      {/* Street Name */}
                      <div>
                        <input
                          type="text"
                          value={editData.streetName}
                          onChange={(e) => setEditData({ ...editData, streetName: e.target.value })}
                          placeholder="Street Name (e.g., Pham Van Dong)"
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        />
                      </div>

                      {/* Ward */}
                      <div>
                        <input
                          type="text"
                          value={editData.ward}
                          onChange={(e) => setEditData({ ...editData, ward: e.target.value })}
                          placeholder="Ward (e.g., Hiep Binh Chanh)"
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        />
                      </div>

                      {/* District */}
                      <div>
                        <input
                          type="text"
                          value={editData.district}
                          onChange={(e) => setEditData({ ...editData, district: e.target.value })}
                          placeholder="District (e.g., Thu Duc)"
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        />
                      </div>

                      {/* City */}
                      <div className="md:col-span-2">
                        <input
                          type="text"
                          value={editData.city}
                          onChange={(e) => setEditData({ ...editData, city: e.target.value })}
                          placeholder="City (e.g., Ho Chi Minh City)"
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        />
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      These fields help provide more detailed location information
                    </p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    disabled={loading}
                    className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-6 py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 flex items-center gap-2"
                  >
                    {loading && (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    )}
                    {loading ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            ) : (
              /* View Mode */
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Email Address */}
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-2">
                    Email Address
                  </label>
                  <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                    <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    <span className="text-gray-900">{profileData.email}</span>
                  </div>
                </div>

                {/* Full Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-2">
                    Full Name
                  </label>
                  <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                    <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    <span className="text-gray-900">{profileData.fullName || 'Not set'}</span>
                  </div>
                </div>

                {/* Phone Number */}
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-2">
                    Phone Number
                  </label>
                  <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                    <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                    <span className="text-gray-900">{profileData.phoneNumber || 'Not set'}</span>
                  </div>
                </div>

                {/* Address */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-500 mb-2">
                    Address
                  </label>
                  <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                    {(profileData.streetNumber || profileData.streetName || profileData.ward || profileData.district || profileData.city) ? (
                      <>
                        <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <span className="text-gray-900">
                          {[
                            profileData.streetNumber,
                            profileData.streetName,
                            profileData.ward,
                            profileData.district,
                            profileData.city
                          ].filter(Boolean).join(', ')}
                        </span>
                      </>
                    ) : (
                      <span className="text-gray-500">Not set</span>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Security Section
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden mb-6">
          <div className="p-8">
            <h2 className="text-xl font-semibold mb-4 text-gray-900">Security</h2>
            
            {!showPasswordForm ? (
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-gray-700">Password</p>
                  <p className="text-xs text-gray-500 mt-1">••••••••</p>
                </div>
                <button
                  onClick={() => setShowPasswordForm(true)}
                  className="px-6 py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                >
                  Change Password
                </button>
              </div>
            ) : (
              <form onSubmit={handlePasswordUpdate} className="space-y-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-medium text-gray-900">Change Password</h3>
                  <button
                    type="button"
                    onClick={() => {
                      setShowPasswordForm(false);
                      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
                    }}
                    className="text-gray-500 hover:text-gray-700 text-2xl leading-none"
                  >
                    ×
                  </button>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Current Password
                  </label>
                  <Input
                    type="password"
                    value={passwordData.currentPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                    placeholder="Enter current password"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    New Password
                  </label>
                  <Input
                    type="password"
                    value={passwordData.newPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                    placeholder="Enter new password"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">Minimum 8 characters</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Confirm New Password
                  </label>
                  <Input
                    type="password"
                    value={passwordData.confirmPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                    placeholder="Confirm new password"
                    required
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => {
                      setShowPasswordForm(false);
                      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
                    }}
                    className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-6 py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50"
                  >
                    {loading ? 'Updating...' : 'Update Password'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div> */}

        {/* Warning Section */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden border-2 border-red-200">
          <div className="p-8">
            <div className="flex items-center gap-2 mb-4">
              <svg className="w-6 h-6 text-red-600" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2L1 21h22L12 2zm0 3.5L19.5 19h-15L12 5.5zM11 10v4h2v-4h-2zm0 5v2h2v-2h-2z" />
              </svg>
              <h2 className="text-xl font-semibold text-red-600">Warning</h2>
            </div>
            <div className="bg-red-50 border border-red-200 rounded-lg p-6">
              <p className="text-sm text-gray-700 mb-4">
                Once you delete your account, there is no going back. Please be certain.
              </p>
              <button
                onClick={handleDeleteAccount}
                disabled={loading}
                className="flex items-center gap-2 px-6 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Delete Account
              </button>
            </div>
          </div>
        </div>
      </div>
    </AppLayout >
  );
};

export default Profile;