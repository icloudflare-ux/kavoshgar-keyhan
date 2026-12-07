import {render,screen,fireEvent,cleanup} from '@testing-library/react';
import {it,expect,afterEach} from 'vitest';
import {ThemeProvider,useTheme} from '../contexts/ThemeContext';
afterEach(()=>{cleanup();localStorage.clear();});
it('keeps the base toggle working after a manual seasonal choice',()=>{
 function Probe(){const t=useTheme();return <><output>{t.activeTheme}</output><button onClick={()=>t.setThemeMode('dark-summer')}>summer</button><button onClick={t.toggleBaseTheme}>toggle</button></>;}
 localStorage.setItem('baseTheme','dark');
 render(<ThemeProvider><Probe/></ThemeProvider>);
 fireEvent.click(screen.getByText('summer'));
 expect(document.documentElement.dataset.theme).toBe('dark-summer');
 fireEvent.click(screen.getByText('toggle'));
 expect(document.documentElement.dataset.theme).toBe('light-summer');
 fireEvent.click(screen.getByText('toggle'));
 expect(document.documentElement.dataset.theme).toBe('dark-summer');
});
