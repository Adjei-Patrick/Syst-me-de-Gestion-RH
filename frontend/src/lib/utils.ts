import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';

/**
 * Utilitaire pour combiner les classes Tailwind
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Formater une date
 */
export function formatDate(date: string | Date, formatStr: string = 'dd/MM/yyyy'): string {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return format(dateObj, formatStr, { locale: fr });
}

/**
 * Formater une date et heure
 */
export function formatDateTime(date: string | Date): string {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return format(dateObj, 'dd/MM/yyyy à HH:mm', { locale: fr });
}

/**
 * Formater une durée en jours
 */
export function formatDuration(days: number): string {
  if (days === 0) return '0 jour';
  if (days === 1) return '1 jour';
  if (days < 1) return `${days} heure${days > 1 ? 's' : ''}`;
  return `${days} jours`;
}

/**
 * Obtenir les initiales d'un nom
 */
export function getInitials(firstName: string, lastName: string): string {
  return `${firstName?.charAt(0) || ''}${lastName?.charAt(0) || ''}`.toUpperCase();
}

/**
 * Formater un numéro de téléphone
 */
export function formatPhone(phone: string): string {
  // Format: (+225) 01 02 03 04 05
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length >= 10) {
    return `(+225) ${cleaned.slice(-10).match(/.{1,2}/g)?.join(' ') || cleaned}`;
  }
  return phone;
}

/**
 * Tronquer un texte
 */
export function truncate(text: string, length: number): string {
  if (text.length <= length) return text;
  return text.slice(0, length) + '...';
}

/**
 * Calculer le pourcentage
 */
export function percentage(value: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((value / total) * 100);
}

/**
 * Obtenir la couleur selon le statut
 */
export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    BROUILLON: 'bg-gray-100 text-gray-800',
    EN_ATTENTE: 'bg-yellow-100 text-yellow-800',
    EN_COURS: 'bg-blue-100 text-blue-800',
    APPROUVEE: 'bg-green-100 text-green-800',
    REJETEE: 'bg-red-100 text-red-800',
    ANNULEE: 'bg-gray-100 text-gray-800',
  };
  return colors[status] || 'bg-gray-100 text-gray-800';
}

/**
 * Obtenir le label selon le statut
 */
export function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    BROUILLON: 'Brouillon',
    EN_ATTENTE: 'En attente',
    EN_COURS: 'En cours',
    APPROUVEE: 'Approuvée',
    REJETEE: 'Rejetée',
    ANNULEE: 'Annulée',
  };
  return labels[status] || status;
}

/**
 * Valider un email
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Télécharger un fichier
 */
export function downloadFile(url: string, filename: string) {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}






