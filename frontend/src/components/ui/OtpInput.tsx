import { useState, useEffect, useRef } from 'react';
import { CheckCircle } from 'lucide-react';
import { Button } from '../common/Button';

interface OtpInputProps { value: string; onChange: (otp: string) => void; onSubmit?: () => void; onResend?: () => void; isLoading?: boolean; resendCooldown?: number; expirySeconds?: number; error?: string; success?: boolean; length?: number; }

export function OtpInput({ value, onChange, onSubmit, onResend, isLoading = false, resendCooldown = 30, expirySeconds = 300, error, success = false, length = 6 }: OtpInputProps) {
  const [cooldown, setCooldown] = useState(0);
  const [timeLeft, setTimeLeft] = useState(expirySeconds);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => { setCooldown(resendCooldown); }, [resendCooldown]);
  useEffect(() => { if (cooldown <= 0) return; const t = setInterval(() => setCooldown((c) => c - 1), 1000); return () => clearInterval(t); }, [cooldown]);
  useEffect(() => { if (timeLeft <= 0) return; const t = setInterval(() => setTimeLeft((s) => s - 1), 1000); return () => clearInterval(t); }, [timeLeft]);

  const handleChange = (index: number, char: string) => { if (!/^\d?$/.test(char)) return; const next = value.split(''); next[index] = char; onChange(next.join('').slice(0, length)); if (char && index < length - 1) inputRefs.current[index + 1]?.focus(); };
  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => { if (e.key === 'Backspace' && !value[index] && index > 0) inputRefs.current[index - 1]?.focus(); if (e.key === 'Enter' && value.length === length && onSubmit) onSubmit(); };
  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => { e.preventDefault(); const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length); onChange(text); inputRefs.current[Math.min(text.length, length - 1)]?.focus(); };
  const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;

  if (success) return <div className="flex flex-col items-center gap-2 py-4"><div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50"><CheckCircle size={28} className="text-emerald-500" /></div><p className="text-sm font-bold text-emerald-600">Verified</p></div>;

  return (
    <div className="space-y-4">
      <div className="flex justify-center gap-3">
        {Array.from({ length }).map((_, i) => (
          <input key={i} ref={(el) => { inputRefs.current[i] = el; }} type="text" inputMode="numeric" maxLength={1} value={value[i] || ''} onChange={(e) => handleChange(i, e.target.value)} onKeyDown={(e) => handleKeyDown(i, e)} onPaste={handlePaste}
            className={['h-14 w-14 rounded-xl border-2 bg-neutral-50 text-center text-xl font-bold text-neutral-900 outline-none transition-all', error ? 'border-red-300 focus:border-red-400 focus:ring-2 focus:ring-red-50' : 'border-neutral-200 focus:border-violet-400 focus:ring-2 focus:ring-violet-50'].join(' ')} />
        ))}
      </div>
      {error && <p className="text-center text-sm font-medium text-red-500">{error}</p>}
      {onResend && (
        <div className="flex items-center justify-between text-sm text-neutral-400">
          <span>Expires in <span className="font-bold text-neutral-900">{formatTime(timeLeft)}</span></span>
          <button type="button" onClick={() => { setCooldown(resendCooldown); setTimeLeft(expirySeconds); onResend(); }} disabled={cooldown > 0} className={['font-semibold transition-colors', cooldown > 0 ? 'cursor-not-allowed text-neutral-300' : 'text-violet-600 hover:text-violet-700'].join(' ')}>Resend{cooldown > 0 ? ` (${cooldown}s)` : ''}</button>
        </div>
      )}
      {onSubmit && <Button type="button" variant="secondary" className="w-full" onClick={onSubmit} isLoading={isLoading} disabled={value.length !== length || timeLeft <= 0}>Verify Code</Button>}
    </div>
  );
}