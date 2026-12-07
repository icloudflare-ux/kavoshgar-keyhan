import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import MonthlyCalendar from '../components/MonthlyCalendar';
vi.mock('../components/LunarDisc',()=>({default:({label}:{label:string})=><span role="img" aria-label={label}/>}));
beforeEach(()=>{localStorage.clear();vi.useFakeTimers();vi.setSystemTime(new Date('2026-03-15T12:00:00Z'));});
afterEach(()=>{cleanup();vi.useRealTimers();});
describe('monthly observatory',()=>{
  it('renders a 42-day Persian calendar and a selected day inspector',()=>{
    render(<MonthlyCalendar calculatedSign={null}/>);
    const days=within(screen.getByRole('group',{name:'روزهای ماه'})).getAllByRole('button');
    expect(days).toHaveLength(42);
    expect(screen.getByRole('button',{name:'شمسی'})).toHaveAttribute('aria-pressed','true');
    expect(screen.getByLabelText('جزئیات روز انتخاب‌شده')).toBeInTheDocument();
    expect(days.filter(b=>b.getAttribute('aria-current')==='date')).toHaveLength(1);
  });
  it('switches calendar systems and moves months',()=>{
    render(<MonthlyCalendar calculatedSign={null}/>);
    fireEvent.click(screen.getByRole('button',{name:'میلادی'}));
    expect(screen.getByRole('button',{name:'میلادی'})).toHaveAttribute('aria-pressed','true');
    expect(screen.getByRole('heading',{name:/^مارس/})).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button',{name:'ماه بعد'}));
    expect(screen.getByRole('heading',{name:/^آوریل/})).toBeInTheDocument();
  });
  it('filters event lists and calendar exports consistently',()=>{
    render(<MonthlyCalendar calculatedSign={null}/>);
    fireEvent.click(screen.getByLabelText('فازهای ماه'));
    fireEvent.click(screen.getByLabelText('فصل‌ها'));
    expect(screen.getByRole('status')).toHaveTextContent('رویدادی با فیلترهای فعلی');
    expect(screen.getByRole('button',{name:'دریافت رویدادها (ICS)'})).toBeDisabled();
  });
});
