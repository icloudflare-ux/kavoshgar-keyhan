import {expect,it} from 'vitest';
import {authErrorMessage} from '../utils/authErrors';
it('distinguishes actionable service configuration failures',()=>{for(const code of ['captcha_failed','signup_disabled','over_email_send_rate_limit','email_address_not_authorized','unexpected_failure'])expect(authErrorMessage({code})).toContain(`[${code}]`);});
it('does not disclose unknown provider messages or account-specific codes',()=>{expect(authErrorMessage({code:'email_exists',message:'already registered'})).not.toContain('email_exists');expect(authErrorMessage({message:'private-token-and-address'})).not.toContain('private-token-and-address');});
