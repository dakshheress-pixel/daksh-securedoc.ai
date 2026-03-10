
import React from 'react';
import { FileText, X, Download, ShieldCheck, AlertCircle, CheckCircle, Info, Printer, Sparkles, TrendingDown, Target, Shield, ArrowRight } from 'lucide-react';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  report: {
    title: string;
    executiveSummary: string;
    keyFindings: Array<{ category: string; finding: string; severity: 'low' | 'medium' | 'high' }>;
    securityInsights: string;
    recommendations: string[];
  } | null;
  isLoading: boolean;
}

export const ReportModal: React.FC<ReportModalProps> = ({ isOpen, onClose, report, isLoading }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md animate-fade-in">
      <div className="bg-white dark:bg-slate-800 w-full max-w-4xl max-h-[90vh] rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden animate-zoom-in border border-white/20">
        
        {/* Modern Glass Header */}
        <div className="p-8 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between bg-gradient-to-r from-brand-600 to-brand-800 text-white relative">
          <div className="absolute top-0 right-0 p-8 opacity-10">
             <FileText className="w-32 h-32 rotate-12" />
          </div>
          
          <div className="flex items-center space-x-5 relative">
            <div className="p-4 bg-white/10 backdrop-blur-md rounded-2xl shadow-inner border border-white/20">
              <Sparkles className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-2xl font-black tracking-tight">{report?.title || "Intelligence Report"}</h2>
              <p className="text-sm text-brand-100/80 font-medium flex items-center mt-1">
                <Shield className="w-3 h-3 mr-1.5" />
                DMS Audit Engine v2.4 Active
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3 relative">
            <button className="p-3 bg-white/10 hover:bg-white/20 rounded-xl transition-all active:scale-95" title="Print">
              <Printer className="w-5 h-5" />
            </button>
            <button className="p-3 bg-white/10 hover:bg-white/20 rounded-xl transition-all active:scale-95" title="Download">
              <Download className="w-5 h-5" />
            </button>
            <button onClick={onClose} className="p-3 bg-white/10 hover:bg-white/20 rounded-xl transition-all active:scale-95">
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Content Area with Color Grading */}
        <div className="flex-1 overflow-y-auto bg-[#fdfdfd] dark:bg-slate-900">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-32 space-y-6">
              <div className="relative">
                <div className="w-24 h-24 border-4 border-slate-100 dark:border-slate-800 border-t-brand-600 rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                   <div className="w-12 h-12 bg-brand-500/10 rounded-full animate-pulse flex items-center justify-center">
                     <Sparkles className="w-6 h-6 text-brand-600" />
                   </div>
                </div>
              </div>
              <div className="text-center space-y-2">
                <p className="text-xl font-bold text-slate-800 dark:text-white">Synthesizing Workspace Data</p>
                <p className="text-sm text-slate-400 font-medium max-w-xs mx-auto italic">
                  Analyzing access vectors, encryption layers, and storage distribution patterns...
                </p>
              </div>
            </div>
          ) : report ? (
            <div className="p-10 space-y-12 max-w-4xl mx-auto animate-fade-in">
              
              {/* Executive Summary Card */}
              <section className="animate-slide-up">
                <div className="flex items-center space-x-2 mb-4">
                   <div className="w-1 h-4 bg-brand-600 rounded-full"></div>
                   <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Executive Insights</h3>
                </div>
                <div className="bg-white dark:bg-slate-800 p-8 rounded-[2rem] border border-slate-100 dark:border-slate-700 shadow-xl shadow-slate-200/40 dark:shadow-black/20">
                  <p className="text-xl text-slate-700 dark:text-slate-200 leading-relaxed font-semibold">
                    {report.executiveSummary}
                  </p>
                </div>
              </section>

              {/* Key Findings with Severity Grading */}
              <section className="animate-slide-up stagger-1">
                <div className="flex items-center space-x-2 mb-6">
                   <div className="w-1 h-4 bg-brand-600 rounded-full"></div>
                   <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Risk & Findings Matrix</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {report.keyFindings.map((finding, idx) => (
                    <div 
                      key={idx} 
                      className="group p-6 bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700 hover:shadow-lg transition-all"
                    >
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{finding.category}</span>
                        <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          finding.severity === 'high' ? 'bg-ruby/10 text-ruby' : 
                          finding.severity === 'medium' ? 'bg-amber/10 text-amber-500' : 
                          'bg-emerald/10 text-emerald-500'
                        }`}>
                          {finding.severity} Risk
                        </div>
                      </div>
                      <div className="flex items-start">
                         <div className={`p-2 rounded-xl mr-4 ${
                            finding.severity === 'high' ? 'text-ruby' : 
                            finding.severity === 'medium' ? 'text-amber-500' : 
                            'text-emerald-500'
                         }`}>
                           {finding.severity === 'high' ? <AlertCircle className="w-6 h-6" /> : 
                            finding.severity === 'medium' ? <Info className="w-6 h-6" /> : 
                            <CheckCircle className="w-6 h-6" />}
                         </div>
                         <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 leading-relaxed">
                            {finding.finding}
                         </p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Security Posture Gradient Section */}
              <section className="animate-slide-up stagger-2">
                 <div className="relative overflow-hidden rounded-[2.5rem] bg-slate-900 p-10 text-white shadow-2xl">
                    <div className="absolute top-0 right-0 p-12 opacity-5 scale-150">
                       <ShieldCheck className="w-48 h-48" />
                    </div>
                    <div className="relative z-10">
                      <h3 className="flex items-center text-brand-400 font-black uppercase tracking-widest text-xs mb-4">
                          <Target className="w-4 h-4 mr-2" />
                          Security Architecture Audit
                      </h3>
                      <p className="text-lg text-slate-300 font-medium leading-relaxed max-w-2xl">
                          {report.securityInsights}
                      </p>
                      <div className="flex items-center mt-8 space-x-6">
                         <div className="flex flex-col">
                            <span className="text-2xl font-black text-white">99.8%</span>
                            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Encryption Strength</span>
                         </div>
                         <div className="w-px h-10 bg-slate-700"></div>
                         <div className="flex flex-col">
                            <span className="text-2xl font-black text-white">4ms</span>
                            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Access Latency</span>
                         </div>
                      </div>
                    </div>
                 </div>
              </section>

              {/* Recommendations Flow */}
              <section className="animate-slide-up stagger-3 pb-8">
                <div className="flex items-center space-x-2 mb-6">
                   <div className="w-1 h-4 bg-brand-600 rounded-full"></div>
                   <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Strategic Roadmap</h3>
                </div>
                <div className="space-y-4">
                  {report.recommendations.map((rec, idx) => (
                    <div 
                      key={idx} 
                      className="flex items-center p-6 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 hover:border-brand-200 transition-all group"
                    >
                      <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-700 flex items-center justify-center text-brand-600 text-sm font-black mr-5 group-hover:bg-brand-600 group-hover:text-white transition-all shadow-sm">
                        {idx + 1}
                      </div>
                      <span className="text-sm font-bold text-slate-700 dark:text-slate-200">{rec}</span>
                      <ArrowRight className="w-4 h-4 ml-auto text-slate-300 group-hover:text-brand-500 group-hover:translate-x-1 transition-all" />
                    </div>
                  ))}
                </div>
              </section>
            </div>
          ) : (
            <div className="text-center py-20 flex flex-col items-center">
              <TrendingDown className="w-12 h-12 text-slate-300 mb-4" />
              <p className="text-slate-500 font-bold">Generation cycle failed. Please refresh telemetry.</p>
            </div>
          )}
        </div>

        {/* Footer with Shimmer Button */}
        <div className="p-8 bg-white dark:bg-slate-800 border-t border-slate-100 dark:border-slate-700 flex justify-end">
           <button 
             onClick={onClose}
             className="px-10 py-3 bg-slate-900 dark:bg-slate-700 text-white font-black text-sm uppercase tracking-widest rounded-2xl hover:bg-slate-800 transition-all shadow-lg active:scale-95"
           >
             Close Console
           </button>
        </div>
      </div>
    </div>
  );
};
