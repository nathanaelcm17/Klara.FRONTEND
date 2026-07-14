import toast, { Toaster, type ToastOptions } from 'react-hot-toast';
import { CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';

const BASE_OPTIONS: ToastOptions = {
  duration: 3000,
  style: {
    borderRadius: '10px',
    padding: '10px 14px',
    fontSize: '14px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
  },
};

export const klaraToast = {
  success: (message: string) =>
    toast.success(message, { ...BASE_OPTIONS, icon: <CheckCircle2 className="text-green-500" size={18} /> }),
  error: (message: string) =>
    toast.error(message, { ...BASE_OPTIONS, icon: <XCircle className="text-red-500" size={18} /> }),
  warning: (message: string) =>
    toast(message, { ...BASE_OPTIONS, icon: <AlertTriangle className="text-amber-500" size={18} /> }),
};

export function KlaraToaster() {
  return <Toaster position="top-right" toastOptions={BASE_OPTIONS} />;
}
