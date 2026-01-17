import { signOut } from 'firebase/auth';
import { useState } from 'react';
import { auth } from '../firebase';
import Home from './Home';
import Chat from './Chat';
import Profile from './Profile';
import './Dashboard.css';

function Dashboard({ user, setUser, currentPage, setCurrentPage, theme, toggleTheme }) {
  const [inConversation, setInConversation] = useState(false);
  const [inEditProfile, setInEditProfile] = useState(false);
  const [selectedFriend, setSelectedFriend] = useState(null);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setUser(null);
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const handleNavigateToChat = (friendUser) => {
    setSelectedFriend(friendUser);
    setCurrentPage('chat');
  };

  const getPageTitle = () => {
    switch (currentPage) {
      case 'home':
        return 'Sanvaad';
      case 'chat':
        return 'Chats';
      case 'profile':
        return 'Profile';
      default:
        return 'Sanvaad';
    }
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <Home user={user} onNavigateToChat={handleNavigateToChat} />;
      case 'chat':
        return <Chat user={user} onConversationChange={setInConversation} selectedFriend={selectedFriend} />;
      case 'profile':
        return <Profile user={user} handleLogout={handleLogout} onEditModeChange={setInEditProfile} />;
      default:
        return <Home user={user} onNavigateToChat={handleNavigateToChat} />;
    }
  };

  return (
    <div className="dashboard">
      {!inConversation && !inEditProfile && (
        <header className="top-bar">
          <div className="logo-container">
            <img src="/favicon.png" alt="Chats" className="logo-icon" />
            <h1 className="logo">{getPageTitle()}</h1>
          </div>
          <button className="theme-toggle" onClick={toggleTheme}>
            {theme === 'light' ? (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="5"></circle>
                <line x1="12" y1="1" x2="12" y2="3"></line>
                <line x1="12" y1="21" x2="12" y2="23"></line>
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
                <line x1="1" y1="12" x2="3" y2="12"></line>
                <line x1="21" y1="12" x2="23" y2="12"></line>
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
              </svg>
            )}
          </button>
        </header>
      )}
      
      <div className="page-content">
        {renderPage()}
      </div>

      {!inConversation && !inEditProfile && (
        <nav className="bottom-nav">
        <button 
          className={currentPage === 'home' ? 'active' : ''} 
          onClick={() => setCurrentPage('home')}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
            <polyline points="9 22 9 12 15 12 15 22"></polyline>
          </svg>
          <span>Home</span>
        </button>
        <button 
          className={currentPage === 'chat' ? 'active' : ''} 
          onClick={() => {
            setSelectedFriend(null); // Clear selected friend when clicking nav
            setCurrentPage('chat');
          }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
          </svg>
          <span>Chat</span>
        </button>
        <button 
          className={currentPage === 'profile' ? 'active' : ''} 
          onClick={() => setCurrentPage('profile')}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
            <circle cx="12" cy="7" r="4"></circle>
          </svg>
          <span>Profile</span>
        </button>
      </nav>
      )}
    </div>
  );
}

export default Dashboard;
