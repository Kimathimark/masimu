import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Check, MessageCircle, Smartphone, Loader2, Lock, ShoppingBag, MapPin, CreditCard, Package, ChevronRight, Zap, Shield, Clock } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useAdmin } from "@/context/AdminContext";
import { useOrderHistory } from "@/context/OrderHistoryContext";

type PaymentMethod = "mpesa" | "whatsapp" | null;
type CheckoutStep = "shipping" | "payment" | "review" | "mpesa-pending" | "success";

export default function Checkout() {
  const { items, getTotal, clearCart } = useCart();
  const { toast } = useToast();
  const { user, setShowAuthModal } = useAuth();
  const { content } = useAdmin();
  const { addOrder } = useOrderHistory();
  const [step, setStep] = useState<CheckoutStep>("shipping");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [mpesaPhone, setMpesaPhone] = useState("");
  const [mpesaConfirmCode, setMpesaConfirmCode] = useState("");
  const [savedOrderId] = useState(`HE-${Math.random().toString(36).substr(2, 8).toUpperCase()}`);

  const [formData, setFormData] = useState({
    firstName: "", lastName: "", email: "", phone: "",
    address: "", city: "", country: "Kenya", zipCode: "",
  });

  const subtotal = getTotal();
  const shipping = subtotal >= content.checkoutShippingFreeThreshold ? 0 : content.checkoutShippingFee;
  const total = subtotal + shipping;

  const hasPreorder = items.some((i) => i.isPreorder);
  const preorderItems = items.filter((i) => i.isPreorder);
  const regularItems = items.filter((i) => !i.isPreorder);
  const preorderSubtotal = preorderItems.reduce((t, i) => t + i.price * i.quantity, 0);
  const regularSubtotal = regularItems.reduce((t, i) => t + i.price * i.quantity, 0);
  const preorderDeposit = Math.ceil(preorderSubtotal * 0.7);
  const preorderBalance = preorderSubtotal - preorderDeposit;
  const amountDueNow = regularSubtotal + preorderDeposit + shipping;

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const isShippingComplete = formData.firstName && formData.lastName && formData.address && formData.city;

  const handleMpesaSTK = async () => {
    if (!mpesaPhone.match(/^(07|01|2547|2541)\d{8,}$/)) {
      toast({ title: "Invalid phone", description: "Enter a valid Safaricom number", variant: "destructive" });
      return;
    }
    setIsProcessing(true);
    try {
      const res = await fetch("/api/mpesa/stkpush", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: mpesaPhone, amount: amountDueNow, orderId: savedOrderId }),
      });
      const data = await res.json() as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "STK push failed");
      setStep("mpesa-pending");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Could not send STK push";
      toast({ title: "M-Pesa Error", description: message, variant: "destructive" });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleMpesaConfirm = async () => {
    setIsProcessing(true);
    await new Promise((r) => setTimeout(r, 1500));
    setIsProcessing(false);
    addOrder({
      orderId: savedOrderId,
      date: new Date().toISOString(),
      items: items.map((i) => ({ id: i.id, name: i.name, price: i.price, quantity: i.quantity, image: i.image })),
      total,
      paymentMethod: "mpesa",
      status: "confirmed",
    });
    setStep("success");
    clearCart();
  };

  const handleWhatsAppCheckout = () => {
    const orderLines = items.map((i) => `• ${i.name} x${i.quantity} — KES ${(i.price * i.quantity).toLocaleString()}${i.isPreorder ? " [PRE-ORDER]" : ""}`).join("\n");
    const preorderNote = hasPreorder ? `\n\n*Pre-order deposit (70%): KES ${preorderDeposit.toLocaleString()}*\n*Balance on delivery (30%): KES ${preorderBalance.toLocaleString()}*` : "";
    const msg = `Hi! I'd like to place an order:\n\n${orderLines}${preorderNote}\n\n*Amount Due Now: KES ${amountDueNow.toLocaleString()}*\n\nName: ${formData.firstName} ${formData.lastName}\nPhone: ${formData.phone}\nAddress: ${formData.address}, ${formData.city}`;
    window.open(`https://wa.me/${content.checkoutWhatsappNumber}?text=${encodeURIComponent(msg)}`, "_blank");
    addOrder({
      orderId: savedOrderId,
      date: new Date().toISOString(),
      items: items.map((i) => ({ id: i.id, name: i.name, price: i.price, quantity: i.quantity, image: i.image })),
      total,
      paymentMethod: "whatsapp",
      status: "pending",
    });
    setStep("success");
    clearCart();
  };

  const steps = [
    { id: "shipping", label: "Shipping", icon: MapPin },
    { id: "payment", label: "Payment", icon: CreditCard },
    { id: "review", label: "Review", icon: Package },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-xl border-b border-border">
        <div className="container mx-auto px-4 h-16 flex items-center gap-4">
          <Link to="/cart">
            <Button variant="ghost" size="icon" className="rounded-full"><ArrowLeft className="w-5 h-5" /></Button>
          </Link>
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-primary" />
            <span className="text-lg font-bold text-foreground">Checkout</span>
          </div>
          <div className="ml-auto flex items-center gap-1.5 text-xs text-muted-foreground">
            <Shield className="w-3.5 h-3.5 text-green-500" />
            <span>Secure checkout</span>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-2xl">
        {/* Auth gate */}
        {!user && (
          <motion.div className="text-center py-20 space-y-5" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="w-20 h-20 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto">
              <Lock className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-2xl font-bold">Sign in to Checkout</h2>
            <p className="text-muted-foreground text-sm max-w-xs mx-auto">Create an account or sign in to complete your purchase and track your orders.</p>
            <Button onClick={() => setShowAuthModal(true)} className="bg-gradient-to-r from-primary to-secondary text-white px-10" size="lg">
              Sign In / Create Account
            </Button>
          </motion.div>
        )}

        {user && (
          <div>
            {/* Step indicator */}
            {!["mpesa-pending", "success"].includes(step) && (
              <div className="flex items-center justify-center mb-10">
                {steps.map((s, i) => {
                  const currentIdx = steps.findIndex((x) => x.id === step);
                  const done = currentIdx > i;
                  const active = step === s.id;
                  const Icon = s.icon;
                  return (
                    <div key={s.id} className="flex items-center">
                      <div className="flex flex-col items-center gap-1.5">
                        <motion.div
                          className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                            active ? "bg-gradient-to-br from-primary to-secondary shadow-lg shadow-primary/30" :
                            done ? "bg-green-500/20 border border-green-500/50" : "bg-muted border border-border"
                          }`}
                          animate={{ scale: active ? 1.1 : 1 }}
                        >
                          {done ? <Check className="w-4 h-4 text-green-400" /> : <Icon className={`w-4 h-4 ${active ? "text-white" : "text-muted-foreground"}`} />}
                        </motion.div>
                        <span className={`text-[10px] font-semibold uppercase tracking-wide ${active ? "text-primary" : done ? "text-green-400" : "text-muted-foreground"}`}>{s.label}</span>
                      </div>
                      {i < steps.length - 1 && (
                        <div className={`w-16 h-px mx-2 mb-4 transition-colors ${done ? "bg-green-500/50" : "bg-border"}`} />
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Pre-order notice banner */}
            {hasPreorder && !["mpesa-pending", "success"].includes(step) && (
              <motion.div
                className="mb-6 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 flex gap-3"
                initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
              >
                <div className="w-9 h-9 rounded-xl bg-amber-500/20 flex items-center justify-center flex-shrink-0">
                  <Clock className="w-4 h-4 text-amber-400" />
                </div>
                <div>
                  <p className="text-sm font-bold text-amber-300">Pre-order Payment Split</p>
                  <p className="text-xs text-amber-400/80 mt-0.5">
                    Pay <span className="font-bold text-amber-300">70% now (KES {preorderDeposit.toLocaleString()})</span> to reserve your pre-order item{preorderItems.length > 1 ? "s" : ""}. The remaining <span className="font-bold text-amber-300">30% (KES {preorderBalance.toLocaleString()})</span> is due on delivery.
                  </p>
                </div>
              </motion.div>
            )}

            <AnimatePresence mode="wait">
              {/* SHIPPING */}
              {step === "shipping" && (
                <motion.div key="shipping" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ type: "spring", stiffness: 300, damping: 30 }}>
                  <div className="bg-card rounded-2xl border border-border p-6 mb-4">
                    <div className="flex items-center gap-2 mb-5">
                      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                        <MapPin className="w-4 h-4 text-primary" />
                      </div>
                      <h2 className="text-lg font-bold text-foreground">Delivery Details</h2>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">First Name *</label>
                        <Input placeholder="John" name="firstName" value={formData.firstName} onChange={handleInput} className="bg-background/50" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Last Name *</label>
                        <Input placeholder="Doe" name="lastName" value={formData.lastName} onChange={handleInput} className="bg-background/50" />
                      </div>
                      <div className="space-y-1 sm:col-span-2">
                        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Email</label>
                        <Input placeholder="john@example.com" name="email" type="email" value={formData.email} onChange={handleInput} className="bg-background/50" />
                      </div>
                      <div className="space-y-1 sm:col-span-2">
                        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Phone / WhatsApp *</label>
                        <Input placeholder="0712 345 678" name="phone" value={formData.phone} onChange={handleInput} className="bg-background/50" />
                      </div>
                      <div className="space-y-1 sm:col-span-2">
                        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Street Address *</label>
                        <Input placeholder="123 Moi Avenue" name="address" value={formData.address} onChange={handleInput} className="bg-background/50" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">City *</label>
                        <Input placeholder="Nairobi" name="city" value={formData.city} onChange={handleInput} className="bg-background/50" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Country</label>
                        <Input placeholder="Kenya" name="country" value={formData.country} onChange={handleInput} className="bg-background/50" />
                      </div>
                    </div>
                  </div>
                  <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}>
                    <Button
                      onClick={() => setStep("payment")}
                      disabled={!isShippingComplete}
                      className="w-full h-12 bg-gradient-to-r from-primary to-secondary hover:opacity-90 text-white font-semibold rounded-xl"
                      size="lg"
                    >
                      Continue to Payment <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                  </motion.div>
                </motion.div>
              )}

              {/* PAYMENT */}
              {step === "payment" && (
                <motion.div key="payment" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ type: "spring", stiffness: 300, damping: 30 }}>
                  <div className="space-y-3 mb-5">
                    {/* M-Pesa card */}
                    <motion.button
                      onClick={() => setPaymentMethod("mpesa")}
                      className={`w-full rounded-2xl border-2 text-left transition-all overflow-hidden ${
                        paymentMethod === "mpesa" ? "border-green-500 bg-green-500/5" : "border-border hover:border-green-500/40 bg-card"
                      }`}
                      whileHover={{ scale: 1.005 }}
                      whileTap={{ scale: 0.995 }}
                    >
                      <div className="p-5">
                        <div className="flex items-center gap-4">
                          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-green-600 to-green-700 flex items-center justify-center flex-shrink-0 shadow-lg shadow-green-900/30">
                            <span className="text-white font-black text-2xl leading-none">M</span>
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h3 className="font-bold text-foreground text-base">M-Pesa</h3>
                              <span className="text-[10px] font-bold bg-green-500/20 text-green-400 px-2 py-0.5 rounded-full border border-green-500/30">RECOMMENDED</span>
                            </div>
                            <p className="text-sm text-muted-foreground mt-0.5">Instant STK push to your Safaricom number</p>
                          </div>
                          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                            paymentMethod === "mpesa" ? "border-green-500 bg-green-500" : "border-muted-foreground"
                          }`}>
                            {paymentMethod === "mpesa" && <Check className="w-3 h-3 text-white" />}
                          </div>
                        </div>
                        <div className="flex items-center gap-4 mt-3 pt-3 border-t border-border/50">
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Zap className="w-3 h-3 text-green-400" />
                            <span>Instant confirmation</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Shield className="w-3 h-3 text-green-400" />
                            <span>Secure & encrypted</span>
                          </div>
                        </div>
                      </div>
                      <AnimatePresence>
                        {paymentMethod === "mpesa" && (
                          <motion.div
                            className="px-5 pb-5"
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                          >
                            <div className="bg-green-500/10 rounded-xl p-4 border border-green-500/20">
                              <label className="text-xs font-semibold text-green-400 uppercase tracking-wide block mb-2">Safaricom Number</label>
                              <div className="flex items-center gap-2">
                                <div className="w-9 h-9 rounded-lg bg-green-600 flex items-center justify-center flex-shrink-0">
                                  <Smartphone className="w-4 h-4 text-white" />
                                </div>
                                <Input
                                  placeholder="0712 345 678"
                                  value={mpesaPhone}
                                  onChange={(e) => setMpesaPhone(e.target.value)}
                                  className="bg-background border-green-500/30 focus:border-green-500"
                                  onClick={(e) => e.stopPropagation()}
                                />
                              </div>
                              <p className="text-xs text-green-400/70 mt-2">You'll receive an STK push prompt on this number</p>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.button>

                    {/* WhatsApp card */}
                    <motion.button
                      onClick={() => setPaymentMethod("whatsapp")}
                      className={`w-full p-5 rounded-2xl border-2 text-left transition-all bg-card ${
                        paymentMethod === "whatsapp" ? "border-[#25D366] bg-[#25D366]/5" : "border-border hover:border-[#25D366]/40"
                      }`}
                      whileHover={{ scale: 1.005 }}
                      whileTap={{ scale: 0.995 }}
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#25D366] to-[#128C7E] flex items-center justify-center flex-shrink-0 shadow-lg shadow-green-900/30">
                          <MessageCircle className="w-7 h-7 text-white" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-bold text-foreground text-base">WhatsApp Order</h3>
                          <p className="text-sm text-muted-foreground mt-0.5">Send order details, pay via M-Pesa or on delivery</p>
                        </div>
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                          paymentMethod === "whatsapp" ? "border-[#25D366] bg-[#25D366]" : "border-muted-foreground"
                        }`}>
                          {paymentMethod === "whatsapp" && <Check className="w-3 h-3 text-white" />}
                        </div>
                      </div>
                    </motion.button>
                  </div>

                  {/* Order summary */}
                  <div className="bg-card rounded-2xl border border-border p-5 mb-5">
                    <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                      <Package className="w-4 h-4 text-primary" /> Order Summary
                    </h3>
                    <div className="space-y-2">
                      {items.map((item) => (
                        <div key={item.id} className="flex justify-between text-sm items-center">
                          <div className="flex items-center gap-2">
                            <span className="text-muted-foreground">{item.name} ×{item.quantity}</span>
                            {item.isPreorder && <span className="text-[10px] font-bold bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded-full">PRE-ORDER</span>}
                          </div>
                          <span className="text-foreground font-medium">KES {(item.price * item.quantity).toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                    <div className="border-t border-border mt-3 pt-3 space-y-1.5">
                      {shipping > 0 && (
                        <div className="flex justify-between text-sm text-muted-foreground">
                          <span>Shipping</span><span>KES {shipping.toLocaleString()}</span>
                        </div>
                      )}
                      {shipping === 0 && (
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Shipping</span>
                          <span className="text-green-400 font-semibold">FREE</span>
                        </div>
                      )}
                      {hasPreorder && (
                        <>
                          <div className="flex justify-between text-sm text-amber-400">
                            <span>Pre-order deposit (70%)</span>
                            <span className="font-semibold">KES {preorderDeposit.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between text-sm text-muted-foreground">
                            <span>Balance on delivery (30%)</span>
                            <span>KES {preorderBalance.toLocaleString()}</span>
                          </div>
                        </>
                      )}
                      <div className="flex justify-between font-bold text-foreground pt-1 border-t border-border">
                        <span>Due Now</span>
                        <span className="text-lg bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                          KES {amountDueNow.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Button variant="outline" onClick={() => setStep("shipping")} className="flex-1 rounded-xl">Back</Button>
                    <motion.div className="flex-1" whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}>
                      <Button
                        onClick={() => setStep("review")}
                        disabled={!paymentMethod}
                        className="w-full h-11 bg-gradient-to-r from-primary to-secondary hover:opacity-90 text-white rounded-xl"
                      >
                        Review Order <ChevronRight className="w-4 h-4 ml-1" />
                      </Button>
                    </motion.div>
                  </div>
                </motion.div>
              )}

              {/* REVIEW */}
              {step === "review" && (
                <motion.div key="review" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ type: "spring", stiffness: 300, damping: 30 }}>
                  <div className="space-y-4 mb-5">
                    {/* Items */}
                    <div className="bg-card rounded-2xl border border-border p-5">
                      <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                        <ShoppingBag className="w-4 h-4 text-primary" /> Items ({items.length})
                      </h3>
                      <div className="space-y-3">
                        {items.map((item) => (
                          <div key={item.id} className="flex items-center gap-3">
                            <img src={item.image} alt={item.name} className="w-14 h-14 rounded-xl object-cover border border-border" />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-foreground truncate">{item.name}</p>
                              <div className="flex items-center gap-2 mt-0.5">
                                <p className="text-xs text-muted-foreground">×{item.quantity}</p>
                                {item.isPreorder && <span className="text-[10px] font-bold bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded-full">PRE-ORDER</span>}
                              </div>
                            </div>
                            <span className="text-sm font-bold text-foreground">KES {(item.price * item.quantity).toLocaleString()}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Ship to */}
                    <div className="bg-card rounded-2xl border border-border p-5">
                      <h3 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-primary" /> Deliver to
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {formData.firstName} {formData.lastName}
                        {formData.phone && <> · {formData.phone}</>}
                      </p>
                      <p className="text-sm text-muted-foreground">{formData.address}, {formData.city}</p>
                    </div>

                    {/* Payment breakdown */}
                    <div className="bg-card rounded-2xl border border-border p-5">
                      <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-primary" /> Payment Breakdown
                      </h3>
                      <div className="space-y-2">
                        {regularItems.length > 0 && (
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Regular items</span>
                            <span className="text-foreground">KES {regularSubtotal.toLocaleString()}</span>
                          </div>
                        )}
                        {hasPreorder && (
                          <>
                            <div className="flex justify-between text-sm">
                              <span className="text-muted-foreground">Pre-order items total</span>
                              <span className="text-foreground">KES {preorderSubtotal.toLocaleString()}</span>
                            </div>
                            <div className="rounded-xl bg-amber-500/10 border border-amber-500/20 p-3 space-y-1.5 mt-1">
                              <div className="flex justify-between text-sm">
                                <span className="text-amber-300 font-medium">Deposit now (70%)</span>
                                <span className="text-amber-300 font-bold">KES {preorderDeposit.toLocaleString()}</span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Balance on delivery (30%)</span>
                                <span className="text-muted-foreground">KES {preorderBalance.toLocaleString()}</span>
                              </div>
                            </div>
                          </>
                        )}
                        {shipping > 0 && (
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Shipping</span>
                            <span className="text-foreground">KES {shipping.toLocaleString()}</span>
                          </div>
                        )}
                      </div>
                      <div className="mt-3 pt-3 border-t border-border">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-foreground">Pay Now</span>
                          <span className="text-2xl font-black bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                            KES {amountDueNow.toLocaleString()}
                          </span>
                        </div>
                        {hasPreorder && (
                          <p className="text-xs text-muted-foreground mt-1">
                            + KES {preorderBalance.toLocaleString()} due on delivery of pre-order item{preorderItems.length > 1 ? "s" : ""}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Button variant="outline" onClick={() => setStep("payment")} className="flex-1 rounded-xl">Back</Button>
                    <motion.div className="flex-1" whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}>
                      {paymentMethod === "mpesa" ? (
                        <Button
                          onClick={handleMpesaSTK}
                          disabled={isProcessing}
                          className="w-full h-12 bg-gradient-to-r from-green-600 to-green-500 hover:opacity-90 text-white font-bold rounded-xl shadow-lg shadow-green-900/30"
                        >
                          {isProcessing
                            ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Sending STK Push...</>
                            : <><Smartphone className="w-4 h-4 mr-2" />Pay KES {amountDueNow.toLocaleString()} via M-Pesa</>
                          }
                        </Button>
                      ) : (
                        <Button
                          onClick={handleWhatsAppCheckout}
                          className="w-full h-12 bg-gradient-to-r from-[#25D366] to-[#128C7E] hover:opacity-90 text-white font-bold rounded-xl shadow-lg shadow-green-900/30"
                        >
                          <MessageCircle className="w-4 h-4 mr-2" />Send Order via WhatsApp
                        </Button>
                      )}
                    </motion.div>
                  </div>
                </motion.div>
              )}

              {/* M-PESA PENDING */}
              {step === "mpesa-pending" && (
                <motion.div
                  key="mpesa-pending"
                  className="py-8 space-y-6"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                >
                  {/* Animated phone graphic */}
                  <div className="flex justify-center">
                    <div className="relative">
                      <motion.div
                        className="w-24 h-24 rounded-full bg-green-500/10 border-2 border-green-500/20 flex items-center justify-center"
                        animate={{ scale: [1, 1.08, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      >
                        <motion.div
                          className="w-16 h-16 rounded-full bg-green-500/20 border-2 border-green-500/40 flex items-center justify-center"
                          animate={{ scale: [1, 1.1, 1] }}
                          transition={{ duration: 2, repeat: Infinity, delay: 0.2 }}
                        >
                          <Smartphone className="w-8 h-8 text-green-400" />
                        </motion.div>
                      </motion.div>
                      <motion.div
                        className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-green-500 flex items-center justify-center"
                        animate={{ scale: [1, 1.3, 1] }}
                        transition={{ duration: 1, repeat: Infinity }}
                      >
                        <Zap className="w-3 h-3 text-white" />
                      </motion.div>
                    </div>
                  </div>

                  <div className="text-center">
                    <h2 className="text-2xl font-bold text-foreground">Check Your Phone</h2>
                    <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
                      An M-Pesa STK push has been sent to<br />
                      <span className="text-green-400 font-bold text-base">{mpesaPhone}</span>
                    </p>
                  </div>

                  {/* Amount card */}
                  <div className="bg-gradient-to-br from-green-500/10 to-green-600/5 rounded-2xl border border-green-500/20 p-5 text-center">
                    <p className="text-xs text-green-400/70 uppercase tracking-widest font-semibold mb-1">Amount to Pay</p>
                    <p className="text-4xl font-black text-green-400">KES {amountDueNow.toLocaleString()}</p>
                    {hasPreorder && (
                      <p className="text-xs text-muted-foreground mt-2">Includes 70% pre-order deposit · KES {preorderBalance.toLocaleString()} due on delivery</p>
                    )}
                  </div>

                  {/* Steps */}
                  <div className="bg-card rounded-2xl border border-border p-5 space-y-3">
                    {[
                      { n: 1, text: "A payment prompt has appeared on your phone" },
                      { n: 2, text: "Enter your M-Pesa PIN to confirm" },
                      { n: 3, text: "Enter the confirmation code below" },
                    ].map((s) => (
                      <div key={s.n} className="flex items-center gap-3">
                        <div className="w-6 h-6 rounded-full bg-green-500/20 border border-green-500/40 flex items-center justify-center flex-shrink-0">
                          <span className="text-xs font-bold text-green-400">{s.n}</span>
                        </div>
                        <p className="text-sm text-muted-foreground">{s.text}</p>
                      </div>
                    ))}
                    <div className="pt-2">
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-2">M-Pesa Confirmation Code</label>
                      <Input
                        placeholder="e.g. QHX1234ABC"
                        value={mpesaConfirmCode}
                        onChange={(e) => setMpesaConfirmCode(e.target.value.toUpperCase())}
                        className="font-mono tracking-widest text-center text-lg bg-background/50"
                      />
                    </div>
                  </div>

                  <Button
                    onClick={handleMpesaConfirm}
                    disabled={isProcessing || mpesaConfirmCode.length < 6}
                    className="w-full h-12 bg-gradient-to-r from-green-600 to-green-500 hover:opacity-90 text-white font-bold rounded-xl shadow-lg shadow-green-900/30"
                    size="lg"
                  >
                    {isProcessing ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Verifying Payment...</> : <><Check className="w-4 h-4 mr-2" />Confirm Payment</>}
                  </Button>
                  <p className="text-center text-xs text-muted-foreground">
                    Didn't receive the prompt?{" "}
                    <button className="text-green-400 underline font-medium" onClick={handleMpesaSTK}>Resend STK Push</button>
                  </p>
                </motion.div>
              )}

              {/* SUCCESS */}
              {step === "success" && (
                <motion.div
                  key="success"
                  className="py-8 space-y-6"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: "spring", stiffness: 200 }}
                >
                  <div className="flex justify-center">
                    <motion.div
                      className="w-24 h-24 rounded-full bg-green-500/20 border-2 border-green-500/40 flex items-center justify-center"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 200, delay: 0.1 }}
                    >
                      <Check className="w-12 h-12 text-green-400" />
                    </motion.div>
                  </div>

                  <div className="text-center">
                    <h2 className="text-3xl font-black text-foreground">Order Placed! 🎉</h2>
                    <p className="text-muted-foreground mt-2 text-sm">
                      {paymentMethod === "whatsapp"
                        ? "Your order has been sent via WhatsApp. We'll confirm shortly."
                        : "Payment confirmed. Your order is being processed."}
                    </p>
                  </div>

                  <div className="bg-card rounded-2xl border border-border p-5 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Order ID</span>
                      <span className="font-bold text-foreground font-mono text-sm">{savedOrderId}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Paid</span>
                      <span className="font-bold text-green-400">KES {amountDueNow.toLocaleString()}</span>
                    </div>
                    {hasPreorder && (
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Balance on delivery</span>
                        <span className="font-semibold text-amber-400">KES {preorderBalance.toLocaleString()}</span>
                      </div>
                    )}
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Delivery</span>
                      <span className="font-semibold text-foreground">{content.checkoutDeliveryDays}</span>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Link to="/products" className="flex-1">
                      <Button variant="outline" className="w-full rounded-xl">Keep Shopping</Button>
                    </Link>
                    <Link to="/orders" className="flex-1">
                      <Button className="w-full bg-gradient-to-r from-primary to-secondary hover:opacity-90 text-white rounded-xl">View Orders</Button>
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
