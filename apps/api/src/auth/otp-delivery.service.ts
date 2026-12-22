import { Injectable, Logger, ServiceUnavailableException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

@Injectable()
export class OtpDeliveryService {
  private readonly logger = new Logger(OtpDeliveryService.name);

  constructor(private readonly config: ConfigService) {}

  async send(phone: string, code: string): Promise<void> {
    const token = this.config.get<string>("WHATSAPP_TOKEN")?.trim();
    const phoneNumberId = this.config.get<string>("WHATSAPP_PHONE_NUMBER_ID")?.trim();
    const template = this.config.get<string>("WHATSAPP_OTP_TEMPLATE")?.trim();
    const production = this.config.get<string>("NODE_ENV") === "production";

    if (token && phoneNumberId && template) {
      await this.sendWhatsApp(phone, code, token, phoneNumberId, template);
      return;
    }

    if (production) {
      throw new ServiceUnavailableException({
        code: "OTP_DELIVERY",
        message: "WhatsApp OTP is not configured.",
      });
    }

    this.logger.log(`OTP for ${phone}: ${code}`);
  }

  private async sendWhatsApp(
    phone: string,
    code: string,
    token: string,
    phoneNumberId: string,
    template: string,
  ) {
    const language = this.config.get<string>("WHATSAPP_OTP_TEMPLATE_LANG")?.trim() || "en";
    const response = await fetch(`https://graph.facebook.com/v21.0/${phoneNumberId}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: phone.replace(/^\+/, ""),
        type: "template",
        template: {
          name: template,
          language: { code: language },
          components: [
            {
              type: "body",
              parameters: [{ type: "text", text: code }],
            },
          ],
        },
      }),
    });

    if (!response.ok) {
      const detail = await response.text();
      this.logger.error(`WhatsApp OTP failed: ${response.status} ${detail}`);
      throw new ServiceUnavailableException({
        code: "OTP_DELIVERY",
        message: "Could not send the WhatsApp code.",
      });
    }
  }
}
