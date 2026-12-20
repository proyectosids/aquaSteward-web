import { useCallback, useEffect, useState } from 'react';
import type { NotificationItem } from '../../domain/entities/notification.entity';
import { NotificationRepositoryImpl } from '../../data/repositories/notification.repository.impl';
import { NotificationUseCases } from '../../domain/usecase/notification.usecase';
import { requestFcmToken, onForegroundMessage } from '../../../../core/network/notification_firebase';

const notificationUseCases = NotificationUseCases(new NotificationRepositoryImpl());
const foregroundSubscribers = new Set<() => void>();
let foregroundUnsub: (() => void) | null = null;
let lastNotificationTag = '';

// Mantiene una sola suscripción FCM en primer plano para evitar notificaciones duplicadas.
const subscribeForeground = (cb: () => void): (() => void) => {
  foregroundSubscribers.add(cb);
  if (!foregroundUnsub) {
    foregroundUnsub = onForegroundMessage(({ notification, data }) => {
      foregroundSubscribers.forEach((fn) => fn());
      const tag = data?.tag || `${notification?.title || ''}:${notification?.body || ''}`;
      if (localStorage.getItem('pref_notifications') !== 'false' && notification?.title && tag !== lastNotificationTag) {
        lastNotificationTag = tag;
        setTimeout(() => { if (lastNotificationTag === tag) lastNotificationTag = ''; }, 5000);
        new Notification(notification.title, { body: notification.body, tag });
      }
    });
  }
  return () => {
    foregroundSubscribers.delete(cb);
    if (foregroundSubscribers.size === 0 && foregroundUnsub) {
      foregroundUnsub();
      foregroundUnsub = null;
    }
  };
};

// Hook para gestionar notificaciones y alertas en la UI
export function useNotifications() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const getNotifications = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await notificationUseCases.getNotifications();
      setNotifications(Array.isArray(data) ? data : []);
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar las notificaciones');
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  const markAsRead = async (notificationId?: string) => {
    setIsLoading(true);
    setError(null);
    try {
      await notificationUseCases.markAsRead(notificationId);
      setNotifications((prev) => prev.map((n) => (!notificationId || n.id === notificationId ? { ...n, state: 'inactiva' } : n)));
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al marcar como leída');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const deleteNotification = async (id: string) => {
    setIsLoading(true);
    setError(null);
    try {
      await notificationUseCases.deleteNotification(id);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al eliminar la notificación');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const deleteAllNotifications = async () => {
    setIsLoading(true);
    setError(null);
    try {
      await notificationUseCases.deleteAllNotifications();
      setNotifications([]);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al vaciar las notificaciones');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const toggleNotifications = async (enabled: boolean) => {
    setError(null);
    const token = await requestFcmToken();
    if (enabled && !token) { setError('Permiso de notificaciones bloqueado en el navegador'); return false; }
    localStorage.setItem('pref_notifications', String(enabled));
    if (token) await (enabled ? notificationUseCases.registerToken(token) : notificationUseCases.unregisterToken(token)).catch(() => {});
    return true;
  };

  useEffect(() => {
    let isMounted = true;
    notificationUseCases.getNotifications()
      .then((data) => { if (isMounted) setNotifications(Array.isArray(data) ? data : []); })
      .catch((err) => { if (isMounted) setError(err instanceof Error ? err.message : 'Error al cargar las notificaciones'); })
      .finally(() => { if (isMounted) setIsLoading(false); });

    if (localStorage.getItem('pref_notifications') !== 'false') {
      requestFcmToken().then((t) => { if (t) notificationUseCases.registerToken(t).catch(() => {}); });
    }
    const unsub = subscribeForeground(() => { if (isMounted) getNotifications(); });
    return () => { isMounted = false; unsub(); };
  }, [getNotifications]);

  return { notifications, isLoading, error, getNotifications, markAsRead, deleteNotification, deleteAllNotifications, toggleNotifications };
}
