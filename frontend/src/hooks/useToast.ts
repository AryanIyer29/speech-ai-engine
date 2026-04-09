import { useState, useEffect } from "react";

type ToastMessage = {
  id: string;
  message: string;
};

let listeners: ((toast: ToastMessage | null) => void)[] = [];
let currentToast: ToastMessage | null = null;

export const toast = (message: string) => {
  const newToast = { id: Math.random().toString(36).substr(2, 9), message };
  currentToast = newToast;
  listeners.forEach(listener => listener(newToast));

  setTimeout(() => {
    if (currentToast?.id === newToast.id) {
      currentToast = null;
      listeners.forEach(listener => listener(null));
    }
  }, 4000);
};

export function useToast() {
  const [toastMessage, setToastMessage] = useState<ToastMessage | null>(currentToast);

  useEffect(() => {
    listeners.push(setToastMessage);
    return () => {
      listeners = listeners.filter(l => l !== setToastMessage);
    };
  }, []);

  return { toastMessage, toast };
}
