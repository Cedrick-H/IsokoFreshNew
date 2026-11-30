// Site-wide settings. Values that differ per business come from the .env file.
export const SITE = {
  name: 'Isoko Fresh',
  currency: 'RWF', // change this if you sell in another currency
  deliveryFee: 0, // must match v_delivery in supabase/schema.sql
  address: import.meta.env.VITE_ADDRESS || '',
  email: import.meta.env.VITE_CONTACT_EMAIL || 'drickhabby@gmail.com',
  phone: import.meta.env.VITE_CONTACT_PHONE || '+250 737 699 012',
  // WhatsApp uses the same number unless you set VITE_WHATSAPP_NUMBER in .env
  whatsapp: (import.meta.env.VITE_WHATSAPP_NUMBER || '250737699012').replace(/\D/g, ''),
}

export const whatsappLink = (message = 'Hello Isoko Fresh, I have a question.') =>
  SITE.whatsapp
    ? `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(message)}`
    : ''
