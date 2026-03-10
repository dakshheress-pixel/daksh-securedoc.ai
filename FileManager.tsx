
import React, { useState, useRef } from 'react';
import { 
  Folder as FolderIcon, 
  FileText, 
  Image as ImageIcon, 
  FileSpreadsheet, 
  MoreVertical, 
  Download, 
  Trash2, 
  Share2,
  Plus,
  ArrowLeft,
  Search,
  Bot,
  Loader,
  Eye,
  File,
  Camera,
  Scan,
  Users,
  Check,
  LayoutGrid,
  List,
  Filter,
  ShieldCheck,
  X
} from 'lucide-react';
import { DocFile, Folder as FolderType, FileType } from '../types';
import { analyzeDocumentAI } from '../services/geminiService';

interface FileManagerProps {
  files: DocFile[];
  folders: FolderType[];
  currentFolderId: string | null;
  onFolderChange: (id: string | null) => void;
  onUpload: (file: File) => void;
  onDelete: (id: string) => void;
  onMove: (fileId: string, targetFolderId: string) => void;
  onUpdateFile: (file: DocFile) => void;
  onOpenCamera: () => void;
  onExtractText: (file: DocFile) => void;
  onOpenShare: (file: DocFile) => void;
  onDownload: (file: DocFile) => void;
  onPreview: (file: DocFile) => void;
}

export const FileManager: React.FC<FileManagerProps> = ({
  files,
  folders,
  currentFolderId,
  onFolderChange,
  onUpload,
  onDelete,
  onUpdateFile,
  onOpenCamera,
  onExtractText,
  onOpenShare,
  onDownload,
  onPreview
}) => {
  const [selectedFile, setSelectedFile] = useState<DocFile | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Filtering
  const currentFiles = files.filter(f => f.folderId === currentFolderId && f.name.toLowerCase().includes(searchQuery.toLowerCase()));
  const currentFolders = folders.filter(f => f.parentId === currentFolderId && f.name.toLowerCase().includes(searchQuery.toLowerCase()));
  
  const currentFolder = folders.find(f => f.id === currentFolderId);

  // Handlers
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onUpload(e.target.files[0]);
    }
  };

  const handleAIAnalysis = async (file: DocFile) => {
    setIsAnalyzing(true);
    try {
      const result = await analyzeDocumentAI(file.name, file.type, file.content || "");
      const updatedFile = {
        ...file,
        aiSummary: result.summary,
        tags: [...file.tags, ...result.tags],
        isEncrypted: true
      };
      onUpdateFile(updatedFile);
      setSelectedFile(updatedFile);
    } catch (err) {
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDownload = async (file: DocFile) => {
    setIsDownloading(true);
    setDownloadSuccess(false);
    await new Promise(resolve => setTimeout(resolve, 1500));
    onDownload(file);
    setIsDownloading(false);
    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 2000);
  };

  const getFileIcon = (type: FileType) => {
    switch (type) {
      case FileType.PDF: return <FileText className="text-ruby" />;
      case FileType.IMAGE: return <ImageIcon className="text-violet-500" />;
      case FileType.SPREADSHEET: return <FileSpreadsheet className="text-emerald-500" />;
      default: return <File className="text-slate-400" />;
    }
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-700 min-h-[600px] flex flex-col overflow-hidden animate-slide-up">
      {/* Toolbar */}
      <div className="px-8 py-6 border-b border-slate-50 dark:border-slate-700 flex flex-col md:flex-row justify-between items-center gap-4 bg-slate-50/30 dark:bg-slate-900/10">
        <div className="flex items-center space-x-4 w-full md:w-auto">
          {currentFolderId && (
            <button 
              onClick={() => onFolderChange(currentFolder ? currentFolder.parentId : null)}
              className="p-3 bg-white dark:bg-slate-700 hover:bg-brand-50 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-600 transition-all active:scale-90"
            >
              <ArrowLeft className="w-5 h-5 text-slate-500" />
            </button>
          )}
          <div>
            <h2 className="text-xl font-black text-slate-800 dark:text-white truncate max-w-[200px]">
              {currentFolder ? currentFolder.name : 'Vault'}
            </h2>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
              {currentFiles.length} Objects • {currentFolders.length} Containers
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-80 group">
             <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4 group-focus-within:text-brand-500 transition-colors" />
             <input 
                type="text" 
                placeholder="Secure Search..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3 text-sm border border-slate-200 dark:border-slate-700 rounded-2xl bg-white dark:bg-slate-900 text-slate-800 dark:text-white focus:ring-4 focus:ring-brand-500/10 outline-none transition-all shadow-inner"
             />
          </div>
          
          <div className="flex bg-slate-100 dark:bg-slate-700 p-1 rounded-xl">
            <button 
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-white dark:bg-slate-600 shadow-sm text-brand-600' : 'text-slate-400'}`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-white dark:bg-slate-600 shadow-sm text-brand-600' : 'text-slate-400'}`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          <button 
            onClick={onOpenCamera}
            className="flex items-center px-5 py-3 bg-slate-900 dark:bg-brand-600 hover:bg-slate-800 text-white rounded-2xl text-sm font-black uppercase tracking-widest transition-all shadow-lg active:scale-95"
          >
            <Camera className="w-4 h-4 mr-2" /> Scan
          </button>
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center px-5 py-3 bg-brand-600 hover:bg-brand-700 text-white rounded-2xl text-sm font-black uppercase tracking-widest transition-all shadow-lg active:scale-95"
          >
            <Plus className="w-4 h-4 mr-2" /> Add
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            onChange={handleFileUpload} 
          />
        </div>
      </div>

      {/* Content Area with Staggered Animations */}
      <div className="flex-1 p-8 overflow-y-auto">
        {currentFolders.length === 0 && currentFiles.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center py-20">
            <div className="w-32 h-32 bg-slate-50 dark:bg-slate-900 rounded-[3rem] flex items-center justify-center mb-8 animate-float">
              <Filter className="w-12 h-12 text-slate-200" />
            </div>
            <h3 className="text-xl font-black text-slate-800 dark:text-white">Workspace Empty</h3>
            <p className="text-slate-400 font-medium max-w-xs mx-auto mt-2 italic">Begin by uploading documentation or initiating an AI smart scan.</p>
          </div>
        )}

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-8">
          {/* Folders */}
          {currentFolders.map((folder, idx) => (
            <div 
              key={folder.id}
              onDoubleClick={() => onFolderChange(folder.id)}
              className={`group p-6 bg-slate-50/50 dark:bg-slate-900/20 rounded-[2rem] border border-transparent hover:border-brand-300 dark:hover:border-brand-500/50 hover:bg-white dark:hover:bg-slate-800 hover:shadow-2xl hover:-translate-y-2 cursor-pointer transition-all flex flex-col items-center text-center animate-slide-up stagger-${(idx % 4) + 1}`}
            >
              <div className="relative mb-4">
                <FolderIcon className="w-16 h-16 text-amber-400 fill-current opacity-70 group-hover:scale-110 transition-transform duration-300" />
                <div className="absolute inset-0 bg-amber-400 blur-2xl opacity-0 group-hover:opacity-20 transition-opacity"></div>
              </div>
              <p className="text-sm font-black text-slate-700 dark:text-slate-200 truncate w-full">{folder.name}</p>
              <div className="px-3 py-1 bg-amber-50 dark:bg-amber-900/20 rounded-full mt-2">
                 <span className="text-[9px] text-amber-600 font-black uppercase tracking-widest">Container</span>
              </div>
            </div>
          ))}

          {/* Files */}
          {currentFiles.map((file, idx) => (
            <div 
              key={file.id}
              onClick={() => setSelectedFile(file)}
              onDoubleClick={() => onPreview(file)}
              className={`relative group p-6 rounded-[2rem] border transition-all cursor-pointer flex flex-col items-center text-center hover:shadow-2xl hover:-translate-y-2 animate-slide-up stagger-${((idx + currentFolders.length) % 4) + 1}
                ${selectedFile?.id === file.id 
                  ? 'bg-brand-50/50 border-brand-500 dark:bg-brand-900/20 shadow-xl' 
                  : 'bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700'
                }`}
            >
              <div className="w-16 h-16 mb-4 flex items-center justify-center bg-slate-50 dark:bg-slate-900 rounded-3xl group-hover:bg-white dark:group-hover:bg-slate-700 transition-all shadow-inner relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100"></div>
                {getFileIcon(file.type)}
              </div>
              <p className="text-sm font-black text-slate-800 dark:text-slate-200 truncate w-full mb-1">{file.name}</p>
              <div className="flex items-center space-x-1 justify-center">
                 {file.aiSummary && (
                    <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" title="AI Summarized"></div>
                 )}
                 {file.sharedWith.length > 0 && (
                   <Users className="w-3 h-3 text-brand-500" />
                 )}
                 <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* File Details Sidebar Overlay with Premium Animation */}
      {selectedFile && (
        <div className="border-t border-slate-100 dark:border-slate-700 p-10 bg-white dark:bg-slate-800 shadow-[0_-20px_50px_-20px_rgba(0,0,0,0.15)] animate-slide-up z-20">
           <div className="flex flex-col lg:flex-row justify-between items-start gap-10">
              <div className="flex items-center space-x-8">
                 <div className="p-5 bg-slate-50 dark:bg-slate-700 rounded-[2rem] shadow-inner border border-slate-100 dark:border-slate-600">
                    {getFileIcon(selectedFile.type)}
                 </div>
                 <div>
                    <div className="flex items-center space-x-3">
                      <h3 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">
                        {selectedFile.name}
                      </h3>
                      {selectedFile.isEncrypted && (
                        <div className="flex items-center px-3 py-1 bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400 rounded-full text-[10px] font-black uppercase tracking-widest">
                          <ShieldCheck className="w-3 h-3 mr-1.5" /> E2E SECURE
                        </div>
                      )}
                    </div>
                    <p className="text-sm text-slate-400 font-medium mt-1">
                      Version {selectedFile.version}.0 • Created by <span className="text-slate-600 dark:text-slate-200 font-bold">{selectedFile.uploadedBy}</span>
                    </p>
                 </div>
              </div>

              <div className="flex flex-wrap gap-3">
                 <button 
                    onClick={() => onPreview(selectedFile)}
                    className="flex items-center px-6 py-3 bg-slate-900 dark:bg-slate-700 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-slate-800 transition-all active:scale-95 shadow-lg"
                 >
                    <Eye className="w-4 h-4 mr-2" /> Preview
                 </button>
                 {selectedFile.type === FileType.IMAGE && (
                    <button 
                      onClick={() => onExtractText(selectedFile)}
                      className="flex items-center px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xs font-black uppercase tracking-widest transition-all shadow-lg shadow-indigo-500/20 active:scale-95"
                    >
                       <Scan className="w-4 h-4 mr-2" /> AI Extract
                    </button>
                 )}
                 <button 
                   onClick={() => handleDownload(selectedFile)}
                   disabled={isDownloading}
                   className={`flex items-center px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all shadow-lg active:scale-95 disabled:opacity-50
                    ${downloadSuccess ? 'bg-emerald-600 text-white' : 'bg-brand-600 hover:bg-brand-700 text-white shadow-brand-500/20'}
                   `}
                 >
                    {isDownloading ? <Loader className="w-4 h-4 mr-2 animate-spin" /> : (downloadSuccess ? <Check className="w-4 h-4 mr-2" /> : <Download className="w-4 h-4 mr-2" />)}
                    {isDownloading ? 'Downloading...' : (downloadSuccess ? 'Success' : 'Download')}
                 </button>
                 <button 
                   onClick={() => onOpenShare(selectedFile)}
                   className="flex items-center px-6 py-3 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-slate-50 transition-all active:scale-95"
                 >
                    <Share2 className="w-4 h-4 mr-2" /> Share
                 </button>
                 <button 
                    onClick={() => {
                        onDelete(selectedFile.id);
                        setSelectedFile(null);
                    }}
                    className="flex items-center px-5 py-3 bg-ruby/10 text-ruby rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-ruby/20 transition-all"
                 >
                    <Trash2 className="w-4 h-4" />
                 </button>
                 <button 
                   onClick={() => setSelectedFile(null)}
                   className="p-3 text-slate-300 hover:text-slate-500 transition-colors"
                 >
                   <X className="w-6 h-6" />
                 </button>
              </div>
           </div>

           <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-10">
              <div className="lg:col-span-2 space-y-8">
                 <div className="bg-slate-50/50 dark:bg-slate-900/40 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-700 shadow-inner">
                    <div className="flex items-center justify-between mb-6">
                       <h4 className="font-black text-slate-800 dark:text-white uppercase tracking-widest text-xs flex items-center">
                          <Bot className="w-5 h-5 mr-3 text-brand-500" />
                          AI Intelligence Layer
                       </h4>
                       {!selectedFile.aiSummary && (
                          <button 
                            onClick={() => handleAIAnalysis(selectedFile)}
                            disabled={isAnalyzing}
                            className="bg-brand-600 hover:bg-brand-700 text-white px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest disabled:opacity-50 flex items-center transition-all shadow-lg shadow-brand-500/10"
                          >
                            {isAnalyzing ? <Loader className="w-3 h-3 animate-spin mr-2"/> : null}
                            Analyze Object
                          </button>
                       )}
                    </div>
                    {selectedFile.aiSummary ? (
                       <div className="space-y-6">
                          <p className="text-lg text-slate-700 dark:text-slate-300 italic leading-relaxed font-medium bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-50 dark:border-slate-700 shadow-sm">
                            "{selectedFile.aiSummary}"
                          </p>
                          <div className="flex flex-wrap gap-3">
                             {selectedFile.tags.map(tag => (
                                <span key={tag} className="px-4 py-1.5 bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 text-xs font-black rounded-full border border-brand-100 dark:border-brand-800">
                                   #{tag.toUpperCase()}
                                </span>
                             ))}
                          </div>
                       </div>
                    ) : (
                       <div className="text-center py-10 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-3xl">
                          <p className="text-sm text-slate-400 font-bold">Metadata pending. Trigger AI processing to identify patterns.</p>
                       </div>
                    )}
                 </div>

                 <div 
                    onClick={() => onPreview(selectedFile)}
                    className="bg-slate-100/50 dark:bg-slate-900/20 rounded-[2.5rem] h-64 flex items-center justify-center border-2 border-dashed border-slate-200 dark:border-slate-700 group/preview hover:border-brand-300 transition-all cursor-pointer"
                 >
                    <div className="flex flex-col items-center group-hover/preview:scale-110 transition-transform">
                       <div className="w-16 h-16 bg-white dark:bg-slate-800 rounded-full flex items-center justify-center mb-4 shadow-xl border border-slate-100 dark:border-slate-700">
                          <Eye className="w-8 h-8 text-slate-300 group-hover/preview:text-brand-500 transition-colors" />
                       </div>
                       <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Launch Secure Visualizer</span>
                    </div>
                 </div>
              </div>

              <div className="space-y-8">
                 <h4 className="font-black text-slate-400 uppercase tracking-widest text-xs">System Registry</h4>
                 <div className="space-y-4 bg-slate-50/50 dark:bg-slate-900/40 p-8 rounded-[2rem] border border-slate-100 dark:border-slate-700">
                    {[
                      { label: 'Registry Key', value: selectedFile.id.substring(0, 12).toUpperCase() },
                      { label: 'File Class', value: selectedFile.type },
                      { label: 'Capacity', value: `${(selectedFile.size / 1024).toFixed(1)} KB` },
                      { label: 'Last Sync', value: new Date(selectedFile.updatedAt).toLocaleDateString() }
                    ].map((item, i) => (
                      <div key={i} className="flex justify-between items-center text-sm">
                        <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider">{item.label}</span>
                        <span className="text-slate-800 dark:text-slate-200 font-black font-mono">{item.value}</span>
                      </div>
                    ))}
                 </div>

                 {selectedFile.sharedWith.length > 0 && (
                   <div className="bg-brand-50/50 dark:bg-brand-900/10 p-6 rounded-[2rem] border border-brand-100 dark:border-brand-800 animate-fade-in">
                      <h5 className="text-[10px] font-black text-brand-600 dark:text-brand-400 mb-4 uppercase tracking-widest flex items-center">
                        <Users className="w-4 h-4 mr-2" />
                        ACCESS PROPAGATION
                      </h5>
                      <div className="flex -space-x-3">
                        {selectedFile.sharedWith.map((email, i) => (
                          <div key={i} className="w-10 h-10 rounded-2xl bg-white dark:bg-slate-800 border-2 border-brand-50 dark:border-brand-900 flex items-center justify-center text-xs font-black text-brand-600 shadow-sm transition-transform hover:-translate-y-1 hover:z-10" title={email}>
                            {email.charAt(0).toUpperCase()}
                          </div>
                        ))}
                      </div>
                   </div>
                 )}
              </div>
           </div>
        </div>
      )}
    </div>
  );
};
