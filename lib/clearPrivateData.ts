import { useCosmicStore } from '../store/useCosmicStore';
export function clearPrivateData(){
  useCosmicStore.setState({activeProfile:null,calculatedZodiacSign:null,calculatedAbjad:null,isNahs:false,tradingSignal:null,currentPlanet:null});
  for(const name of ['localStorage','sessionStorage'] as const){
    try{const storage=window[name];for(const key of Object.keys(storage)){
      if(key==='cosmic-storage'||key.startsWith('horoscope_analysis_')||key.startsWith('daily_analysis_'))storage.removeItem(key);
    }}catch{/* Storage may be unavailable. */}
  }
}
