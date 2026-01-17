import { useState, useEffect } from 'react';
import { collection, query, where, getDocs, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import ChatConversation from './ChatConversation';
import './Chat.css';

function Chat({ user, onConversationChange, selectedFriend }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedChat, setSelectedChat] = useState(null);
  const [friends, setFriends] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [conversations, setConversations] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFriends();
    fetchUsers();
  }, [user]);

  // Auto-select friend when navigating from Home
  useEffect(() => {
    if (selectedFriend && allUsers.length > 0) {
      setSelectedChat({
        ...selectedFriend,
        conversationId: getConversationId(user.uid, selectedFriend.uid)
      });
      if (onConversationChange) onConversationChange(true);
    }
  }, [selectedFriend, allUsers, user, onConversationChange]);

  useEffect(() => {
    if (friends.length === 0) return;

    // Set up real-time listeners for each friend's conversation
    const unsubscribes = friends.map(friend => {
      const conversationId = getConversationId(user.uid, friend.uid);
      const messagesQuery = query(
        collection(db, 'messages'),
        where('conversationId', '==', conversationId),
        orderBy('createdAt', 'desc')
      );

      return onSnapshot(
        messagesQuery, 
        (snapshot) => {
          const lastMessage = snapshot.docs[0];
          if (lastMessage) {
            const data = lastMessage.data();
            setConversations(prev => ({
              ...prev,
              [friend.uid]: {
                lastMessage: data.text,
                lastMessageTime: data.createdAt,
                unread: data.receiverId === user.uid && !data.read
              }
            }));
          }
        },
        (error) => {
          console.error('Error listening to messages:', error);
          // Silently handle the error - conversation will just show "Start a conversation"
        }
      );
    });

    return () => unsubscribes.forEach(unsub => unsub());
  }, [friends, user]);
  
  const fetchUsers = async () => {
    try {
      const usersSnapshot = await getDocs(collection(db, 'users'));
      const usersData = usersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setAllUsers(usersData);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const fetchFriends = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      // Fetch friends - split into two queries and combine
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
        ...friendsSnapshot1.docs.map(doc => {
          const data = doc.data();
          return { id: doc.id, uid: data.friendId, ...data };
        }),
        ...friendsSnapshot2.docs.map(doc => {
          const data = doc.data();
          return { id: doc.id, uid: data.userId, ...data };
        })
      ];
      
      setFriends(friendsData);
    } catch (error) {
      console.error('Error fetching friends:', error);
    } finally {
      setLoading(false);
    }
  };

  const getConversationId = (uid1, uid2) => {
    return [uid1, uid2].sort().join('_');
  };

  const getUserById = (userId) => {
    return allUsers.find(u => u.uid === userId);
  };

  const handleChatSelect = (friend) => {
    const friendUser = getUserById(friend.uid);
    if (!friendUser) return;

    setSelectedChat({
      ...friendUser,
      conversationId: getConversationId(user.uid, friend.uid)
    });
    if (onConversationChange) onConversationChange(true);
  };

  const handleBackToList = () => {
    setSelectedChat(null);
    if (onConversationChange) onConversationChange(false);
  };

  const filteredFriends = friends.filter(friend => {
    const friendUser = getUserById(friend.uid);
    if (!friendUser) return false;
    
    const searchLower = searchQuery.toLowerCase();
    return (
      friendUser.username.toLowerCase().includes(searchLower) ||
      friendUser.displayName?.toLowerCase().includes(searchLower)
    );
  });

  if (selectedChat) {
    return <ChatConversation chat={selectedChat} user={user} onBack={handleBackToList} />;
  }

  return (
    <div className="chat-page">
      <div className="chat-search">
        <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="8"></circle>
          <path d="m21 21-4.35-4.35"></path>
        </svg>
        <input 
          type="text" 
          placeholder="Search" 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="chat-list">
        {loading ? (
          <p className="empty-state">Loading...</p>
        ) : filteredFriends.length === 0 ? (
          <p className="empty-state">No conversations yet</p>
        ) : (
          filteredFriends.map((friend) => {
            const friendUser = getUserById(friend.uid);
            if (!friendUser) return null;

            const conversation = conversations[friend.uid];
            
            return (
              <div 
                key={friend.uid} 
                className="chat-item"
                onClick={() => handleChatSelect(friend)}
              >
                <div className="chat-avatar">
                  {friendUser.photoURL ? (
                    <img src={friendUser.photoURL} alt={friendUser.username} />
                  ) : (
                    friendUser.username.charAt(0).toUpperCase()
                  )}
                  <div className="online-indicator"></div>
                </div>
                <div className="chat-info">
                  <div className="chat-header">
                    <h3>{friendUser.displayName || friendUser.username}</h3>
                    {conversation?.lastMessageTime && (
                      <span className="chat-time">
                        {new Date(conversation.lastMessageTime.toDate()).toLocaleTimeString('en-US', { 
                          hour: 'numeric', 
                          minute: '2-digit' 
                        })}
                      </span>
                    )}
                  </div>
                  <p className={conversation?.unread ? 'unread' : ''}>
                    {conversation?.lastMessage || 'Start a conversation'}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default Chat;
