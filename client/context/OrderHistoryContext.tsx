import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

export interface Order {
  orderId: string;
  date: string;
  items: OrderItem[];
  total: number;
  paymentMethod: "mpesa" | "whatsapp";
  status: "confirmed" | "pending";
}

interface OrderHistoryContextType {
  orders: Order[];
  addOrder: (order: Order) => void;
}

const OrderHistoryContext = createContext<OrderHistoryContextType | undefined>(undefined);

export function OrderHistoryProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<Order[]>(() => {
    try { return JSON.parse(localStorage.getItem("order_history") || "[]"); } catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem("order_history", JSON.stringify(orders));
  }, [orders]);

  const addOrder = (order: Order) => setOrders((prev) => [order, ...prev]);

  return (
    <OrderHistoryContext.Provider value={{ orders, addOrder }}>
      {children}
    </OrderHistoryContext.Provider>
  );
}

export function useOrderHistory() {
  const ctx = useContext(OrderHistoryContext);
  if (!ctx) throw new Error("useOrderHistory must be used within OrderHistoryProvider");
  return ctx;
}
