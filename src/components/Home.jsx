import { useState, useEffect } from 'react';
import { collection, query, where, getDocs, addDoc, deleteDoc, doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import './Home.css';

function Home({ user, onNavigateToChat }) {
  const [activeTab, setActiveTab] = useState('search');
  const [searchQuery, setSearchQuery] = useState('');
  const [allUsers, setAllUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [friendRequests, setFriendRequests] = useState([]);
  const [friends, setFriends] = useState([]);
  const [incomingRequests, setIncomingRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [user]);

  useEffect(() => {
    // Filter users based on search query
    if (searchQuery.trim()) {
      const filtered = allUsers.filter(u => 
        u.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.displayName.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredUsers(filtered);
    } else {
      setFilteredUsers(allUsers);
    }
  }, [searchQuery, allUsers]);

  const fetchData = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      // Fetch all users except current user
      const usersSnapshot = await getDocs(collection(db, 'users'));
      const usersData = usersSnapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .filter(u => u.uid !== user.uid);
      setAllUsers(usersData);
      setFilteredUsers(usersData);

      // Fetch friend requests sent by current user
      const sentRequestsQuery = query(
        collection(db, 'friends'),
        where('userId', '==', user.uid),
        where('status', '==', 'pending')
      );
      const sentRequestsSnapshot = await getDocs(sentRequestsQuery);
      const sentRequests = sentRequestsSnapshot.docs.map(doc => ({ 
        id: doc.id, 
        ...doc.data() 
      }));
      setFriendRequests(sentRequests);

      // Fetch incoming friend requests
      const incomingRequestsQuery = query(
        collection(db, 'friends'),
        where('friendId', '==', user.uid),
        where('status', '==', 'pending')
      );
      const incomingRequestsSnapshot = await getDocs(incomingRequestsQuery);
      const incoming = incomingRequestsSnapshot.docs.map(doc => ({ 
        id: doc.id, 
        ...doc.data() 
      }));
      setIncomingRequests(incoming);

      // Fetch friends (accepted requests) - fetch separately and combine
      const friendsQuery1 = query(
        collection(db, 'friends'),
        where('userId', '==', user.uid),
        where('status', '==', 'accepted')
      );
      const friendsQuery2 = query(
        collection(db, 'friends'),
        where('friendId', '==', user.uid),
        where('status', '==', 'accepted')
      );
      
      const [friendsSnapshot1, friendsSnapshot2] = await Promise.all([
        getDocs(friendsQuery1),
        getDocs(friendsQuery2)
      ]);
      
      const friendsData = [
        ...friendsSnapshot1.docs.map(doc => ({ id: doc.id, ...doc.data() })),
        ...friendsSnapshot2.docs.map(doc => ({ id: doc.id, ...doc.data() }))
      ];
      setFriends(friendsData);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendRequest = async (friendUser) => {
    try {
      await addDoc(collection(db, 'friends'), {
        userId: user.uid,
        friendId: friendUser.uid,
        status: 'pending',
        createdAt: serverTimestamp()
      });
      await fetchData(); // Refresh data
    } catch (error) {
      console.error('Error sending friend request:', error);
      alert('Failed to send friend request');
    }
  };

  const handleCancelRequest = async (requestId) => {
    try {
      await deleteDoc(doc(db, 'friends', requestId));
      await fetchData(); // Refresh data
    } catch (error) {
      console.error('Error canceling request:', error);
      alert('Failed to cancel request');
    }
  };

  const handleAcceptRequest = async (requestId) => {
    try {
      // Update the request status to accepted
      const requestDoc = doc(db, 'friends', requestId);
      await updateDoc(requestDoc, {
        status: 'accepted',
        updatedAt: serverTimestamp()
      });
      
      await fetchData(); // Refresh data
    } catch (error) {
      console.error('Error accepting request:', error);
      alert('Failed to accept request');
    }
  };

  const handleRejectRequest = async (requestId) => {
    try {
      await deleteDoc(doc(db, 'friends', requestId));
      await fetchData(); // Refresh data
    } catch (error) {
      console.error('Error rejecting request:', error);
      alert('Failed to reject request');
    }
  };

  const getButtonState = (friendUser) => {
    // Check if already friends
    const isFriend = friends.some(f => 
      (f.userId === user.uid && f.friendId === friendUser.uid) ||
      (f.friendId === user.uid && f.userId === friendUser.uid)
    );
    if (isFriend) return 'friends';

    // Check if request already sent
    const requestSent = friendRequests.find(r => r.friendId === friendUser.uid);
    if (requestSent) return { type: 'pending', id: requestSent.id };

    // Check if incoming request
    const incomingRequest = incomingRequests.find(r => r.userId === friendUser.uid);
    if (incomingRequest) return { type: 'incoming', id: incomingRequest.id };

    return 'none';
  };

  const getUserById = (userId) => {
    return allUsers.find(u => u.uid === userId);
  };

  return (
    <div className="home">
      <div className="search-box">
        <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="8"></circle>
          <path d="m21 21-4.35-4.35"></path>
        </svg>
        <input 
          type="text" 
          placeholder="Find new friends..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="tabs">
        <button 
          className={activeTab === 'search' ? 'active' : ''} 
          onClick={() => setActiveTab('search')}
        >
          Search
        </button>
        <button 
          className={activeTab === 'friends' ? 'active' : ''} 
          onClick={() => setActiveTab('friends')}
        >
          Friends
        </button>
        <button 
          className={activeTab === 'requests' ? 'active' : ''} 
          onClick={() => setActiveTab('requests')}
        >
          Requests
        </button>
      </div>

      <div className="tab-content">
        {activeTab === 'search' && (
          <div className="search-tab">
            <div className="section-header">
              <h2>Suggested People</h2>
            </div>
            <div className="results">
              {loading ? (
                <p className="empty-state">Loading...</p>
              ) : filteredUsers.length === 0 ? (
                <p className="empty-state">No users found</p>
              ) : (
                filteredUsers.map((friendUser) => {
                  const buttonState = getButtonState(friendUser);
                  return (
                    <div key={friendUser.uid} className="user-card">
                      <div className="user-avatar">
                        {friendUser.photoURL ? (
                          <img src={friendUser.photoURL} alt={friendUser.username} />
                        ) : (
                          friendUser.username.charAt(0).toUpperCase()
                        )}
                      </div>
                      <div className="user-info">
                        <h3>{friendUser.displayName || friendUser.username}</h3>
                        <p>@{friendUser.username}</p>
                      </div>
                      {buttonState === 'friends' ? (
                        <button className="action-btn friends-btn" disabled>
                          Friends
                        </button>
                      ) : buttonState.type === 'pending' ? (
                        <button 
                          className="action-btn cancel-btn"
                          onClick={() => handleCancelRequest(buttonState.id)}
                        >
                          Cancel
                        </button>
                      ) : buttonState.type === 'incoming' ? (
                        <button 
                          className="action-btn accept-btn"
                          onClick={() => handleAcceptRequest(buttonState.id)}
                        >
                          Accept
                        </button>
                      ) : (
                        <button 
                          className="action-btn add-btn"
                          onClick={() => handleSendRequest(friendUser)}
                        >
                          Add
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {activeTab === 'friends' && (
          <div className="friends-tab">
            <div className="section-header">
              <h2>Your Friends</h2>
            </div>
            <div className="friends-list">
              {loading ? (
                <p className="empty-state">Loading...</p>
              ) : friends.length === 0 ? (
                <p className="empty-state">No friends yet. Start by searching!</p>
              ) : (
                friends.map((friendship) => {
                  const friendId = friendship.userId === user.uid ? friendship.friendId : friendship.userId;
                  const friendUser = getUserById(friendId);
                  if (!friendUser) return null;
                  
                  return (
                    <div key={friendship.id} className="user-card">
                      <div className="user-avatar">
                        {friendUser.photoURL ? (
                          <img src={friendUser.photoURL} alt={friendUser.username} />
                        ) : (
                          friendUser.username.charAt(0).toUpperCase()
                        )}
                      </div>
                      <div className="user-info">
                        <h3>{friendUser.displayName || friendUser.username}</h3>
                        <p>@{friendUser.username}</p>
                      </div>
                      <button 
                        className="action-btn message-btn"
                        onClick={() => onNavigateToChat && onNavigateToChat(friendUser)}
                      >
                        Message
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {activeTab === 'requests' && (
          <div className="requests-tab">
            <div className="section-header">
              <h2>Your Requests</h2>
            </div>
            <div className="requests-list">
              {loading ? (
                <p className="empty-state">Loading...</p>
              ) : incomingRequests.length === 0 ? (
                <p className="empty-state">No friend requests</p>
              ) : (
                incomingRequests.map((request) => {
                  const requesterUser = getUserById(request.userId);
                  if (!requesterUser) return null;
                  
                  return (
                    <div key={request.id} className="user-card">
                      <div className="user-avatar">
                        {requesterUser.photoURL ? (
                          <img src={requesterUser.photoURL} alt={requesterUser.username} />
                        ) : (
                          requesterUser.username.charAt(0).toUpperCase()
                        )}
                      </div>
                      <div className="user-info">
                        <h3>{requesterUser.displayName || requesterUser.username}</h3>
                        <p>@{requesterUser.username}</p>
                      </div>
                      <div className="request-actions">
                        <button 
                          className="action-btn accept-btn"
                          onClick={() => handleAcceptRequest(request.id)}
                        >
                          Accept
                        </button>
                        <button 
                          className="action-btn reject-btn"
                          onClick={() => handleRejectRequest(request.id)}
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Home;
