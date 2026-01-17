import { useState, useEffect } from 'react';
import { collection, query, where, getDocs, doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { updateProfile } from 'firebase/auth';
import { db, auth } from '../firebase';
import './Profile.css';

function Profile({ user, handleLogout, onEditModeChange }) {
  const [showSettings, setShowSettings] = useState(false);
  const [stats, setStats] = useState({
    totalFriends: 0,
    requests: 0,
    notifications: 0
  });
  const [memberSince, setMemberSince] = useState('');
  const [editUsername, setEditUsername] = useState(false);
  const [username, setUsername] = useState('');
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);

  const AVATAR_URLS = [
    'https://randomuser.me/api/portraits/lego/6.jpg',
    'https://randomuser.me/api/portraits/lego/2.jpg',
    'https://randomuser.me/api/portraits/lego/5.jpg',
    'https://randomuser.me/api/portraits/lego/0.jpg',
    'https://randomuser.me/api/portraits/lego/7.jpg',
    'https://randomuser.me/api/portraits/lego/1.jpg',
    'https://randomuser.me/api/portraits/lego/3.jpg',
    'https://randomuser.me/api/portraits/lego/4.jpg',
  ];

  useEffect(() => {
    const fetchUserData = async () => {
      if (!user) return;

      try {
        // Get user document
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          const userData = userDoc.data();
          setMemberSince(userData.createdAt ? new Date(userData.createdAt.toDate()).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : 'Recently');
          setUsername(userData.username || user.email.split('@')[0]);
        }

        // Get friends count
        const friendsQuery = query(
          collection(db, 'friends'),
          where('userId', '==', user.uid),
          where('status', '==', 'accepted')
        );
        const friendsSnapshot = await getDocs(friendsQuery);
        
        // Get friend requests count
        const requestsQuery = query(
          collection(db, 'friends'),
          where('friendId', '==', user.uid),
          where('status', '==', 'pending')
        );
        const requestsSnapshot = await getDocs(requestsQuery);

        // Get notifications count (unread messages)
        const notificationsQuery = query(
          collection(db, 'messages'),
          where('receiverId', '==', user.uid),
          where('read', '==', false)
        );
        const notificationsSnapshot = await getDocs(notificationsQuery);

        setStats({
          totalFriends: friendsSnapshot.size,
          requests: requestsSnapshot.size,
          notifications: notificationsSnapshot.size
        });
      } catch (error) {
        console.error('Error fetching user data:', error);
      }
    };

    fetchUserData();
  }, [user]);

  useEffect(() => {
    // Notify parent component when edit mode changes
    if (onEditModeChange) {
      onEditModeChange(showSettings);
    }
  }, [showSettings, onEditModeChange]);

  const handleAvatarSelect = async (avatarUrl) => {
    try {
      // Update Firebase Auth profile
      await updateProfile(auth.currentUser, {
        photoURL: avatarUrl
      });

      // Update Firestore user document
      await updateDoc(doc(db, 'users', user.uid), {
        photoURL: avatarUrl,
        updatedAt: serverTimestamp()
      });

      // Force reload to update UI
      window.location.reload();
    } catch (error) {
      console.error('Error updating avatar:', error);
      alert('Failed to update avatar. Please try again.');
    }
  };

  const handleSaveUsername = async () => {
    if (!username.trim()) {
      alert('Username cannot be empty');
      return;
    }

    try {
      // Update Firebase Auth profile
      await updateProfile(auth.currentUser, {
        displayName: username
      });

      // Update Firestore user document
      await updateDoc(doc(db, 'users', user.uid), {
        username: username,
        displayName: username,
        updatedAt: serverTimestamp()
      });

      setEditUsername(false);
      alert('Username updated successfully!');
    } catch (error) {
      console.error('Error updating username:', error);
      alert('Failed to update username. Please try again.');
    }
  };

  if (showSettings) {
    return (
      <div className="profile edit-profile-view">
        <div className="settings-header">
          <button className="back-btn" onClick={() => setShowSettings(false)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5M12 19l-7-7 7-7"/>
            </svg>
          </button>
          <h2>Edit Profile</h2>
        </div>

        <div className="settings-content">
          {/* Avatar Section */}
          <div className="edit-avatar-section">
            <div className="current-avatar">
              {user.photoURL ? (
                <img src={user.photoURL} alt="Avatar" />
              ) : (
                user.email.charAt(0).toUpperCase()
              )}
            </div>
            <button className="change-avatar-btn" onClick={() => setShowAvatarPicker(!showAvatarPicker)}>
              {showAvatarPicker ? 'Close' : 'Change Avatar'}
            </button>
          </div>

          {showAvatarPicker && (
            <div className="avatar-picker">
              <h4>Choose an avatar</h4>
              <div className="avatar-grid">
                {AVATAR_URLS.map((url, index) => (
                  <button
                    key={index}
                    className={`avatar-option ${user.photoURL === url ? 'selected' : ''}`}
                    onClick={() => handleAvatarSelect(url)}
                  >
                    <img src={url} alt={`Avatar ${index + 1}`} />
                    {user.photoURL === url && (
                      <div className="check-mark">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                          <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Username Field */}
          <div className="edit-fields">
            <div className="edit-field">
              <label>Username</label>
              {editUsername ? (
                <div className="edit-input-group">
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter username"
                    autoFocus
                  />
                  <div className="edit-actions">
                    <button className="save-btn" onClick={handleSaveUsername}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="20 6 9 17 4 12"></polyline>
                      </svg>
                    </button>
                    <button className="cancel-btn" onClick={() => setEditUsername(false)}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                      </svg>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="field-display">
                  <span>{username}</span>
                  <button className="edit-btn" onClick={() => setEditUsername(true)}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                    </svg>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="profile">


      <div className="profile-avatar-section">
        <div className="profile-avatar">
          {user.photoURL ? (
            <img src={user.photoURL} alt="Avatar" />
          ) : (
            user.email.charAt(0).toUpperCase()
          )}
        </div>
        <h2>{user.displayName || user.email.split('@')[0]}</h2>
        <p className="member-since">Member since {memberSince}</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>
            </svg>
          </div>
          <div className="stat-value">{stats.totalFriends}</div>
          <div className="stat-label">TOTAL FRIENDS</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="8.5" cy="7" r="4"></circle>
              <path d="M20 8v6M23 11h-6"></path>
            </svg>
          </div>
          <div className="stat-value">{stats.requests}</div>
          <div className="stat-label">REQUESTS</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
              <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
            </svg>
          </div>
          <div className="stat-value">{stats.notifications}</div>
          <div className="stat-label">NOTIFICATIONS</div>
        </div>
      </div>

      <div className="account-settings">
        <h3>ACCOUNT SETTINGS</h3>
        <div className="settings-list">
          <button className="setting-item-btn" onClick={() => setShowSettings(true)}>
            <div className="setting-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
            </div>
            <span>Edit Profile</span>
            <svg className="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="9 18 15 12 9 6"></polyline>
            </svg>
          </button>
          <button className="setting-item-btn">
            <div className="setting-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
              </svg>
            </div>
            <span>Notifications</span>
            <svg className="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="9 18 15 12 9 6"></polyline>
            </svg>
          </button>
        </div>
      </div>

      <button onClick={handleLogout} className="logout-btn">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
          <polyline points="16 17 21 12 16 7"></polyline>
          <line x1="21" y1="12" x2="9" y2="12"></line>
        </svg>
        Logout
      </button>
    </div>
  );
}

export default Profile;
