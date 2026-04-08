import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Check, MessageCircle, Smartphone, Loader2, Lock } from "lucide-react";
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

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const isShippingComplete = formData.firstName && formData.lastName && formData.address && formData.city;

  // Simulate M-Pesa STK push
  const handleMpesaSTK = async () => {
    if (!mpesaPhone.match(/^(07|01|2547|2541)\d{8,}$/)) {
      toast({ title: "Invalid phone", description: "Enter a valid Safaricom number", variant: "destructive" });
      return;
    }
    setIsProcessing(true);
    // In production: POST /api/mpesa/stkpush { phone: mpesaPhone, amount: total, orderId }
    await new Promise((r) => setTimeout(r, 2000));
    setIsProcessing(false);
    setStep("mpesa-pending");
  };

  // Simulate confirm (in prod: poll /api/mpesa/status or wait for Daraja callback)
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

  // WhatsApp checkout — build order message and open WhatsApp
  const handleWhatsAppCheckout = () => {
    const orderLines = items.map((i) => `• ${i.name} x${i.quantity} — KES ${(i.price * i.quantity).toLocaleString()}`).join("\n");
    const msg = `Hi! I'd like to place an order:\n\n${orderLines}\n\n*Total: KES ${total.toLocaleString()}*\n\nName: ${formData.firstName} ${formData.lastName}\nPhone: ${formData.phone}\nAddress: ${formData.address}, ${formData.city}`;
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

  const steps = ["shipping", "payment", "review"];

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-xl border-b border-border">
        <div className="container mx-auto px-4 h-16 flex items-center gap-4">
          <Link to="/cart">
            <Button variant="ghost" size="icon"><ArrowLeft className="w-5 h-5" /></Button>
          </Link>
          <span className="text-lg font-bold text-foreground">Checkout</span>
        </div>
      </header>

      <div className="container mx-auto px-4 py-10 max-w-2xl">
        {/* Auth gate */}
        {!user && (
          <motion.div className="text-center py-20 space-y-5" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="w-16 h-16 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center mx-auto">
              <Lock className="w-7 h-7 text-primary" />
            </div>
            <h2 className="text-2xl font-bold">Sign in to Checkout</h2>
            <p className="text-muted-foreground text-sm">Create an account or sign in to complete your purchase and track your orders.</p>
            <Button onClick={() => setShowAuthModal(true)} className="bg-primary text-primary-foreground glow-button px-8" size="lg">
              Sign In / Create Account
            </Button>
          </motion.div>
        )}
        {user && (
        <div>
        {!["mpesa-pending", "success"].includes(step) && (
          <div className="flex items-center justify-center gap-2 mb-10">
            {steps.map((s, i) => {
              const done = steps.indexOf(step) > i;
              const active = step === s;
              return (
                <div key={s} className="flex items-center gap-2">
                  <motion.div
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                      active ? "bg-gradient-to-r from-primary to-secondary text-white" :
                      done ? "bg-green-500/20 text-green-400 border border-green-500/40" :
                      "bg-muted text-muted-foreground"
                    }`}
                    animate={{ scale: active ? 1.1 : 1 }}
                  >
                    {done ? <Check className="w-4 h-4" /> : i + 1}
                  </motion.div>
                  <span className="hidden sm:block text-xs font-medium capitalize text-muted-foreground">{s}</span>
                  {i < steps.length - 1 && <div className="w-8 h-px bg-border mx-1" />}
                </div>
              );
            })}
          </div>
        )}

        <AnimatePresence mode="wait">
          {/* SHIPPING */}
          {step === "shipping" && (
            <motion.div key="shipping" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
              <h2 className="text-2xl font-bold text-foreground mb-6">Shipping Details</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <Input placeholder="First Name *" name="firstName" value={formData.firstName} onChange={handleInput} />
                <Input placeholder="Last Name *" name="lastName" value={formData.lastName} onChange={handleInput} />
                <Input placeholder="Email" name="email" type="email" value={formData.email} onChange={handleInput} className="md:col-span-2" />
                <Input placeholder="Phone / WhatsApp *" name="phone" value={formData.phone} onChange={handleInput} className="md:col-span-2" />
                <Input placeholder="Street Address *" name="address" value={formData.address} onChange={handleInput} className="md:col-span-2" />
                <Input placeholder="City *" name="city" value={formData.city} onChange={handleInput} />
                <Input placeholder="Country" name="country" value={formData.country} onChange={handleInput} />
              </div>
              <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
                <Button
                  onClick={() => setStep("payment")}
                  disabled={!isShippingComplete}
                  className="w-full bg-gradient-to-r from-primary to-secondary hover:opacity-90"
                  size="lg"
                >
                  Continue to Payment
                </Button>
              </motion.div>
            </motion.div>
          )}

          {/* PAYMENT */}
          {step === "payment" && (
            <motion.div key="payment" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
              <h2 className="text-2xl font-bold text-foreground mb-6">Payment Method</h2>
              <div className="space-y-4 mb-8">
                {/* M-Pesa */}
                <motion.button
                  onClick={() => setPaymentMethod("mpesa")}
                  className={`w-full p-5 rounded-xl border-2 text-left transition ${
                    paymentMethod === "mpesa" ? "border-green-500 bg-green-500/10" : "border-border hover:border-green-500/50"
                  }`}
                  whileHover={{ scale: 1.01 }}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-green-600 flex items-center justify-center flex-shrink-0">
                      <span className="text-white font-bold text-lg">M</span>
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-foreground">M-Pesa</h3>
                      <p className="text-sm text-muted-foreground">STK Push to your Safaricom number</p>
                    </div>
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      paymentMethod === "mpesa" ? "border-green-500" : "border-muted-foreground"
                    }`}>
                      {paymentMethod === "mpesa" && <div className="w-2.5 h-2.5 rounded-full bg-green-500" />}
                    </div>
                  </div>
                  {paymentMethod === "mpesa" && (
                    <motion.div
                      className="mt-4 pt-4 border-t border-green-500/20"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                    >
                      <Input
                        placeholder="Safaricom number (e.g. 0712345678)"
                        value={mpesaPhone}
                        onChange={(e) => setMpesaPhone(e.target.value)}
                        className="bg-background"
                        onClick={(e) => e.stopPropagation()}
                      />
                    </motion.div>
                  )}
                </motion.button>

                {/* WhatsApp */}
                <motion.button
                  onClick={() => setPaymentMethod("whatsapp")}
                  className={`w-full p-5 rounded-xl border-2 text-left transition ${
                    paymentMethod === "whatsapp" ? "border-[#25D366] bg-[#25D366]/10" : "border-border hover:border-[#25D366]/50"
                  }`}
                  whileHover={{ scale: 1.01 }}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-[#25D366] flex items-center justify-center flex-shrink-0">
                      <MessageCircle className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-foreground">WhatsApp Order</h3>
                      <p className="text-sm text-muted-foreground">Send order via WhatsApp, pay on delivery or via M-Pesa</p>
                    </div>
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      paymentMethod === "whatsapp" ? "border-[#25D366]" : "border-muted-foreground"
                    }`}>
                      {paymentMethod === "whatsapp" && <div className="w-2.5 h-2.5 rounded-full bg-[#25D366]" />}
                    </div>
                  </div>
                </motion.button>
              </div>

              {/* Order summary */}
              <div className="bg-card rounded-xl border border-border p-5 mb-6 space-y-2">
                <h3 className="font-semibold text-foreground mb-3">Order Summary</h3>
                {items.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{item.name} ×{item.quantity}</span>
                    <span className="text-foreground">KES {(item.price * item.quantity).toLocaleString()}</span>
                  </div>
                ))}
                <div className="border-t border-border pt-2 mt-2 space-y-1">
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>Shipping</span>
                    <span>{shipping === 0 ? "FREE" : `KES ${shipping}`}</span>
                  </div>
                  <div className="flex justify-between font-bold text-foreground">
                    <span>Total</span>
                    <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                      KES {total.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep("shipping")} className="flex-1">Back</Button>
                <motion.div className="flex-1" whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
                  <Button
                    onClick={() => setStep("review")}
                    disabled={!paymentMethod}
                    className="w-full bg-gradient-to-r from-primary to-secondary hover:opacity-90"
                  >
                    Review Order
                  </Button>
                </motion.div>
              </div>
            </motion.div>
          )}

          {/* REVIEW */}
          {step === "review" && (
            <motion.div key="review" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
              <h2 className="text-2xl font-bold text-foreground mb-6">Review & Confirm</h2>

              <div className="space-y-4 mb-6">
                <div className="bg-card rounded-xl border border-border p-5">
                  <h3 className="font-semibold text-foreground mb-3">Items</h3>
                  {items.map((item) => (
                    <div key={item.id} className="flex items-center gap-3 py-2 border-b border-border/50 last:border-0">
                      <img src={item.image} alt={item.name} className="w-12 h-12 rounded-lg object-cover" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-foreground">{item.name}</p>
                        <p className="text-xs text-muted-foreground">×{item.quantity}</p>
                      </div>
                      <span className="text-sm font-semibold text-foreground">KES {(item.price * item.quantity).toLocaleString()}</span>
                    </div>
                  ))}
                </div>

                <div className="bg-card rounded-xl border border-border p-5">
                  <h3 className="font-semibold text-foreground mb-2">Ship to</h3>
                  <p className="text-sm text-muted-foreground">
                    {formData.firstName} {formData.lastName} · {formData.phone}<br />
                    {formData.address}, {formData.city}
                  </p>
                </div>

                <div className="bg-primary/10 rounded-xl border border-primary/30 p-5 flex justify-between items-center">
                  <span className="font-semibold text-foreground">Total</span>
                  <span className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                    KES {total.toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep("payment")} className="flex-1">Back</Button>
                <motion.div className="flex-1" whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
                  {paymentMethod === "mpesa" ? (
                    <Button
                      onClick={handleMpesaSTK}
                      disabled={isProcessing}
                      className="w-full bg-green-600 hover:bg-green-700 text-white"
                    >
                      {isProcessing ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Sending STK Push...</> : (
                        <><Smartphone className="w-4 h-4 mr-2" />Pay KES {total.toLocaleString()} via M-Pesa</>
                      )}
                    </Button>
                  ) : (
                    <Button
                      onClick={handleWhatsAppCheckout}
                      className="w-full bg-[#25D366] hover:bg-[#20b858] text-white"
                    >
                      <MessageCircle className="w-4 h-4 mr-2" />
                      Send Order via WhatsApp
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
              className="text-center py-10 space-y-6"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <motion.div
                className="w-20 h-20 rounded-full bg-green-500/20 border-2 border-green-500/40 flex items-center justify-center mx-auto"
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <Smartphone className="w-9 h-9 text-green-400" />
              </motion.div>
              <div>
                <h2 className="text-2xl font-bold text-foreground">Check Your Phone</h2>
                <p className="text-muted-foreground mt-2 text-sm">
                  An M-Pesa STK push has been sent to <span className="text-green-400 font-semibold">{mpesaPhone}</span>.<br />
                  Enter your PIN to complete payment of <span className="font-bold">KES {total.toLocaleString()}</span>.
                </p>
              </div>
              <div className="bg-card rounded-xl border border-border p-5 text-left space-y-3">
                <p className="text-sm text-muted-foreground">Once you've entered your PIN, enter the M-Pesa confirmation code below:</p>
                <Input
                  placeholder="M-Pesa code (e.g. QHX1234ABC)"
                  value={mpesaConfirmCode}
                  onChange={(e) => setMpesaConfirmCode(e.target.value.toUpperCase())}
                  className="font-mono tracking-widest"
                />
              </div>
              <Button
                onClick={handleMpesaConfirm}
                disabled={isProcessing || mpesaConfirmCode.length < 6}
                className="w-full bg-green-600 hover:bg-green-700 text-white"
                size="lg"
              >
                {isProcessing ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Verifying...</> : "Confirm Payment"}
              </Button>
              <p className="text-xs text-muted-foreground">Didn't get the prompt? <button className="text-primary underline" onClick={handleMpesaSTK}>Resend</button></p>
            </motion.div>
          )}

          {/* SUCCESS */}
          {step === "success" && (
            <motion.div
              key="success"
              className="text-center py-16 space-y-6"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <motion.div
                className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto"
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 0.6 }}
              >
                <Check className="w-10 h-10 text-green-400" />
              </motion.div>
              <div>
                <h2 className="text-3xl font-bold text-foreground">Order Placed!</h2>
                <p className="text-muted-foreground mt-2">
                  {paymentMethod === "whatsapp"
                    ? "Your order has been sent via WhatsApp. We'll confirm shortly."
                    : "Payment confirmed. Your order is being processed."}
                </p>
              </div>
              <div className="bg-card rounded-xl border border-border p-5 text-left space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Order ID</span>
                  <span className="font-bold text-foreground font-mono">{savedOrderId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Amount</span>
                  <span className="font-bold text-green-400">KES {total.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Delivery</span>
                  <span className="font-semibold text-foreground">{content.checkoutDeliveryDays}</span>
                </div>
              </div>
              <div className="flex gap-3">
                <Link to="/products" className="flex-1">
                  <Button variant="outline" className="w-full">Keep Shopping</Button>
                </Link>
                <Link to="/orders" className="flex-1">
                  <Button className="w-full bg-gradient-to-r from-primary to-secondary hover:opacity-90">View Orders</Button>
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
