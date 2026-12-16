export const companyPhone = "+91 7551120242";
export const companyPhoneHref = "tel:+917551120242";
export const companyEmail = "info@webgramitsolution.com";
export const companyEmailHref = "mailto:" + companyEmail;
export function whatsappInquiry(message: string) {
  return "https://wa.me/917551120242?text=" + encodeURIComponent(message);
}
