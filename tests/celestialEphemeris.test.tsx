import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import CelestialEphemeris from '../components/CelestialEphemeris';
const auth=vi.hoisted(()=>({isPremium:true,openSubscriptionModal:vi.fn()}));
vi.mock('../contexts/AuthContext',()=>({useAuth:()=>auth}));
beforeEach(()=>{localStorage.clear();auth.isPremium=true;});
afterEach(()=>cleanup());
describe('planet positions observatory',()=>{
  it('renders a local sky chart and nine computed objects',()=>{
    render(<CelestialEphemeris/>);
    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getAllByRole('row')).toHaveLength(10);
    expect(screen.getByRole('button',{name:'نپتون'})).toBeInTheDocument();
    expect(screen.getByText('تهران — موقعیت اولیه')).toBeInTheDocument();
  });
  it('switches the object inspector without an API request',()=>{
    render(<CelestialEphemeris/>);
    const button=screen.getByRole('button',{name:'نپتون'});fireEvent.click(button);
    expect(button).toHaveAttribute('aria-pressed','true');
    expect(screen.getByRole('heading',{name:'نپتون'})).toBeInTheDocument();
  });
  it('makes this observatory available without premium membership',()=>{
    auth.isPremium=false;render(<CelestialEphemeris/>);
    expect(screen.queryByRole('button',{name:'باز کردن قفل'})).not.toBeInTheDocument();
    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getByRole('button',{name:'خروجی CSV'})).toBeEnabled();
    const button=screen.getByRole('button',{name:'نپتون'});fireEvent.click(button);
    expect(button).toHaveAttribute('aria-pressed','true');
  });
});
