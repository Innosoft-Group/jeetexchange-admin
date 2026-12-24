import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Loader2, ShieldCheck } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  type AuthTokens,
  useConfirmMfaSetupMutation,
  useSetupMfaMutation,
  useVerifyMfaMutation,
} from '@/store/api/authApi';

type Props = {
  mode: 'setup' | 'verify';
  username: string;
  password: string;
  userId?: string | number;
  userType?: string;
  onAuthenticated: (tokens: AuthTokens) => void;
  onBack: () => void;
};

const getError = (error: unknown) => {
  const value = error as {
    data?: { message?: string | string[] };
    error?: string;
    message?: string;
  };
  const message =
    value?.data?.message ??
    value?.error ??
    value?.message ??
    'Unable to complete MFA. Please try again.';
  return Array.isArray(message) ? message.join(', ') : message;
};

/** Google Authenticator step after password login: first-time setup or code verification. */
export function MfaChallenge({
  mode,
  username,
  password,
  userId,
  userType,
  onAuthenticated,
  onBack,
}: Props) {
  const [token, setToken] = useState('');
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [setupMfa, { isLoading: isSettingUp }] = useSetupMfaMutation();
  const [confirmMfaSetup, { isLoading: isConfirmingSetup }] = useConfirmMfaSetupMutation();
  const [verifyMfa, { isLoading: isVerifying }] = useVerifyMfaMutation();
  const busy = isSettingUp || isConfirmingSetup || isVerifying;
  const setupStarted = useRef(false);

  // Setup mode: fetch the QR code straight away
  useEffect(() => {
    if (mode !== 'setup' || setupStarted.current) return;
    setupStarted.current = true;
    setupMfa({ usernameOrEmail: username, password, status: 'ACTIVE' })
      .unwrap()
      .then((result) => {
        if (!('qrCode' in result)) throw new Error('MFA setup did not return a QR code.');
        setQrCode(result.qrCode);
        setSecret(result.secret);
      })
      .catch((reason) => setError(getError(reason)));
  }, [mode, username, password, setupMfa]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!/^\d{6}$/.test(token)) {
      setError('Enter the six-digit code from Google Authenticator.');
      return;
    }
    try {
      if (mode === 'setup') {
        await confirmMfaSetup({ token }).unwrap();
        setNotice('Google Authenticator has been enabled. Please log in again.');
        return;
      }
      if (userId == null || !userType) {
        setError('Unable to verify MFA. Please log in again.');
        return;
      }
      onAuthenticated(await verifyMfa({ username, userId, userType, token }).unwrap());
    } catch (reason) {
      setError(getError(reason));
    }
  };

  const title = mode === 'setup' ? 'Set up two-factor authentication' : 'Enter verification code';
  const subtitle =
    mode === 'setup'
      ? 'Scan the QR code with Google Authenticator, then enter the six-digit code.'
      : 'Enter the six-digit code from your Google Authenticator app.';
  const showForm = mode === 'verify' || (qrCode && !notice);

  return (
    <div className="space-y-6 w-full px-8 py-10 bg-white text-foreground rounded-2xl shadow-xl">
      <div className="text-center space-y-2">
        <ShieldCheck className="mx-auto h-10 w-10 text-primary" />
        <h1 className="text-2xl font-semibold">{title}</h1>
        <p className="text-sm text-muted-foreground">{subtitle}</p>
      </div>

      {error && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}
      {notice && (
        <p className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-700">{notice}</p>
      )}

      {mode === 'setup' && (
        <div className="space-y-4 text-center">
          {isSettingUp && <Loader2 className="mx-auto h-6 w-6 animate-spin" />}
          {qrCode && !notice && (
            <img
              src={qrCode}
              className="mx-auto h-48 w-48"
              alt="Google Authenticator setup QR code"
            />
          )}
          {secret && !notice && (
            <p className="break-all text-xs text-muted-foreground">
              Manual key: <code>{secret}</code>
            </p>
          )}
        </div>
      )}

      {showForm && (
        <form onSubmit={submit} className="space-y-4">
          <Input
            aria-label="Authenticator code"
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
            maxLength={6}
            value={token}
            onChange={(e) => setToken(e.target.value.replace(/\D/g, ''))}
            placeholder="6-digit authentication code"
            className="border border-zinc-400"
          />
          <Button type="submit" className="w-full" disabled={busy}>
            {(isConfirmingSetup || isVerifying) && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            {mode === 'setup' ? 'Confirm MFA' : 'Verify code'}
          </Button>
        </form>
      )}

      <Button
        type="button"
        variant="ghost"
        className="w-full bg-red-50"
        onClick={onBack}
        disabled={busy}
      >
        Back to login
      </Button>
    </div>
  );
}
