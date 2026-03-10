
import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { FileManager } from './components/FileManager';
import { AuditLogView } from './components/AuditLog';
import { ReportModal } from './components/ReportModal';
import { CameraScanner } from './components/CameraScanner';
import { OCRResultModal } from './components/OCRResultModal';
import { SecurityView } from './components/SecurityView';
import { ShareModal } from './components/ShareModal';
import { SettingsView } from './components/SettingsView';
import { UpgradeModal } from './components/UpgradeModal';
import { DocumentPreviewModal } from './components/DocumentPreviewModal';
import { User, DocFile, Folder, AuditLog, UserRole, FileType } from './types';
import { Lock, Mail, Eye, EyeOff, Smartphone, ShieldCheck, ArrowRight, UserPlus } from 'lucide-react';
import { generateSystemReport, analyzeImageAI } from './services/geminiService';

// --- MOCK DATA GENERATION ---
const MOCK_USER_ADMIN: User = { 
  id: 'u1', 
  name: 'Alice Admin', 
  email: 'admin@secure.doc', 
  role: UserRole.ADMIN, 
  twoFactorEnabled: false,
  securityScore: 65
};
const MOCK_USER_GUEST: User = { 
  id: 'u2', 
  name: 'Bob User', 
  email: 'user@secure.doc', 
  role: UserRole.USER,
  twoFactorEnabled: true,
  securityScore: 95
};

const INITIAL_FOLDERS: Folder[] = [
  { id: 'f1', name: 'Financials', parentId: null, createdAt: new Date().toISOString() },
  { id: 'f2', name: 'Legal', parentId: null, createdAt: new Date().toISOString() },
  { id: 'f3', name: 'Personal', parentId: null, createdAt: new Date().toISOString() },
  { id: 'f4', name: 'Invoices', parentId: 'f1', createdAt: new Date().toISOString() },
];

const INITIAL_FILES: DocFile[] = [
  { id: 'file1', name: 'Q4_Report.pdf', type: FileType.PDF, size: 2500000, updatedAt: new Date().toISOString(), uploadedBy: 'Alice Admin', folderId: 'f1', tags: ['finance', '2023'], isEncrypted: true, version: 1, sharedWith: [] },
  { id: 'file2', name: 'Contract_Draft.docx', type: FileType.DOCX, size: 45000, updatedAt: new Date().toISOString(), uploadedBy: 'Alice Admin', folderId: 'f2', tags: ['legal', 'draft'], isEncrypted: true, version: 2, sharedWith: [] },
  { id: 'file3', name: 'Profile_Pic.png', type: FileType.IMAGE, size: 1200000, updatedAt: new Date().toISOString(), uploadedBy: 'Bob User', folderId: 'f3', tags: ['personal'], isEncrypted: false, version: 1, sharedWith: [] },
];

const INITIAL_LOGS: AuditLog[] = [
  { id: 'l1', action: 'LOGIN', details: 'Successful login', userId: 'Alice Admin', timestamp: new Date(Date.now() - 1000000).toISOString(), severity: 'INFO' },
  { id: 'l2', action: 'UPLOAD', details: 'Uploaded Q4_Report.pdf', userId: 'Alice Admin', timestamp: new Date(Date.now() - 900000).toISOString(), severity: 'INFO' },
  { id: 'l3', action: 'VIEW', details: 'Viewed Contract_Draft.docx', userId: 'Bob User', timestamp: new Date(Date.now() - 500000).toISOString(), severity: 'INFO' },
];

const App: React.FC = () => {
  // --- STATE ---
  const [user, setUser] = useState<User | null>(null);
  const [pendingUser, setPendingUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [files, setFiles] = useState<DocFile[]>(INITIAL_FILES);
  const [folders, setFolders] = useState<Folder[]>(INITIAL_FOLDERS);
  const [logs, setLogs] = useState<AuditLog[]>(INITIAL_LOGS);
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(false);
  
  // Auth Form State
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [userName, setUserName] = useState('');
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  // Modals
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [reportData, setReportData] = useState<any>(null);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isOCRResultOpen, setIsOCRResultOpen] = useState(false);
  const [ocrResult, setOcrResult] = useState<any>(null);
  const [isProcessingOCR, setIsProcessingOCR] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [sharingFile, setSharingFile] = useState<DocFile | null>(null);
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [previewFile, setPreviewFile] = useState<DocFile | null>(null);

  // --- ACTIONS ---

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSignUp) {
      const newUser: User = {
        id: 'u' + Date.now(),
        name: userName || 'New User',
        email: email,
        role: UserRole.USER,
        twoFactorEnabled: false,
        securityScore: 40
      };
      setUser(newUser);
      addLog('LOGIN', 'User registration successful', newUser.name, 'INFO');
      return;
    }

    let authenticatedUser: User | null = null;
    if (email === 'admin@secure.doc' && password === 'admin') {
      authenticatedUser = MOCK_USER_ADMIN;
    } else if (email === 'user@secure.doc' && password === 'user') {
      authenticatedUser = MOCK_USER_GUEST;
    }

    if (authenticatedUser) {
      if (authenticatedUser.twoFactorEnabled) {
        setPendingUser(authenticatedUser);
        setIsVerifying(true);
      } else {
        setUser(authenticatedUser);
        addLog('LOGIN', 'User login successful', authenticatedUser.name, 'INFO');
      }
      setAuthError('');
    } else {
      setAuthError('Identity verification failed. Try admin@secure.doc / admin');
    }
  };

  const handleVerify2FA = (e: React.FormEvent) => {
    e.preventDefault();
    if (twoFactorCode === '123456') {
      setUser(pendingUser);
      addLog('LOGIN', 'Identity confirmed (2FA)', pendingUser!.name, 'INFO');
      setIsVerifying(false);
      setPendingUser(null);
      setTwoFactorCode('');
    } else {
      setAuthError('Invalid telemetry key. Expected demo key: 123456');
    }
  };

  const handleLogout = () => {
    if (user) addLog('LOGIN', 'Session terminated', user.name, 'INFO');
    setUser(null);
    setPendingUser(null);
    setIsVerifying(false);
    setEmail('');
    setPassword('');
    setActiveTab('dashboard');
  };

  const addLog = (action: AuditLog['action'], details: string, userName: string, severity: AuditLog['severity']) => {
    const newLog: AuditLog = {
      id: Date.now().toString(),
      action,
      details,
      userId: userName,
      timestamp: new Date().toISOString(),
      severity
    };
    setLogs(prev => [newLog, ...prev]);
  };

  const handleCleanup = () => {
    setFiles([]);
    setFolders([]);
    setCurrentFolderId(null);
    if (user) addLog('SECURITY', 'Workspace registry purged manually', user.name, 'CRITICAL');
  };

  const handleUpgrade = (plan: string) => {
    setIsUpgradeModalOpen(false);
    if (user) {
      addLog('SECURITY', `Subscription upgrade: ${plan}`, user.name, 'INFO');
      alert(`Successfully upgraded to the ${plan} plan!`);
    }
  };

  const handleUpload = (file: File) => {
    if (!user) return;
    
    let type = FileType.UNKNOWN;
    if (file.type.includes('pdf')) type = FileType.PDF;
    else if (file.type.includes('image')) type = FileType.IMAGE;
    else if (file.type.includes('sheet') || file.name.endsWith('xlsx')) type = FileType.SPREADSHEET;
    else if (file.type.includes('word') || file.name.endsWith('docx')) type = FileType.DOCX;

    const newFile: DocFile = {
      id: Date.now().toString(),
      name: file.name,
      type,
      size: file.size,
      updatedAt: new Date().toISOString(),
      uploadedBy: user.name,
      folderId: currentFolderId,
      tags: [],
      isEncrypted: false,
      version: 1,
      sharedWith: []
    };

    setFiles(prev => [...prev, newFile]);
    addLog('UPLOAD', `Ingested ${file.name}`, user.name, 'INFO');
  };

  const handleDelete = (id: string) => {
    const file = files.find(f => f.id === id);
    if (file && user) {
      setFiles(prev => prev.filter(f => f.id !== id));
      addLog('DELETE', `Purged ${file.name}`, user.name, 'WARNING');
    }
  };

  const handleUpdateFile = (updatedFile: DocFile) => {
    setFiles(prev => prev.map(f => f.id === updatedFile.id ? updatedFile : f));
    if (user) addLog('UPDATE', `Modified registry for ${updatedFile.name}`, user.name, 'INFO');
  };

  const handleShare = (fileId: string, email: string) => {
    const file = files.find(f => f.id === fileId);
    if (file && user) {
      if (!file.sharedWith.includes(email)) {
        const updatedFile = {
          ...file,
          sharedWith: [...file.sharedWith, email]
        };
        handleUpdateFile(updatedFile);
        setSharingFile(updatedFile);
        addLog('SHARE', `Access propagation: ${file.name} to ${email}`, user.name, 'INFO');
      }
    }
  };

  const handleRemoveAccess = (fileId: string, email: string) => {
    const file = files.find(f => f.id === fileId);
    if (file && user) {
      const updatedFile = {
        ...file,
        sharedWith: file.sharedWith.filter(e => e !== email)
      };
      handleUpdateFile(updatedFile);
      setSharingFile(updatedFile);
      addLog('SHARE', `Access revoked: ${email} from ${file.name}`, user.name, 'WARNING');
    }
  };

  const handleDownload = (file: DocFile) => {
    if (!user) return;
    let downloadContent = file.content || `SecureDoc AI Registry Data for ${file.name}. Validated entry.`;
    const blob = new Blob([downloadContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.name.includes('.') ? file.name : `${file.name}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    addLog('VIEW', `Downloaded decrypted instance: ${file.name}`, user.name, 'INFO');
  };

  const handlePreview = (file: DocFile) => {
    setPreviewFile(file);
    setIsPreviewModalOpen(true);
    if (user) addLog('VIEW', `Secure Visualizer launched for ${file.name}`, user.name, 'INFO');
  };

  const handleUpdateUser = (updates: Partial<User>) => {
    if (user) {
      const newUser = { ...user, ...updates };
      setUser(newUser);
      addLog('SECURITY', `Registry profile updated`, newUser.name, 'INFO');
    }
  };

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    if (!isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleGenerateReport = async () => {
    setIsGeneratingReport(true);
    setIsReportOpen(true);
    const stats = {
      totalFiles: files.length,
      encryptedFiles: files.filter(f => f.isEncrypted).length,
      auditLogsCount: logs.length,
      criticalEvents: logs.filter(l => l.severity === 'CRITICAL').length,
      securityStatus: user?.twoFactorEnabled ? 'Fortified' : 'Vulnerable'
    };
    try {
      const result = await generateSystemReport(stats);
      setReportData(result);
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingReport(false);
    }
  };

  const handleCameraCapture = async (imageData: string) => {
    if (!user) return;
    setIsProcessingOCR(true);
    setIsOCRResultOpen(true);
    try {
      const analysis = await analyzeImageAI(imageData, 'image/jpeg');
      setOcrResult(analysis);
      const newFile: DocFile = {
        id: 'scan' + Date.now(),
        name: `Scan_${new Date().getTime()}.jpg`,
        type: FileType.IMAGE,
        size: Math.round(imageData.length * 0.75),
        updatedAt: new Date().toISOString(),
        uploadedBy: user.name,
        folderId: currentFolderId,
        tags: ['scanned', analysis?.documentType || 'artifact'],
        isEncrypted: true,
        version: 1,
        sharedWith: [],
        aiSummary: analysis?.summary,
        content: imageData
      };
      setFiles(prev => [...prev, newFile]);
      addLog('UPLOAD', `AI Scan initiated: ${newFile.name}`, user.name, 'INFO');
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessingOCR(false);
    }
  };

  const handleExtractText = async (file: DocFile) => {
    if (!file.content && file.type !== FileType.IMAGE) return;
    setIsProcessingOCR(true);
    setIsOCRResultOpen(true);
    try {
      const base64 = file.content || ""; 
      const analysis = await analyzeImageAI(base64, 'image/jpeg');
      setOcrResult(analysis);
      if (analysis) {
        handleUpdateFile({
          ...file,
          aiSummary: analysis.summary,
          tags: Array.from(new Set([...file.tags, ...(analysis.barcodes || []), analysis.documentType]))
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessingOCR(false);
    }
  };

  // --- RENDER ---

  if (!user) {
    return (
      <div className={`min-h-screen flex items-center justify-center bg-[#f8fafc] dark:bg-[#0f172a] transition-colors p-4 ${isDarkMode ? 'dark' : ''}`}>
        <div className="bg-white dark:bg-slate-800 p-10 rounded-[3rem] shadow-2xl w-full max-w-md border border-slate-100 dark:border-slate-700 animate-fade-in relative overflow-hidden">
           <div className="absolute top-0 right-0 -mr-16 -mt-16 w-32 h-32 bg-brand-500/10 rounded-full blur-3xl"></div>
           <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl"></div>

           <div className="text-center mb-10 relative">
              <div className="inline-flex items-center justify-center w-20 h-20 rounded-[2rem] bg-gradient-to-br from-brand-600 to-indigo-700 mb-6 shadow-2xl shadow-brand-500/20 rotate-6 group hover:rotate-0 transition-transform duration-500">
                 <ShieldCheck className="w-10 h-10 text-white" />
              </div>
              <h1 className="text-4xl font-black text-slate-800 dark:text-white tracking-tighter">SecureDoc AI</h1>
              <p className="text-slate-400 dark:text-slate-500 mt-2 font-black uppercase tracking-widest text-[10px]">Registry Access Node</p>
           </div>

           {!isVerifying ? (
             <form onSubmit={handleLogin} className="space-y-6 relative">
                {isSignUp && (
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Display Identity</label>
                    <div className="relative group">
                        <UserPlus className="absolute left-5 top-1/2 transform -translate-y-1/2 text-slate-400 group-focus-within:text-brand-500 transition-colors w-5 h-5" />
                        <input 
                          type="text" 
                          value={userName}
                          onChange={(e) => setUserName(e.target.value)}
                          className="w-full pl-14 pr-4 py-4 rounded-2xl border border-slate-200 dark:border-slate-700 focus:ring-4 focus:ring-brand-500/10 dark:bg-slate-900 dark:text-white outline-none transition-all font-bold"
                          placeholder="Your Name"
                          required
                        />
                    </div>
                  </div>
                )}
                
                <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Identity Vector</label>
                   <div className="relative group">
                      <Mail className="absolute left-5 top-1/2 transform -translate-y-1/2 text-slate-400 group-focus-within:text-brand-500 transition-colors w-5 h-5" />
                      <input 
                        type="email" 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-14 pr-4 py-4 rounded-2xl border border-slate-200 dark:border-slate-700 focus:ring-4 focus:ring-brand-500/10 dark:bg-slate-900 dark:text-white outline-none transition-all font-bold"
                        placeholder="email@secure.node"
                        required
                      />
                   </div>
                </div>

                <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Security Key</label>
                   <div className="relative group">
                      <Lock className="absolute left-5 top-1/2 transform -translate-y-1/2 text-slate-400 group-focus-within:text-brand-500 transition-colors w-5 h-5" />
                      <input 
                        type={showPassword ? "text" : "password"} 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full pl-14 pr-14 py-4 rounded-2xl border border-slate-200 dark:border-slate-700 focus:ring-4 focus:ring-brand-500/10 dark:bg-slate-900 dark:text-white outline-none transition-all font-bold"
                        placeholder="••••••••"
                        required
                      />
                      <button 
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-5 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                      >
                         {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                   </div>
                </div>

                {authError && (
                   <div className="p-4 rounded-2xl bg-ruby/5 text-ruby text-[10px] font-black uppercase tracking-widest flex items-center border border-ruby/10 animate-shake">
                      <Lock className="w-4 h-4 mr-3" />
                      {authError}
                   </div>
                )}

                <button 
                  type="submit"
                  className="w-full py-5 px-4 bg-brand-600 hover:bg-brand-700 text-white font-black uppercase tracking-widest text-xs rounded-2xl shadow-2xl shadow-brand-500/30 transition-all hover:-translate-y-1 active:scale-95 flex items-center justify-center space-x-3"
                >
                  <span>{isSignUp ? 'Establish Identity' : 'Authorize Access'}</span>
                  <ArrowRight className="w-5 h-5" />
                </button>

                <div className="text-center pt-4">
                  <button 
                    type="button"
                    onClick={() => { setIsSignUp(!isSignUp); setAuthError(''); }}
                    className="text-[10px] font-black text-slate-400 hover:text-brand-600 uppercase tracking-widest transition-colors"
                  >
                    {isSignUp ? 'Already registered? Sign In' : 'Establish new node? Sign Up'}
                  </button>
                </div>
             </form>
           ) : (
             <form onSubmit={handleVerify2FA} className="space-y-8 animate-slide-left">
                <div className="text-center">
                   <div className="w-20 h-20 bg-amber-50 text-amber-600 rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-inner">
                      <Smartphone className="w-10 h-10" />
                   </div>
                   <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">Security Handshake</h2>
                   <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-2">Transmit 6-digit telemetry code</p>
                </div>

                <input 
                  type="text" 
                  value={twoFactorCode}
                  onChange={(e) => setTwoFactorCode(e.target.value)}
                  className="w-full text-center py-5 text-4xl tracking-[0.6em] font-black rounded-3xl border border-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-white focus:ring-4 focus:ring-brand-500/10 outline-none"
                  placeholder="000000"
                  maxLength={6}
                  autoFocus
                />

                <div className="flex space-x-4">
                   <button 
                     type="button"
                     onClick={() => setIsVerifying(false)}
                     className="flex-1 py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 border border-slate-200 dark:border-slate-700 rounded-2xl hover:bg-slate-50 transition-colors"
                   >
                     Abort
                   </button>
                   <button 
                     type="submit"
                     className="flex-[2] py-4 bg-brand-600 text-white font-black uppercase tracking-widest text-[10px] rounded-2xl shadow-xl shadow-brand-500/20"
                   >
                     Verify Key
                   </button>
                </div>
             </form>
           )}
           
           <div className="mt-10 pt-8 border-t border-slate-50 dark:border-slate-700 text-center">
              <button onClick={toggleTheme} className="text-[10px] font-black text-slate-300 hover:text-brand-600 uppercase tracking-widest transition-colors">
                 {isDarkMode ? 'Lunar Interface Active' : 'Solar Interface Active'}
              </button>
           </div>
        </div>
      </div>
    );
  }

  const totalStorage = files.reduce((acc, file) => acc + file.size, 0) / 1024 / 1024; // MB

  return (
    <Layout 
      user={user} 
      onLogout={handleLogout} 
      activeTab={activeTab} 
      setActiveTab={setActiveTab}
      isDarkMode={isDarkMode}
      toggleTheme={toggleTheme}
      files={files}
      folders={folders}
    >
      {activeTab === 'dashboard' && (
        <Dashboard 
          files={files} 
          user={user} 
          totalStorageUsed={totalStorage} 
          onGenerateReport={handleGenerateReport}
        />
      )}
      
      {activeTab === 'files' && (
        <FileManager 
          files={files} 
          folders={folders} 
          currentFolderId={currentFolderId} 
          onFolderChange={setCurrentFolderId}
          onUpload={handleUpload}
          onDelete={handleDelete}
          onMove={() => {}} 
          onUpdateFile={handleUpdateFile}
          onOpenCamera={() => setIsCameraOpen(true)}
          onExtractText={handleExtractText}
          onOpenShare={(file) => {
            setSharingFile(file);
            setIsShareModalOpen(true);
          }}
          onDownload={handleDownload}
          onPreview={handlePreview}
        />
      )}

      {activeTab === 'audit' && (
         <AuditLogView logs={logs} />
      )}

      {activeTab === 'security' && (
         <SecurityView 
            user={user} 
            onUpdateUser={handleUpdateUser}
            onAddLog={(action, details, severity) => addLog(action, details, user.name, severity)}
         />
      )}

      {activeTab === 'settings' && (
         <SettingsView 
            user={user} 
            onUpdateUser={handleUpdateUser} 
            isDarkMode={isDarkMode} 
            toggleTheme={toggleTheme}
            totalStorageUsed={totalStorage}
            onCleanup={handleCleanup}
            onUpgrade={() => setIsUpgradeModalOpen(true)}
         />
      )}

      <ReportModal 
        isOpen={isReportOpen} 
        onClose={() => setIsReportOpen(false)} 
        report={reportData}
        isLoading={isGeneratingReport}
      />

      <CameraScanner 
        isOpen={isCameraOpen} 
        onClose={() => setIsCameraOpen(false)} 
        onCapture={handleCameraCapture} 
      />

      <OCRResultModal 
        isOpen={isOCRResultOpen} 
        onClose={() => setIsOCRResultOpen(false)} 
        result={ocrResult} 
        isLoading={isProcessingOCR} 
      />

      <ShareModal 
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        file={sharingFile}
        onShare={handleShare}
        onRemoveAccess={handleRemoveAccess}
      />

      <UpgradeModal
        isOpen={isUpgradeModalOpen}
        onClose={() => setIsUpgradeModalOpen(false)}
        onUpgrade={handleUpgrade}
      />

      <DocumentPreviewModal 
        isOpen={isPreviewModalOpen}
        onClose={() => setIsPreviewModalOpen(false)}
        file={previewFile}
        onDownload={handleDownload}
        onShare={(file) => {
          setSharingFile(file);
          setIsShareModalOpen(true);
        }}
      />
    </Layout>
  );
};

export default App;
