import { getCountries, getCountryCallingCode, type CountryCode } from 'libphonenumber-js';
const names=new Intl.DisplayNames(['fa'],{type:'region'});
const countries=getCountries().sort((a,b)=>(names.of(a)||a).localeCompare(names.of(b)||b,'fa'));
export default function CountrySelect({value,onChange,disabled}:{value:CountryCode;onChange:(country:CountryCode)=>void;disabled:boolean}){
 return <label className="auth-country">کشور شمارهٔ تلفن<select aria-label="کشور شمارهٔ تلفن" value={value} disabled={disabled} onChange={e=>onChange(e.target.value as CountryCode)}>{countries.map(c=><option key={c} value={c}>{names.of(c)||c} ({c}) +{getCountryCallingCode(c)}</option>)}</select></label>;
}
