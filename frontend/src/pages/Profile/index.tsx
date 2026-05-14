import { useState, useEffect } from 'react';
import { User, Mail, Phone, Shield, Calendar, Edit2, Check, X, Lock, Smartphone, CheckCircle } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { OtpInput } from '../../components/ui/OtpInput';
import { useAuth, useTwoFactorStatus } from '../../hooks/useAuth';
import type { RootState, AppDispatch } from '../../store';
import { updateProfile } from '../../store/authSlice';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);
  const { toggle2fa, isToggling2fa, requestChangePasswordOtp, verifyChangePasswordOtp, isRequestingChangePasswordOtp, isVerifyingChangePasswordOtp } = useAuth();
  const { data: twoFactorStatus } = useTwoFactorStatus();
  const [isEditing, setIsEditing] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwordStep, setPasswordStep] = useState<'request' | 'verify' | 'success'>('request');
  const [passwordOtp, setPasswordOtp] = useState('');
  const [passwordOtpError, setPasswordOtpError] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [show2faForm, setShow2faForm] = useState(false);
  const [form, setForm] = useState({ fullName: user?.fullName || '', phoneNumber: user?.phoneNumber || '' });
  const [twoFaForm, setTwoFaForm] = useState({ password: '', enabled: false });

  useEffect(() => { if (twoFactorStatus) dispatch(updateProfile({ twoFactorEnabled: twoFactorStatus.twoFactorEnabled })); }, [twoFactorStatus, dispatch]);

  if (!user) return <PageWrapper className="flex flex-1 items-center justify-center"><div className="text-center text-neutral-500">Please log in to view your profile.</div></PageWrapper>;

  const handleSaveProfile = () => { dispatch(updateProfile({ fullName: form.fullName, phoneNumber: form.phoneNumber })); setIsEditing(false); toast.success('Profile updated locally.'); };
  const handleRequestPasswordOtp = async () => { setPasswordOtpError(''); try { await requestChangePasswordOtp(); setPasswordStep('verify'); } catch { /* */ } };
  const handleChangePassword = async () => { setPasswordOtpError(''); if (!passwordOtp || passwordOtp.length < 6) { setPasswordOtpError('Please enter the 6-digit OTP'); return; } if (newPassword.length < 8) { toast.error('Password must be at least 8 characters.'); return; } if (newPassword !== confirmPassword) { toast.error('Passwords do not match.'); return; } try { await verifyChangePasswordOtp({ otp: passwordOtp, newPassword }); setPasswordStep('success'); setTimeout(() => { setShowPasswordForm(false); setPasswordStep('request'); setPasswordOtp(''); setNewPassword(''); setConfirmPassword(''); }, 1500); } catch { setPasswordOtpError('Invalid or expired OTP.'); } };
  const handleToggle2fa = async () => { if (!twoFaForm.password) { toast.error('Please enter your password.'); return; } await toggle2fa({ password: twoFaForm.password, enabled: twoFaForm.enabled }); setShow2faForm(false); setTwoFaForm({ password: '', enabled: false }); };

  return (
    <PageWrapper>
      <div className="mx-auto max-w-2xl">
        <div className="mb-2 text-[10px] font-bold uppercase tracking-widest text-violet-600">Account</div>
        <h1 className="mb-8 text-3xl font-extrabold text-neutral-900 font-space tracking-tight">Profile</h1>

        <div className="mb-6 rounded-2xl border border-neutral-200 bg-white p-6">
          <div className="mb-6 flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-50"><User size={28} className="text-violet-600" /></div>
              <div>
                <h2 className="text-lg font-bold text-neutral-900 font-space">{user.fullName}</h2>
                <p className="text-sm text-neutral-500">{user.email}</p>
                <div className="mt-1.5 flex gap-1.5">{user.roles.map((role) => (<span key={role} className="inline-flex items-center gap-1 rounded-md bg-neutral-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-neutral-600"><Shield size={10} />{role.replace('ROLE_', '')}</span>))}</div>
              </div>
            </div>
            {!isEditing && <Button variant="ghost" size="sm" onClick={() => setIsEditing(true)}><Edit2 size={14} className="mr-1.5" />Edit</Button>}
          </div>

          {isEditing ? (
            <div className="space-y-4 border-t border-neutral-100 pt-5">
              <Input label="Full Name" value={form.fullName} onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))} />
              <Input label="Phone Number" value={form.phoneNumber} onChange={(e) => setForm((f) => ({ ...f, phoneNumber: e.target.value }))} />
              <div className="flex justify-end gap-2">
                <Button variant="ghost" onClick={() => { setIsEditing(false); setForm({ fullName: user.fullName, phoneNumber: user.phoneNumber || '' }); }}><X size={14} className="mr-1" />Cancel</Button>
                <Button variant="secondary" onClick={handleSaveProfile}><Check size={14} className="mr-1" />Save</Button>
              </div>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { icon: Mail, label: 'Email', value: user.email },
                { icon: Phone, label: 'Phone', value: user.phoneNumber || '--' },
                { icon: Shield, label: 'User ID', value: String(user.userId) },
                { icon: Calendar, label: 'Member Since', value: 'Session-based' },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="rounded-xl border border-neutral-200 p-4">
                  <div className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-neutral-400"><Icon size={12} />{label}</div>
                  <p className="text-sm font-semibold text-neutral-900">{value}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mb-6 rounded-2xl border border-neutral-200 bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2"><Smartphone size={18} className="text-neutral-900" /><h3 className="text-base font-bold text-neutral-900 font-space">Two-Factor Auth</h3></div>
            <div className="flex items-center gap-2">
              <span className={['rounded-md px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider', user.twoFactorEnabled ? 'bg-emerald-50 text-emerald-700' : 'bg-neutral-100 text-neutral-500'].join(' ')}>{user.twoFactorEnabled ? 'Enabled' : 'Disabled'}</span>
              {!show2faForm && <Button variant="ghost" size="sm" onClick={() => { setShow2faForm(true); setTwoFaForm({ password: '', enabled: !user.twoFactorEnabled }); }}>{user.twoFactorEnabled ? 'Disable' : 'Enable'}</Button>}
            </div>
          </div>
          {show2faForm ? (
            <div className="space-y-4 border-t border-neutral-100 pt-4">
              <p className="text-sm text-neutral-500">{twoFaForm.enabled ? 'Enable 2FA to add an extra layer of security.' : 'Disabling 2FA removes the extra security layer.'}</p>
              <Input label="Confirm Password" type="password" placeholder="Enter your password" value={twoFaForm.password} onChange={(e) => setTwoFaForm((f) => ({ ...f, password: e.target.value }))} />
              <div className="flex justify-end gap-2"><Button variant="ghost" size="sm" onClick={() => { setShow2faForm(false); setTwoFaForm({ password: '', enabled: false }); }}>Cancel</Button><Button variant="secondary" size="sm" onClick={handleToggle2fa} isLoading={isToggling2fa}>{twoFaForm.enabled ? 'Enable 2FA' : 'Disable 2FA'}</Button></div>
            </div>
          ) : (
            <p className="text-sm text-neutral-500">{user.twoFactorEnabled ? 'Your account is protected with two-factor authentication.' : 'Enable two-factor authentication for extra security.'}</p>
          )}
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2"><Lock size={18} className="text-neutral-900" /><h3 className="text-base font-bold text-neutral-900 font-space">Password</h3></div>
            {!showPasswordForm && <Button variant="ghost" size="sm" onClick={() => setShowPasswordForm(true)}>Change Password</Button>}
          </div>
          {showPasswordForm ? (
            <div className="space-y-4 border-t border-neutral-100 pt-4">
              {passwordStep === 'request' && <div className="py-4 text-center"><p className="mb-4 text-sm text-neutral-500">We'll send an OTP to your email.</p><Button variant="secondary" onClick={handleRequestPasswordOtp} isLoading={isRequestingChangePasswordOtp}>Send OTP</Button></div>}
              {passwordStep === 'verify' && (<><div className="mb-2"><OtpInput value={passwordOtp} onChange={setPasswordOtp} length={6} error={passwordOtpError} /><div className="mt-3 text-center"><button type="button" onClick={handleRequestPasswordOtp} disabled={isRequestingChangePasswordOtp} className="text-sm font-semibold text-violet-600 hover:text-violet-700 disabled:opacity-50">Resend OTP</button></div></div><Input label="New Password" type="password" placeholder="Min 8 characters" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} /><Input label="Confirm New Password" type="password" placeholder="Confirm" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} /><div className="flex justify-end gap-2"><Button variant="ghost" size="sm" onClick={() => { setShowPasswordForm(false); setPasswordStep('request'); setPasswordOtp(''); setNewPassword(''); setConfirmPassword(''); }}>Cancel</Button><Button variant="secondary" size="sm" onClick={handleChangePassword} isLoading={isVerifyingChangePasswordOtp}>Change Password</Button></div></>)}
              {passwordStep === 'success' && <div className="flex flex-col items-center gap-2 py-6"><div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50"><CheckCircle size={28} className="text-emerald-500" /></div><p className="text-sm font-bold text-emerald-600">Password changed successfully!</p></div>}
            </div>
          ) : (
            <p className="text-sm text-neutral-500">Change your password regularly to keep your account secure.</p>
          )}
        </div>
      </div>
    </PageWrapper>
  );
}