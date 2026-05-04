import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link } from 'react-router-dom';
import { UserPlus, ArrowLeft, Mail } from 'lucide-react';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { OtpInput } from '../../components/ui/OtpInput';
import { useAuth } from '../../hooks/useAuth';

const signupSchema = z.object({ fullName: z.string().min(2, 'Full name is required'), email: z.string().email('Invalid email address'), password: z.string().min(8, 'Password must be at least 8 characters').max(64), phoneNumber: z.string().optional() });
type SignupForm = z.infer<typeof signupSchema>;

export default function RegisterPage() {
  const { requestSignupOtp, verifySignupOtp, isRequestingSignupOtp, isVerifyingSignupOtp } = useAuth();
  const [step, setStep] = useState<'form' | 'otp'>('form');
  const [formData, setFormData] = useState<SignupForm | null>(null);
  const [otp, setOtp] = useState('');
  const [otpError, setOtpError] = useState('');

  const { register, handleSubmit, formState: { errors } } = useForm<SignupForm>({ resolver: zodResolver(signupSchema) });
  const getError = (err: unknown, fallback: string) => { const e = err as { response?: { data?: { error?: string } } }; return e?.response?.data?.error || fallback; };
  const onSubmitForm = async (data: SignupForm) => { setOtpError(''); try { await requestSignupOtp({ fullName: data.fullName, email: data.email, password: data.password, phoneNumber: data.phoneNumber }); setFormData(data); setStep('otp'); } catch (err: unknown) { setOtpError(getError(err, 'Failed to send OTP.')); } };
  const onVerifyOtp = async () => { if (!formData) return; setOtpError(''); try { await verifySignupOtp({ fullName: formData.fullName, email: formData.email, password: formData.password, phoneNumber: formData.phoneNumber, otp }); } catch (err: unknown) { setOtpError(getError(err, 'Invalid OTP')); } };
  const onResendOtp = async () => { if (!formData) return; setOtpError(''); try { await requestSignupOtp({ fullName: formData.fullName, email: formData.email, password: formData.password, phoneNumber: formData.phoneNumber }); } catch (err: unknown) { setOtpError(getError(err, 'Failed to resend OTP.')); } };

  return (
    <div className="flex min-h-screen">
      <div className="hidden lg:flex lg:w-1/2 flex-col items-center justify-center bg-neutral-950 p-12">
        <div className="max-w-md text-center">
          <h2 className="mb-4 text-4xl font-extrabold text-white font-space tracking-tight">Join SmartCourier</h2>
          <p className="text-lg text-neutral-400">Create your free account and start shipping today. No credit card needed.</p>
          <div className="mt-8 grid grid-cols-2 gap-4 text-left">
            {[{ label: 'Real-time tracking', desc: 'Every checkpoint visible' }, { label: 'Instant booking', desc: '60-second shipment creation' }, { label: 'Analytics dashboard', desc: 'Cost and performance insights' }, { label: '24/7 support', desc: 'Always here when you need us' }].map((item) => (
              <div key={item.label} className="rounded-xl bg-neutral-900 p-4"><p className="text-sm font-bold text-white">{item.label}</p><p className="text-xs text-neutral-500">{item.desc}</p></div>
            ))}
          </div>
        </div>
      </div>
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-md">
          {step === 'form' ? (
            <>
              <div className="mb-8 text-center"><div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50"><UserPlus size={28} className="text-violet-600" /></div><h1 className="text-2xl font-extrabold text-neutral-900 font-space">Create your account</h1><p className="mt-1 text-sm text-neutral-500">Start shipping smarter today</p></div>
              <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-4">
                <Input label="Full Name" placeholder="Rahul Sharma" error={errors.fullName?.message} {...register('fullName')} />
                <Input label="Email" type="email" placeholder="you@example.com" error={errors.email?.message} {...register('email')} />
                <Input label="Phone Number" placeholder="+91 98765 43210" error={errors.phoneNumber?.message} {...register('phoneNumber')} />
                <Input label="Password" type="password" placeholder="Min 8 characters" error={errors.password?.message} {...register('password')} />
                <Button type="submit" variant="secondary" className="w-full" isLoading={isRequestingSignupOtp}>Continue</Button>
              </form>
              <p className="mt-6 text-center text-sm text-neutral-500">Already have an account? <Link to="/login" className="font-semibold text-violet-600 hover:text-violet-700">Sign in</Link></p>
            </>
          ) : (
            <>
              <button onClick={() => setStep('form')} className="mb-4 flex items-center gap-1.5 text-sm text-neutral-500 transition-colors hover:text-neutral-900"><ArrowLeft size={16} />Back</button>
              <div className="mb-6 text-center"><div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50"><Mail size={28} className="text-violet-600" /></div><h1 className="text-2xl font-extrabold text-neutral-900 font-space">Verify your email</h1><p className="mt-1 text-sm text-neutral-500">We sent a 6-digit code to <span className="font-semibold text-neutral-900">{formData?.email}</span></p></div>
              <OtpInput value={otp} onChange={setOtp} onSubmit={onVerifyOtp} onResend={onResendOtp} isLoading={isVerifyingSignupOtp} error={otpError} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}