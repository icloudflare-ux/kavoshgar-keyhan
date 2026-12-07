export type AccountName={firstName:string;lastName:string};
export function validAccountName(value:AccountName){return [value.firstName,value.lastName].every(v=>v.trim().length>=2&&v.trim().length<=60&&!/[\u0000-\u001f<>]/.test(v));}
export function accountMetadata(value:AccountName){if(!validAccountName(value))throw new Error('نام و نام خانوادگی باید هر کدام بین ۲ تا ۶۰ نویسه باشند.');return {first_name:value.firstName.trim(),last_name:value.lastName.trim(),full_name:`${value.firstName.trim()} ${value.lastName.trim()}`};}
export function readAccountName(meta:Record<string,unknown>={}){
 const clean=(v:unknown)=>typeof v==='string'?v.trim().slice(0,60):'';
 const full=clean(meta.full_name)||clean(meta.name);
 const firstName=clean(meta.first_name)||clean(meta.given_name)||full.split(/\s+/)[0]||'';
 const lastName=clean(meta.last_name)||clean(meta.family_name)||full.split(/\s+/).slice(1).join(' ');
 return {firstName,lastName};
}
