import React, { useState } from 'react';
import './ChatPanel.css';
import MessageList from '../Common/MessageList';
import InputBox from '../Common/InputBox';
import { Message } from '../../api/qa';

interface ChatPanelProps {
  module: 'qa' | 'issue' | 'export';
  sessionId: string | undefined;
  messages: Message[];
  loading: boolean;
  error: string | null;
  onSendMessage: (message: string) => Promise<void>;
  onClearChat: () => void;
}

const ChatPanel: React.FC<ChatPanelProps> = ({
  module,
  sessionId,
  messages,
  loading,
  error,
  onSendMessage,
  onClearChat,
}) => {
  const [inputValue, setInputValue] = useState('');

  const handleSend = async () => {
    if (!inputValue.trim()) return;

    try {
      await onSendMessage(inputValue);
      setInputValue('');
    } catch (err) {
      console.error('Error sending message:', err);
    }
  };

  const getModuleTitle = () => {
    switch (module) {
      case 'qa':
        return 'Data Analysis & Q&A';
      case 'issue':
        return 'Data Quality Issues';
      case 'export':
        return 'Export Data';
      default:
        return 'Chat';
    }
  };

  const getModuleDescription = () => {
    switch (module) {
      case 'qa':
        return 'Upload your data and ask questions about it. Get AI-powered insights and analysis.';
      case 'issue':
        return 'Detect data quality issues and get recommendations for data improvement.';
      case 'export':
        return 'Export your analysis results in multiple formats (JSON, CSV, Excel, PDF).';
      default:
        return 'Start a conversation';
    }
  };

  return (
    <div className="chat-panel">
      <div className="chat-header">
        <div className="chat-title-section">
          <h2 className="chat-title">{getModuleTitle()}</h2>
          <p className="chat-description">{getModuleDescription()}</p>
        </div>
        <button
          className="clear-btn"
          onClick={onClearChat}
          title="Clear conversation"
          disabled={messages.length === 0}
        >
          🗑️ Clear
        </button>
      </div>

      <MessageList 
        messages={messages} 
        loading={loading}
        error={error}
        isEmpty={messages.length === 0}
      />

      <InputBox
        onSend={handleSend}
        value={inputValue}
        onChange={setInputValue}
        disabled={loading || !sessionId}
        placeholder={`Ask about your data... (${module.toUpperCase()} mode)`}
      />
    </div>
  );
};

export default ChatPanel;
