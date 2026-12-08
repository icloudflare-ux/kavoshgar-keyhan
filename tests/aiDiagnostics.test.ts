import {describe,it,expect} from 'vitest';
import {safeAIDiagnostic} from '../server/aiDiagnostics';
describe('safe AI diagnostics',()=>{
 it.each([[400,'provider_invalid_request'],[403,'provider_auth_or_permission'],[404,'provider_model_or_resource_not_found'],[429,'provider_quota_or_rate_limit'],[503,'provider_unavailable'],[504,'timeout']])('classifies %s without copying messages',(status,category)=>{
 const result=safeAIDiagnostic({status,message:'SECRET prompt key personal name',stack:'PRIVATE',request:{contents:'private'}});
 expect(result).toEqual({providerStatus:status,category});expect(JSON.stringify(result)).not.toMatch(/SECRET|PRIVATE|personal/);
 });
 it('never trusts arbitrary status or name fields',()=>{expect(safeAIDiagnostic({status:'secret',name:'private'})).toEqual({providerStatus:null,category:'provider_network_or_unknown'});expect(safeAIDiagnostic(null).providerStatus).toBeNull();expect(safeAIDiagnostic({name:'AbortError'}).category).toBe('timeout');});
});
