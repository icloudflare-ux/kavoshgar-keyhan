const quota = vi.hoisted(() => vi.fn());
vi.mock('../server/quota', () => ({ requireQuota: quota }));
import { beforeEach, describe, expect, it, vi } from 'vitest';
const { requireUser, generateContent, createInteraction } = vi.hoisted(() => ({ requireUser: vi.fn(), generateContent: vi.fn(), createInteraction: vi.fn() }));
vi.mock('../server/auth', () => ({ requireUser }));
vi.mock('@google/genai', () => ({ GoogleGenAI: class { models = { generateContent }; interactions = { create: createInteraction }; } }));
import gemini from '../api/gemini';
import telegram from '../api/send-telegram';

const response = () => {
  const res = { status: vi.fn(), json: vi.fn(), setHeader: vi.fn() };
  res.status.mockReturnValue(res);
  return res;
};
beforeEach(() => {
  vi.resetAllMocks();
  quota.mockResolvedValue(true);
  vi.unstubAllEnvs();
});

describe('API authorization and validation', () => {
  it('does not call the provider when the shared quota denies access', async () => {
    vi.stubEnv('GEMINI_API_KEY', 'test-only');
    requireUser.mockResolvedValue({ app_metadata: { subscription: 'premium' } });
    quota.mockResolvedValue(false);
    await gemini({method:'POST',body:{contents:'hello'}},response());
    expect(generateContent).not.toHaveBeenCalled();
  });
  it.each([gemini, telegram])('rejects non-POST requests', async handler => {
    const res = response();
    await handler({ method: 'GET' }, res);
    expect(res.status).toHaveBeenCalledWith(405);
    expect(requireUser).not.toHaveBeenCalled();
  });
  it.each([gemini, telegram])('stops when server authentication fails', async handler => {
    requireUser.mockResolvedValue(null);
    const res = response();
    await handler({ method: 'POST' }, res);
    expect(generateContent).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
  });
  it('allows a regular authenticated account to request AI within quota', async () => {
    vi.stubEnv('GEMINI_API_KEY', 'test-only-key');
    requireUser.mockResolvedValue({id:'regular-user', app_metadata: {subscription:'free'} });
    generateContent.mockResolvedValue({text:'answer'});
    const res = response();
    await gemini({ method:'POST', body:{contents:'hello'} },res);
    expect(quota).toHaveBeenCalled();
    expect(generateContent).toHaveBeenCalled();
    expect(res.json).toHaveBeenCalledWith({text:'answer'});
  });
  it('requires an administrator for Telegram broadcasting', async () => {
    requireUser.mockResolvedValue({ app_metadata: { subscription: 'premium' } });
    const res = response();
    await telegram({ method: 'POST' }, res);
    expect(res.status).toHaveBeenCalledWith(403);
  });
  it('fails closed when the server key is missing', async () => {
    vi.stubEnv('GEMINI_API_KEY', '');
    requireUser.mockResolvedValue({ app_metadata: { subscription: 'premium' } });
    const res = response();
    await gemini({ method: 'POST', body: { contents: 'hello' } }, res);
    expect(res.status).toHaveBeenCalledWith(503);
  });
  it('uses the server model and a bounded output, not client overrides', async () => {
    vi.stubEnv('GEMINI_API_KEY', 'test-only-key');
    vi.stubEnv('GEMINI_MODEL', 'server-selected-model');
    requireUser.mockResolvedValue({ app_metadata: { subscription: 'premium' } });
    generateContent.mockResolvedValue({ text: 'answer' });
    const res = response();
    await gemini({ method: 'POST', body: { model: 'untrusted', contents: 'hello', config: { maxOutputTokens: 999999 } } }, res);
    expect(generateContent).toHaveBeenCalledWith(expect.objectContaining({ model: 'server-selected-model', config: expect.objectContaining({ maxOutputTokens: 8192 }) }));
    expect(res.json).toHaveBeenCalledWith({ text: 'answer' });
  });
});

it('logs only allowlisted diagnostics and returns a safe tracking reference on provider failure', async()=>{
 vi.stubEnv('GEMINI_API_KEY','secret-test-key');
 requireUser.mockResolvedValue({id:'private-user'});
 generateContent.mockRejectedValue({status:403,message:'secret-test-key private prompt',stack:'private stack'});
 const log=vi.spyOn(console,'error').mockImplementation(()=>{});
 try{
  const res=response();
  await gemini({method:'POST',body:{contents:'private prompt'}},res);
  expect(res.status).toHaveBeenCalledWith(502);
  const record=JSON.parse(log.mock.calls[0][0]);
  expect(record).toEqual({event:'gemini_upstream_failure',reference:expect.any(String),apiMode:'generateContent',providerStatus:403,category:'provider_auth_or_permission'});
  expect(JSON.stringify(log.mock.calls)).not.toMatch(/secret-test-key|private prompt|private-user|private stack/);
  expect(res.json).toHaveBeenCalledWith({error:'AI service unavailable.',reference:record.reference});
 }finally{log.mockRestore();}
});

it('supports opt-in interactions without storing inputs or using search tools',async()=>{
 vi.stubEnv('GEMINI_API_KEY','test');vi.stubEnv('GEMINI_API_MODE','interactions');vi.stubEnv('GEMINI_MODEL','models/gemini-4-hydrogen');
 requireUser.mockResolvedValue({id:'user'});
 createInteraction.mockResolvedValue({steps:[{type:'thought',content:[{type:'text',text:'hidden'}]},{type:'model_output',content:[{type:'text',text:'سلام'}]}]});
 const res=response();await gemini({method:'POST',body:{contents:'hello'}},res);
 expect(generateContent).not.toHaveBeenCalled();expect(createInteraction).toHaveBeenCalledWith(expect.objectContaining({store:false,model:'models/gemini-4-hydrogen',input:'hello'}),{timeout:18000,maxRetries:0});
 expect(res.json).toHaveBeenCalledWith({text:'سلام'});
});
