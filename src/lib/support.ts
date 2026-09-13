export const SUPPORT = {
  whatsappNumber: "+2347059909063",
  whatsappUrl: "https://wa.me/2347059909063",
  email: "greatmediaenterprise@gmail.com",
};

export function whatsappLink(message: string) {
  return `${SUPPORT.whatsappUrl}?text=${encodeURIComponent(message)}`;
}

export function mailtoLink(subject: string, body: string) {
  return `mailto:${SUPPORT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
