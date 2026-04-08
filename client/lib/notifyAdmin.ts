import type { Notification, NotifType } from "@/context/NotificationsContext";

export function notifyAdmin(n: Omit<Notification, "id" | "date" | "read">) {
  try {
    const existing: Notification[] = JSON.parse(localStorage.getItem("admin_notifications") || "[]");
    const next: Notification = { ...n, id: `notif_${Date.now()}`, date: new Date().toISOString(), read: false };
    localStorage.setItem("admin_notifications", JSON.stringify([next, ...existing]));
    // Dispatch storage event so NotificationsContext re-syncs if open in same tab
    window.dispatchEvent(new StorageEvent("storage", { key: "admin_notifications" }));
  } catch {}
}
