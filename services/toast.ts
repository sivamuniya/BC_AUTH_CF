type ToastType = 'success' | 'error' | 'info';
export type ToastEvent = { message: string; type: ToastType; id: number };

let listeners: ((toast: ToastEvent) => void)[] = [];

export const toast = {
  success: (msg: string) => emit(msg, 'success'),
  error: (msg: string) => emit(msg, 'error'),
  info: (msg: string) => emit(msg, 'info')
};

function emit(message: string, type: ToastType) {
  const event = { message, type, id: Date.now() };
  listeners.forEach(l => l(event));
}

export function subscribe(listener: (toast: ToastEvent) => void) {
  listeners.push(listener);
  return () => {
    listeners = listeners.filter(l => l !== listener);
  };
}