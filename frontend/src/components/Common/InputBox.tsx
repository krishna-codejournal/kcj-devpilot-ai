import React from 'react';
import './InputBox.css';

interface InputBoxProps {
  onSend: () => void;
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
  placeholder?: string;
}

const InputBox: React.FC<InputBoxProps> = ({
  onSend,
  value,
  onChange,
  disabled,
  placeholder = 'Ask anything...',
}) => {
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  };

  return (
    <div className="input-box-container">
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyPress={handleKeyPress}
        placeholder={placeholder}
        disabled={disabled}
        className="input-textarea-compact"
        rows={1}
      />
      <button
        className="send-btn-compact"
        onClick={onSend}
        disabled={disabled || !value.trim()}
        title="Send message (Enter)"
      >
        ↑
      </button>
    </div>
  );
};

export default InputBox;
