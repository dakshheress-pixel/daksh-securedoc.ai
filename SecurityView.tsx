
import React, { useState } from 'react';
import { Shield, Key, Smartphone, AlertCircle, CheckCircle, ChevronRight, Lock, Eye, EyeOff, RefreshCw } from 'lucide-react';
import { User, AuditLog } from '../types';

interface SecurityViewProps {
  user: User;
  onUpdateUser: (updatedUser: Partial<User>) => void;
  onAddLog: (action: AuditLog['action'], details: string, severity: AuditLog['severity']) => void;
}

export const SecurityView: React.FC<SecurityViewProps> = ({ user, onUpdateUser, onAddLog }) => {
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' });
  const [showPass, setShowPass] = useState(false);
  const [setup2FA, setSetup2FA] = useState(false);
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwords.next !== passwords.confirm) {
      alert("New passwords do not match.");
      return;
    }
    // Mock password update
    onAddLog('SECURITY', 'User updated their password', 'INFO');
    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      setIsChangingPassword(false);
      setPasswords({ current: '', next: '', confirm: '' });
    }, 2000);
  };

  const toggle2FA = () => {
    if (user.twoFactorEnabled) {
      if (confirm("Are you sure you want to disable 2FA? This will reduce your account security.")) {
        onUpdateUser({ twoFactorEnabled: false, securityScore: user.securityScore - 30 });
        onAddLog('SECURITY', 'Two-Factor Authentication disabled', 'WARNING');
      }
    } else {
      setSetup2FA(true);
    }
  };

  const handleVerify2FA = () => {
    if (twoFactorCode === '123456') { // Mock verification
      onUpdateUser({ twoFactorEnabled: true, securityScore: Math.min(100, user.securityScore + 30) });
      onAddLog('SECURITY', 'Two-Factor Authentication enabled', 'INFO');
      setSetup2FA(false);
      setTwoFactorCode('');
    } else {
      alert("Invalid verification code. Try '123456'");
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Security Settings</h1>
          <p className="text-gray-500 dark:text-gray-400">Protect your account and sensitive documents.</p>
        </div>
        <div className="flex items-center space-x-2 bg-white dark:bg-gray-800 px-4 py-2 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
          <span className="text-sm font-medium text-gray-500">Security Score:</span>
          <div className="flex items-center">
            <div className="w-24 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden mr-2">
              <div 
                className={`h-full transition-all duration-1000 ${user.securityScore > 70 ? 'bg-green-500' : user.securityScore > 40 ? 'bg-amber-500' : 'bg-red-500'}`}
                style={{ width: `${user.securityScore}%` }}
              ></div>
            </div>
            <span className="text-sm font-bold text-gray-800 dark:text-white">{user.securityScore}%</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Security Cards */}
        <div className="md:col-span-2 space-y-6">
          {/* 2FA Card */}
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-4">
                <div className={`p-3 rounded-xl ${user.twoFactorEnabled ? 'bg-green-100 text-green-600' : 'bg-amber-100 text-amber-600'}`}>
                  <Smartphone className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-800 dark:text-white">Two-Factor Authentication (2FA)</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    Add an extra layer of security to your account by requiring a code from your phone.
                  </p>
                </div>
              </div>
              <button 
                onClick={toggle2FA}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${user.twoFactorEnabled ? 'bg-brand-600' : 'bg-gray-300 dark:bg-gray-600'}`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${user.twoFactorEnabled ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
            
            {user.twoFactorEnabled && (
              <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-800 rounded-lg flex items-center text-green-700 dark:text-green-300 text-sm">
                <CheckCircle className="w-4 h-4 mr-2" />
                Your account is currently protected by 2FA.
              </div>
            )}
          </div>

          {/* Password Card */}
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
            {!isChangingPassword ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
                    <Key className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-800 dark:text-white">Password</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Last changed 3 months ago. We recommend updating it every 6 months.</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsChangingPassword(true)}
                  className="px-4 py-2 border border-gray-200 dark:border-gray-600 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  Change Password
                </button>
              </div>
            ) : (
              <form onSubmit={handlePasswordChange} className="space-y-4">
                <div className="flex items-center justify-between mb-4">
                   <h3 className="text-lg font-bold text-gray-800 dark:text-white">Change Password</h3>
                   <button type="button" onClick={() => setIsChangingPassword(false)} className="text-gray-400 hover:text-gray-600">&times;</button>
                </div>
                
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Current Password</label>
                    <div className="relative">
                      <input 
                        type={showPass ? "text" : "password"} 
                        value={passwords.current}
                        onChange={(e) => setPasswords({...passwords, current: e.target.value})}
                        className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none"
                        required
                      />
                      <button 
                        type="button" 
                        onClick={() => setShowPass(!showPass)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                      >
                        {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-400 uppercase mb-1">New Password</label>
                      <input 
                        type="password" 
                        value={passwords.next}
                        onChange={(e) => setPasswords({...passwords, next: e.target.value})}
                        className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Confirm New Password</label>
                      <input 
                        type="password" 
                        value={passwords.confirm}
                        onChange={(e) => setPasswords({...passwords, confirm: e.target.value})}
                        className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end space-x-3 mt-6">
                  <button 
                    type="button"
                    onClick={() => setIsChangingPassword(false)}
                    className="px-4 py-2 text-sm text-gray-500 hover:text-gray-700"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="px-6 py-2 bg-brand-600 text-white rounded-lg text-sm font-bold shadow-md hover:bg-brand-700 flex items-center"
                    disabled={isSuccess}
                  >
                    {isSuccess ? <><CheckCircle className="w-4 h-4 mr-2" /> Password Updated</> : 'Update Password'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Sidebar Security Tips */}
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-indigo-600 to-brand-700 p-6 rounded-2xl text-white shadow-lg">
             <Shield className="w-10 h-10 mb-4 opacity-80" />
             <h4 className="font-bold text-lg mb-2">Pro Security Tip</h4>
             <p className="text-indigo-100 text-sm leading-relaxed">
               Enabling 2FA reduces the risk of unauthorized access by 99.9%. Use an authenticator app for the best protection.
             </p>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
             <h4 className="font-bold text-gray-800 dark:text-white mb-4">Security Checklist</h4>
             <ul className="space-y-3">
                <li className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                   <div className="w-5 h-5 rounded-full bg-green-100 text-green-600 flex items-center justify-center mr-3">
                      <CheckCircle className="w-3 h-3" />
                   </div>
                   Strong password enabled
                </li>
                <li className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                   <div className={`w-5 h-5 rounded-full flex items-center justify-center mr-3 ${user.twoFactorEnabled ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
                      {user.twoFactorEnabled ? <CheckCircle className="w-3 h-3" /> : <div className="w-1.5 h-1.5 rounded-full bg-gray-300" />}
                   </div>
                   2FA Active
                </li>
                <li className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                   <div className="w-5 h-5 rounded-full bg-green-100 text-green-600 flex items-center justify-center mr-3">
                      <CheckCircle className="w-3 h-3" />
                   </div>
                   Email verification complete
                </li>
             </ul>
          </div>
        </div>
      </div>

      {/* 2FA Setup Modal */}
      {setup2FA && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
           <div className="bg-white dark:bg-gray-800 w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-zoom-in">
              <div className="p-8 text-center">
                 <div className="w-16 h-16 bg-brand-100 text-brand-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Smartphone className="w-8 h-8" />
                 </div>
                 <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Setup 2FA</h2>
                 <p className="text-gray-500 dark:text-gray-400 mt-2">Scan this QR code with your authenticator app.</p>
                 
                 <div className="my-8 flex justify-center">
                    <div className="p-4 bg-white rounded-xl border-2 border-gray-100">
                       {/* Mock QR Code */}
                       <div className="w-40 h-40 bg-gray-900 flex flex-wrap p-1">
                          {Array.from({length: 100}).map((_, i) => (
                            <div key={i} className={`w-4 h-4 ${Math.random() > 0.5 ? 'bg-white' : 'bg-black'}`} />
                          ))}
                       </div>
                    </div>
                 </div>

                 <div className="bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg border border-dashed border-gray-300 dark:border-gray-600 mb-6">
                    <p className="text-xs text-gray-400 uppercase font-bold tracking-widest mb-1">Backup Key</p>
                    <p className="font-mono text-sm text-gray-800 dark:text-gray-200">SD-AI-99X-21Z-QQL</p>
                 </div>

                 <div className="space-y-4">
                    <input 
                       type="text" 
                       placeholder="Enter 6-digit code (Hint: 123456)" 
                       maxLength={6}
                       value={twoFactorCode}
                       onChange={(e) => setTwoFactorCode(e.target.value)}
                       className="w-full text-center py-3 text-2xl tracking-[0.5em] font-bold rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:ring-2 focus:ring-brand-500 outline-none"
                    />
                    <div className="flex space-x-3">
                       <button 
                         onClick={() => setSetup2FA(false)}
                         className="flex-1 py-3 text-gray-500 font-medium hover:bg-gray-50 dark:hover:bg-gray-700 rounded-xl transition-colors"
                       >
                         Cancel
                       </button>
                       <button 
                         onClick={handleVerify2FA}
                         className="flex-1 py-3 bg-brand-600 text-white font-bold rounded-xl shadow-lg hover:bg-brand-700 transition-colors"
                       >
                         Enable 2FA
                       </button>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};
