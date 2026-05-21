import { useNotifications } from "@/context/NotificationsContext";
import { ShoppingCart, Clock, Trash2, CheckCheck, Phone, User } from "lucide-react";

export function NotificationsTab() {
  const { notifications, markAllRead, clearAll, unreadCount } = useNotifications();
  const unread = unreadCount();

  const cart = notifications.filter((n) => n.type === "cart");
  const preorders = notifications.filter((n) => n.type === "preorder");

  return (
    <div className="space-y-5">
      {/* Stats */}
      <div className="grid grid-cols-1 xs:grid-cols-3 gap-3">
        {[
          { label: "Total",     value: notifications.length, color: "text-white" },
          { label: "Cart Adds", value: cart.length,          color: "text-primary" },
          { label: "Pre-Orders",value: preorders.length,     color: "text-purple-400" },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-[#111118] border border-white/8 rounded-2xl p-4 text-center">
            <p className={`font-display text-2xl font-black ${color}`}>{value}</p>
            <p className="text-[11px] text-white/35 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Actions */}
      {notifications.length > 0 && (
        <div className="flex gap-2">
          {unread > 0 && (
            <button onClick={markAllRead}
              className="flex items-center gap-1.5 h-9 px-3 bg-white/5 border border-white/10 rounded-xl text-xs font-semibold text-white/60 hover:text-white transition-all">
              <CheckCheck className="w-3.5 h-3.5" /> Mark all read
            </button>
          )}
          <button onClick={clearAll}
            className="flex items-center gap-1.5 h-9 px-3 bg-white/5 border border-white/10 rounded-xl text-xs font-semibold text-white/40 hover:text-red-400 transition-all">
            <Trash2 className="w-3.5 h-3.5" /> Clear all
          </button>
        </div>
      )}

      {/* List */}
      {notifications.length === 0 ? (
        <div className="text-center py-16 text-white/25">
          <ShoppingCart className="w-8 h-8 mx-auto mb-3 opacity-40" />
          <p className="text-sm">No activity yet</p>
          <p className="text-xs mt-1 text-white/20">Cart adds and pre-order reservations will appear here.</p>
        </div>
      ) : (
        <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
          {notifications.map((n) => (
            <div key={n.id}
              className={`flex items-start gap-3 p-3.5 rounded-2xl border transition-all ${n.read ? "bg-[#111118] border-white/6" : "bg-primary/5 border-primary/20"}`}>
              {/* Product image */}
              <img src={n.productImage} alt={n.productName}
                className="w-12 h-12 rounded-xl object-cover border border-white/10 shrink-0" />

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  {n.type === "preorder"
                    ? <span className="flex items-center gap-1 text-[10px] font-bold text-purple-400 bg-purple-500/15 px-1.5 py-0.5 rounded-full"><Clock className="w-2.5 h-2.5" /> PRE-ORDER</span>
                    : <span className="flex items-center gap-1 text-[10px] font-bold text-primary bg-primary/15 px-1.5 py-0.5 rounded-full"><ShoppingCart className="w-2.5 h-2.5" /> CART</span>
                  }
                  {!n.read && <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />}
                </div>
                <p className="text-xs font-semibold truncate">{n.productName}</p>
                <p className="font-display text-sm font-black text-primary mt-0.5">KES {n.price.toLocaleString()}</p>

                {/* Customer info (preorders) */}
                {(n.customerName || n.customerPhone) && (
                  <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                    {n.customerName && (
                      <span className="flex items-center gap-1 text-[10px] text-white/50">
                        <User className="w-2.5 h-2.5" /> {n.customerName}
                      </span>
                    )}
                    {n.customerPhone && (
                      <span className="flex items-center gap-1 text-[10px] text-white/50">
                        <Phone className="w-2.5 h-2.5" /> {n.customerPhone}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Time */}
              <span className="text-[10px] text-white/25 shrink-0 mt-0.5">
                {new Date(n.date).toLocaleTimeString("en-KE", { hour: "2-digit", minute: "2-digit" })}
                <br />
                {new Date(n.date).toLocaleDateString("en-KE", { day: "numeric", month: "short" })}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
