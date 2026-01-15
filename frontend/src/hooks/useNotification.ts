import { useState, useCallback } from 'react';

export interface Notification {
  id: string;
  message: string;
  type: 'error' | 'success' | 'info';
}

export function useNotification() {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const notify = useCallback((message: string, type: 'error' | 'success' | 'info' = 'info', duration = 3000) => {
    const id = crypto.randomUUID();
    const notification: Notification = { id, message, type };

    setNotifications((prev) => [...prev, notification]);

    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, duration);
  }, []);

  const removeNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  return { notifications, notify, removeNotification };
}
