import React, { useEffect, useRef } from 'react';
import './MessageList.css';
import { Message } from '../../api/qa';

interface MessageListProps {
  messages: Message[];
  loading: boolean;
  error: string | null;
  isEmpty: boolean;
}

const MessageList: React.FC<MessageListProps> = ({ messages, loading, error, isEmpty }) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="message-list">
      {isEmpty && !loading && (
        <div className="empty-state">
          <div className="empty-icon">💭</div>
          <h3>No conversations yet</h3>
          <p>Upload a file or start typing to begin analyzing your data</p>
        </div>
      )}

      {messages.map((message, index) => (
        <div
          key={index}
          className={`message-container ${message.role}`}
        >
          <div className={`message ${message.role}`}>
            <div className="message-content">
              {message.content}
            </div>
            {message.timestamp && (
              <span className="message-time">
                {new Date(message.timestamp).toLocaleTimeString()}
              </span>
            )}
          </div>
        </div>
      ))}

      {loading && (
        <div className="message-container assistant">
          <div className="message assistant loading">
            <div className="typing-indicator">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="message-container error">
          <div className="message error">
            <div className="message-content">
              ⚠️ {error}
            </div>
          </div>
        </div>
      )}

      <div ref={messagesEndRef} />
    </div>
  );
};

export default MessageList;
