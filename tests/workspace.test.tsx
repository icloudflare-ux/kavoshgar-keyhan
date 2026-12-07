import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Workspace from '../components/Workspace';
vi.mock('../components/PlanetaryHours', () => ({ default: () => <div>جدول آزمایشی ساعت‌ها</div> }));
afterEach(cleanup);
describe('workspace navigation', () => {
  it('starts with three paths rather than a wall of tools', () => {
    render(<Workspace />);
    expect(screen.getByRole('button', { name: /رصد آسمان/ })).toBeInTheDocument();
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /دانشنامه/ }));
    expect(screen.getByRole('searchbox')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'بازگشت به مسیرهای کاوش' }));
    expect(screen.getByRole('heading', { name: 'از کجا شروع کنیم؟' })).toBeInTheDocument();
  });
  it('filters tools by category', () => {
    render(<Workspace />);
    fireEvent.click(screen.getByRole('button', { name: /همهٔ مطالب و ابزارها/ }));
    fireEvent.click(within(screen.getByRole('navigation')).getByRole('button', { name: /آموزش و کتابخانه/ }));
    expect(screen.getByRole('button', { name: /کتابخانهٔ کیهانی/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /ساعت‌های سیاره‌ای/ })).not.toBeInTheDocument();
  });
  it('searches tools and offers a reset for no results', () => {
    render(<Workspace />);
    fireEvent.click(screen.getByRole('button', { name: /همهٔ مطالب و ابزارها/ }));
    const search = screen.getByRole('searchbox');
    fireEvent.change(search, { target: { value: 'واژه' } });
    expect(screen.getByRole('button', { name: /واژه‌نامه/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /ساعت‌های سیاره‌ای/ })).not.toBeInTheDocument();
    fireEvent.change(search, { target: { value: 'xyz-no-results' } });
    expect(screen.getByText('نتیجه‌ای پیدا نشد')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'نمایش همهٔ ابزارها' }));
    expect(screen.getByRole('button', { name: /ساعت‌های سیاره‌ای/ })).toBeInTheDocument();
  });
  it('opens only the selected tool and returns to the catalog', async () => {
    render(<Workspace />);
    fireEvent.click(screen.getByRole('button', { name: /همهٔ مطالب و ابزارها/ }));
    fireEvent.click(screen.getByRole('button', { name: /ساعت‌های سیاره‌ای/ }));
    expect(await screen.findByText('جدول آزمایشی ساعت‌ها')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /همهٔ ابزارهای این بخش/ }));
    expect(screen.queryByText('جدول آزمایشی ساعت‌ها')).not.toBeInTheDocument();
    expect(screen.getByRole('searchbox')).toBeInTheDocument();
  });
});
