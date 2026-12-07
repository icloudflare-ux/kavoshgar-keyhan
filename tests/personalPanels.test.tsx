import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import WeeklyAuspices from '../components/WeeklyAuspices';
import TalehSaadNahsSection from '../components/TalehSaadNahsSection';
import RabAlTalehWeekly from '../components/RabAlTalehWeekly';
import AbjadCalculator from '../components/AbjadCalculator';
vi.mock('../store/useCosmicStore',()=>({useCosmicStore:()=>null}));
vi.mock('../hooks/useStore',()=>({default:()=>null}));
afterEach(cleanup);
describe('self knowledge panels',()=>{
 it('never assigns an auspicious result when no calculation exists',()=>{render(<TalehSaadNahsSection/>);expect(screen.getByRole('heading',{name:'هنوز نتیجه‌ای برای نمایش نیست'})).toBeInTheDocument();fireEvent.change(screen.getByLabelText('برج سعد و نحس'),{target:{value:'Aries'}});expect(screen.queryByRole('heading',{name:'هنوز نتیجه‌ای برای نمایش نیست'})).not.toBeInTheDocument();});
 it('requires a deliberate weekly sign selection',()=>{render(<RabAlTalehWeekly calculatedSign={null}/>);expect(screen.queryByRole('table')).not.toBeInTheDocument();fireEvent.change(screen.getByLabelText('برج طالع هفتگی'),{target:{value:'Aries'}});expect(screen.getByRole('table')).toBeInTheDocument();expect(screen.getByText(/روز منسوب به حاکم/)).toBeInTheDocument();});
 it('switches the traditional day reading using real buttons',()=>{render(<WeeklyAuspices/>);const button=screen.getAllByRole('button',{name:/جمعه/})[0];fireEvent.click(button);expect(button).toHaveAttribute('aria-pressed','true');expect(screen.getByRole('heading',{name:'جمعه · زهره'})).toBeInTheDocument();});
 it('rejects unsupported text and clears stale abjad results on editing',()=>{render(<AbjadCalculator/>);const input=screen.getByLabelText('نام یا عبارت');fireEvent.change(input,{target:{value:'123'}});fireEvent.click(screen.getByRole('button',{name:'محاسبهٔ ارزش حروف'}));expect(screen.getByRole('alert')).toHaveTextContent('هیچ حرف');fireEvent.change(input,{target:{value:'علی'}});fireEvent.click(screen.getByRole('button',{name:'محاسبهٔ ارزش حروف'}));expect(screen.getByText('۱۱۰')).toBeInTheDocument();fireEvent.change(input,{target:{value:'حسن'}});expect(screen.queryByText('۱۱۰')).not.toBeInTheDocument();});
});
