export const MAX_MONTHS = 6;
export const RESERVATION_HOURS = 24;
export const STATUS_LABEL: Record<string, string> = {
  disponible: "Disponible", emprunte: "Emprunté", maintenance: "En maintenance", defaillant: "Défaillant", perdu: "Perdu",
};
export const STATUS_CLASS: Record<string, string> = {
  disponible: "b-ok", emprunte: "b-y", maintenance: "b-grey", defaillant: "b-red", perdu: "b-red",
};
