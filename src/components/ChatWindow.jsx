import { useState, useEffect, useRef } from 'react';
import { sendMessageToDeepSeek } from '../services/deepseekApi';

function ChatWindow({ chat, apiKey, onAddMessage, onUpdateChat }) {
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chat?.messages, isLoading]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 200) + 'px';
    }
  }, [inputValue]);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;
    
    if (!apiKey) {
      setError('请先在左侧面板输入DeepSeek API Key');
      return;
    }

    setError('');
    const userMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: inputValue.trim(),
      timestamp: new Date().toISOString(),
    };

    onAddMessage(chat.id, userMessage);
    setInputValue('');
    setIsLoading(true);

    try {
      const contextMessages = chat.messages.map(msg => ({
        role: msg.role,
        content: msg.content,
      }));

      const response = await sendMessageToDeepSeek(
        apiKey,
        [...contextMessages, { role: 'user', content: userMessage.content }]
      );

      const assistantMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.content,
        reasoningContent: response.reasoningContent,
        timestamp: new Date().toISOString(),
      };

      onAddMessage(chat.id, assistantMessage);
    } catch (error) {
      console.error('Error sending message:', error);
      setError(`发送消息失败: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  if (!chat) {
    return (
      <div className="empty-state">
        <h2>欢迎使用AI对话助手</h2>
        <p>请在左侧创建新对话或选择一个已有对话开始聊天</p>
      </div>
    );
  }

  const formatMessageContent = (content) => {
    if (!content) return [];
    const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = codeBlockRegex.exec(content)) !== null) {
      if (match.index > lastIndex) {
        parts.push({
          type: 'text',
          content: content.slice(lastIndex, match.index),
        });
      }

      parts.push({
        type: 'code',
        language: match[1] || 'text',
        content: match[2],
      });

      lastIndex = match.index + match[0].length;
    }

    if (lastIndex < content.length) {
      parts.push({
        type: 'text',
        content: content.slice(lastIndex),
      });
    }

    return parts;
  };

  const renderMessageContent = (content) => {
    if (!content) return null;
    const parts = formatMessageContent(content);
    return parts.map((part, index) => {
      if (part.type === 'code') {
        return (
          <pre key={index}>
            <code>{part.content}</code>
          </pre>
        );
      } else {
        return (
          <div key={index}>
            {part.content.split('\n').map((line, lineIndex) => (
              <p key={lineIndex}>{line}</p>
            ))}
          </div>
        );
      }
    });
  };

  return (
    <div className="chat-window">
      <div className="chat-container">
        {error && <div className="error-message">{error}</div>}
        
        {chat.messages.length === 0 ? (
          <div className="empty-state">
            <h2>开始新对话</h2>
            <p>请在下方输入您的问题，AI助手将为您提供帮助</p>
          </div>
        ) : (
          <>
            {chat.messages.map(message => (
              <div 
                key={message.id} 
                className={`message ${message.role}`}
              >
                <div className="message-avatar">
                  {message.role === 'user' ? 'U' : 'AI'}
                </div>
                <div className="message-bubbles">
                  {message.reasoningContent && (
                    <div className="message-content reasoning">
                      <div className="reasoning-header">
                        <span>🤔 深度思考</span>
                      </div>
                      {renderMessageContent(message.reasoningContent)}
                    </div>
                  )}
                  <div className="message-content">
                    {renderMessageContent(message.content)}
                  </div>
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div className="message assistant">
                <div className="message-avatar">AI</div>
                <div className="message-content">
                  <div className="loading-indicator">
                    <div className="loading-dots">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                    <span>正在思考中...</span>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
        
        <div ref={messagesEndRef} />
      </div>
      
      <div className="input-area">
        <div className="input-container">
          <div className="textarea-wrapper">
            <textarea
              ref={textareaRef}
              className="message-input"
              placeholder="输入您的问题，按Enter发送，Shift+Enter换行"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isLoading}
              rows={1}
            />
          </div>
          <button
            className="send-btn"
            onClick={handleSendMessage}
            disabled={!inputValue.trim() || isLoading}
          >
            发送
          </button>
        </div>
      </div>
    </div>
  );
}

export default ChatWindow;
