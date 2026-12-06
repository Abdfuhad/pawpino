/** 'tel:' links need digits only. */
export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`
