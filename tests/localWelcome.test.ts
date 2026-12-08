import {it,expect,vi} from 'vitest';
const request=vi.hoisted(()=>vi.fn());
vi.mock('../services/aiRequest',()=>({requestAI:request,announceAIParseError:vi.fn()}));
import {generateWelcomeMessage} from '../services/geminiService';
it('greets locally without spending API quota',async()=>{expect(await generateWelcomeMessage('همراه','حمل')).toContain('همراه');expect(request).not.toHaveBeenCalled();});
