import { RequestHandler } from "express";

const IS_PROD = process.env.MPESA_ENV === "production";
const BASE_URL = IS_PROD
  ? "https://api.safaricom.co.ke"
  : "https://sandbox.safaricom.co.ke";

// ── Get OAuth token ────────────────────────────────────────────────────────────
async function getToken(): Promise<string> {
  const key = process.env.MPESA_CONSUMER_KEY!;
  const secret = process.env.MPESA_CONSUMER_SECRET!;
  const credentials = Buffer.from(`${key}:${secret}`).toString("base64");

  const res = await fetch(`${BASE_URL}/oauth/v1/generate?grant_type=client_credentials`, {
    headers: { Authorization: `Basic ${credentials}` },
  });
  if (!res.ok) throw new Error(`Token fetch failed: ${res.status}`);
  const data = await res.json() as { access_token: string };
  return data.access_token;
}

// ── POST /api/mpesa/stkpush ────────────────────────────────────────────────────
// Body: { phone: "0712345678", amount: 1500, orderId: "HE-XXXX" }
export const handleStkPush: RequestHandler = async (req, res) => {
  try {
    const { phone, amount, orderId } = req.body as {
      phone: string;
      amount: number;
      orderId: string;
    };

    // Normalise phone → 2547XXXXXXXX
    const normalised = phone.replace(/^0/, "254").replace(/^\+/, "");

    const timestamp = new Date()
      .toISOString()
      .replace(/[^0-9]/g, "")
      .slice(0, 14); // YYYYMMDDHHmmss

    const shortcode = process.env.MPESA_SHORTCODE!;
    const passkey = process.env.MPESA_PASSKEY!;
    const password = Buffer.from(`${shortcode}${passkey}${timestamp}`).toString("base64");

    const token = await getToken();

    const payload = {
      BusinessShortCode: shortcode,
      Password: password,
      Timestamp: timestamp,
      TransactionType: "CustomerBuyGoodsOnline",   // Till Number (Buy Goods)
      Amount: Math.ceil(amount),
      PartyA: normalised,                           // customer phone
      PartyB: process.env.MPESA_TILL_NUMBER!,       // your till number
      PhoneNumber: normalised,
      CallBackURL: process.env.MPESA_CALLBACK_URL!,
      AccountReference: orderId,
      TransactionDesc: `Order ${orderId}`,
    };

    const stkRes = await fetch(`${BASE_URL}/mpesa/stkpush/v1/processrequest`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const stkData = await stkRes.json() as {
      ResponseCode?: string;
      CheckoutRequestID?: string;
      CustomerMessage?: string;
      errorMessage?: string;
    };

    if (stkData.ResponseCode !== "0") {
      return res.status(400).json({ error: stkData.errorMessage ?? "STK push failed" });
    }

    res.json({
      checkoutRequestId: stkData.CheckoutRequestID,
      message: stkData.CustomerMessage,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    res.status(500).json({ error: message });
  }
};

// ── POST /api/mpesa/callback ───────────────────────────────────────────────────
// Daraja posts payment result here
export const handleCallback: RequestHandler = (req, res) => {
  const body = req.body as {
    Body?: {
      stkCallback?: {
        ResultCode: number;
        ResultDesc: string;
        CheckoutRequestID: string;
        CallbackMetadata?: { Item: { Name: string; Value: unknown }[] };
      };
    };
  };

  const cb = body?.Body?.stkCallback;
  if (!cb) return res.json({ ResultCode: 0, ResultDesc: "Accepted" });

  if (cb.ResultCode === 0) {
    // Payment successful — extract receipt number
    const items = cb.CallbackMetadata?.Item ?? [];
    const get = (name: string) => items.find((i) => i.Name === name)?.Value;
    console.log("✅ M-Pesa payment confirmed:", {
      receipt: get("MpesaReceiptNumber"),
      amount: get("Amount"),
      phone: get("PhoneNumber"),
      checkoutRequestId: cb.CheckoutRequestID,
    });
    // TODO: persist to DB / mark order as paid
  } else {
    console.warn("❌ M-Pesa payment failed:", cb.ResultDesc);
  }

  res.json({ ResultCode: 0, ResultDesc: "Accepted" });
};
