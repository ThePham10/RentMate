import React from 'react';

/**
 * ProfileHeader - Displays the profile header with avatar and user info
 * Used in the Profile page for both view and edit modes
 */
const ProfileHeader = ({
  profileData,
  editData,
  isEditing,
  uploading,
  onAvatarChange,
  onEditClick,
}) => {
  const displayAvatarUrl = isEditing ? editData?.avatarUrl : profileData?.avatarUrl;

  return (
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
              ) : displayAvatarUrl ? (
                <img
                  src={displayAvatarUrl}
                  alt="Profile"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
              ) : null}
              <div
                className="w-full h-full flex items-center justify-center bg-purple-500"
                style={{ display: displayAvatarUrl ? 'none' : 'flex' }}
              >
                <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                </svg>
              </div>
            </div>

            {/* Camera Button - only shown in edit mode */}
            {isEditing && (
              <label
                htmlFor="avatar-upload"
                className={`absolute bottom-0 right-0 bg-white rounded-full p-2 cursor-pointer hover:bg-gray-50 shadow-lg transition-all ${
                  uploading ? 'opacity-50 cursor-not-allowed' : ''
                }`}
                title="Upload photo"
              >
                <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
                <input
                  id="avatar-upload"
                  type="file"
                  accept="image/*"
                  onChange={onAvatarChange}
                  disabled={uploading}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {/* User Info */}
          <div className="text-white">
            <h1 className="text-3xl font-bold mb-1">{profileData?.fullName || 'User'}</h1>
            <p className="text-purple-100">{profileData?.email}</p>
          </div>
        </div>

        {/* Edit Button - only shown in view mode */}
        {!isEditing && onEditClick && (
          <button
            onClick={onEditClick}
            className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-6 py-2.5 rounded-lg backdrop-blur-sm border border-white/20 transition-all"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
              />
            </svg>
            Edit Profile
          </button>
        )}
      </div>
    </div>
  );
};

export default ProfileHeader;
