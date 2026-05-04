function ChatList({ chats, activeChatId, onSelectChat, onDeleteChat }) {
  const handleDelete = (e, chatId) => {
    e.stopPropagation();
    if (confirm('确定要删除这个对话吗？')) {
      onDeleteChat(chatId);
    }
  };

  return (
    <div className="chat-list-container">
      {chats.length === 0 ? (
        <div className="empty-chat-list">
          <p>暂无对话记录</p>
        </div>
      ) : (
        chats.map(chat => (
          <div 
            key={chat.id}
            className={`chat-item ${chat.id === activeChatId ? 'active' : ''}`}
            onClick={() => onSelectChat(chat.id)}
          >
            <div className="chat-item-title" title={chat.title}>
              {chat.title || '无标题对话'}
            </div>
            <button 
              className="chat-item-delete"
              onClick={(e) => handleDelete(e, chat.id)}
              title="删除对话"
            >
              ✕
            </button>
          </div>
        ))
      )}
    </div>
  );
}

export default ChatList;
