export interface AdminSettings {
  configured: boolean;
  companyName: string;
  supportEmail: string;
  senderName: string;
  senderEmail: string;
  phoneNumber: string;
  whatsappNumber: string;
  address: string;
  websiteUrl: string;
  emailFooter: string;
  updatedAt: string | null;
}
export type SettingsInput = Omit<AdminSettings, "configured" | "updatedAt">;
