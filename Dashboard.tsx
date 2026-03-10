
import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from 'recharts';
import { File, HardDrive, Users, Activity, FileText, Sparkles, TrendingUp } from 'lucide-react';
import { DocFile, UserRole, User } from '../types';

interface DashboardProps {
  files: DocFile[];
  user: User;
  totalStorageUsed: number; // in MB
  onGenerateReport: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ files, user, totalStorageUsed, onGenerateReport }) => {
  const typeData = [
    { name: 'PDF', value: files.filter(f => f.type === 'PDF').length },
    { name: 'Images', value: files.filter(f => f.type === 'IMAGE').length },
    { name: 'Docs', value: files.filter(f => f.type === 'DOCX').length },
    { name: 'Sheets', value: files.filter(f => f.type === 'XLSX').length },
  ];

  const activityData = [
    { name: 'Mon', uploads: 4, views: 12 },
    { name: 'Tue', uploads: 7, views: 18 },
    { name: 'Wed', uploads: 2, views: 24 },
    { name: 'Thu', uploads: 11, views: 9 },
    { name: 'Fri', uploads: 8, views: 32 },
  ];

  const CHART_COLORS = ['#0ea5e9', '#6366f1', '#10b981', '#f59e0b'];

  const stats = [
    { label: 'Total Documents', value: files.length, icon: File, color: 'from-blue-500 to-sky-400', shadow: 'shadow-blue-500/20' },
    { label: 'Storage Used', value: `${totalStorageUsed.toFixed(1)} MB`, icon: HardDrive, color: 'from-indigo-600 to-violet-500', shadow: 'shadow-indigo-500/20' },
    { label: 'Team Members', value: user.role === UserRole.ADMIN ? '12' : '1', icon: Users, color: 'from-emerald-600 to-teal-400', shadow: 'shadow-emerald-500/20' },
    { label: 'Pending Reviews', value: '3', icon: Activity, color: 'from-amber-500 to-orange-400', shadow: 'shadow-amber-500/20' },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="animate-slide-up">
          <h1 className="text-3xl font-extrabold text-slate-800 dark:text-white tracking-tight">
            Welcome back, {user.name.split(' ')[0]} 👋
          </h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium mt-1">
            System status: <span className="text-emerald-500 dark:text-emerald-400">All systems optimal</span>
          </p>
        </div>
        <div className="animate-slide-up stagger-1">
            <button 
              onClick={onGenerateReport}
              className="relative overflow-hidden group bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-700 hover:to-indigo-700 text-white px-6 py-3 rounded-2xl text-sm font-bold shadow-xl shadow-brand-500/30 transition-all hover:-translate-y-1 active:scale-95 flex items-center"
            >
                <div className="absolute inset-0 bg-white/20 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                <Sparkles className="w-4 h-4 mr-2 animate-pulse" />
                Generate AI Intelligence Report
            </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
                <div 
                  key={idx} 
                  className={`bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 flex items-center group hover:shadow-xl transition-all duration-300 animate-slide-up stagger-${idx + 1}`}
                >
                    <div className={`bg-gradient-to-br ${stat.color} p-4 rounded-2xl text-white mr-5 ${stat.shadow} group-hover:scale-110 transition-transform duration-300`}>
                        <Icon className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest">{stat.label}</p>
                        <p className="text-2xl font-black text-slate-800 dark:text-white mt-0.5">{stat.value}</p>
                    </div>
                </div>
            )
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 bg-white dark:bg-slate-800 p-8 rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-700 animate-slide-up stagger-3">
            <div className="flex items-center justify-between mb-8">
               <h3 className="text-lg font-bold text-slate-800 dark:text-white">Storage Mix</h3>
               <div className="p-2 bg-slate-50 dark:bg-slate-700 rounded-lg">
                 <HardDrive className="w-4 h-4 text-brand-500" />
               </div>
            </div>
            <div className="h-64 relative">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={typeData}
                            cx="50%"
                            cy="50%"
                            innerRadius={70}
                            outerRadius={95}
                            fill="#8884d8"
                            paddingAngle={8}
                            dataKey="value"
                            stroke="none"
                        >
                            {typeData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip 
                            contentStyle={{ 
                              backgroundColor: 'rgba(255, 255, 255, 0.9)', 
                              borderRadius: '16px', 
                              border: 'none', 
                              boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                              backdropFilter: 'blur(4px)'
                            }}
                        />
                    </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                   <span className="text-3xl font-black text-slate-800 dark:text-white">{files.length}</span>
                   <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Files</span>
                </div>
            </div>
            <div className="grid grid-cols-2 gap-3 mt-8">
                {typeData.map((entry, index) => (
                    <div key={index} className="flex items-center p-2 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-transparent hover:border-slate-200 transition-colors">
                        <div className="w-2.5 h-2.5 rounded-full mr-2 shrink-0" style={{ backgroundColor: CHART_COLORS[index] }}></div>
                        <div className="flex flex-col min-w-0">
                           <span className="text-[10px] font-bold text-slate-400 uppercase truncate">{entry.name}</span>
                           <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{entry.value} items</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>

        <div className="lg:col-span-2 bg-white dark:bg-slate-800 p-8 rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-700 animate-slide-up stagger-4">
            <div className="flex items-center justify-between mb-8">
               <div>
                  <h3 className="text-lg font-bold text-slate-800 dark:text-white">Workspace Pulse</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Activities monitored across the last 5 business days</p>
               </div>
               <div className="flex items-center space-x-4">
                  <div className="flex items-center text-xs font-bold text-slate-500">
                      <div className="w-3 h-3 rounded bg-brand-500 mr-2"></div>
                      UPLOADS
                  </div>
                  <div className="flex items-center text-xs font-bold text-slate-500">
                      <div className="w-3 h-3 rounded bg-accent-indigo mr-2"></div>
                      VIEWS
                  </div>
               </div>
            </div>
             <div className="h-[20rem]">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        data={activityData}
                        margin={{ top: 0, right: 0, left: -20, bottom: 0 }}
                        barGap={10}
                    >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis 
                          dataKey="name" 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 700}} 
                          dy={10}
                        />
                        <YAxis 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 700}} 
                        />
                        <Tooltip 
                           cursor={{fill: '#f8fafc', radius: 10}}
                           contentStyle={{ 
                              backgroundColor: 'rgba(255, 255, 255, 0.9)', 
                              borderRadius: '16px', 
                              border: 'none', 
                              boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                              backdropFilter: 'blur(4px)'
                           }}
                        />
                        <Bar 
                          dataKey="uploads" 
                          fill="#0ea5e9" 
                          radius={[6, 6, 0, 0]} 
                          barSize={16} 
                          animationDuration={1500}
                        />
                        <Bar 
                          dataKey="views" 
                          fill="#6366f1" 
                          radius={[6, 6, 0, 0]} 
                          barSize={16} 
                          animationDuration={1500}
                        />
                    </BarChart>
                </ResponsiveContainer>
            </div>
            <div className="mt-6 pt-6 border-t border-slate-50 dark:border-slate-700/50 flex items-center justify-between">
               <div className="flex items-center text-xs font-medium text-slate-400 italic">
                 <TrendingUp className="w-4 h-4 mr-2 text-emerald-500" />
                 Engagement is up by 12% since last week
               </div>
               <button className="text-xs font-bold text-brand-600 hover:text-brand-700 uppercase tracking-widest transition-colors">
                 View Full Analytics
               </button>
            </div>
        </div>
      </div>
    </div>
  );
};
