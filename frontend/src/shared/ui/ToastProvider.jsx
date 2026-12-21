import { createContext, useContext, useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';

const ToastContext = createContext(null);
export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);
  return <ToastContext.Provider value={message => setToast({ message })}>
    {children}{toast && <div className="toast" role="status"><CheckCircle2 size={20} />{toast.message}</div>}
  </ToastContext.Provider>;
}
export const useToast = () => useContext(ToastContext);
