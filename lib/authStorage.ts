const preference='keyhan-remember-auth';
export function setRememberAuth(remember:boolean){
  try{localStorage.setItem(preference,String(remember));}catch{/* Session-only fallback. */}
}
export function getRememberAuth(){try{return localStorage.getItem(preference)==='true';}catch{return false;}}
export const authStorage={
  getItem(key:string){try{return (getRememberAuth()?localStorage:sessionStorage).getItem(key);}catch{return null;}},
  setItem(key:string,value:string){try{const keep=getRememberAuth()?localStorage:sessionStorage,other=getRememberAuth()?sessionStorage:localStorage;other.removeItem(key);keep.setItem(key,value);}catch{/* No persistent storage available. */}},
  removeItem(key:string){try{localStorage.removeItem(key);}catch{/* Optional. */}try{sessionStorage.removeItem(key);}catch{/* Optional. */}},
};
