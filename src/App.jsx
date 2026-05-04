import { useState, useEffect } from 'react';
import './App.css';
import ChatList from './components/ChatList';
import ChatWindow from './components/ChatWindow';
import { useLocalStorage } from './hooks/useLocalStorage';

function App() {
  const [chats, setChats] = useLocalStorage('ai-chat-app-chats', []);
  const [activeChatId, setActiveChatId] = useState(null);
  const [apiKey, setApiKey] = useLocalStorage('ai-chat-app-api-key', 'sk-3b4f20d3d547425ea10360b836886fac');

  const activeChat = chats.find(chat => chat.id === activeChatId);

  const hasEmptyChat = chats.some(chat => chat.messages.length === 0);

  const createNewChat = () => {
    if (hasEmptyChat) {
      const emptyChat = chats.find(chat => chat.messages.length === 0);
      if (emptyChat) {
        setActiveChatId(emptyChat.id);
        return;
      }
    }
    
    const newChat = {
      id: Date.now().toString(),
      title: '新对话',
      messages: [],
      createdAt: new Date().toISOString(),
    };
    setChats([newChat, ...chats]);
    setActiveChatId(newChat.id);
  };

  const deleteChat = (chatId) => {
    const updatedChats = chats.filter(chat => chat.id !== chatId);
    setChats(updatedChats);
    if (activeChatId === chatId) {
      setActiveChatId(updatedChats.length > 0 ? updatedChats[0].id : null);
    }
  };

  const updateChat = (chatId, updates) => {
    const updatedChats = chats.map(chat => 
      chat.id === chatId ? { ...chat, ...updates } : chat
    );
    setChats(updatedChats);
  };

  const addMessage = (chatId, message) => {
    const chat = chats.find(c => c.id === chatId);
    if (!chat) return;

    const updatedMessages = [...chat.messages, message];
    const title = chat.messages.length === 0 
      ? message.content.slice(0, 30) + (message.content.length > 30 ? '...' : '')
      : chat.title;

    updateChat(chatId, {
      messages: updatedMessages,
      title,
    });
  };

  useEffect(() => {
    if (chats.length === 0) {
      createNewChat();
    } else if (!activeChatId) {
      setActiveChatId(chats[0].id);
    }
  }, [chats.length]);

  return (
    <div className="app-container">
      <div className="sidebar">
        <div className="sidebar-header">
          <button className="new-chat-btn" onClick={createNewChat}>
            <span>+</span> 新对话
          </button>
        </div>
        
        <div className="chat-list">
          <ChatList 
            chats={chats}
            activeChatId={activeChatId}
            onSelectChat={setActiveChatId}
            onDeleteChat={deleteChat}
          />
        </div>
        
        <div className="sidebar-footer">
          <div className="api-key-section">
            <label className="api-key-label">DeepSeek API Key</label>
            <input
              type="password"
              className="api-key-input"
              placeholder="sk-..."
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
            />
          </div>
        </div>
      </div>
      
      <div className="main-content">
        <ChatWindow 
          chat={activeChat}
          apiKey={apiKey}
          onAddMessage={addMessage}
          onUpdateChat={updateChat}
        />
      </div>
    </div>
  );
}

export default App;
