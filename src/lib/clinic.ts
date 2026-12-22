export const CLINIC = {
  name: "Dental Care",
  tagline: "Gentle dentistry in Vadodara",
  phoneDisplay: "+91 265 123 4567",
  phoneHref: "tel:+912651234567",
  whatsappNumber: "912651234567",
  email: "hello@dentalcare.clinic",
  address: "12, Clinic Avenue, Alkapuri, Vadodara, Gujarat 390007",
  hours: ["Mon–Fri 9:00 AM – 6:00 PM", "Sat 10:00 AM – 4:00 PM", "Sun Closed"],
  mapEmbedUrl:
    "https://maps.google.com/maps?q=Alkapuri%20Vadodara%20Gujarat&t=&z=14&ie=UTF8&iwloc=&output=embed",
} as const;

export function whatsappUrl(message: string) {
  return `https://wa.me/${CLINIC.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export const DEFAULT_WHATSAPP_MESSAGE =
  "Hello Dental Care, I would like to book a dental appointment.";
