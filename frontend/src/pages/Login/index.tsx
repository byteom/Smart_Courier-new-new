import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link } from 'react-router-dom';
import { LogIn, ArrowLeft, Shield } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { OtpInput } from '../../components/ui/OtpInput';
import { useAuth } from '../../hooks/useAuth';
import type { RootState, AppDispatch } from '../../store';
import { setTwoFactorPending, clearTwoFactorPending } from '../../store/authSlice';

const loginSchema = z.object({ email: z.string().email('Invalid email address'), password: z.string().min(1, 'Password is required') });
const otpLoginSchema = z.object({ email: z.string().email('Invalid email address') });
type LoginForm = z.infer<typeof loginSchema>;
type OtpLoginForm = z.infer<typeof otpLoginSchema>;

export default function LoginPage() {
  const dispatch = useDispatch<AppDispatch>();
  const { login, login2fa, requestLoginOtp, verifyLoginOtp, isLoggingIn, isLoggingIn2fa, isRequestingLoginOtp, isVerifyingLoginOtp } = useAuth();
  const { twoFactorPending, twoFactorEmail, twoFactorPassword } = useSelector((state: RootState) => state.auth);
  const [mode, setMode] = useState<'password' | 'otp'>('password');
  const [otpStep, setOtpStep] = useState<'email' | 'code'>('email');
  const [otpEmail, setOtpEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState('');
  const [loginError, setLoginError] = useState('');

  const { register: registerLogin, handleSubmit: handleLoginSubmit, formState: { errors: loginErrors } } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });
  const { register: registerOtpEmail, handleSubmit: handleOtpEmailSubmit, formState: { errors: otpEmailErrors } } = useForm<OtpLoginForm>({ resolver: zodResolver(otpLoginSchema) });

  const getError = (err: unknown, fallback: string) => { const e = err as { response?: { data?: { error?: string }; status?: number } }; return e?.response?.data?.error || fallback; };
  const onPasswordLogin = async (data: LoginForm) => { setLoginError(''); try { await login(data); } catch (err: unknown) { const e = err as { response?: { status?: number; data?: { requiresOtp?: boolean; error?: string } } }; if (e.response?.status === 202 && e.response?.data?.requiresOtp) { dispatch(setTwoFactorPending({ email: data.email, password: data.password })); } else { setLoginError(getError(err, 'Invalid email or password')); } } };
  const on2faVerify = async () => { setOtpError(''); try { await login2fa({ email: twoFactorEmail, password: twoFactorPassword, otp }); } catch (err: unknown) { setOtpError(getError(err, 'Invalid OTP')); } };
  const onRequestLoginOtp = async (data: OtpLoginForm) => { setOtpError(''); try { await requestLoginOtp({ email: data.email }); setOtpEmail(data.email); setOtpStep('code'); } catch (err: unknown) { setOtpError(getError(err, 'Failed to send OTP.')); } };
  const onVerifyLoginOtp = async () => { setOtpError(''); try { await verifyLoginOtp({ email: otpEmail, otp }); } catch (err: unknown) { setOtpError(getError(err, 'Invalid OTP')); } };
  const onResendLoginOtp = async () => { setOtpError(''); try { if (mode === 'otp') { await requestLoginOtp({ email: otpEmail }); } else if (twoFactorPending) { await requestLoginOtp({ email: twoFactorEmail }); } } catch (err: unknown) { setOtpError(getError(err, 'Failed to resend OTP.')); } };

  if (twoFactorPending) {
    return (
      <div className="flex min-h-screen">
        <div className="hidden lg:flex lg:w-1/2 items-center justify-center bg-neutral-950 p-12">
          <div className="max-w-md text-center">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-violet-600"><Shield size={40} className="text-white" /></div>
            <h2 className="mb-3 text-2xl font-bold text-white font-space">Two-Factor Authentication</h2>
            <p className="text-neutral-400">An extra layer of security for your account. Enter the code we sent to your email.</p>
          </div>
        </div>
        <div className="flex flex-1 items-center justify-center p-6">
          <div className="w-full max-w-md">
            <button onClick={() => { dispatch(clearTwoFactorPending()); setOtp(''); setOtpError(''); }} className="mb-6 flex items-center gap-1.5 text-sm text-neutral-500 hover:text-neutral-900 transition-colors"><ArrowLeft size={16} />Back to Sign In</button>
            <div className="mb-6 text-center"><h1 className="text-2xl font-extrabold text-neutral-900 font-space">Verify Your Identity</h1><p className="mt-2 text-sm text-neutral-500">Enter the 6-digit code sent to <span className="font-semibold text-neutral-900">{twoFactorEmail}</span></p></div>
            <OtpInput value={otp} onChange={setOtp} onSubmit={on2faVerify} onResend={onResendLoginOtp} isLoading={isLoggingIn2fa} error={otpError} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      <div className="hidden lg:flex lg:w-1/2 flex-col items-center justify-center bg-violet-600 p-12">
        <div className="max-w-md text-center">
          <h2 className="mb-4 text-4xl font-extrabold text-white font-space tracking-tight">Welcome back</h2>
          <p className="text-lg text-violet-200">Sign in to access your dashboard, track shipments, and manage deliveries—all in one place.</p>
          <div className="mt-8 flex items-center justify-center gap-6 text-sm text-violet-200">
            <div className="text-center"><div className="text-2xl font-bold text-white">500K+</div><div>Deliveries</div></div>
            <div className="h-8 w-px bg-violet-400" />
            <div className="text-center"><div className="text-2xl font-bold text-white">98%</div><div>On-Time</div></div>
            <div className="h-8 w-px bg-violet-400" />
            <div className="text-center"><div className="text-2xl font-bold text-white">24/7</div><div>Support</div></div>
          </div>
        </div>
      </div>
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50"><LogIn size={28} className="text-violet-600" /></div>
            <h1 className="text-2xl font-extrabold text-neutral-900 font-space">Sign In</h1>
            <p className="mt-1 text-sm text-neutral-500">Enter your credentials to continue</p>
          </div>
          <div className="mb-6 flex rounded-lg bg-neutral-100 p-1">
            <button onClick={() => { setMode('password'); setOtp(''); setOtpError(''); setLoginError(''); }} className={['flex-1 rounded-md py-2.5 text-sm font-semibold transition-all', mode === 'password' ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500'].join(' ')}>Password</button>
            <button onClick={() => { setMode('otp'); setOtp(''); setOtpError(''); setLoginError(''); }} className={['flex-1 rounded-md py-2.5 text-sm font-semibold transition-all', mode === 'otp' ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500'].join(' ')}>OTP Login</button>
          </div>
          {mode === 'password' ? (
            <form onSubmit={handleLoginSubmit(onPasswordLogin)} className="space-y-4">
              <Input label="Email" type="email" placeholder="you@example.com" error={loginErrors.email?.message} {...registerLogin('email')} />
              <Input label="Password" type="password" placeholder="Enter your password" error={loginErrors.password?.message} {...registerLogin('password')} />
              {loginError && <p className="text-sm font-medium text-red-500">{loginError}</p>}
              <Button type="submit" variant="primary" className="w-full" isLoading={isLoggingIn}>Sign In</Button>
            </form>
          ) : (
            <>
              {otpStep === 'email' ? (
                <form onSubmit={handleOtpEmailSubmit(onRequestLoginOtp)} className="space-y-4">
                  <Input label="Email" type="email" placeholder="you@example.com" error={otpEmailErrors.email?.message} {...registerOtpEmail('email')} />
                  <Button type="submit" variant="primary" className="w-full" isLoading={isRequestingLoginOtp}>Send OTP</Button>
                </form>
              ) : (
                <>
                  <button onClick={() => { setOtpStep('email'); setOtp(''); setOtpError(''); }} className="mb-4 flex items-center gap-1.5 text-sm text-neutral-500 transition-colors hover:text-neutral-900"><ArrowLeft size={16} />Back</button>
                  <div className="mb-4 text-center"><p className="text-sm text-neutral-500">Enter the 6-digit code sent to <span className="font-semibold text-neutral-900">{otpEmail}</span></p></div>
                  <OtpInput value={otp} onChange={setOtp} onSubmit={onVerifyLoginOtp} onResend={onResendLoginOtp} isLoading={isVerifyingLoginOtp} error={otpError} />
                </>
              )}
            </>
          )}
          <p className="mt-5 text-center text-sm text-neutral-500"><Link to="/forgot-password" className="font-semibold text-violet-600 hover:text-violet-700">Forgot Password?</Link></p>
          <p className="mt-2 text-center text-sm text-neutral-500">Don't have an account? <Link to="/register" className="font-semibold text-violet-600 hover:text-violet-700">Create one</Link></p>
        </div>
      </div>
    </div>
  );
}