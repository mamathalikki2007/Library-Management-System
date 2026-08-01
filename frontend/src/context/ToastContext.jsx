import React, { createContext, useContext, useState } from 'react';

const ToastContext = createContext();

export const ToastProvider = ({ children }) => {
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toast && (
        <div className="position-fixed bottom-0 end-0 p-4" style={{ zIndex: 9999 }}>
          <div className={`glass-card p-3 d-flex align-items-center gap-3 border-start border-4 border-${toast.type === 'success' ? 'success' : toast.type === 'error' ? 'danger' : 'primary'}`}>
            <span className="fw-semibold text-main">{toast.message}</span>
            <button className="btn-close ms-auto" onClick={() => setToast(null)}></button>
          </div>
        </div>
      )}
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);
