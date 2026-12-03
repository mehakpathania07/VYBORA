import { useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { ListingArtwork } from '../components/ListingArtwork';
import { MagneticButton } from '../components/MouseEffects';
import { useMarketplace } from '../context/MarketplaceContext';
import { CATALOG_LISTINGS } from '../data/mockData';
import { API_CONFIG, formatINR, marketplaceApi } from '../services/api';

type AuthMode = 'login' | 'register' | 'forgot';

function evaluatePasswordStrength(pw: string): {
  score: number;
  label: string;
  barColor: string;
} {
  if (!pw) {
    return { score: 0, label: 'Enter a password', barColor: 'bg-white/15' };
  }
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/\d/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;

  if (score <= 1) {
    return { score: 1, label: 'Weak', barColor: 'bg-[#FF6B8A]' };
  }
  if (score === 2) {
    return { score: 2, label: 'Fair', barColor: 'bg-[#FBBF24]' };
  }
  if (score === 3) {
    return { score: 3, label: 'Good', barColor: 'bg-[#A78BFA]' };
  }
  return { score: 4, label: 'Strong', barColor: 'bg-[#34D399]' };
}

const PARTICLES = [
  { top: '12%', left: '14%', size: 4, delay: 0 },
  { top: '26%', left: '78%', size: 5, delay: 1.2 },
  { top: '62%', left: '18%', size: 3, delay: 0.6 },
  { top: '76%', left: '66%', size: 6, delay: 1.8 },
  { top: '42%', left: '48%', size: 4, delay: 2.1 },
  { top: '86%', left: '34%', size: 3, delay: 0.9 },
];

export function AuthScreen({ initialMode = 'login' }: { initialMode?: AuthMode }) {
  const {
    navigate,
    intendedPath,
    clearIntendedPath,
    setUser,
    addToast,
  } = useMarketplace();
  const shouldReduceMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [mode, setMode] = useState<AuthMode>(initialMode);

  // Login State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Register State
  const [fullName, setFullName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRegConfirm, setShowRegConfirm] = useState(false);

  // Forgot Password State
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotMessage, setForgotMessage] = useState('');

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Mouse parallax for floating showcase
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 110, damping: 24 });
  const springY = useSpring(mouseY, { stiffness: 110, damping: 24 });
  const card1X = useTransform(springX, [-0.5, 0.5], [-16, 16]);
  const card1Y = useTransform(springY, [-0.5, 0.5], [-12, 12]);
  const card2X = useTransform(springX, [-0.5, 0.5], [18, -18]);
  const card2Y = useTransform(springY, [-0.5, 0.5], [14, -14]);
  const orbX = useTransform(springX, [-0.5, 0.5], [-28, 28]);
  const orbY = useTransform(springY, [-0.5, 0.5], [-22, 22]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const passwordStrength = useMemo(
    () => evaluatePasswordStrength(regPassword),
    [regPassword]
  );

  const switchMode = (nextMode: AuthMode) => {
    setErrors({});
    setForgotMessage('');
    setMode(nextMode);
    const targetUrl =
      nextMode === 'login'
        ? '/login'
        : nextMode === 'register'
          ? '/register'
          : '/forgot-password';
    if (window.location.pathname !== targetUrl) {
      window.history.replaceState({}, '', targetUrl);
    }
  };

  const completeAuthentication = (destinationTitle: string) => {
    const target = intendedPath || '/';
    clearIntendedPath();
    addToast({
      title: destinationTitle,
      description: 'Welcome to VYBORA Marketplace.',
      variant: 'success',
    });
    // Delay slightly for smooth visual transition after state update
    setTimeout(() => {
      window.history.replaceState({}, '', target);
      navigate(target);
    }, 80);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (
      !loginEmail.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginEmail.trim())
    ) {
      nextErrors.loginEmail = 'Enter a valid email address.';
    }
    if (loginPassword.length < 6) {
      nextErrors.loginPassword = 'Password must be at least 6 characters.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setLoading(true);
    try {
      const res = await marketplaceApi.login({
        email: loginEmail,
        password: loginPassword,
      });
      setUser(res.data);
      completeAuthentication('Signed in to VYBORA');
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to sign in. Please verify your credentials.';
      setErrors({ loginPassword: msg });
      addToast({
        title: 'Sign in failed',
        description: msg,
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (fullName.trim().length < 2) {
      nextErrors.fullName = 'Enter your full name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(regEmail.trim())) {
      nextErrors.regEmail = 'Enter a valid email address.';
    }
    if (!/^[+\d\s-]{8,16}$/.test(phone.trim())) {
      nextErrors.phone = 'Enter a valid phone number (e.g., +91 98450 12345).';
    }
    if (regPassword.length < 8) {
      nextErrors.regPassword = 'Password must be at least 8 characters.';
    }
    if (confirmPassword !== regPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setLoading(true);
    try {
      const res = await marketplaceApi.register({
        fullName,
        email: regEmail,
        phone,
        password: regPassword,
        passwordConfirmation: confirmPassword,
      });
      setUser(res.data);
      completeAuthentication('Account created');
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to create your account right now.';
      setErrors({ regEmail: msg });
      addToast({
        title: 'Registration failed',
        description: msg,
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(forgotEmail.trim())) {
      setErrors({ forgotEmail: 'Enter a valid email address.' });
      return;
    }
    setErrors({});
    setLoading(true);
    try {
      const res = await marketplaceApi.requestPasswordReset(forgotEmail.trim());
      setForgotMessage(
        res.message || 'Password reset request prepared for your account.'
      );
      addToast({
        title: 'Reset request prepared',
        description: forgotEmail.trim(),
        variant: 'info',
      });
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Could not prepare password reset request.';
      setErrors({ forgotEmail: msg });
      addToast({
        title: 'Reset request failed',
        description: msg,
        variant: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const previewListings = [CATALOG_LISTINGS[0], CATALOG_LISTINGS[4]];

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className="bg-midnight-grid relative flex min-h-screen w-full items-center overflow-hidden bg-gradient-to-br from-[#17152F] via-[#211C45] to-[#100E23] px-4 py-10 text-[#F8F5FF] sm:px-6 lg:px-10"
    >
      {/* Animated Floating Blurred Gradient Orbs */}
      <motion.div
        style={shouldReduceMotion ? undefined : { x: orbX, y: orbY }}
        aria-hidden="true"
        className="animate-orb-float pointer-events-none absolute -left-28 -top-28 h-[460px] w-[460px] rounded-full bg-[#A78BFA]/22 blur-[110px]"
      />
      <motion.div
        style={shouldReduceMotion ? undefined : { x: card2X, y: card2Y }}
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -right-24 h-[440px] w-[440px] rounded-full bg-[#FF6B8A]/18 blur-[110px]"
      />

      {/* Subtle Floating Background Particles */}
      {!shouldReduceMotion &&
        PARTICLES.map((p, idx) => (
          <motion.span
            key={idx}
            aria-hidden="true"
            animate={{ y: [0, -14, 0], opacity: [0.25, 0.7, 0.25] }}
            transition={{
              duration: 5 + idx,
              repeat: Infinity,
              delay: p.delay,
              ease: 'easeInOut',
            }}
            style={{
              top: p.top,
              left: p.left,
              width: p.size,
              height: p.size,
            }}
            className="pointer-events-none absolute rounded-full bg-[#EDE7FF]"
          />
        ))}

      <div className="relative z-20 mx-auto grid w-full max-w-[1260px] items-center gap-12 lg:grid-cols-12 lg:gap-14">
        {/* Left Side: Editorial Brand Statement & Floating Parallax Product Cards */}
        <div className="lg:col-span-6">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="inline-flex items-center gap-3"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#A78BFA] to-[#FF6B8A] font-display text-lg font-bold text-[#17152F] shadow-[0_0_28px_rgba(167,139,250,0.4)]">
              V
            </span>
            <span className="font-display text-2xl font-bold tracking-[-0.04em] text-white">
              VYBORA
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="font-display mt-7 max-w-xl text-balance text-4xl font-bold leading-[1.03] tracking-[-0.03em] text-white sm:text-5xl lg:text-[3.65rem]"
          >
            Your next discovery{' '}
            <span className="bg-gradient-to-r from-[#A78BFA] via-[#EDE7FF] to-[#FF6B8A] bg-clip-text text-transparent">
              starts here.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="mt-5 max-w-lg text-base leading-relaxed text-[#EDE7FF]/75 sm:text-lg"
          >
            A world of unique finds and local connections, all in one place.
          </motion.p>

          {/* Interactive Parallax Showcase Cards (Desktop) */}
          <div className="relative mt-10 hidden h-[330px] lg:block">
            {/* Abstract Cursor-Reactive Frame */}
            <motion.div
              style={shouldReduceMotion ? undefined : { x: orbX, y: orbY }}
              aria-hidden="true"
              className="absolute left-12 top-4 h-56 w-56 rounded-[2rem] border border-[#A78BFA]/25 bg-[#A78BFA]/8 backdrop-blur-sm"
            />
            <motion.div
              style={shouldReduceMotion ? undefined : { x: card2X, y: card2Y }}
              aria-hidden="true"
              className="absolute bottom-4 right-14 h-36 w-36 rounded-full border border-[#FF6B8A]/30 bg-[#FF6B8A]/10"
            />

            {previewListings[0] && (
              <motion.div
                style={shouldReduceMotion ? undefined : { x: card1X, y: card1Y }}
                initial={{ opacity: 0, y: 24, rotate: -2 }}
                animate={{ opacity: 1, y: 0, rotate: -2 }}
                transition={{ duration: 0.6, delay: 0.24 }}
                className="absolute left-0 top-6 z-20 w-[265px] overflow-hidden rounded-3xl border border-white/15 bg-[#221E47]/85 p-3 shadow-[0_24px_54px_rgba(0,0,0,0.45)] backdrop-blur-xl"
              >
                <div className="aspect-[4/3] overflow-hidden rounded-2xl">
                  <ListingArtwork
                    listing={previewListings[0]}
                    className="h-full w-full"
                  />
                </div>
                <div className="mt-3 px-1 pb-1">
                  <p className="text-[11px] font-medium text-[#EDE7FF]/60">
                    {previewListings[0].category} · {previewListings[0].city}
                  </p>
                  <p className="font-display mt-0.5 truncate text-sm font-bold text-white">
                    {previewListings[0].name}
                  </p>
                  <p className="font-mono mt-1 text-sm font-semibold tabular-nums text-[#A78BFA]">
                    {formatINR(previewListings[0].price)}
                  </p>
                </div>
              </motion.div>
            )}

            {previewListings[1] && (
              <motion.div
                style={shouldReduceMotion ? undefined : { x: card2X, y: card2Y }}
                initial={{ opacity: 0, y: 28, rotate: 3 }}
                animate={{ opacity: 1, y: 0, rotate: 3 }}
                transition={{ duration: 0.65, delay: 0.34 }}
                className="absolute bottom-0 right-4 z-30 w-[265px] overflow-hidden rounded-3xl border border-[#A78BFA]/25 bg-[#F8F5FF] p-3 text-[#211D38] shadow-[0_26px_60px_rgba(0,0,0,0.45)]"
              >
                <div className="aspect-[4/3] overflow-hidden rounded-2xl">
                  <ListingArtwork
                    listing={previewListings[1]}
                    className="h-full w-full"
                  />
                </div>
                <div className="mt-3 px-1 pb-1">
                  <p className="text-[11px] font-medium text-[#211D38]/60">
                    {previewListings[1].category} · {previewListings[1].area}
                  </p>
                  <p className="font-display mt-0.5 truncate text-sm font-bold text-[#17152F]">
                    {previewListings[1].name}
                  </p>
                  <p className="font-mono mt-1 text-sm font-semibold tabular-nums text-[#FF6B8A]">
                    {formatINR(previewListings[1].price)}
                    <span className="ml-1 font-sans text-[11px] font-normal text-[#211D38]/60">
                      {previewListings[1].priceUnit}
                    </span>
                  </p>
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {/* Right Side: Glass-Surface Authentication Card */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6"
        >
          <div className="mx-auto w-full max-w-[490px] overflow-hidden rounded-[2rem] border border-white/15 bg-[#201C42]/78 p-6 shadow-[0_30px_80px_rgba(0,0,0,0.5)] backdrop-blur-2xl sm:p-9">
            {/* Mode Switcher Tabs (Login / Sign Up) */}
            {mode !== 'forgot' && (
              <div className="mb-7 grid grid-cols-2 rounded-2xl bg-[#17152F]/80 p-1.5 ring-1 ring-white/10">
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className={`relative rounded-xl py-2.5 text-sm font-semibold transition-colors ${
                    mode === 'login'
                      ? 'text-[#17152F]'
                      : 'text-[#EDE7FF]/70 hover:text-white'
                  }`}
                >
                  {mode === 'login' && (
                    <motion.span
                      layoutId="auth-mode-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#A78BFA] to-[#C4B5FD]"
                    />
                  )}
                  <span className="relative z-10">Sign In</span>
                </button>

                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  className={`relative rounded-xl py-2.5 text-sm font-semibold transition-colors ${
                    mode === 'register'
                      ? 'text-[#17152F]'
                      : 'text-[#EDE7FF]/70 hover:text-white'
                  }`}
                >
                  {mode === 'register' && (
                    <motion.span
                      layoutId="auth-mode-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#A78BFA] to-[#C4B5FD]"
                    />
                  )}
                  <span className="relative z-10">Create Account</span>
                </button>
              </div>
            )}

            <AnimatePresence mode="wait">
              {mode === 'login' && (
                <motion.form
                  key="login-form"
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 16 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  onSubmit={handleLoginSubmit}
                  className="space-y-4"
                >
                  <div>
                    <h2 className="font-display text-2xl font-bold text-white">
                      Sign in to VYBORA
                    </h2>
                    <p className="mt-1 text-sm text-[#EDE7FF]/70">
                      {intendedPath
                        ? 'Log in to access the requested marketplace page.'
                        : 'Enter your details to enter the marketplace.'}
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="auth-login-email"
                      className="mb-1.5 block text-xs font-semibold text-[#EDE7FF]"
                    >
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A78BFA]" />
                      <input
                        id="auth-login-email"
                        type="email"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="h-12 w-full rounded-xl border border-white/15 bg-[#17152F]/75 pl-10 pr-4 text-sm text-white placeholder:text-[#EDE7FF]/40 focus:border-[#A78BFA] focus:bg-[#17152F] focus:outline-none"
                      />
                    </div>
                    {errors.loginEmail && (
                      <p className="mt-1.5 text-xs font-medium text-[#FF6B8A]">
                        {errors.loginEmail}
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label
                        htmlFor="auth-login-password"
                        className="block text-xs font-semibold text-[#EDE7FF]"
                      >
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => switchMode('forgot')}
                        className="text-xs font-medium text-[#A78BFA] transition-colors hover:text-[#FF6B8A]"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A78BFA]" />
                      <input
                        id="auth-login-password"
                        type={showLoginPassword ? 'text' : 'password'}
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="h-12 w-full rounded-xl border border-white/15 bg-[#17152F]/75 pl-10 pr-11 text-sm text-white placeholder:text-[#EDE7FF]/40 focus:border-[#A78BFA] focus:bg-[#17152F] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPassword((v) => !v)}
                        aria-label={
                          showLoginPassword ? 'Hide password' : 'Show password'
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#EDE7FF]/60 hover:text-white"
                      >
                        {showLoginPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                    {errors.loginPassword && (
                      <p className="mt-1.5 text-xs font-medium text-[#FF6B8A]">
                        {errors.loginPassword}
                      </p>
                    )}
                  </div>

                  <MagneticButton
                    type="submit"
                    disabled={loading}
                    className="mt-2 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#A78BFA] to-[#FF6B8A] text-sm font-bold text-[#17152F] shadow-[0_12px_32px_rgba(167,139,250,0.35)] transition-opacity hover:opacity-95 disabled:opacity-70"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Signing in...</span>
                      </>
                    ) : (
                      <>
                        <span>Enter Marketplace</span>
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </MagneticButton>
                </motion.form>
              )}

              {mode === 'register' && (
                <motion.form
                  key="register-form"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  onSubmit={handleRegisterSubmit}
                  className="space-y-3.5"
                >
                  <div>
                    <h2 className="font-display text-2xl font-bold text-white">
                      Create your account
                    </h2>
                    <p className="mt-1 text-sm text-[#EDE7FF]/70">
                      Join VYBORA to browse, save favorites, and post ads.
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="auth-reg-name"
                      className="mb-1 block text-xs font-semibold text-[#EDE7FF]"
                    >
                      Full Name *
                    </label>
                    <div className="relative">
                      <UserIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A78BFA]" />
                      <input
                        id="auth-reg-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Ananya Krishnan"
                        className="h-11 w-full rounded-xl border border-white/15 bg-[#17152F]/75 pl-10 pr-4 text-sm text-white placeholder:text-[#EDE7FF]/40 focus:border-[#A78BFA] focus:bg-[#17152F] focus:outline-none"
                      />
                    </div>
                    {errors.fullName && (
                      <p className="mt-1 text-xs font-medium text-[#FF6B8A]">
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div className="grid gap-3.5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="auth-reg-email"
                        className="mb-1 block text-xs font-semibold text-[#EDE7FF]"
                      >
                        Email Address *
                      </label>
                      <div className="relative">
                        <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A78BFA]" />
                        <input
                          id="auth-reg-email"
                          type="email"
                          value={regEmail}
                          onChange={(e) => setRegEmail(e.target.value)}
                          placeholder="ananya@example.com"
                          className="h-11 w-full rounded-xl border border-white/15 bg-[#17152F]/75 pl-10 pr-3 text-sm text-white placeholder:text-[#EDE7FF]/40 focus:border-[#A78BFA] focus:bg-[#17152F] focus:outline-none"
                        />
                      </div>
                      {errors.regEmail && (
                        <p className="mt-1 text-xs font-medium text-[#FF6B8A]">
                          {errors.regEmail}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="auth-reg-phone"
                        className="mb-1 block text-xs font-semibold text-[#EDE7FF]"
                      >
                        Phone Number *
                      </label>
                      <div className="relative">
                        <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A78BFA]" />
                        <input
                          id="auth-reg-phone"
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+91 98450 12345"
                          className="h-11 w-full rounded-xl border border-white/15 bg-[#17152F]/75 pl-10 pr-3 text-sm text-white placeholder:text-[#EDE7FF]/40 focus:border-[#A78BFA] focus:bg-[#17152F] focus:outline-none"
                        />
                      </div>
                      {errors.phone && (
                        <p className="mt-1 text-xs font-medium text-[#FF6B8A]">
                          {errors.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="auth-reg-password"
                      className="mb-1 block text-xs font-semibold text-[#EDE7FF]"
                    >
                      Password *
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A78BFA]" />
                      <input
                        id="auth-reg-password"
                        type={showRegPassword ? 'text' : 'password'}
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="Minimum 8 characters"
                        className="h-11 w-full rounded-xl border border-white/15 bg-[#17152F]/75 pl-10 pr-10 text-sm text-white placeholder:text-[#EDE7FF]/40 focus:border-[#A78BFA] focus:bg-[#17152F] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegPassword((v) => !v)}
                        aria-label={
                          showRegPassword ? 'Hide password' : 'Show password'
                        }
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#EDE7FF]/60 hover:text-white"
                      >
                        {showRegPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>

                    {/* Password Strength Indicator */}
                    <div className="mt-2">
                      <div className="grid grid-cols-4 gap-1.5">
                        {[1, 2, 3, 4].map((level) => (
                          <div
                            key={level}
                            className={`h-1.5 rounded-full transition-colors duration-300 ${
                              passwordStrength.score >= level
                                ? passwordStrength.barColor
                                : 'bg-white/12'
                            }`}
                          />
                        ))}
                      </div>
                      <p className="mt-1 text-[11px] font-medium text-[#EDE7FF]/70">
                        Strength: {passwordStrength.label}
                      </p>
                    </div>
                    {errors.regPassword && (
                      <p className="mt-1 text-xs font-medium text-[#FF6B8A]">
                        {errors.regPassword}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="auth-reg-confirm"
                      className="mb-1 block text-xs font-semibold text-[#EDE7FF]"
                    >
                      Confirm Password *
                    </label>
                    <div className="relative">
                      <ShieldCheck className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A78BFA]" />
                      <input
                        id="auth-reg-confirm"
                        type={showRegConfirm ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter password"
                        className="h-11 w-full rounded-xl border border-white/15 bg-[#17152F]/75 pl-10 pr-10 text-sm text-white placeholder:text-[#EDE7FF]/40 focus:border-[#A78BFA] focus:bg-[#17152F] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegConfirm((v) => !v)}
                        aria-label={
                          showRegConfirm ? 'Hide password' : 'Show password'
                        }
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#EDE7FF]/60 hover:text-white"
                      >
                        {showRegConfirm ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                    {errors.confirmPassword && (
                      <p className="mt-1 text-xs font-medium text-[#FF6B8A]">
                        {errors.confirmPassword}
                      </p>
                    )}
                  </div>

                  <MagneticButton
                    type="submit"
                    disabled={loading}
                    className="mt-2 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#A78BFA] to-[#FF6B8A] text-sm font-bold text-[#17152F] shadow-[0_12px_32px_rgba(167,139,250,0.35)] transition-opacity hover:opacity-95 disabled:opacity-70"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Creating account...</span>
                      </>
                    ) : (
                      <>
                        <span>Create Account & Enter</span>
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </MagneticButton>
                </motion.form>
              )}

              {mode === 'forgot' && (
                <motion.form
                  key="forgot-form"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  onSubmit={handleForgotSubmit}
                  className="space-y-4"
                >
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A78BFA] hover:text-white"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Back to Sign In</span>
                  </button>

                  <div>
                    <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#A78BFA]/20 text-[#A78BFA]">
                      <KeyRound className="h-5 w-5" />
                    </div>
                    <h2 className="font-display text-2xl font-bold text-white">
                      Reset Password
                    </h2>
                    <p className="mt-1 text-sm text-[#EDE7FF]/70">
                      Enter the email associated with your VYBORA account.
                    </p>
                  </div>

                  {forgotMessage && (
                    <div className="flex items-start gap-2.5 rounded-xl border border-[#A78BFA]/35 bg-[#A78BFA]/15 p-3.5 text-xs leading-relaxed text-[#EDE7FF]">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#A78BFA]" />
                      <span>{forgotMessage}</span>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="auth-forgot-email"
                      className="mb-1.5 block text-xs font-semibold text-[#EDE7FF]"
                    >
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A78BFA]" />
                      <input
                        id="auth-forgot-email"
                        type="email"
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="h-12 w-full rounded-xl border border-white/15 bg-[#17152F]/75 pl-10 pr-4 text-sm text-white placeholder:text-[#EDE7FF]/40 focus:border-[#A78BFA] focus:bg-[#17152F] focus:outline-none"
                      />
                    </div>
                    {errors.forgotEmail && (
                      <p className="mt-1.5 text-xs font-medium text-[#FF6B8A]">
                        {errors.forgotEmail}
                      </p>
                    )}
                  </div>

                  <MagneticButton
                    type="submit"
                    disabled={loading}
                    className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#A78BFA] to-[#FF6B8A] text-sm font-bold text-[#17152F]"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Preparing reset...</span>
                      </>
                    ) : (
                      <>
                        <span>Request Password Reset</span>
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </MagneticButton>
                </motion.form>
              )}
            </AnimatePresence>

            <div className="mt-6 border-t border-white/10 pt-4 text-center text-[11px] leading-relaxed text-[#EDE7FF]/55">
              {API_CONFIG.isLaravelConnected
                ? 'Connected to Laravel Sanctum API.'
                : 'Frontend authentication interface ready for Laravel Sanctum & MySQL integration. Local browser session is active while backend is disconnected.'}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
