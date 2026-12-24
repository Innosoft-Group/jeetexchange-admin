import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate, useLocation } from 'react-router-dom';
import { Loader2, User, Lock } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { useLoginMutation } from '@/store/api/authApi';
import type { AuthTokens, LoginResponse } from '@/store/api/authApi';
import { MfaChallenge } from '@/features/mfa/MfaChallenge';
import { useAppDispatch } from '@/hooks/redux';
import { setToken } from '@/store/slices/authSlice';
import { loginSchema } from '@/utils/validation';
import CustomInput from '@/components/common/CustomInput';
import { showToastMessage } from '@/utils';
import { ErrorBanner } from '@/components/common/ErrorBanner';

export const isAgentRole = (role: string | undefined | null) => {
  if (!role) return false;

  // Means its a agent
  return ['ADMIN', 'MASTER'].includes(role);
};

type LoginFormData = z.infer<typeof loginSchema>;
const agentUrl = import.meta.env.VITE_AGENT_URL;
const adminUrl = import.meta.env.VITE_ADMIN_URL;
const imagekit = import.meta.env.VITE_IMAGEKIT_URL;

type MfaLoginResponse = Exclude<LoginResponse, { accessToken: string }>;
const isMfaLoginResponse = (res: LoginResponse): res is MfaLoginResponse =>
  'mfaRequired' in res || 'mfaSetupRequired' in res;

function Login() {
  const [loginMutation, { isLoading, error }] = useLoginMutation();
  const [refreshKey, setRefreshKey] = useState(0);
  const [customError, setCustomError] = useState<string | null>(null);
  const [mfaMode, setMfaMode] = useState<'setup' | 'verify' | null>(null);
  const [mfaCredentials, setMfaCredentials] = useState<{
    username: string;
    password: string;
    userId: string | number;
    userType: string;
  } | null>(null);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const getLocation = window.location.origin + location.pathname;
  const isAgentPanel = getLocation === agentUrl;
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    mode: 'onChange',
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      const payload = {
        username: data.username,
        password: data.password,
      };
      const res = await loginMutation(payload).unwrap();
      if (res?.accessToken) {
        const allowedUrl = isAgentRole(res?.role.name) ? agentUrl : adminUrl;
        if (!import.meta.env.PROD || getLocation === allowedUrl) {
          dispatch(setToken(res.accessToken));
          navigate('/', { replace: true });

          // if (res?.transactionCode) {
          //   if (res?.role?.name !== 'BANKER') {
          //     localStorage.setItem('transactionCode', res?.transactionCode);
          //     navigate('/transaction-code', { replace: true });
          //   }
          // } else {
          //   navigate('/', { replace: true });
          // }
        } else {
          setCustomError('You are not authorized to access this panel.');
          return;
        }
      }

      if (isMfaLoginResponse(res)) {
        setMfaCredentials({
          username: payload.username,
          password: payload.password,
          userId: res.userId,
          userType: res.userType,
        });
        setMfaMode('mfaSetupRequired' in res ? 'setup' : 'verify');
        return;
      }
    } catch (err: any) {
      const msg = err?.data?.message || 'Login failed';
      setRefreshKey((prev) => prev + 1);

      if (msg.toLowerCase().includes('captcha')) {
        showToastMessage('error', 'Invalid captcha, please try again.');
      } else if (msg.toLowerCase().includes('password')) {
        showToastMessage('error', 'Incorrect password, please try again.');
      } else if (msg.toLowerCase().includes('user')) {
        showToastMessage('error', 'User does not exist.');
      } else {
        showToastMessage('error', msg);
      }
    }
  };

  const finalError = customError || (error as any)?.data?.message || null;

  const completeMfaLogin = (tokens: AuthTokens) => {
    dispatch(setToken(tokens.accessToken));
    navigate('/', { replace: true });
  };

  if (mfaMode && mfaCredentials) {
    return (
      <div className="w-full flex flex-col items-center gap-6">
        <MfaChallenge
          mode={mfaMode}
          username={mfaCredentials.username}
          password={mfaCredentials.password}
          userId={mfaCredentials.userId}
          userType={mfaCredentials.userType}
          onAuthenticated={completeMfaLogin}
          onBack={() => {
            setMfaMode(null);
            setMfaCredentials(null);
          }}
        />
      </div>
    );
  }

  return (
    <div className="relative rounded-[28px] p-[1.5px] bg-gradient-to-br from-[#EAAD07] via-[#FEC733] to-[#2E70E8] bg-[length:200%_200%] animate-gradient-x shadow-[0_30px_70px_-20px_rgba(0,0,0,0.7)]">
      <div className="relative rounded-[27px] overflow-hidden">
        {/* animated top accent bar */}
        <div className="h-1.5 bg-gradient-to-r from-[#EAAD07] via-[#FEC733] to-[#2E70E8] bg-[length:200%_200%] animate-gradient-x" />

        <div className="relative bg-gradient-to-b from-[#0C3A6B] via-[#082A50] to-[#051931] px-8 py-10">
          {/* colorful glow accents inside the card */}
          <div className="pointer-events-none absolute -top-16 -right-16 w-56 h-56 rounded-full bg-[#EAAD07]/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-16 w-56 h-56 rounded-full bg-[#2E70E8]/20 blur-3xl" />

          <div className="relative flex flex-col items-center mb-8">
            {imagekit && (
              <div className="mb-6 animate-float-y drop-shadow-[0_8px_20px_rgba(234,173,7,0.45)]">
                <img src={`${imagekit}/logowin365.png`} alt="Logo" className="w-40" />
              </div>
            )}
            <h2 className="text-[26px] font-bold tracking-tight bg-gradient-to-r from-[#FFD976] via-[#F5A9C9] to-[#8FC1FF] bg-clip-text text-transparent bg-[length:200%_auto] animate-gradient-x">
              Welcome Back
            </h2>
            <p className="text-sm text-white/50 mt-1.5 text-center">
              Sign in to your admin dashboard
            </p>
          </div>

          {finalError && (
            <div className="relative mb-5">
              <ErrorBanner
                type="warning"
                title="Error"
                message={finalError}
                className="bg-red-500/10 border-red-400/30 text-red-200 rounded-xl"
              />
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="relative space-y-5">
            <CustomInput
              name="username"
              control={control}
              label={agentUrl ? 'Username' : 'Email'}
              placeholder={agentUrl ? 'Enter your username' : 'abc@gmail.com'}
              type="text"
              icon={<User className="h-4 w-4 text-[#EAAD07]" />}
              labelClassName="text-white/80 font-medium"
              inputClassName="!h-12 !bg-white !text-[#072C50] placeholder:text-gray-400 rounded-xl border-0 shadow-[0_4px_14px_-4px_rgba(0,0,0,0.35)] focus-visible:ring-2 focus-visible:ring-[#EAAD07] focus-visible:ring-offset-0 transition-shadow"
              errorClassname="text-red-500"
            />

            <CustomInput
              name="password"
              control={control}
              label="Password"
              type="password"
              placeholder="Enter your password"
              icon={<Lock className="h-4 w-4 text-[#2E70E8]" />}
              labelClassName="text-white/80 font-medium"
              inputClassName="!h-12 !bg-white !text-[#072C50] placeholder:text-gray-400 rounded-xl border-0 pr-10 shadow-[0_4px_14px_-4px_rgba(0,0,0,0.35)] focus-visible:ring-2 focus-visible:ring-[#2E70E8] focus-visible:ring-offset-0 transition-shadow"
              errorClassname="text-red-500"
            />

            <Button
              type="submit"
              className="relative w-full !mt-7 text-base tracking-wide overflow-hidden group"
              size="xl"
              disabled={isLoading}
            >
              <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out" />
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              <span className="relative">Login</span>
            </Button>
          </form>

          <p className="relative text-center text-xs text-white/30 mt-7">
            Authorized personnel only · Admin Panel
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
