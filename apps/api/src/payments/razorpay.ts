export type RazorpayLink = {
  id: string;
  short_url: string;
};

export async function createPaymentLink(opts: {
  keyId: string;
  keySecret: string;
  amountRupees: number;
  referenceId: string;
  description: string;
  contact: string;
  callbackUrl: string;
}): Promise<RazorpayLink> {
  const auth = Buffer.from(`${opts.keyId}:${opts.keySecret}`).toString("base64");
  const response = await fetch("https://api.razorpay.com/v1/payment_links", {
    method: "POST",
    headers: {
      authorization: `Basic ${auth}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      amount: opts.amountRupees * 100,
      currency: "INR",
      accept_partial: false,
      reference_id: opts.referenceId,
      description: opts.description,
      customer: { contact: opts.contact.replace("+91", "") },
      notify: { sms: false, email: false },
      reminder_enable: false,
      callback_url: opts.callbackUrl,
      callback_method: "get",
    }),
  });
  const body = (await response.json()) as RazorpayLink & { error?: { description?: string } };
  if (!response.ok || !body.short_url) {
    throw new Error(body.error?.description ?? "Razorpay could not create a payment link.");
  }
  return { id: body.id, short_url: body.short_url };
}
