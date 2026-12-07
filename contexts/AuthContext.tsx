import { accountMetadata, readAccountName, type AccountName } from '../utils/accountName';
import { captchaOptions } from '../lib/captcha';

import React, { createContext, useState, useContext, ReactNode, useEffect, useRef } from 'react';
import { User, SubscriptionTier } from '../types';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { useQueryClient } from '@tanstack/react-query';
import { clearPrivateData } from '../lib/clearPrivateData';
import { normalizePhone } from '../utils/phoneAuth';
import { normalizeEmail, validEmail, passwordError } from '../utils/authValidation';
import { Session } from '@supabase/supabase-js';

interface AuthContextType {
  updateAccountName: (name:AccountName) => Promise<void>;
  authFeedback: string;
  recoveryActive: boolean;
  completePasswordReset: (password: string) => Promise<void>;
  cancelRecovery: () => void;
  phonePasswordAuth: (phone: string, password: string, signup: boolean, captchaToken?: string, name?:AccountName) => Promise<{ needsConfirmation: boolean }>;
  user: User | null;
  isAuthenticated: boolean;
  isPremium: boolean;
  signInWithGoogle: () => Promise<void>;
  requestPhoneCode: (phone: string, createUser?: boolean, captchaToken?: string) => Promise<void>;
  verifyPhoneCode: (phone: string, token: string, recovery?: boolean) => Promise<void>;
  signInWithPassword: (email: string, password: string, captchaToken?: string) => Promise<void>;
  signUp: (email: string, password: string, captchaToken?: string, name?:AccountName) => Promise<{ needsConfirmation: boolean }>;
  logout: () => Promise<void>;
  resetPassword: (email: string, captchaToken?: string) => Promise<void>;
  isAuthModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  isSubscriptionModalOpen: boolean;
  openSubscriptionModal: () => void;
  closeSubscriptionModal: () => void;
  upgradeToPremium: () => void;
  isConfirmationVisible: boolean;
  closeConfirmation: () => void;
  sessionLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const mapSessionToAppUser = (session: Session): User => {
    const supabaseUser = session.user;
    const subscriptionTier: SubscriptionTier = supabaseUser.app_metadata?.subscription === 'premium' ? 'premium' : 'free';

    const names=readAccountName(supabaseUser.user_metadata);
    return {
        ...names,
        id: supabaseUser.id,
        email: supabaseUser.email || '',
        username: names.firstName || 'همراه کیهان',
        subscription: subscriptionTier
    };
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const queryClient = useQueryClient();
  const [authFeedback,setAuthFeedback]=useState('');
  const [recoveryActive,setRecoveryActive]=useState(false);
  const recoveryRef=useRef(false);
  const identityRef=useRef<string|null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [isAuthModalOpen, setAuthModalOpen] = useState(false);
  const [isSubscriptionModalOpen, setSubscriptionModalOpen] = useState(false);
  const [isConfirmationVisible, setConfirmationVisible] = useState(false);

  const isAuthenticated = !!user;
  const prevIsAuthenticated = useRef(isAuthenticated);

  useEffect(() => {
      if (!isSupabaseConfigured) {
          setSessionLoading(false);
          return;
      }
      const callback=new URL(window.location.href);
      if(callback.searchParams.has('error')||new URLSearchParams(callback.hash.slice(1)).has('error')){setAuthFeedback('لینک یا درخواست احراز هویت معتبر نیست یا لغو شده است؛ دوباره تلاش کنید.');setAuthModalOpen(true);}
      let active=true, revision=0;
      const apply=(session:Session|null)=>{
        const id=session?.user.id||null;
        if(identityRef.current!==id){clearPrivateData();queryClient.clear();identityRef.current=id;}
        if(active){setUser(session?mapSessionToAppUser(session):null);setSessionLoading(false);}
      };
      const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
        revision++;
        if(event==='PASSWORD_RECOVERY'){recoveryRef.current=true;setRecoveryActive(true);setAuthModalOpen(true);}
        if(event==='SIGNED_OUT'){recoveryRef.current=false;setRecoveryActive(false);clearPrivateData();queryClient.clear();}
        apply(session);
      });
      const initialRevision=revision;
      supabase.auth.getSession().then(({ data: { session },error }) => {
        if(active&&revision===initialRevision)apply(error?null:session);
      }).catch(()=>{if(active&&revision===initialRevision)apply(null);});

      return () => {
          active=false;
          subscription.unsubscribe();
      };
  }, [queryClient]);

  // Effect to scroll to profile manager on login
  useEffect(() => {
    if (isAuthenticated && !prevIsAuthenticated.current) {
        setTimeout(() => {
            const profileManagerEl = document.getElementById('profile-manager-anchor');
            profileManagerEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            
            // Add a highlight effect
            const cardElement = profileManagerEl?.firstElementChild;
            if (cardElement) {
                cardElement.classList.add('highlight-card-pulse');
                setTimeout(() => {
                    cardElement.classList.remove('highlight-card-pulse');
                }, 1500);
            }
        }, 800); // Delay to allow page to render
    }
    prevIsAuthenticated.current = isAuthenticated;
  }, [isAuthenticated]);

  const isPremium = user?.subscription === 'premium';
  
  const requestPhoneCode = async (phone: string, createUser=true, captchaToken?:string) => {
    if (!isSupabaseConfigured) throw new Error('سرویس ورود هنوز پیکربندی نشده است.');
    const normalized=normalizePhone(phone);
    if(!normalized)throw new Error('شمارهٔ تلفن معتبر نیست.');
    const { error } = await supabase.auth.signInWithOtp({ phone: normalized, options: { shouldCreateUser: createUser, channel: 'sms', ...captchaOptions(captchaToken) } });
    if (error) throw error;
  };
  const verifyPhoneCode = async (phone: string, token: string, recovery=false) => {
    if (!isSupabaseConfigured) throw new Error('سرویس ورود هنوز پیکربندی نشده است.');
    const normalized=normalizePhone(phone);
    if(!normalized||!/^\d{6,10}$/.test(token))throw new Error('شماره یا کد معتبر نیست.');
    const { data, error } = await supabase.auth.verifyOtp({ phone: normalized, token, type: 'sms' });
    if (error) throw error;
    if (!data.session) throw new Error('نشست معتبر دریافت نشد؛ دوباره تلاش کنید.');
    if(recovery){recoveryRef.current=true;setRecoveryActive(true);setAuthModalOpen(true);}
  };

  const signInWithGoogle = async () => {
    if (!isSupabaseConfigured) throw new Error('سرویس ورود هنوز پیکربندی نشده است.');
    // Fixed same-origin app root; never trust a redirect URL from query input.
    const redirectTo = new URL(import.meta.env.BASE_URL, window.location.origin).href;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo, queryParams: { prompt: 'select_account' } },
    });
    if (error) throw error;
  };

  const signInWithPassword = async (email: string, password: string, captchaToken?:string) => {
    if (!isSupabaseConfigured) throw new Error('سرویس ورود هنوز پیکربندی نشده است.');
    email=normalizeEmail(email);
    if(!validEmail(email))throw new Error('ایمیل معتبر نیست.');
    const { data, error } = await supabase.auth.signInWithPassword({ email, password, options:captchaOptions(captchaToken) });
    if (error) throw error;
    if (!data.session) throw new Error('نشست معتبر دریافت نشد؛ دوباره تلاش کنید.');
  };

  const signUp = async (email: string, password: string, captchaToken?:string, name?:AccountName) => {
    if (!isSupabaseConfigured) throw new Error('سرویس ورود هنوز پیکربندی نشده است.');
    email=normalizeEmail(email);
    if(!validEmail(email)||passwordError(password))throw new Error('ایمیل یا رمز عبور معتبر نیست.');
    const { data, error } = await supabase.auth.signUp({ email, password, options:{...(name?{data:accountMetadata(name)}:{}),...captchaOptions(captchaToken),emailRedirectTo:new URL(import.meta.env.BASE_URL,window.location.origin).href} });
    if (error) throw error;
    return { needsConfirmation: !data.session };
  };

  const phonePasswordAuth = async (phone:string,password:string,signup:boolean,captchaToken?:string,name?:AccountName) => {
    if(!isSupabaseConfigured)throw new Error('سرویس ورود هنوز پیکربندی نشده است.');
    const normalized=normalizePhone(phone);
    if(!normalized||!password||(signup&&passwordError(password)))throw new Error('شماره یا رمز عبور معتبر نیست.');
    if(signup){
      const {data,error}=await supabase.auth.signUp({phone:normalized,password,options:{channel:'sms',...(name?{data:accountMetadata(name)}:{}),...captchaOptions(captchaToken)}});
      if(error)throw error;
      return {needsConfirmation:!data.session};
    }
    const {data,error}=await supabase.auth.signInWithPassword({phone:normalized,password,options:captchaOptions(captchaToken)});
    if(error)throw error;
    if(!data.session)throw new Error('ورود انجام نشد.');
    return {needsConfirmation:false};
  };
  const updateAccountName = async (name:AccountName) => {
    if(!isSupabaseConfigured)throw new Error('سرویس ورود پیکربندی نشده است.');
    const {data,error}=await supabase.auth.updateUser({data:accountMetadata(name)});
    if(error)throw error;
    if(data.user){const names=readAccountName(data.user.user_metadata);setUser(current=>current?{...current,...names,username:names.firstName||'همراه کیهان'}:current);}
  };
  const logout = async () => {
    try{
      const {error}=await supabase.auth.signOut({scope:'global'});
      if(error){await supabase.auth.signOut({scope:'local'});throw new Error('خروج روی این دستگاه انجام شد؛ ابطال نشست‌های دیگر تأیید نشد.');}
    }finally{clearPrivateData();queryClient.clear();setUser(null);setRecoveryActive(false);recoveryRef.current=false;}
  };
  const resetPassword = async (email: string, captchaToken?:string) => {
    if (!isSupabaseConfigured) throw new Error('سرویس ورود هنوز پیکربندی نشده است.');
    email=normalizeEmail(email);
    if(!validEmail(email))throw new Error('ایمیل معتبر نیست.');
    const target=new URL(import.meta.env.BASE_URL,window.location.origin);target.searchParams.set('auth','recovery');
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo:target.href,...captchaOptions(captchaToken) });
    if (error) throw error;
  };
  const completePasswordReset = async (password:string) => {
    if(!recoveryRef.current)throw new Error('لینک بازیابی معتبر نیست؛ دوباره درخواست دهید.');
    const invalid=passwordError(password);if(invalid)throw new Error(invalid);
    const {error}=await supabase.auth.updateUser({password});if(error)throw error;
    // Global sign-out revokes refresh tokens. Existing access JWTs can remain
    // valid until expiry; use short JWT expiry and server session checks.
    const {error:logoutError}=await supabase.auth.signOut({scope:'global'});
    clearPrivateData();queryClient.clear();setUser(null);recoveryRef.current=false;setRecoveryActive(false);
    if(logoutError){await supabase.auth.signOut({scope:'local'});setAuthFeedback('رمز تغییر کرد؛ ابطال نشست‌های دیگر تأیید نشد. برای بررسی نشست‌ها دوباره وارد شوید.');}
    else setAuthFeedback('رمز عبور تغییر کرد و ابطال نشست‌های تمدید درخواست شد. اکنون با رمز تازه وارد شوید.');
  };
  const cancelRecovery=()=>{recoveryRef.current=false;setRecoveryActive(false);void supabase.auth.signOut({scope:'local'});};

  const openAuthModal = () => setAuthModalOpen(true);
  const closeAuthModal = () => setAuthModalOpen(false);
  
  const openSubscriptionModal = () => {
    setSubscriptionModalOpen(true);
  }
  const closeSubscriptionModal = () => setSubscriptionModalOpen(false);
  
  const upgradeToPremium = () => {
    // Never grant paid access from browser state or unverified payment clicks.
    setSubscriptionModalOpen(true); // Legacy action now only explains free access.
  };
  
  const closeConfirmation = () => setConfirmationVisible(false);

  return (
    <AuthContext.Provider value={{ 
        updateAccountName,
        authFeedback,
        recoveryActive,
        completePasswordReset,
        cancelRecovery,
        phonePasswordAuth,
        user, 
        isAuthenticated,
        isPremium,
        requestPhoneCode,
        verifyPhoneCode,
        signInWithGoogle,
        signInWithPassword,
        signUp,
        logout,
        resetPassword,
        isAuthModalOpen,
        openAuthModal,
        closeAuthModal,
        isSubscriptionModalOpen,
        openSubscriptionModal,
        closeSubscriptionModal,
        upgradeToPremium,
        isConfirmationVisible,
        closeConfirmation,
        sessionLoading,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};