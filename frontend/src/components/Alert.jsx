import React from 'react';
import { AlertCircle, CheckCircle2, Info, XCircle } from 'lucide-react';

const Alert = ({ type = 'error', message, onClose }) => {
  if (!message) return null;

  const styles = {
    error: 'bg-rose-50 text-rose-800 border-rose-200 icon-rose-500',
    success: 'bg-emerald-50 text-emerald-800 border-emerald-200 icon-emerald-500',
    info: 'bg-sky-50 text-sky-800 border-sky-200 icon-sky-500'
  };

  const icons = {
    error: <XCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />,
    success: <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />,
    info: <Info className="w-5 h-5 text-sky-500 shrink-0 mt-0.5" />
  };

  return (
    <div className={`flex items-start gap-3 p-4 mb-4 rounded-lg border text-sm font-medium ${styles[type] || styles.error}`}>
      {icons[type] || icons.error}
      <div className="flex-1">{message}</div>
      {onClose && (
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-slate-600 focus:outline-none"
        >
          &times;
        </button>
      )}
    </div>
  );
};

export default Alert;
