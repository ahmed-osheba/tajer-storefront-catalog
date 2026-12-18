// Same formatting as the platform: Arabic (Saudi) wording with Latin digits.
const locale = 'ar-SA-u-nu-latn';

const moneyFmt = new Map<string, Intl.NumberFormat>();

export function money(amount: number, currency = 'SAR'): string {
  let f = moneyFmt.get(currency);
  if (!f) {
    f = new Intl.NumberFormat(locale, { style: 'currency', currency, minimumFractionDigits: 0, maximumFractionDigits: 2 });
    moneyFmt.set(currency, f);
  }
  return f.format(amount);
}

const numFmt = new Intl.NumberFormat(locale);
export const num = (n: number) => numFmt.format(n);

/** «منتج واحد / منتجان / 3 منتجات / 11 منتجًا» — Arabic counting rules for the result count. */
export function productsCount(n: number): string {
  if (n === 0) return 'لا توجد منتجات';
  if (n === 1) return 'منتج واحد';
  if (n === 2) return 'منتجان';
  if (n % 100 >= 3 && n % 100 <= 10) return `${num(n)} منتجات`;
  return n % 100 >= 11 ? `${num(n)} منتجًا` : `${num(n)} منتج`;
}
