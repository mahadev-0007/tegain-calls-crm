import { format, formatDistanceToNow, isToday, isYesterday, parseISO } from "date-fns";

export function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
}

export function formatDate(date: string): string {
  const parsed = parseISO(date);
  if (isToday(parsed)) return "Today";
  if (isYesterday(parsed)) return "Yesterday";
  return format(parsed, "MMM d, yyyy");
}

export function formatDateTime(date: string): string {
  return format(parseISO(date), "MMM d, yyyy h:mm a");
}

export function formatRelativeDate(date: string): string {
  return formatDistanceToNow(parseISO(date), { addSuffix: true });
}

export function formatPhone(phone: string | null): string {
  if (!phone) return "—";
  const cleaned = phone.replace(/\D/g, "");
  if (cleaned.length === 10) {
    return `+91 ${cleaned.slice(0, 5)} ${cleaned.slice(5)}`;
  }
  return phone;
}

export function getWhatsAppLink(phone: string | null): string | null {
  if (!phone) return null;
  const cleaned = phone.replace(/\D/g, "");
  const number = cleaned.length === 10 ? `91${cleaned}` : cleaned;
  return `https://wa.me/${number}`;
}

/** When the lead was created at source (Meta) or imported into CRM. */
export function getLeadCreatedAt(lead: {
  meta_created_at: string | null;
  created_at: string;
}): string {
  return lead.meta_created_at ?? lead.created_at;
}

export function getDaysOverdue(dueDate: string): number {
  const due = parseISO(dueDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  due.setHours(0, 0, 0, 0);
  const diff = Math.floor((today.getTime() - due.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(0, diff);
}