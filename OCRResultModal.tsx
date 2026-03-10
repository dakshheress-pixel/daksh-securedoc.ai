import React from 'react';
import { X, Copy, CheckCircle, Barcode, FileText, Info, Save } from 'lucide-react';

interface OCRResult {
  extractedText: string;
  barcodes: string[];
  documentType: string;
  summary: string;
}

interface OCRResultModalProps {
  isOpen: boolean;
  onClose: () => void;
  result: OCRResult | null;
  isLoading: boolean;
}

export const OCRResultModal: React.FC<OCRResultModalProps> = ({ isOpen, onClose, result, isLoading }) => {
  if (!isOpen) return null;

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="fixed inset-0 z-[250] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-gray-800 w-full max-w-2xl rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-zoom-in">
        
        {/* Header */}
        <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
           <div className="flex items-center space-x-3">
              <div className="p-2 bg-brand-100 dark:bg-brand-900/40 rounded-lg">
                 <FileText className="w-6 h-6 text-brand-600" />
              </div>
              <div>
                 <h2 className="text-xl font-bold text-gray-800 dark:text-white">AI Analysis Results</h2>
                 <p className="text-sm text-gray-500">Processed using Gemini Multi-modal</p>
              </div>
           </div>
           <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors">
              <X className="w-6 h-6 text-gray-400" />
           </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
           {isLoading ? (
             <div className="py-20 flex flex-col items-center justify-center space-y-4">
                <div className="w-12 h-12 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin"></div>
                <p className="text-gray-500 animate-pulse">Running OCR and Barcode detection...</p>
             </div>
           ) : result ? (
             <>
                {/* Barcodes */}
                {result.barcodes.length > 0 && (
                   <div className="bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800 p-4 rounded-xl">
                      <div className="flex items-center mb-3">
                         <Barcode className="w-5 h-5 text-indigo-600 mr-2" />
                         <h3 className="font-bold text-indigo-900 dark:text-indigo-300">Detected Codes</h3>
                      </div>
                      <div className="flex flex-wrap gap-2">
                         {result.barcodes.map((code, idx) => (
                            <div key={idx} className="flex items-center bg-white dark:bg-gray-800 px-3 py-1.5 rounded-lg border border-indigo-200 dark:border-indigo-700 shadow-sm">
                               <span className="text-sm font-mono text-gray-700 dark:text-gray-300">{code}</span>
                               <button 
                                 onClick={() => copyToClipboard(code)}
                                 className="ml-2 p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                               >
                                  <Copy className="w-3 h-3 text-gray-400" />
                               </button>
                            </div>
                         ))}
                      </div>
                   </div>
                )}

                {/* Summary */}
                <div className="space-y-2">
                   <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">AI Summary</h3>
                   <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl border border-gray-100 dark:border-gray-600 italic text-gray-700 dark:text-gray-200">
                      "{result.summary}"
                   </div>
                </div>

                {/* Extracted Text */}
                <div className="space-y-2">
                   <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">OCR Text Content</h3>
                      <button 
                        onClick={() => copyToClipboard(result.extractedText)}
                        className="text-xs text-brand-600 font-bold flex items-center hover:underline"
                      >
                         <Copy className="w-3 h-3 mr-1" /> Copy All
                      </button>
                   </div>
                   <div className="p-4 bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 max-h-64 overflow-y-auto font-mono text-sm text-gray-600 dark:text-gray-400 whitespace-pre-wrap leading-relaxed">
                      {result.extractedText || "No text could be extracted."}
                   </div>
                </div>

                <div className="flex items-center p-3 bg-brand-50 dark:bg-brand-900/10 rounded-lg text-brand-700 dark:text-brand-300 text-xs">
                   <Info className="w-4 h-4 mr-2 flex-shrink-0" />
                   Detected as: <span className="font-bold ml-1 uppercase">{result.documentType}</span>
                </div>
             </>
           ) : (
             <p className="text-center text-gray-500 py-10">Analysis failed. Please try again with a clearer image.</p>
           )}
        </div>

        {/* Footer */}
        <div className="p-6 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-700 flex justify-end space-x-3">
           <button 
             onClick={onClose}
             className="px-6 py-2 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-200 font-medium rounded-lg hover:bg-gray-50 transition-colors"
           >
             Dismiss
           </button>
           {!isLoading && result && (
              <button 
                onClick={onClose}
                className="px-6 py-2 bg-brand-600 text-white font-medium rounded-lg hover:bg-brand-700 shadow-md shadow-brand-500/20 flex items-center transition-colors"
              >
                <Save className="w-4 h-4 mr-2" />
                Save to Doc
              </button>
           )}
        </div>
      </div>
    </div>
  );
};