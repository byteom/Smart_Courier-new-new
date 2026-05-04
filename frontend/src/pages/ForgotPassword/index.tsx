import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, ArrowLeft, KeyRound, CheckCircle } from 'lucide-react';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { OtpInput } from '../../components/ui/OtpInput';
import { useAuth } from '../../hooks/useAuth';

const forgotPasswordSchema = z.object({ email: z.string().email('Invalid email address') });
const resetPasswordSchema = z.object({ newPassword: z.string().min(8, 'Password must be at least 8 characters'), confirmPassword: z.string().min(8, 'Password must be at least 8 characters') }).refine((data) => data.newPassword === data.confirmPassword, { message: 'Passwords do not match', path: ['confirmPassword'] });
type ForgotPasswordForm = z.infer<typeof forgotPasswordSchema>;
type ResetPasswordForm = z.infer<typeof resetPasswordSchema>;

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const { requestForgotPasswordOtp, verifyForgotPasswordOtp, isRequestingForgotPasswordOtp, isVerifyingForgotPasswordOtp } = useAuth();
  const [step, setStep] = useState<'email' | 'otp' | 'success'>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState('');

  const { register, handleSubmit, formState: { errors } } = useForm<ForgotPasswordForm>({ resolver: zodResolver(forgotPasswordSchema) });
  const { register: registerReset, handleSubmit: handleSubmitReset, formState: { errors: errorsReset } } = useForm<ResetPasswordForm>({ resolver: zodResolver(resetPasswordSchema) });

  const onSubmitEmail = async (data: ForgotPasswordForm) => { setOtpError(''); try { await requestForgotPasswordOtp({ email: data.email }); setEmail(data.email); setStep('otp'); } catch { /* handled */ } };
  const onResetPassword = async (data: ResetPasswordForm) => { setOtpError(''); if (!otp || otp.length < 6) { setOtpError('Please enter the 6-digit OTP'); return; } try { await verifyForgotPasswordOtp({ email, otp, newPassword: data.newPassword }); setStep('success'); setTimeout(() => navigate('/login'), 3000); } catch { setOtpError('Invalid or expired OTP.'); } };
  const onResendOtp = async () => { setOtpError(''); try { await requestForgotPasswordOtp({ email }); } catch { /* handled */ } };

  if (step === 'success') return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-md text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50"><CheckCircle size={40} className="text-emerald-500" /></div>
        <h1 className="text-2xl font-extrabold text-neutral-900 font-space">Password Reset!</h1>
        <p className="mt-2 text-sm text-neutral-500">Your password has been reset successfully. Redirecting to login...</p>
        <Link to="/login" className="mt-4 inline-block font-semibold text-violet-600 hover:text-violet-700 text-sm">Go to Sign In</Link>
      </div>
    </div>
  );

  if (step === 'otp') return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-md">
        <button onClick={() => { setStep('email'); setOtp(''); setOtpError(''); }} className="mb-4 flex items-center gap-1.5 text-sm text-neutral-500 hover:text-neutral-900 transition-colors"><ArrowLeft size={16} />Back</button>
        <div className="mb-6 text-center"><div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50"><KeyRound size={28} className="text-violet-600" /></div><h1 className="text-2xl font-extrabold text-neutral-900 font-space">Reset Password</h1><p className="mt-1 text-sm text-neutral-500">Enter the OTP sent to {email}</p></div>
        <div className="mb-6"><OtpInput value={otp} onChange={setOtp} length={6} error={otpError} /><div className="mt-3 text-center"><button type="button" onClick={onResendOtp} disabled={isRequestingForgotPasswordOtp} className="text-sm font-semibold text-violet-600 hover:text-violet-700 disabled:opacity-50">Resend OTP</button></div></div>
        <form onSubmit={handleSubmitReset(onResetPassword)} className="space-y-4">
          <Input label="New Password" type="password" placeholder="Min 8 characters" error={errorsReset.newPassword?.message} {...registerReset('newPassword')} />
          <Input label="Confirm Password" type="password" placeholder="Confirm new password" error={errorsReset.confirmPassword?.message} {...registerReset('confirmPassword')} />
          <Button type="submit" className="w-full" disabled={isVerifyingForgotPasswordOtp}>{isVerifyingForgotPasswordOtp ? 'Resetting...' : 'Reset Password'}</Button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center"><div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50"><Mail size={28} className="text-violet-600" /></div><h1 className="text-2xl font-extrabold text-neutral-900 font-space">Forgot Password?</h1><p className="mt-1 text-sm text-neutral-500">Enter your email to receive a reset code</p></div>
        <form onSubmit={handleSubmit(onSubmitEmail)} className="space-y-4">
          <Input label="Email" type="email" placeholder="you@example.com" error={errors.email?.message} {...register('email')} />
          <Button type="submit" className="w-full" disabled={isRequestingForgotPasswordOtp}>{isRequestingForgotPasswordOtp ? 'Sending...' : 'Send Reset Code'}</Button>
        </form>
        <p className="mt-5 text-center text-sm text-neutral-500">Remember your password? <Link to="/login" className="font-semibold text-violet-600 hover:text-violet-700">Sign in</Link></p>
      </div>
    </div>
  );
}