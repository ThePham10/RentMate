import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { profileService } from '../services/profileService';
import { useForm } from '../hooks/useForm';
import { VALIDATION_RULES } from '../utils/constants';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import AppLayout from '../components/common/AppLayout';

const Profile = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [apiError, setApiError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isEditing, setIsEditing] = useState(false); 
  const [originalValues, setOriginalValues] = useState(null); 

  const {
    values,
    errors,
    isSubmitting,
    setIsSubmitting,
    handleChange,
    handleBlur,
    validate,
    setValues
  } = useForm(
    {
      fullName: '',
      email: '',
      phoneNumber: '',
      address: '',
      avatarUrl: ''
    },
    {
      fullName: VALIDATION_RULES.fullName,
      phoneNumber: { ...VALIDATION_RULES.phoneNumber, required: false }
    }
  );

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setIsLoading(true);
      const profile = await profileService.getProfile();
      const profileData = {
        fullName: profile.fullName || '',
        email: profile.email || '',
        phoneNumber: profile.phoneNumber || '',
        address: profile.address || '',
        avatarUrl: profile.avatarUrl || ''
      };
      setValues(profileData);
      setOriginalValues(profileData); 
    } catch (error) {
      setApiError(error.message || 'Failed to load profile');
    } finally {
      setIsLoading(false);
    }
  };

 
  const handleEdit = () => {
    setIsEditing(true);
    setApiError('');
    setSuccessMessage('');
  };

  
  const handleCancel = () => {
    setIsEditing(false);
    setValues(originalValues); 
    setApiError('');
    setSuccessMessage('');
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    setSuccessMessage('');

    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const updatedProfile = await profileService.updateProfile({
        fullName: values.fullName,
        phoneNumber: values.phoneNumber,
        address: values.address,
        avatarUrl: values.avatarUrl
      });
      
      
      const newProfileData = {
        fullName: updatedProfile.fullName || '',
        email: updatedProfile.email || '',
        phoneNumber: updatedProfile.phoneNumber || '',
        address: updatedProfile.address || '',
        avatarUrl: updatedProfile.avatarUrl || ''
      };
      setOriginalValues(newProfileData);
      setValues(newProfileData);
      
      setSuccessMessage('Profile updated successfully!');
      setIsEditing(false); 
      
      
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      setApiError(error.message || 'Failed to update profile');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await profileService.deleteAccount();
      await logout();
      navigate('/');
    } catch (error) {
      setApiError(error.message || 'Failed to delete account');
      setShowDeleteConfirm(false);
    }
  };

  const UserIcon = () => (
    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-5 h-5">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  );

  const MailIcon = () => (
    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-5 h-5">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
  );

  const PhoneIcon = () => (
    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-5 h-5">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
    </svg>
  );

  const LocationIcon = () => (
    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-5 h-5">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );

  const ImageIcon = () => (
    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-5 h-5">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  );

  const EditIcon = () => (
    <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" className="w-5 h-5">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
    </svg>
  );

  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Back Button */}
        <div className="mb-6">
          <button
            onClick={() => navigate('/dashboard')}
            className="inline-flex items-center text-gray-600 hover:text-gray-900 transition-colors"
          >
            <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Dashboard
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-primary-600 to-primary-700 px-8 py-12">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-6">
                <div className="h-24 w-24 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center overflow-hidden border-4 border-white/30">
                  {values.avatarUrl ? (
                    <img src={values.avatarUrl} alt="Avatar" className="h-full w-full object-cover" />
                  ) : (
                    <UserIcon />
                  )}
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-white mb-2">{values.fullName || 'User Profile'}</h1>
                  <p className="text-primary-100">{values.email}</p>
                </div>
              </div>

            
              {!isEditing && (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleEdit}
                  className="bg-white/20 hover:bg-white/30 backdrop-blur-sm border-white/30 text-white"
                >
                  <EditIcon />
                  <span className="ml-2">Edit Profile</span>
                </Button>
              )}
            </div>
          </div>

          {/* Form */}
          <div className="px-8 py-8">
            {apiError && (
              <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded-lg animate-fade-in">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm text-red-700">{apiError}</p>
                  </div>
                </div>
              </div>
            )}

            {successMessage && (
              <div className="mb-6 bg-green-50 border-l-4 border-green-500 p-4 rounded-lg animate-fade-in">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm text-green-700">{successMessage}</p>
                  </div>
                </div>
              </div>
            )}

            
            {!isEditing ? (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Email - Read Only */}
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Email Address
                    </label>
                    <div className="flex items-center px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg">
                      <MailIcon />
                      <span className="ml-3 text-gray-900">{values.email}</span>
                    </div>
                  </div>

                  {/* Full Name */}
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Full Name
                    </label>
                    <div className="flex items-center px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg">
                      <UserIcon />
                      <span className="ml-3 text-gray-900">{values.fullName || 'Not set'}</span>
                    </div>
                  </div>

                  {/* Phone Number */}
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Phone Number
                    </label>
                    <div className="flex items-center px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg">
                      <PhoneIcon />
                      <span className="ml-3 text-gray-900">{values.phoneNumber || 'Not set'}</span>
                    </div>
                  </div>

                  {/* Avatar URL */}
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Avatar URL
                    </label>
                    <div className="flex items-center px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg">
                      <ImageIcon />
                      <span className="ml-3 text-gray-900 truncate">{values.avatarUrl || 'Not set'}</span>
                    </div>
                  </div>
                </div>

                {/* Address - Full Width */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Address
                  </label>
                  <div className="flex items-center px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg">
                    <LocationIcon />
                    <span className="ml-3 text-gray-900">{values.address || 'Not set'}</span>
                  </div>
                </div>
              </div>
            ) : (
              /* ✅ EDIT MODE - Form có thể chỉnh sửa */
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Email - Disabled */}
                  <Input
                    label="Email Address"
                    type="email"
                    name="email"
                    value={values.email}
                    icon={MailIcon}
                    disabled
                    readOnly
                  />

                  {/* Full Name */}
                  <Input
                    label="Full Name"
                    type="text"
                    name="fullName"
                    value={values.fullName}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={errors.fullName}
                    icon={UserIcon}
                    placeholder="John Doe"
                    required
                  />

                  {/* Phone Number */}
                  <Input
                    label="Phone Number"
                    type="tel"
                    name="phoneNumber"
                    value={values.phoneNumber}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={errors.phoneNumber}
                    icon={PhoneIcon}
                    placeholder="+84 123 456 789"
                  />

                  {/* Avatar URL */}
                  <Input
                    label="Avatar URL"
                    type="url"
                    name="avatarUrl"
                    value={values.avatarUrl}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    icon={ImageIcon}
                    placeholder="https://example.com/avatar.jpg"
                  />
                </div>

                {/* Address - Full Width */}
                <Input
                  label="Address"
                  type="text"
                  name="address"
                  value={values.address}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  icon={LocationIcon}
                  placeholder="123 Main St, City, Country"
                />

                
                <div className="flex gap-4 pt-4">
                  <Button
                    type="submit"
                    className="flex-1"
                    loading={isSubmitting}
                    disabled={isSubmitting}
                  >
                    <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Save Changes
                  </Button>

                  <Button
                    type="button"
                    variant="secondary"
                    onClick={handleCancel}
                    disabled={isSubmitting}
                    className="flex-1"
                  >
                    <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    Cancel
                  </Button>
                </div>
              </form>
            )}

            {/* Danger Zone */}
            <div className="mt-12 pt-8 border-t border-gray-200">
              <h3 className="text-lg font-semibold text-red-600 mb-4">⚠️ Warning</h3>
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-sm text-gray-700 mb-4">
                  Once you delete your account, there is no going back. Please be certain.
                </p>
                {!showDeleteConfirm ? (
                  <Button
                    type="button"
                    variant="danger"
                    onClick={() => setShowDeleteConfirm(true)}
                  >
                    🗑️ Delete Account
                  </Button>
                ) : (
                  <div className="space-y-3">
                    <p className="text-sm font-semibold text-red-700">
                      Are you absolutely sure?
                    </p>
                    <div className="flex gap-3">
                      <Button
                        type="button"
                        variant="danger"
                        onClick={handleDeleteAccount}
                      >
                        Yes, Delete My Account
                      </Button>
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => setShowDeleteConfirm(false)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default Profile;