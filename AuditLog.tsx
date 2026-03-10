import React from 'react';
import { AuditLog } from '../types';
import { Clock, ShieldAlert, CheckCircle, Info } from 'lucide-react';

interface AuditLogProps {
  logs: AuditLog[];
}

export const AuditLogView: React.FC<AuditLogProps> = ({ logs }) => {
  const getSeverityIcon = (sev: string) => {
    switch (sev) {
      case 'CRITICAL': return <ShieldAlert className="w-4 h-4 text-red-500" />;
      case 'WARNING': return <Info className="w-4 h-4 text-orange-500" />;
      default: return <CheckCircle className="w-4 h-4 text-green-500" />;
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <h2 className="text-lg font-bold text-gray-800 dark:text-white flex items-center">
            <Clock className="w-5 h-5 mr-2 text-brand-500" />
            System Audit Trail
        </h2>
        <p className="text-sm text-gray-500 mt-1">Track all user activities, security events, and file modifications.</p>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400 uppercase font-medium">
            <tr>
              <th className="px-6 py-3">Timestamp</th>
              <th className="px-6 py-3">User</th>
              <th className="px-6 py-3">Action</th>
              <th className="px-6 py-3">Details</th>
              <th className="px-6 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
            {logs.map((log) => (
              <tr key={log.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                <td className="px-6 py-4 text-gray-600 dark:text-gray-300 font-mono text-xs">
                  {new Date(log.timestamp).toLocaleString()}
                </td>
                <td className="px-6 py-4 font-medium text-gray-800 dark:text-white">
                  {log.userId}
                </td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                    ${log.action === 'DELETE' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300' :
                      log.action === 'UPLOAD' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' :
                      'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'}`}>
                    {log.action}
                  </span>
                </td>
                <td className="px-6 py-4 text-gray-600 dark:text-gray-300">
                  {log.details}
                </td>
                <td className="px-6 py-4">
                   <div className="flex items-center space-x-2">
                     {getSeverityIcon(log.severity)}
                     <span className="text-xs text-gray-500">{log.severity}</span>
                   </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};