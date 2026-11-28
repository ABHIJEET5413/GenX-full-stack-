import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import s from './toast.module.css';

type ToastType = 'info' | 'success' | 'warning' | 'error';
interface Toast { id: number; type: ToastType; message: string }
interface ToastCtx { addToast: (type: ToastType, message: string, duration?: number) => void }

const Ctx = createContext<ToastCtx | null>(null);
let nextId = 0;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const remove = useCallback((id: number) => setToasts(p => p.filter(t => t.id !== id)), []);

  const addToast = useCallback((type: ToastType, message: string, duration = 4000) => {
    const id = nextId++;
    setToasts(p => [...p, { id, type, message }]);
    if (duration > 0) setTimeout(() => remove(id), duration);
  }, [remove]);

  const ctx = useMemo(() => ({ addToast }), [addToast]);

  return (
    <Ctx.Provider value={ctx}>
      {children}
      {mounted && createPortal(
        <div className={s['container']}>
          {toasts.map(t => (
            <div key={t.id} className={`${s['toast']} ${s[t.type]}`} role="alert">
              {t.message}
              <button className={s['dismiss']} onClick={() => remove(t.id)} aria-label="Dismiss">×</button>
            </div>
          ))}
        </div>,
        document.body,
      )}
    </Ctx.Provider>
  );
}

export function useToast(): ToastCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
