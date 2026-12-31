export const siteConfig = {
  name: 'فابيو مايكل',
  nameEn: 'FABIO MICHAEL',

  whatsappNumber: '201040159801',
  displayPhone: '01040159801',
  defaultWhatsappMessage:
    'أهلاً يا فابيو، شفت شغلك وكنت حابب أستفسر عن تصميم جديد.',

  socialLinks: {
    facebook: 'https://www.facebook.com/profile.php?id=61560763244257',
    instagram: 'https://www.instagram.com/_fabiomichael/',
    linktree: 'https://linktr.ee/Fabio_Michael',
  },
};

const BASE_URL = import.meta.env.BASE_URL;

export function assetUrl(path: string): string {
  if (!path || /^(https?:|data:|blob:)/.test(path)) return path;
  return `${BASE_URL}${path.replace(/^\/+/, '')}`;
}

export function buildWhatsAppUrl(customMessage?: string): string {
  const digits = siteConfig.whatsappNumber.replace(/[^\d]/g, '');
  const text = customMessage || siteConfig.defaultWhatsappMessage;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

/**
 * Natural hybrid Arabic + English category display labels (zero robotic IDs).
 */
export function getCleanCategoryLabel(category: string, subtype: string): string {
  if (category === 'book-covers') return 'Book Covers · أغلفة مذكرات وكتب';
  if (category === 'thumbnails' || subtype === 'yt-thumbnail') {
    return 'YouTube Thumbnails';
  }
  if (subtype === 'fb-cover') return 'Facebook Cover';
  if (subtype === 'fb-profile') return 'Facebook Profile';
  if (category === 'social-branding') return 'Facebook Branding';
  return 'Social Media';
}
