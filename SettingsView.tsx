
import React, { useState } from 'react';
import { 
  User, 
  Bell, 
  Moon, 
  Sun, 
  Monitor, 
  Shield, 
  Trash2, 
  Save, 
  CheckCircle, 
  Clock, 
  Zap,
  Globe,
  HardDrive,
  RefreshCw,
  AlertTriangle
} from 'lucide-react';

interface SettingsViewProps {
  user: User;
  onUpdateUser: (updates: Partial<User>) => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
  totalStorageUsed: number;
  onCleanup: () => void;
  onUpgrade: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ 
  user, 
  onUpdateUser, 
  isDarkMode, 
  toggleTheme,
  totalStorageUsed,
  onCleanup,
  onUpgrade
}) => {
  const [name, setName] = useState(user.name);
  const [notifications, setNotifications] = useState({
    email: true,
    push: false,
    aiAlerts: true
  });
  const [sessionTimeout, setSessionTimeout] = useState('30m');
  const [isSaved, setIsSaved] = useState(false);
  const [isCleaning, setIsCleaning] = useState(false);

  const handleSaveProfile = () => {
    onUpdateUser({ name });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const handleCleanup = async () => {
    if (!confirm("Are you sure? This will remove all documents and folders, resetting your workspace to default.")) return;
    setIsCleaning(true);
    await new Promise(r => setTimeout(r, 1500));
    onCleanup();
    setIsCleaning(false);
  };

  const storageLimit = 5120; // 5GB in MB
  const storagePercentage = (totalStorageUsed / storageLimit) * 100;

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">Settings</h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium">Manage your profile and system preferences.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-8">
          <section className="bg-white dark:bg-slate-800 rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden animate-slide-up">
            <div className="p-8 border-b border-slate-50 dark:border-slate-700/50">
              <h3 className="font-black text-xs uppercase tracking-[0.2em] text-slate-400 flex items-center">
                <Globe className="w-4 h-4 mr-3 text-brand-500" />
                Profile Registry
              </h3>
            </div>
            <div className="p-8 space-y-8">
              <div className="flex items-center space-x-8">
                <div className="relative group">
                  <div className="w-24 h-24 rounded-3xl bg-brand-100 dark:bg-brand-900/40 flex items-center justify-center text-4xl font-black text-brand-600 shadow-inner">
                    {name.charAt(0)}
                  </div>
                  <button className="absolute -bottom-2 -right-2 p-3 bg-white dark:bg-slate-700 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-600 text-slate-400 hover:text-brand-600 transition-all active:scale-90">
                    <Zap className="w-4 h-4" />
                  </button>
                </div>
                <div>
                  <h4 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">{name}</h4>
                  <p className="text-slate-400 font-medium">{user.email}</p>
                  <div className="inline-flex px-3 py-1 bg-brand-50 dark:bg-brand-900/30 rounded-full mt-2">
                    <span className="text-[10px] font-black text-brand-600 uppercase tracking-widest">{user.role}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3 ml-1">Full Identity Name</label>
                  <input 
                    type="text" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-6 py-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-white font-bold focus:ring-4 focus:ring-brand-500/10 outline-none transition-all"
                  />
                </div>
              </div>
              
              <div className="flex justify-end">
                <button 
                  onClick={handleSaveProfile}
                  className="px-8 py-4 bg-brand-600 hover:bg-brand-700 text-white font-black text-xs uppercase tracking-widest rounded-2xl shadow-lg shadow-brand-500/20 flex items-center transition-all active:scale-95"
                >
                  {isSaved ? <><CheckCircle className="w-4 h-4 mr-2" /> Synced</> : <><Save className="w-4 h-4 mr-2" /> Commit Changes</>}
                </button>
              </div>
            </div>
          </section>

          <section className="bg-white dark:bg-slate-800 rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden animate-slide-up stagger-1">
            <div className="p-8 border-b border-slate-50 dark:border-slate-700/50">
              <h3 className="font-black text-xs uppercase tracking-[0.2em] text-slate-400 flex items-center">
                <Bell className="w-4 h-4 mr-3 text-brand-500" />
                Telemetry Notifications
              </h3>
            </div>
            <div className="p-8 space-y-6">
              {[
                { id: 'email', label: 'Email Reports', desc: 'Daily intelligence summaries and activity logs.', icon: Bell },
                { id: 'push', label: 'Real-time Alerts', desc: 'Instant desktop push for document access.', icon: Monitor },
                { id: 'aiAlerts', label: 'AI Synthesis Complete', desc: 'Notify when Gemini finished processing objects.', icon: Zap }
              ].map((item) => (
                <div key={item.id} className="flex items-center justify-between group p-4 hover:bg-slate-50 dark:hover:bg-slate-900/40 rounded-2xl transition-all">
                  <div className="flex items-center space-x-5">
                    <div className="p-3 bg-white dark:bg-slate-700 rounded-xl shadow-sm border border-slate-100 dark:border-slate-600 group-hover:text-brand-500 transition-colors">
                      <item.icon className="w-5 h-5 text-slate-400" />
                    </div>
                    <div>
                      <p className="text-sm font-black text-slate-800 dark:text-white">{item.label}</p>
                      <p className="text-xs text-slate-400 font-medium">{item.desc}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setNotifications(prev => ({ ...prev, [item.id]: !prev[item.id as keyof typeof notifications] }))}
                    className={`relative inline-flex h-7 w-12 items-center rounded-full transition-all focus:outline-none ${notifications[item.id as keyof typeof notifications] ? 'bg-brand-600' : 'bg-slate-200 dark:bg-slate-700'}`}
                  >
                    <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform ${notifications[item.id as keyof typeof notifications] ? 'translate-x-6' : 'translate-x-1'}`} />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="space-y-8 animate-slide-up stagger-2">
          <section className="bg-white dark:bg-slate-800 p-8 rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-700">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-black text-[10px] uppercase tracking-[0.2em] text-slate-400 flex items-center">
                <HardDrive className="w-4 h-4 mr-3 text-brand-500" />
                Storage Registry
              </h3>
            </div>
            
            <div className="space-y-6">
              <div className="w-full h-4 bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden shadow-inner">
                <div 
                  className={`h-full transition-all duration-1000 ${storagePercentage > 90 ? 'bg-ruby' : storagePercentage > 70 ? 'bg-amber-500' : 'bg-brand-500'}`}
                  style={{ width: `${storagePercentage}%` }}
                ></div>
              </div>
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-3xl font-black text-slate-800 dark:text-white tracking-tighter">{totalStorageUsed.toFixed(1)} MB</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Used of 5.0 GB Quota</p>
                </div>
                <button 
                  onClick={onUpgrade}
                  className="text-[10px] font-black text-brand-600 hover:text-brand-700 uppercase tracking-[0.2em] transition-colors"
                >
                  Expand Limit
                </button>
              </div>
              <button 
                onClick={handleCleanup}
                disabled={isCleaning}
                className="w-full py-4 px-6 bg-slate-900 dark:bg-slate-700 text-white dark:text-slate-200 text-xs font-black uppercase tracking-widest rounded-2xl border border-slate-800 dark:border-slate-600 transition-all flex items-center justify-center shadow-lg active:scale-95 disabled:opacity-50"
              >
                {isCleaning ? <RefreshCw className="w-4 h-4 mr-3 animate-spin" /> : <Trash2 className="w-4 h-4 mr-3" />}
                {isCleaning ? 'Purging...' : 'Clean Workspace'}
              </button>
            </div>
          </section>

          <section className="bg-white dark:bg-slate-800 p-8 rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-700">
            <h3 className="font-black text-[10px] uppercase tracking-[0.2em] text-slate-400 flex items-center mb-6">
              <Clock className="w-4 h-4 mr-3 text-brand-500" />
              Auth Expiry
            </h3>
            <div className="space-y-4">
              <div>
                <select 
                  value={sessionTimeout}
                  onChange={(e) => setSessionTimeout(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-bold text-slate-800 dark:text-white outline-none focus:ring-4 focus:ring-brand-500/10"
                >
                  <option value="15m">15 Minutes</option>
                  <option value="30m">30 Minutes</option>
                  <option value="1h">1 Hour</option>
                  <option value="never">Infinite</option>
                </select>
              </div>
              <div className="p-4 bg-amber-50 dark:bg-amber-900/10 rounded-2xl flex items-start border border-amber-100 dark:border-amber-800">
                 <AlertTriangle className="w-4 h-4 text-amber-600 mr-3 shrink-0 mt-0.5" />
                 <p className="text-[10px] text-amber-700 dark:text-amber-300 font-bold leading-relaxed">
                   CRITICAL: Short sessions reduce the window for unauthorized terminal access.
                 </p>
              </div>
            </div>
          </section>

          <div className="relative overflow-hidden bg-gradient-to-br from-brand-600 to-indigo-800 p-8 rounded-[2.5rem] text-white shadow-2xl group cursor-pointer" onClick={onUpgrade}>
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-125 group-hover:rotate-12 transition-transform duration-500">
               <Shield className="w-24 h-24" />
            </div>
            <h4 className="font-black text-xl mb-2 tracking-tight">Enterprise Vault</h4>
            <p className="text-brand-100 text-xs font-medium mb-6 leading-relaxed">
              Unlock the advanced AI intelligence engine and full system audit observability.
            </p>
            <button className="px-6 py-2.5 bg-white text-brand-600 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-xl transition-all hover:-translate-y-1 active:scale-95">
              Upgrade Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
