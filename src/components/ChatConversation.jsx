import { useState, useEffect, useRef } from 'react';
import { collection, query, where, onSnapshot, addDoc, serverTimestamp, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import './ChatConversation.css';

function ChatConversation({ chat, user, onBack }) {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const messagesEndRef = useRef(null);
  const emojiPickerRef = useRef(null);

  const emojis = ['😀', '😂', '😍', '🥰', '😊', '😎', '🤔', '😢', '😭', '😡', '👍', '👎', '❤️', '🔥', '✨', '🎉', '💯', '🙏', '👏', '🤝'];

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(event.target)) {
        setShowEmojiPicker(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!chat.conversationId) return;

    // Real-time listener for messages
    const messagesQuery = query(
      collection(db, 'messages'),
      where('conversationId', '==', chat.conversationId),
      orderBy('createdAt', 'asc')
    );

    const unsubscribe = onSnapshot(messagesQuery, (snapshot) => {
      const messagesData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setMessages(messagesData);
    });

    return () => unsubscribe();
  }, [chat.conversationId]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!message.trim()) return;

    try {
      await addDoc(collection(db, 'messages'), {
        conversationId: chat.conversationId,
        senderId: user.uid,
        receiverId: chat.uid,
        text: message.trim(),
        read: false,
        createdAt: serverTimestamp()
      });
      setMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message');
    }
  };

  const handleThumbsUp = async () => {
    try {
      await addDoc(collection(db, 'messages'), {
        conversationId: chat.conversationId,
        senderId: user.uid,
        receiverId: chat.uid,
        text: '👍',
        read: false,
        createdAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Error sending thumbs up:', error);
    }
  };

  const handleEmojiClick = (emoji) => {
    setMessage(prev => prev + emoji);
    setShowEmojiPicker(false);
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return 'Just now';
    const date = timestamp.toDate();
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  };

  const isOnlyEmoji = (text) => {
    // Remove all emoji and check if anything is left
    const emojiRegex = /[\p{Emoji}\p{Emoji_Presentation}\p{Emoji_Modifier}\p{Emoji_Component}]/gu;
    const withoutEmoji = text.replace(emojiRegex, '').trim();
    return withoutEmoji.length === 0 && text.trim().length > 0;
  };

  const bundleMessages = (messages) => {
    if (messages.length === 0) return [];
    
    const bundles = [];
    let currentBundle = {
      senderId: messages[0].senderId,
      messages: [messages[0]],
      timestamp: messages[0].createdAt
    };

    for (let i = 1; i < messages.length; i++) {
      const msg = messages[i];
      const prevMsg = messages[i - 1];
      
      // Check if message is from same sender and within 2 minutes
      const timeDiff = msg.createdAt && prevMsg.createdAt 
        ? (msg.createdAt.toDate() - prevMsg.createdAt.toDate()) / 1000 / 60 
        : 0;
      
      if (msg.senderId === currentBundle.senderId && timeDiff < 2) {
        currentBundle.messages.push(msg);
      } else {
        bundles.push(currentBundle);
        currentBundle = {
          senderId: msg.senderId,
          messages: [msg],
          timestamp: msg.createdAt
        };
      }
    }
    
    bundles.push(currentBundle);
    return bundles;
  };

  return (
    <div className="chat-conversation">
      <div className="conversation-header">
        <button className="back-btn" onClick={onBack}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 19l-7-7 7-7"/>
          </svg>
        </button>
        <div className="header-user">
          <div className="header-avatar online">
            {chat.photoURL ? (
              <img src={chat.photoURL} alt={chat.username} />
            ) : (
              chat.username?.charAt(0).toUpperCase()
            )}
          </div>
          <div className="header-info">
            <h2>{chat.displayName || chat.username}</h2>
            <span className="status">Active now</span>
          </div>
        </div>
      </div>

      <div className="messages-container">
        {messages.length === 0 ? (
          <div className="empty-messages">
            <p>No messages yet. Start the conversation!</p>
          </div>
        ) : (
          <>
            <div className="date-divider">TODAY</div>
            {bundleMessages(messages).map((bundle, bundleIndex) => {
              const isMine = bundle.senderId === user.uid;
              return (
                <div key={bundleIndex} className={`message-bundle ${isMine ? 'me' : 'them'}`}>
                  {!isMine && (
                    <div className="message-avatar">
                      {chat.photoURL ? (
                        <img src={chat.photoURL} alt={chat.username} />
                      ) : (
                        chat.username?.charAt(0).toUpperCase()
                      )}
                    </div>
                  )}
                  <div className="message-content">
                    {bundle.messages.map((msg) => {
                      const emojiOnly = isOnlyEmoji(msg.text);
                      return (
                        <div key={msg.id} className={`message-bubble ${isMine ? 'me' : 'them'} ${emojiOnly ? 'emoji-only' : ''}`}>
                          {msg.text}
                        </div>
                      );
                    })}
                    <span className="message-time">{formatTime(bundle.timestamp)}</span>
                  </div>
                </div>
              );
            })}
          </>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="message-input-container">
        <div className="emoji-picker-wrapper" ref={emojiPickerRef}>
          <button className="input-icon-btn" onClick={() => setShowEmojiPicker(!showEmojiPicker)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"></circle>
              <path d="M8 14s1.5 2 4 2 4-2 4-2"></path>
              <line x1="9" y1="9" x2="9.01" y2="9"></line>
              <line x1="15" y1="9" x2="15.01" y2="9"></line>
            </svg>
          </button>
          {showEmojiPicker && (
            <div className="emoji-picker">
              {emojis.map((emoji, index) => (
                <button key={index} className="emoji-btn" onClick={() => handleEmojiClick(emoji)}>
                  {emoji}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="text-input-wrapper">
          <input
            type="text"
            placeholder="Aa"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          />
          {message.trim() ? (
            <button className="send-btn" onClick={handleSend}>
              Send
            </button>
          ) : null}
        </div>
        {!message.trim() && (
          <button className="thumbs-up-btn" onClick={handleThumbsUp}>
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"></path>
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}

export default ChatConversation;
