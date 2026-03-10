import React, { useState, useEffect, useRef } from 'react';
import { Bot, Send, X, Loader2, Sparkles, User, RefreshCcw } from 'lucide-react';
import { chatWithSystem } from '../services/geminiService';
import { DocFile, Folder } from '../types';

interface Message {
  role: 'user' | 'assistant';
  text: string;
}

interface AIChatBotProps {
  isOpen: boolean;
  onClose: () => void;
  files: DocFile[];
  folders: Folder[];
}

export const AIChatBot: React.FC<AIChatBotProps> = ({ isOpen, onClose, files, folders }) => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', text: 'Hello! I am your SecureDoc AI assistant. How can I help you manage your documents today?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    // Prepare context for the AI
    const context = `
      Current system state:
      - Total Files: ${files.length}
      - Total Folders: ${folders.length}
      - Files: ${files.map(f => `${f.name} (${f.type}, ${f.isEncrypted ? 'Encrypted' : 'Standard'})`).join(', ')}
      - Folders: ${folders.map(f => f.name).join(', ')}
    `;

    try {
      const response = await chatWithSystem(userMessage, context);
      setMessages(prev => [...prev, { role: 'assistant', text: response }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', text: "I'm sorry, I encountered an error. Please check your connection." }]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 w-full sm:w-96 bg-white dark:bg-gray-800 shadow-2xl z-[100] flex flex-col border-l border-gray-200 dark:border-gray-700 animate-slide-left">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-brand-600 text-white flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 bg-white/20 rounded-lg">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold">DocAI Assistant</h3>
            <div className="flex items-center text-[10px] text-brand-100">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 mr-1 animate-pulse"></span>
              Gemini 3 Flash Active
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-1">
            <button 
              onClick={() => setMessages([{ role: 'assistant', text: 'Chat history cleared. How can I help?' }])}
              className="p-2 hover:bg-white/10 rounded-full transition-colors"
              title="Reset Chat"
            >
              <RefreshCcw className="w-4 h-4" />
            </button>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-white/10 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} items-end space-x-2`}>
              <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                msg.role === 'user' ? 'bg-indigo-100 text-indigo-600 ml-2' : 'bg-brand-100 text-brand-600 mr-2'
              }`}>
                {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>
              <div className={`p-3 rounded-2xl text-sm ${
                msg.role === 'user' 
                  ? 'bg-brand-600 text-white rounded-br-none shadow-sm' 
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-bl-none border border-gray-200 dark:border-gray-600 shadow-sm'
              }`}>
                {msg.text}
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="flex items-center space-x-2 bg-gray-50 dark:bg-gray-700 p-3 rounded-2xl rounded-bl-none border border-gray-200 dark:border-gray-600">
              <Loader2 className="w-4 h-4 text-brand-500 animate-spin" />
              <span className="text-sm text-gray-500 italic">Thinking...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
        <form onSubmit={handleSend} className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask anything about your files..."
            className="w-full pl-4 pr-12 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all shadow-inner"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="absolute right-2 top-1/2 transform -translate-y-1/2 p-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-md"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
        <p className="text-[10px] text-gray-400 mt-2 text-center flex items-center justify-center">
            <Sparkles className="w-3 h-3 mr-1 text-yellow-500" />
            AI can make mistakes. Verify important info.
        </p>
      </div>
    </div>
  );
};