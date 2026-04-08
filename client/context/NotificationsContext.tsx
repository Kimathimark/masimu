import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

export type NotifType = "cart" | "preorder";

export interface Notification {
  id: string;
  type: NotifType;
  productName: string;
  productImage: string;
  customerName?: string;
  customerPhone?: string;
  price: number;
  quantity?: number;
  date: string;
  read: boolean;
}

interface NotificationsContextType {
  notifications: Notification[];
  addNotification: (n: Omit<Notification, "id" | "date" | "read">) => void;
  markAllRead: () => void;
  unreadCount: () => number;
  clearAll: () => void;
}

const STORAGE_KEY = "admin_notifications";
const NotificationsContext = createContext<NotificationsContextType | undefined>(undefined);

function load(): Notification[] {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); } catch { return []; }
}

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>(load);

  // Re-sync when notifyAdmin() writes from another module in the same tab
  useEffect(() => {
    const handler = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setNotifications(load());
    };
    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
  }, [notifications]);

  const addNotification = (n: Omit<Notification, "id" | "date" | "read">) => {
    setNotifications((prev) => [{ ...n, id: `notif_${Date.now()}`, date: new Date().toISOString(), read: false }, ...prev]);
  };

  const markAllRead = () => setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  const unreadCount = () => notifications.filter((n) => !n.read).length;
  const clearAll = () => setNotifications([]);

  return (
    <NotificationsContext.Provider value={{ notifications, addNotification, markAllRead, unreadCount, clearAll }}>
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationsContext);
  if (!ctx) throw new Error("useNotifications must be used within NotificationsProvider");
  return ctx;
}
