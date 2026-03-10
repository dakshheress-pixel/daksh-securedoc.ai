
import React from 'react';
import { X, Check, Zap, Crown, Building2, Star } from 'lucide-react';

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpgrade: (plan: string) => void;
}

export const UpgradeModal: React.FC<UpgradeModalProps> = ({ isOpen, onClose, onUpgrade }) => {
  if (!isOpen) return null;

  const plans = [
    {
      name: 'Starter',
      price: '0',
      description: 'Perfect for individual secure storage.',
      features: ['5GB Storage', 'Basic AI Summary', 'E2E Encryption', 'Email Support'],
      icon: Star,
      color: 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300',
      button: 'Current Plan',
      current: true
    },
    {
      name: 'Pro',
      price: '19',
      description: 'Advanced AI features for professionals.',
      features: ['50GB Storage', 'Priority AI Processing', 'OCR & Barcode Scan', 'Unlimited Sharing', '24/7 Priority Support'],
      icon: Zap,
      color: 'bg-brand-100 text-brand-600 dark:bg-brand-900/40 dark:text-brand-400',
      button: 'Upgrade to Pro',
      recommended: true,
      shadow: 'shadow-brand-500/20'
    },
    {
      name: 'Enterprise',
      price: '49',
      description: 'Full audit control for large teams.',
      features: ['Unlimited Storage', 'Custom AI Training', 'Advanced Audit Logs', 'SSO & IAM Integration', 'Dedicated Manager'],
      icon: Crown,
      color: 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-400',
      button: 'Contact Sales',
      shadow: 'shadow-indigo-500/20'
    }
  ];

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-fade-in">
      <div className="bg-white dark:bg-slate-800 w-full max-w-5xl rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden animate-zoom-in border border-white/20">
        <div className="p-8 flex justify-between items-center border-b border-slate-100 dark:border-slate-700">
          <div>
            <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">Upgrade Workspace</h2>
            <p className="text-sm text-slate-500 font-medium">Choose the plan that fits your security needs.</p>
          </div>
          <button onClick={onClose} className="p-3 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-2xl transition-all">
            <X className="w-6 h-6 text-slate-400" />
          </button>
        </div>

        <div className="p-8 md:p-12 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {plans.map((plan, idx) => (
              <div 
                key={idx}
                className={`relative p-8 rounded-[2rem] border-2 transition-all flex flex-col h-full animate-slide-up stagger-${idx+1}
                  ${plan.recommended ? 'border-brand-500 bg-brand-50/10 dark:bg-brand-900/10 scale-105 z-10' : 'border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-200'}
                `}
              >
                {plan.recommended && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-brand-600 text-white text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full shadow-lg">
                    Recommended
                  </div>
                )}
                
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 ${plan.color}`}>
                  <plan.icon className="w-7 h-7" />
                </div>

                <h3 className="text-xl font-black text-slate-800 dark:text-white mb-1">{plan.name}</h3>
                <div className="flex items-baseline mb-4">
                  <span className="text-4xl font-black text-slate-900 dark:text-white">${plan.price}</span>
                  <span className="text-slate-400 font-bold text-sm ml-1">/month</span>
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mb-8 leading-relaxed">
                  {plan.description}
                </p>

                <div className="space-y-4 mb-10 flex-1">
                  {plan.features.map((feature, fIdx) => (
                    <div key={fIdx} className="flex items-center text-sm font-semibold text-slate-700 dark:text-slate-300">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center mr-3 ${plan.recommended ? 'bg-brand-500 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-400'}`}>
                        <Check className="w-3 h-3" />
                      </div>
                      {feature}
                    </div>
                  ))}
                </div>

                <button 
                  disabled={plan.current}
                  onClick={() => onUpgrade(plan.name)}
                  className={`w-full py-4 rounded-2xl font-black text-sm uppercase tracking-widest transition-all shadow-lg active:scale-95
                    ${plan.current ? 'bg-slate-100 dark:bg-slate-700 text-slate-400 cursor-default' : 
                      plan.recommended ? 'bg-brand-600 hover:bg-brand-700 text-white shadow-brand-500/20' : 
                      'bg-slate-900 dark:bg-slate-600 hover:bg-slate-800 text-white'}
                  `}
                >
                  {plan.button}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="p-8 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-700 text-center">
           <p className="text-xs text-slate-400 font-bold flex items-center justify-center space-x-2">
             <Building2 className="w-3 h-3" />
             <span>Enterprise SSO, custom branding, and bulk users? Contact our sales team.</span>
           </p>
        </div>
      </div>
    </div>
  );
};
