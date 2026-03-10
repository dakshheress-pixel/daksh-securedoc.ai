
import React, { useState } from 'react';
import { X, UserPlus, Mail, Shield, Check, Trash2, Send } from 'lucide-react';
import { DocFile } from '../types';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  file: DocFile | null;
  onShare: (fileId: string, email: string) => void;
  onRemoveAccess: (fileId: string, email: string) => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({ isOpen, onClose, file, onShare, onRemoveAccess }) => {
  const [email, setEmail] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen || !file) return null;

  const handleShare = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) return;

    onShare(file.id, email.trim());
    setEmail('');
    setIsSuccess(true);
    setTimeout(() => setIsSuccess(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white dark:bg-gray-800 w-full max-w-md rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-zoom-in">
        {/* Header */}
        <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-brand-50 dark:bg-brand-900/30 rounded-lg">
              <UserPlus className="w-6 h-6 text-brand-600" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-800 dark:text-white">Share Document</h2>
              <p className="text-sm text-gray-500 truncate max-w-[200px]">{file.name}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors">
            <X className="w-6 h-6 text-gray-400" />
          </button>
        </div>

        {/* Form */}
        <div className="p-6 space-y-6">
          <form onSubmit={handleShare} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Add people</label>
              <div className="flex space-x-2">
                <div className="relative flex-1">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input 
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter email address..."
                    className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none transition-all"
                  />
                </div>
                <button 
                  type="submit"
                  disabled={!email.trim()}
                  className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl shadow-md transition-all active:scale-95 disabled:opacity-50"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </form>

          {isSuccess && (
            <div className="p-3 bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-800 rounded-lg flex items-center text-green-700 dark:text-green-300 text-sm animate-fade-in">
              <Check className="w-4 h-4 mr-2" />
              Invitation sent successfully.
            </div>
          )}

          {/* List of shared users */}
          <div>
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">People with access</label>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-xs font-bold text-indigo-600">
                    {file.uploadedBy.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800 dark:text-white">{file.uploadedBy} (You)</p>
                    <p className="text-xs text-gray-500">Owner</p>
                  </div>
                </div>
                <span className="text-xs font-medium text-gray-400 bg-gray-50 dark:bg-gray-700 px-2 py-1 rounded">Full Access</span>
              </div>

              {file.sharedWith.map((userEmail) => (
                <div key={userEmail} className="flex items-center justify-between group">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-xs font-bold text-gray-500">
                      {userEmail.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-800 dark:text-white truncate max-w-[150px]">{userEmail}</p>
                      <p className="text-xs text-gray-500">Editor</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => onRemoveAccess(file.id, userEmail)}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-100 dark:border-gray-700 flex justify-between items-center">
          <div className="flex items-center text-xs text-gray-400">
            <Shield className="w-3 h-3 mr-1" />
            End-to-end encrypted sharing
          </div>
          <button 
            onClick={onClose}
            className="px-6 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 font-medium rounded-lg hover:bg-gray-100 transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
