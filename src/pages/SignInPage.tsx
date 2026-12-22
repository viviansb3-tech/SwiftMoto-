import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CarComfortTier, Gender, Role } from '../types';
import { sendPassengerEmail } from '../utils/resendClient';
import { validateSouthAfricanId } from '../utils/saId';
import { ArrowUpRight, ShieldCheck, User, Car, Sparkles, Tag, Lock, Mail, IdCard } from 'lucide-react';

const AVATAR_PRESETS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
];

export const SignInPage: React.FC = () => {
  const {
    setupPassengerProfile,
    setupDriverProfile,
    loginUser,
    registerUser,
    loginWithGoogle,
    completeMfaVerification,
    setCurrentTab,
    showToast,
  } = useApp();

  const [mode, setMode] = useState<'signin' | 'passenger' | 'driver'>('signin');

  // Sign-In State (no pre-filled fake credentials)
  const [loginRole, setLoginRole] = useState<Role>('customer');
  const [loginSaId, setLoginSaId] = useState('');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // MFA Modal State
  const [showMfaModal, setShowMfaModal] = useState(false);
  const [mfaCode, setMfaCode] = useState('');
  const [expectedOtp, setExpectedOtp] = useState('');
  const [pendingTargetTab, setPendingTargetTab] = useState('portal-driver');

  // Passenger Setup State
  const [paxName, setPaxName] = useState('');
  const [paxSaId, setPaxSaId] = useState('');
  const [paxEmail, setPaxEmail] = useState('');
  const [paxPassword, setPaxPassword] = useState('');
  const [paxPhone, setPaxPhone] = useState('');
  const [paxAvatar, setPaxAvatar] = useState(AVATAR_PRESETS[1]);
  const [paxPromo, setPaxPromo] = useState('');

  // Driver Setup State
  const [drvName, setDrvName] = useState('');
  const [drvSaId, setDrvSaId] = useState('');
  const [drvEmail, setDrvEmail] = useState('');
  const [drvPassword, setDrvPassword] = useState('');
  const [drvPhone, setDrvPhone] = useState('');
  const [drvAvatar, setDrvAvatar] = useState(AVATAR_PRESETS[0]);
  const [carModel, setCarModel] = useState('');
  const [plateNumber, setPlateNumber] = useState('');
  const [comfortTier, setComfortTier] = useState<CarComfortTier>('comfort');
  const [womenOnlyMode, setWomenOnlyMode] = useState<boolean>(false);
  const [drvPromo, setDrvPromo] = useState('');

  const loginSaCheck = loginSaId ? validateSouthAfricanId(loginSaId) : null;
  const paxSaCheck = paxSaId ? validateSouthAfricanId(paxSaId) : null;
  const drvSaCheck = drvSaId ? validateSouthAfricanId(drvSaId) : null;

  const triggerMfaChallenge = async (email: string, name: string, targetTab: string) => {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setExpectedOtp(code);
    setPendingTargetTab(targetTab);
    setShowMfaModal(true);

    const res = await sendPassengerEmail({
      to: email,
      type: 'otp',
      trackingNumber: 'AUTH-MFA',
      recipientName: name,
      otpCode: code,
    });

    if (res.ok) {
      showToast(`MFA verification OTP sent via Resend to ${email}.`, 'info', {
        title: 'SwiftMoto Resend OTP',
      });
    } else {
      showToast(
        `Email server unconfigured locally. Your verification OTP is ${code}.`,
        'warning',
        { title: 'SwiftMoto OTP' }
      );
    }
  };

  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await loginUser({
      email: loginEmail,
      password: loginPassword,
      saIdNumber: loginSaId,
      role: loginRole,
    });
    if (!res.ok) return;

    const targetTab =
      loginRole === 'driver'
        ? 'portal-driver'
        : loginRole === 'management'
          ? 'portal-management'
          : 'portal-customer';

    if (res.requiresMfa) {
      await triggerMfaChallenge(loginEmail, loginEmail.split('@')[0], targetTab);
      return;
    }

    setCurrentTab(targetTab);
    showToast(`Signed in as ${loginRole.toUpperCase()}.`, 'success', { title: 'SwiftMoto Auth' });
  };

  const handleGoogleSignIn = async () => {
    const res = await loginWithGoogle({ saIdNumber: loginSaId, role: loginRole });
    if (!res.ok) return;

    const targetTab =
      loginRole === 'driver'
        ? 'portal-driver'
        : loginRole === 'management'
          ? 'portal-management'
          : 'portal-customer';

    if (res.requiresMfa) {
      await triggerMfaChallenge(loginEmail || 'your Google email', 'Google User', targetTab);
      return;
    }
    setCurrentTab(targetTab);
    showToast('Signed in with Google.', 'success', { title: 'SwiftMoto Auth' });
  };

  const handleVerifyMfa = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expectedOtp || mfaCode.trim() !== expectedOtp) {
      showToast('Incorrect 6-digit OTP code.', 'error', { title: 'SwiftMoto Auth' });
      return;
    }
    completeMfaVerification();
    setShowMfaModal(false);
    setMfaCode('');
    setCurrentTab(pendingTargetTab);
  };

  const handlePassengerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paxSaCheck?.valid || !paxSaCheck.gender) {
      showToast(paxSaCheck?.error || 'Valid 13-digit South African ID required.', 'error');
      return;
    }

    const authRes = await registerUser({
      email: paxEmail,
      password: paxPassword,
      displayName: paxName,
      phone: paxPhone,
      saIdNumber: paxSaId,
      role: 'customer',
    });
    if (!authRes.ok) return;

    setupPassengerProfile({
      name: paxName,
      email: paxEmail,
      phone: paxPhone,
      gender: paxSaCheck.gender as Gender,
      avatar: paxAvatar,
      referralCodeInput: paxPromo,
    });
    setCurrentTab('portal-customer');
  };

  const handleDriverSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!drvSaCheck?.valid || !drvSaCheck.gender) {
      showToast(drvSaCheck?.error || 'Valid 13-digit South African ID required.', 'error');
      return;
    }

    const authRes = await registerUser({
      email: drvEmail,
      password: drvPassword,
      displayName: drvName,
      phone: drvPhone,
      saIdNumber: drvSaId,
      role: 'driver',
    });
    if (!authRes.ok) return;

    setupDriverProfile({
      name: drvName,
      email: drvEmail,
      phone: drvPhone,
      gender: drvSaCheck.gender as Gender,
      avatar: drvAvatar,
      carModel,
      plateNumber,
      comfortTier,
      womenOnlyMode: drvSaCheck.gender === 'female' ? womenOnlyMode : false,
      referralCodeInput: drvPromo,
    });
    await triggerMfaChallenge(drvEmail, drvName, 'portal-driver');
  };

  return (
    <div className="max-w-3xl mx-auto px-6 sm:px-10 py-10 space-y-8">
      <div className="text-center space-y-2">
        <div className="eyebrow-label justify-center">SA ID VERIFIED AUTHENTICATION</div>
        <h1 className="text-3xl sm:text-4xl font-matter font-semibold text-black tracking-tight">
          SwiftMoto Taxi Sign In &amp; Setup
        </h1>
        <p className="text-xs font-matter text-zinc-600">
          Every account is verified and bound to a 13-digit South African ID to block scammers permanently.
        </p>
      </div>

      {/* Mode Switch */}
      <div className="grid grid-cols-3 gap-2.5 max-w-xl mx-auto">
        {[
          { id: 'signin', label: 'Sign In', icon: Lock },
          { id: 'passenger', label: 'Passenger Setup', icon: User },
          { id: 'driver', label: 'Driver Setup', icon: Car },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id as any)}
              className={`min-h-[48px] p-3 rounded-xl border text-xs font-matter font-medium uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors ${
                active
                  ? 'bg-black border-black text-white'
                  : 'bg-white border-zinc-300 text-zinc-700 hover:border-black'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {mode === 'signin' && (
        <form onSubmit={handleSignInSubmit} className="card-kelp max-w-lg mx-auto space-y-5 swift-fade-scale">
          <div className="grid grid-cols-3 gap-2">
            {[
              { role: 'customer' as Role, label: 'Passenger' },
              { role: 'driver' as Role, label: 'Driver' },
              { role: 'management' as Role, label: 'Dispatch' },
            ].map((item) => (
              <button
                key={item.role}
                type="button"
                onClick={() => setLoginRole(item.role)}
                className={`py-2.5 px-2 rounded-lg border text-xs font-mono uppercase transition-colors ${
                  loginRole === item.role
                    ? 'bg-black border-black text-white'
                    : 'bg-white border-zinc-300 text-zinc-700'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-matter font-medium text-black mb-1">
              <IdCard className="w-4 h-4 text-green-600" /> 13-Digit South African ID Number
            </label>
            <input
              type="text"
              required
              maxLength={13}
              value={loginSaId}
              onChange={(e) => setLoginSaId(e.target.value.replace(/\D/g, ''))}
              placeholder="e.g. 9501015009087"
              className="w-full px-3.5 py-2.5 border rounded-lg text-xs font-mono"
            />
            {loginSaCheck && (
              <div className={`text-[11px] font-mono mt-1 ${loginSaCheck.valid ? 'text-green-700' : 'text-rose-600'}`}>
                {loginSaCheck.valid
                  ? `✓ Verified SA ID • ${loginSaCheck.gender?.toUpperCase()} • Age ${loginSaCheck.age}`
                  : loginSaCheck.error}
              </div>
            )}
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-matter font-medium text-black mb-1">
              <Mail className="w-4 h-4" /> Email Address
            </label>
            <input
              type="email"
              required
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 border rounded-lg text-xs"
            />
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-matter font-medium text-black mb-1">
              <Lock className="w-4 h-4" /> Password
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              className="w-full px-3.5 py-2.5 border rounded-lg text-xs"
            />
          </div>

          <button type="submit" className="w-full btn-aurora">
            <span>Sign In with Firebase</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            className="w-full btn-kelp justify-center text-xs"
          >
            Continue with Google (SA ID Required)
          </button>
        </form>
      )}

      {mode === 'passenger' && (
        <form onSubmit={handlePassengerSubmit} className="card-kelp space-y-5 swift-fade-scale">
          <div className="border-b border-zinc-200 pb-3">
            <h2 className="font-matter font-semibold text-lg text-black">Automated Passenger Setup</h2>
            <p className="text-xs font-matter text-zinc-600">
              Verified against your South African ID. Gender is automatically derived from your SA ID.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-matter font-medium text-black mb-1">Full Name</label>
              <input
                type="text"
                required
                value={paxName}
                onChange={(e) => setPaxName(e.target.value)}
                placeholder="Full legal name"
                className="w-full px-3.5 py-2.5 border rounded-lg text-xs"
              />
            </div>
            <div>
              <label className="flex items-center gap-1.5 text-xs font-matter font-medium text-black mb-1">
                <IdCard className="w-3.5 h-3.5 text-green-600" /> 13-Digit South African ID
              </label>
              <input
                type="text"
                required
                maxLength={13}
                value={paxSaId}
                onChange={(e) => setPaxSaId(e.target.value.replace(/\D/g, ''))}
                placeholder="13-digit SA ID"
                className="w-full px-3.5 py-2.5 border rounded-lg text-xs font-mono"
              />
              {paxSaCheck && (
                <div className={`text-[11px] font-mono mt-1 ${paxSaCheck.valid ? 'text-green-700' : 'text-rose-600'}`}>
                  {paxSaCheck.valid
                    ? `✓ Verified • ${paxSaCheck.gender?.toUpperCase()} • ${paxSaCheck.citizenship}`
                    : paxSaCheck.error}
                </div>
              )}
            </div>
            <div>
              <label className="block text-xs font-matter font-medium text-black mb-1">Email (For Resend OTPs)</label>
              <input
                type="email"
                required
                value={paxEmail}
                onChange={(e) => setPaxEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 border rounded-lg text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-matter font-medium text-black mb-1">Password (Min 8 chars)</label>
              <input
                type="password"
                required
                minLength={8}
                value={paxPassword}
                onChange={(e) => setPaxPassword(e.target.value)}
                placeholder="Create password"
                className="w-full px-3.5 py-2.5 border rounded-lg text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-matter font-medium text-black mb-1">Mobile Number</label>
              <input
                type="tel"
                required
                value={paxPhone}
                onChange={(e) => setPaxPhone(e.target.value)}
                placeholder="+27 ..."
                className="w-full px-3.5 py-2.5 border rounded-lg text-xs"
              />
            </div>
            <div>
              <label className="flex items-center gap-1.5 text-xs font-matter font-medium text-black mb-1">
                <Tag className="w-3.5 h-3.5 text-green-600" />
                <span>Referral Promotion Code (Optional)</span>
              </label>
              <input
                type="text"
                value={paxPromo}
                onChange={(e) => setPaxPromo(e.target.value)}
                placeholder="Optional promo code"
                className="w-full px-3.5 py-2.5 border rounded-lg text-xs font-mono"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-matter font-medium text-black">Passenger Face Photo (Visible to Drivers)</label>
            <div className="flex items-center gap-3">
              {AVATAR_PRESETS.map((url, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setPaxAvatar(url)}
                  className={`w-12 h-12 rounded-xl overflow-hidden border-2 transition-all ${
                    paxAvatar === url ? 'border-green-600 scale-105' : 'border-zinc-300 opacity-70'
                  }`}
                >
                  <img src={url} alt={`Passenger avatar ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          <button type="submit" className="w-full btn-aurora">
            <span>Verify SA ID &amp; Create Passenger Account</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </form>
      )}

      {mode === 'driver' && (
        <form onSubmit={handleDriverSubmit} className="card-kelp space-y-5 swift-fade-scale">
          <div className="border-b border-zinc-200 pb-3">
            <h2 className="font-matter font-semibold text-lg text-black">Automated Driver Setup</h2>
            <p className="text-xs font-matter text-zinc-600">
              Verified via 13-digit South African ID, Firebase Auth, and MFA OTP.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-matter font-medium text-black mb-1">Full Name</label>
              <input
                type="text"
                required
                value={drvName}
                onChange={(e) => setDrvName(e.target.value)}
                placeholder="Full legal name"
                className="w-full px-3.5 py-2.5 border rounded-lg text-xs"
              />
            </div>
            <div>
              <label className="flex items-center gap-1.5 text-xs font-matter font-medium text-black mb-1">
                <IdCard className="w-3.5 h-3.5 text-green-600" /> 13-Digit South African ID
              </label>
              <input
                type="text"
                required
                maxLength={13}
                value={drvSaId}
                onChange={(e) => setDrvSaId(e.target.value.replace(/\D/g, ''))}
                placeholder="13-digit SA ID"
                className="w-full px-3.5 py-2.5 border rounded-lg text-xs font-mono"
              />
              {drvSaCheck && (
                <div className={`text-[11px] font-mono mt-1 ${drvSaCheck.valid ? 'text-green-700' : 'text-rose-600'}`}>
                  {drvSaCheck.valid
                    ? `✓ Verified • ${drvSaCheck.gender?.toUpperCase()} • ${drvSaCheck.citizenship}`
                    : drvSaCheck.error}
                </div>
              )}
            </div>
            <div>
              <label className="block text-xs font-matter font-medium text-black mb-1">Email</label>
              <input
                type="email"
                required
                value={drvEmail}
                onChange={(e) => setDrvEmail(e.target.value)}
                placeholder="driver@example.com"
                className="w-full px-3.5 py-2.5 border rounded-lg text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-matter font-medium text-black mb-1">Password (Min 8 chars)</label>
              <input
                type="password"
                required
                minLength={8}
                value={drvPassword}
                onChange={(e) => setDrvPassword(e.target.value)}
                placeholder="Create password"
                className="w-full px-3.5 py-2.5 border rounded-lg text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-matter font-medium text-black mb-1">Mobile Number</label>
              <input
                type="tel"
                required
                value={drvPhone}
                onChange={(e) => setDrvPhone(e.target.value)}
                placeholder="+27 ..."
                className="w-full px-3.5 py-2.5 border rounded-lg text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-matter font-medium text-black mb-1">Car Make &amp; Model</label>
              <input
                type="text"
                required
                value={carModel}
                onChange={(e) => setCarModel(e.target.value)}
                placeholder="e.g. Toyota Corolla Cross"
                className="w-full px-3.5 py-2.5 border rounded-lg text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-matter font-medium text-black mb-1">Number Plate</label>
              <input
                type="text"
                required
                value={plateNumber}
                onChange={(e) => setPlateNumber(e.target.value)}
                placeholder="FS 000-000"
                className="w-full px-3.5 py-2.5 border rounded-lg text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-matter font-medium text-black mb-1">Referral Code (Optional)</label>
              <input
                type="text"
                value={drvPromo}
                onChange={(e) => setDrvPromo(e.target.value)}
                placeholder="Optional referral code"
                className="w-full px-3.5 py-2.5 border rounded-lg text-xs font-mono"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-matter font-medium text-black">Driver Face Photo</label>
            <div className="flex items-center gap-3">
              {AVATAR_PRESETS.map((url, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setDrvAvatar(url)}
                  className={`w-12 h-12 rounded-xl overflow-hidden border-2 transition-all ${
                    drvAvatar === url ? 'border-green-600 scale-105' : 'border-zinc-300 opacity-70'
                  }`}
                >
                  <img src={url} alt={`Driver avatar ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-1.5 text-xs font-matter font-medium text-black">
              <Sparkles className="w-3.5 h-3.5 text-green-600" />
              <span>Car Comfort Tier</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {[
                { id: 'standard', title: 'Standard', desc: '1.0x Base Fare' },
                { id: 'comfort', title: 'Comfort AC', desc: '1.35x Fare' },
                { id: 'top_rated', title: 'Top-Rated Exec', desc: '1.75x Fare' },
              ].map((tier) => (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => setComfortTier(tier.id as CarComfortTier)}
                  className={`p-3 rounded-xl border text-left transition-colors ${
                    comfortTier === tier.id
                      ? 'bg-black border-black text-white'
                      : 'bg-white border-zinc-300 text-zinc-700'
                  }`}
                >
                  <div className="text-xs font-matter font-semibold">{tier.title}</div>
                  <div className={`text-[10px] font-mono ${comfortTier === tier.id ? 'text-green-400' : 'text-green-700'}`}>
                    {tier.desc}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {drvSaCheck?.gender === 'female' && (
            <label className="flex items-center justify-between p-4 rounded-xl bg-green-50 border border-green-600 cursor-pointer">
              <div className="space-y-0.5 pr-4">
                <div className="flex items-center gap-2 text-xs font-matter font-semibold text-green-800">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Women-Only Driving Mode</span>
                </div>
                <p className="text-[11px] font-matter text-zinc-700">
                  Only women passengers can request you. You can reject any male or male companion, or name your own price.
                </p>
              </div>
              <input
                type="checkbox"
                checked={womenOnlyMode}
                onChange={(e) => setWomenOnlyMode(e.target.checked)}
                className="w-4 h-4 accent-green-600"
              />
            </label>
          )}

          <button type="submit" className="w-full btn-aurora">
            <span>Verify SA ID &amp; Create Driver Account</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </form>
      )}

      {/* 6-Digit MFA OTP Verification Modal */}
      {showMfaModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[1200] flex items-center justify-center p-4">
          <form
            onSubmit={handleVerifyMfa}
            className="swift-slide-up card-kelp border border-black max-w-sm w-full p-6 space-y-4"
          >
            <div className="eyebrow-label">RESEND MFA VERIFICATION</div>
            <h3 className="font-matter font-semibold text-lg text-black">
              Enter 6-Digit Verification OTP
            </h3>
            <p className="text-xs font-matter text-zinc-600">
              Enter the 6-digit OTP sent to your email address.
            </p>
            <input
              type="text"
              required
              maxLength={6}
              value={mfaCode}
              onChange={(e) => setMfaCode(e.target.value)}
              placeholder="6-digit OTP"
              className="w-full px-4 py-3 border rounded-lg text-center font-mono text-lg tracking-widest"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowMfaModal(false)}
                className="flex-1 btn-kelp"
              >
                Cancel
              </button>
              <button type="submit" className="flex-1 btn-green">
                Verify &amp; Unlock
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
