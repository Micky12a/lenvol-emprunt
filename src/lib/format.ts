const TZ = "Africa/Porto-Novo";
export const fmtDate = (d: string | Date) => new Date(d).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric", timeZone: TZ });
export const fmtDateTime = (d: string | Date) => new Date(d).toLocaleString("fr-FR", { dateStyle: "long", timeStyle: "short", timeZone: TZ });
export function wa(phone: string, text: string) {
  const d = phone.replace(/\D/g, "");
  const n = d.length <= 10 ? "229" + d : d;
  return `https://wa.me/${n}?text=${encodeURIComponent(text)}`;
}
