import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import CalculatorSection from '../components/CalculatorSection';
const store=vi.hoisted(()=>({activeProfile:null as null|{id:string;name:string;lastName:string},calculatedZodiacSign:null,calculatedAbjad:null,setActiveProfile:vi.fn(),setCalculatedZodiacSign:vi.fn(),setCalculatedAbjad:vi.fn()}));
vi.mock('../store/useCosmicStore',()=>({useCosmicStore:Object.assign((selector:(s:typeof store)=>unknown)=>selector(store),{getState:()=>store})}));
vi.mock('../components/common/ProfileManager',()=>({default:({onProfileChange}:{onProfileChange:(p:unknown)=>void})=><button onClick={()=>onProfileChange(store.activeProfile)}>انتخاب پروفایل ثابت</button>,useProfiles:()=>({profiles:[],saveProfile:vi.fn(),deleteProfile:vi.fn(),isLoading:false,isSaving:false})}));
vi.mock('../components/AbjadCalculator',()=>({default:()=> <div>فرم آزمایشی ابجد</div>}));
beforeEach(()=>{localStorage.clear();vi.clearAllMocks();store.activeProfile=null;});
afterEach(cleanup);
describe('personal calculations workspace',()=>{
  it('starts with the directory, not an automatically mounted calculator',()=>{
    render(<CalculatorSection/>);
    expect(screen.getAllByRole('button',{name:/^باز کردن /})).toHaveLength(21);
    expect(screen.queryByText('فرم آزمایشی ابجد')).not.toBeInTheDocument();
  });
  it('searches tools and persists only favourite ids',()=>{
    render(<CalculatorSection/>);
    fireEvent.change(screen.getByRole('searchbox'),{target:{value:'ابجد'}});
    fireEvent.click(screen.getByRole('button',{name:'افزودن محاسبه‌گر ابجد به علاقه‌مندی‌ها'}));
    expect(JSON.parse(localStorage.getItem('personal_tool_favourites_v1')!)).toEqual(['abjad']);
    fireEvent.click(screen.getByRole('button',{name:/فقط علاقه‌مندی‌ها/}));
    expect(screen.getAllByRole('button',{name:/^باز کردن /})).toHaveLength(1);
  });
  it('opens an individual tool and preserves shared results on navigation',async()=>{
    render(<CalculatorSection/>);
    fireEvent.click(screen.getByRole('button',{name:'باز کردن محاسبه‌گر ابجد'}));
    expect(await screen.findByText('فرم آزمایشی ابجد')).toBeInTheDocument();
    expect(store.setCalculatedZodiacSign).not.toHaveBeenCalled();expect(store.setCalculatedAbjad).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button',{name:'همهٔ ابزارها'}));
    expect(screen.getByRole('searchbox')).toBeInTheDocument();
  });
  it('does not clear the active profile or results when the same profile is selected',()=>{
    store.activeProfile={id:'profile-1',name:'نام آزمایشی',lastName:'آزمون'};
    render(<CalculatorSection/>);
    fireEvent.click(screen.getByRole('button',{name:'مدیریت پروفایل'}));
    fireEvent.click(screen.getByRole('button',{name:'انتخاب پروفایل ثابت'}));
    expect(store.setActiveProfile).not.toHaveBeenCalled();
  });
});
