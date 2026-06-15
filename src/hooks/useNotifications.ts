import { useEffect } from 'react';
import { useAuthStore } from '../stores/authStore';
import { useNotificationStore } from '../stores/notificationStore';

export function useNotifications() {
  const { isAuthenticated, token } = useAuthStore();
  const addNotification = useNotificationStore((s) => s.addNotification);

  useEffect(() => {
    if (!isAuthenticated || !token) return;

    const url = `http://localhost:3000/notifications/stream?token=${encodeURIComponent(token)}`;
    const eventSource = new EventSource(url);

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        addNotification({
          id: crypto.randomUUID(),
          type: data.type || 'unknown',
          title: data.title || 'Notificación',
          message: data.message || '',
          requestId: data.requestId || '',
          requestType: data.requestType || '',
          timestamp: data.timestamp || new Date().toISOString(),
          read: false,
        });
      } catch {
        // ignore parse errors
      }
    };

    eventSource.onerror = () => {
      eventSource.close();
    };

    return () => {
      eventSource.close();
    };
  }, [isAuthenticated, token]);
}