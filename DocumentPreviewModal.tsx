
import React, { useState } from 'react';
import { 
  X, 
  Download, 
  Share2, 
  Maximize2, 
  Minimize2, 
  ZoomIn, 
  ZoomOut, 
  Shield, 
  FileText, 
  Eye, 
  ChevronLeft, 
  ChevronRight,
  Printer,
  Sparkles
} from 'lucide-react';
import { DocFile, FileType } from '../types';

interface DocumentPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  file: DocFile | null;
  onDownload: (file: DocFile) => void;
  onShare: (file: DocFile) => void;
}

export const DocumentPreviewModal: React.FC<DocumentPreviewModalProps> = ({ 
  isOpen, 
  onClose, 
  file, 
  onDownload, 
  onShare 
}) => {
  const [zoom, setZoom] = useState(100);
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = 12; // Simulated for binary files

  if (!isOpen || !file) return null;

  const renderPreviewContent = () => {
    switch (file.type) {
      case FileType.IMAGE:
        return (
          <div className="flex items-center justify-center min-h-full p-8">
            <div 
              className="relative transition-all duration-300 shadow-2xl rounded-lg overflow-hidden"
              style={{ transform: `scale(${zoom / 100})` }}
            >
              <img 
                src={file.content || "https://images.unsplash.com/photo-1586281380349-632531db7ed4?q=80&w=2070&auto=format&fit=crop"} 
                alt={file.name}
                className="max-w-full max-h-[70vh] object-contain"
              />
              <div className="absolute inset-0 pointer-events-none border-4 border-brand-500/20 mix-blend-overlay"></div>
            </div>
          </div>
        );

      case FileType.PDF:
      case FileType.DOCX:
        return (
          <div className="max-w-4xl mx-auto my-8 bg-white dark:bg-slate-900 shadow-2xl min-h-[1000px] p-12 md:p-20 relative animate-slide-up">
            {/* Security Watermark */}
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-[0.03] select-none overflow-hidden">
               <div className="rotate-45 text-9xl font-black whitespace-nowrap">
                 SECUREDOC AI • INTERNAL ONLY • {file.id.substring(0,8)}
               </div>
            </div>
            
            <div className="relative z-10 space-y-8 text-slate-800 dark:text-slate-200">
               <div className="border-b-2 border-slate-100 dark:border-slate-800 pb-8 flex justify-between items-start">
                  <div>
                    <h1 className="text-4xl font-black tracking-tighter mb-2">{file.name.replace(/\.[^/.]+$/, "")}</h1>
                    <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">OFFICIAL SYSTEM RECORDS • PAGE {currentPage} OF {totalPages}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-slate-500">REF: {file.id.toUpperCase()}</p>
                    <p className="text-xs text-slate-400">ISSUED: {new Date(file.updatedAt).toLocaleDateString()}</p>
                  </div>
               </div>

               <div className="space-y-6">
                  <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded-full w-3/4"></div>
                  <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded-full w-full"></div>
                  <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded-full w-5/6"></div>
                  <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded-full w-full"></div>
                  <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded-full w-2/3"></div>
               </div>

               <div className="py-12 bg-slate-50 dark:bg-slate-800/50 rounded-3xl p-8 border border-slate-100 dark:border-slate-700">
                  <h3 className="text-xl font-bold mb-4 flex items-center">
                    <Sparkles className="w-5 h-5 mr-2 text-brand-500" />
                    AI Workspace Summary
                  </h3>
                  <p className="leading-relaxed text-slate-600 dark:text-slate-400 italic">
                    {file.aiSummary || "The intelligence engine has flagged this document as high-importance. The structural analysis reveals a document focused on " + file.tags.join(", ") + ". No critical vulnerabilities detected in the data stream."}
                  </p>
               </div>

               <div className="space-y-6 pt-8">
                  <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded-full w-full"></div>
                  <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded-full w-full"></div>
                  <div className="h-4 bg-slate-100 dark:bg-slate-800 rounded-full w-4/5"></div>
               </div>
            </div>
          </div>
        );

      default:
        return (
          <div className="flex flex-col items-center justify-center py-40 space-y-6 text-slate-400">
            <FileText className="w-24 h-24 opacity-20" />
            <div className="text-center">
               <p className="text-xl font-bold text-slate-600 dark:text-slate-300">Preview Generation Restricted</p>
               <p className="text-sm max-w-xs mx-auto">This file class ({file.type}) requires local decryption for full visualization.</p>
            </div>
            <button 
              onClick={() => onDownload(file)}
              className="px-8 py-3 bg-brand-600 text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-brand-500/20"
            >
              Download & Decrypt
            </button>
          </div>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-[400] flex flex-col bg-slate-950/95 backdrop-blur-xl animate-fade-in">
      {/* Top Bar */}
      <div className="h-20 border-b border-white/10 flex items-center justify-between px-8 text-white glass relative z-50">
        <div className="flex items-center space-x-6">
           <div className="p-3 bg-white/5 rounded-2xl border border-white/10 shadow-inner">
             <Shield className="w-6 h-6 text-brand-400" />
           </div>
           <div>
              <h2 className="text-lg font-black tracking-tight">{file.name}</h2>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                Encrypted Stream • {(file.size / 1024 / 1024).toFixed(2)} MB • {file.isEncrypted ? 'E2E ACTIVE' : 'STANDARD'}
              </p>
           </div>
        </div>

        <div className="flex items-center space-x-2">
           <div className="flex items-center bg-white/5 rounded-2xl p-1 border border-white/10 mr-4">
              <button onClick={() => setZoom(Math.max(25, zoom - 25))} className="p-2 hover:bg-white/10 rounded-xl transition-colors"><ZoomOut className="w-4 h-4" /></button>
              <span className="px-4 text-xs font-black w-16 text-center">{zoom}%</span>
              <button onClick={() => setZoom(Math.min(300, zoom + 25))} className="p-2 hover:bg-white/10 rounded-xl transition-colors"><ZoomIn className="w-4 h-4" /></button>
           </div>

           <div className="flex items-center space-x-2 border-r border-white/10 pr-4 mr-4">
              <button className="p-2.5 hover:bg-white/10 rounded-xl transition-colors" title="Print"><Printer className="w-5 h-5" /></button>
              <button onClick={() => onShare(file)} className="p-2.5 hover:bg-white/10 rounded-xl transition-colors" title="Share"><Share2 className="w-5 h-5" /></button>
              <button onClick={() => onDownload(file)} className="p-2.5 bg-brand-600 hover:bg-brand-700 rounded-xl transition-all shadow-lg shadow-brand-500/20" title="Download"><Download className="w-5 h-5" /></button>
           </div>

           <button 
             onClick={onClose}
             className="p-3 hover:bg-ruby/20 bg-ruby/10 text-ruby rounded-2xl transition-all active:scale-95"
           >
             <X className="w-6 h-6" />
           </button>
        </div>
      </div>

      {/* Viewer Container */}
      <div className="flex-1 overflow-auto relative custom-scrollbar bg-slate-100 dark:bg-slate-950/50">
         {renderPreviewContent()}
      </div>

      {/* Bottom Context Bar */}
      {(file.type === FileType.PDF || file.type === FileType.DOCX) && (
        <div className="h-16 bg-slate-900/80 backdrop-blur-md border-t border-white/10 flex items-center justify-center text-white space-x-8">
           <div className="flex items-center space-x-4">
             <button 
               onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
               className="p-2 hover:bg-white/10 rounded-xl transition-colors disabled:opacity-30"
               disabled={currentPage === 1}
             >
               <ChevronLeft className="w-5 h-5" />
             </button>
             <span className="text-xs font-black uppercase tracking-widest min-w-[80px] text-center">
               Page {currentPage} / {totalPages}
             </span>
             <button 
               onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
               className="p-2 hover:bg-white/10 rounded-xl transition-colors disabled:opacity-30"
               disabled={currentPage === totalPages}
             >
               <ChevronRight className="w-5 h-5" />
             </button>
           </div>
           <div className="w-px h-6 bg-white/10"></div>
           <div className="flex items-center space-x-2 text-[10px] font-black text-slate-400">
             <Eye className="w-4 h-4 mr-1" />
             VISUALIZATION LAYER ACTIVE
           </div>
        </div>
      )}
    </div>
  );
};
