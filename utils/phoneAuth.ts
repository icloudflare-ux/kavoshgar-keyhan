import { parsePhoneNumberFromString, type CountryCode } from 'libphonenumber-js/max';
export function latinDigits(value: string) {
  return value.replace(/[۰-۹]/g, c => String(c.charCodeAt(0)-1776)).replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632));
}
export function normalizePhone(value: string, country: CountryCode='IR'): string | null {
  let phone=latinDigits(value).trim();
  if(!/^[+\d\s()-]+$/.test(phone))return null;
  phone=phone.replace(/[\s()-]/g,'');
  if(phone.startsWith('00'))phone='+'+phone.slice(2);
  if(phone.startsWith('+980'))return null;
  const parsed=parsePhoneNumberFromString(phone,country);
  return parsed?.isValid()?parsed.number:null;
}
