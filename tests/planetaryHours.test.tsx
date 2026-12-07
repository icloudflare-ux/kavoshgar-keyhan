import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import PlanetaryHours from '../components/PlanetaryHours';
beforeEach(()=>localStorage.clear());
afterEach(()=>{cleanup();vi.unstubAllGlobals();});
describe('planetary hours settings',()=>{
  it('shows the initial location honestly, with 24 expandable slots',()=>{
    render(<PlanetaryHours/>);
    expect(screen.getAllByText('تهران — موقعیت اولیه').length).toBeGreaterThan(0);
    expect(screen.getAllByRole('button',{expanded:false})).toHaveLength(24);
    expect(screen.getByLabelText('عرض جغرافیایی')).toHaveValue(35.6892);
  });
  it('applies a city and its actual IANA zone together',()=>{
    render(<PlanetaryHours/>);
    fireEvent.change(screen.getByLabelText('انتخاب شهر'),{target:{value:'1'}});
    expect(screen.getByLabelText('عرض جغرافیایی')).toHaveValue(50.8503);
    expect(screen.getByLabelText('منطقهٔ زمانی')).toHaveValue('Europe/Brussels');
    expect(JSON.parse(localStorage.getItem('planetary_observer_v1')!).zone).toBe('Europe/Brussels');
  });
  it('rejects invalid manual time zones without changing the observer',()=>{
    render(<PlanetaryHours/>);
    fireEvent.click(screen.getByLabelText('تشخیص منطقهٔ زمانی از مختصات'));
    fireEvent.change(screen.getByLabelText('منطقهٔ زمانی'),{target:{value:'Invalid/Zone'}});
    fireEvent.click(screen.getByRole('button',{name:'اعمال تنظیمات'}));
    expect(screen.getByRole('alert')).toHaveTextContent('معتبر نیست');
    expect(screen.getAllByText('تهران — موقعیت اولیه').length).toBeGreaterThan(0);
  });
  it('handles geolocation denial without silently changing the location',()=>{
    const getCurrentPosition=vi.fn((_ok,fail)=>fail({code:1}));
    vi.stubGlobal('navigator',{geolocation:{getCurrentPosition}});
    render(<PlanetaryHours/>);
    expect(getCurrentPosition).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button',{name:'تشخیص موقعیت من'}));
    expect(screen.getByRole('alert')).toHaveTextContent('اجازهٔ موقعیت‌یابی داده نشد');
    expect(screen.getAllByText('تهران — موقعیت اولیه').length).toBeGreaterThan(0);
  });
  it('ignores corrupt saved preferences',()=>{
    localStorage.setItem('planetary_observer_v1','{"latitude":91,"longitude":0,"zone":"UTC","name":"bad"}');
    render(<PlanetaryHours/>);
    expect(screen.getAllByText('تهران — موقعیت اولیه').length).toBeGreaterThan(0);
  });
});
