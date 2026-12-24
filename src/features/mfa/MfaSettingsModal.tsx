import { type FormEvent, useState } from 'react';
import { Eye, EyeOff, Loader2, ShieldCheck } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useConfirmMfaSetupMutation, useSetupMfaMutation } from '@/store/api/authApi';
import { showToastMessage } from '@/utils';

type Props = {
  open: boolean;
  action: 'enable' | 'disable';
  defaultUsername?: string | null;
  onOpenChange: (open: boolean) => void;
  onConfigured: () => Promise<void> | void;
  onDisabled: () => void;
};

const getError = (error: unknown) => {
  const value = error as {
    data?: { message?: string | string[] };
    error?: string;
    message?: string;
  };
  const message =
    value?.data?.message ?? value?.error ?? value?.message ?? 'Unable to update MFA settings.';
  return Array.isArray(message) ? message.join(', ') : message;
};

type PasswordInputProps = {
  value: string;
  onChange: (value: string) => void;
};

function PasswordInput({ value, onChange }: PasswordInputProps) {
  const [showPassword, setShowPassword] = useState(false);
  const Icon = showPassword ? EyeOff : Eye;

  return (
    <div className="relative">
      <Input
        aria-label="Password"
        autoComplete="current-password"
        type={showPassword ? 'text' : 'password'}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Password"
        className="border border-zinc-400 pr-10"
      />
      <button
        type="button"
        aria-label={showPassword ? 'Hide password' : 'Show password'}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-800"
        onClick={() => setShowPassword((current) => !current)}
      >
        <Icon className="h-4 w-4" />
      </button>
    </div>
  );
}

function CodeInput({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <Input
      aria-label="Authenticator code"
      inputMode="numeric"
      autoComplete="one-time-code"
      maxLength={6}
      value={value}
      onChange={(event) => onChange(event.target.value.replace(/\D/g, ''))}
      placeholder="6-digit authentication code"
      className="border border-zinc-400"
    />
  );
}

/** Enable / disable Google Authenticator MFA for the logged-in owner. */
export function MfaSettingsModal({
  open,
  action,
  defaultUsername,
  onOpenChange,
  onConfigured,
  onDisabled,
}: Props) {
  const [token, setToken] = useState('');
  const [usernameOrEmail, setUsernameOrEmail] = useState(defaultUsername ?? '');
  const [password, setPassword] = useState('');
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [setupMfa, { isLoading: isSettingUp }] = useSetupMfaMutation();
  const [confirmMfaSetup, { isLoading: isConfirmingSetup }] = useConfirmMfaSetupMutation();
  const busy = isSettingUp || isConfirmingSetup;

  const resetLocalState = () => {
    setToken('');
    setUsernameOrEmail(defaultUsername ?? '');
    setPassword('');
    setQrCode(null);
    setSecret(null);
    setError(null);
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && busy) return;
    if (!nextOpen) resetLocalState();
    onOpenChange(nextOpen);
  };

  const isValidCode = () => {
    if (/^\d{6}$/.test(token)) return true;
    setError('Enter the six-digit code from Google Authenticator.');
    return false;
  };

  const submitSetupCredentials = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!usernameOrEmail.trim() || !password) {
      setError('Enter username and password to continue MFA setup.');
      return;
    }
    try {
      const result = await setupMfa({
        usernameOrEmail: usernameOrEmail.trim(),
        password,
        status: 'ACTIVE',
      }).unwrap();
      if (!('qrCode' in result)) throw new Error('MFA setup did not return a QR code.');
      setQrCode(result.qrCode);
      setSecret(result.secret);
    } catch (reason) {
      setError(getError(reason));
    }
  };

  const confirmSetup = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!isValidCode()) return;
    try {
      await confirmMfaSetup({ token }).unwrap();
      showToastMessage('success', 'MFA enabled successfully. Please log in again.');
      await onConfigured();
    } catch (reason) {
      setError(getError(reason));
    }
  };

  const disable = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!isValidCode()) return;
    try {
      await setupMfa({ status: 'INACTIVE', token }).unwrap();
      showToastMessage('success', 'MFA disabled successfully.');
      resetLocalState();
      onDisabled();
    } catch (reason) {
      setError(getError(reason));
    }
  };

  const title = action === 'enable' ? 'Set up MFA' : 'Disable MFA';
  const description =
    action === 'enable'
      ? 'Link Google Authenticator to protect this account.'
      : 'Enter the code from Google Authenticator to turn MFA off.';

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-md bg-white text-foreground">
        <DialogHeader>
          <ShieldCheck className="mx-auto h-9 w-9 text-primary" />
          <DialogTitle className="text-center">{title}</DialogTitle>
          <DialogDescription className="text-center">{description}</DialogDescription>
        </DialogHeader>

        {error && (
          <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        {action === 'enable' && (
          <form
            onSubmit={qrCode ? confirmSetup : submitSetupCredentials}
            className="space-y-4 text-center"
          >
            {!qrCode && (
              <>
                <Input
                  aria-label="Username or email"
                  autoComplete="username"
                  value={usernameOrEmail}
                  onChange={(event) => setUsernameOrEmail(event.target.value)}
                  placeholder="Username or email"
                  className="border border-zinc-400"
                />
                <PasswordInput value={password} onChange={setPassword} />
                <Button type="submit" className="w-full" disabled={busy}>
                  {isSettingUp && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Continue
                </Button>
              </>
            )}
            {qrCode && (
              <>
                <img src={qrCode} className="mx-auto h-48 w-48" alt="Google MFA setup QR code" />
                {secret && (
                  <p className="break-all text-xs text-muted-foreground">
                    Manual key: <code>{secret}</code>
                  </p>
                )}
                <CodeInput value={token} onChange={setToken} />
                <Button type="submit" className="w-full" disabled={busy}>
                  {isConfirmingSetup && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Enable MFA
                </Button>
              </>
            )}
          </form>
        )}

        {action === 'disable' && (
          <form onSubmit={disable} className="space-y-4">
            <CodeInput value={token} onChange={setToken} />
            <Button type="submit" className="w-full" disabled={busy}>
              {isSettingUp && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Disable MFA
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
