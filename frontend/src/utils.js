export const STAGES = [
  { label: "Paiement initié", status: null },
  { label: "Paiement sécurisé", status: "SECURED" },
  { label: "Produit expédié", status: "SHIPPED" },
  { label: "Produit livré", status: "DELIVERED" },
  { label: "Inspection", status: "INSPECTION" },
  { label: "Paiement libéré", status: "RELEASED" },
];

export const ACTION_LABELS = {
  SHIP: "Marquer comme expédié",
  DELIVER: "Confirmer la livraison",
  INSPECT: "Demander une inspection",
  CONFIRM: "Confirmer la réception et libérer le paiement",
};

export const money = (amount) => `${Number(amount).toLocaleString("fr-FR")} MAD`;

export const shortDate = (iso) => (iso ? new Date(iso).toLocaleDateString("fr-FR") : "");

export const dateTime = (iso) =>
  iso
    ? new Date(iso).toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })
    : "";

export const pillClass = (status) =>
  status === "RELEASED" ? "success" : status === "DELIVERED" || status === "INSPECTION" ? "delivered" : "pending";

export const initial = (name) => (name || "A").charAt(0).toUpperCase();

const MAX_PDF_BYTES = 450_000;

function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Lecture du fichier impossible."));
    reader.onload = () => resolve(reader.result);
    reader.readAsDataURL(file);
  });
}

/** Reduit une image (taille max en pixels) et la renvoie en data URL JPEG, pour rester sous la limite du serveur. */
export async function resizeImage(file, max = 480, quality = 0.82) {
  const src = await readAsDataUrl(file);
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onerror = () => reject(new Error("Image invalide."));
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL("image/jpeg", quality));
    };
    img.src = src;
  });
}

/** Prepare un fichier choisi par l'utilisateur : image redimensionnee, ou PDF si autorise. */
export async function prepareUpload(file, { max = 480, allowPdf = false } = {}) {
  if (file.type === "application/pdf") {
    if (!allowPdf) throw new Error("Format non supporté : choisissez une image.");
    if (file.size > MAX_PDF_BYTES) throw new Error("PDF trop volumineux (max. 450 Ko).");
    return readAsDataUrl(file);
  }
  if (!file.type.startsWith("image/")) throw new Error("Format non supporté.");
  return resizeImage(file, max, 0.8);
}
