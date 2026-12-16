const configuredOrigin = process.env.NEXT_PUBLIC_API_URL?.trim();
const liveOrigin = "https://api-evasheet.webgramitsolution.com";

export const inquiryApiOrigin = process.env.NODE_ENV === "production"
  ? configuredOrigin?.startsWith("https://") && !/^https:\/\/(localhost|127(?:\.\d+){3}|\[::1\])(?=[:/]|$)/i.test(configuredOrigin)
    ? configuredOrigin.replace(/\/+$/, "")
    : liveOrigin
  : configuredOrigin?.replace(/\/+$/, "") || liveOrigin;
