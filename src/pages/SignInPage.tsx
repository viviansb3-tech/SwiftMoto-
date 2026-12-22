import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CarComfortTier, Gender, Role } from '../types';
import { sendPassengerEmail } from '../utils/resendClient';
import { ArrowUpRight, ShieldCheck, User, Car, Sparkles, Tag, Lock, Mail } from 'lucide-react';

const AVATAR_PRESETS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
];

export const SignInPage: React.FC = () => {
  const {
    passengerProfile,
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

  // Sign-In State
  const [loginRole, setLoginRole] = useState<Role>('customer');
  const [loginEmail, setLoginEmail] = useState('lerato.k@gmail.com');
  const [loginPassword, setLoginPassword] = useState('Password123!');

  // MFA Modal State
  const [showMfaModal, setShowMfaModal] = useState(false);
  const [mfaCode, setMfaCode] = useState('');
  const [expectedOtp, setExpectedOtp] = useState('482910');
  const [pendingTargetTab, setPendingTargetTab] = useState('portal-driver');

  // Passenger Setup State
  const [paxName, setPaxName] = useState(passengerProfile.name || 'Lerato Khumalo');
  const [paxEmail, setPaxEmail] = useState(passengerProfile.email || 'lerato.k@gmail.com');
  const [paxPassword, setPaxPassword] = useState('Password123!');
  const [paxPhone, setPaxPhone] = useState(passengerProfile.phone || '+27 84 555 1920');
  const [paxGender, setPaxGender] = useState<Gender>(passengerProfile.gender || 'female');
  const [paxAvatar, setPaxAvatar] = useState(passengerProfile.avatar || AVATAR_PRESETS[0]);
  const [paxPromo, setPaxPromo] = useState(passengerProfile.referredByCode || '');

  // Driver Setup State
  const [drvName, setDrvName] = useState('Vivian Khumalo');
  const [drvEmail, setDrvEmail] = useState('vivian.k@swiftmoto.co.za');
  const [drvPassword, setDrvPassword] = useState('Password123!');
  const [drvPhone, setDrvPhone] = useState('+27 82 459 1102');
  const [drvGender, setDrvGender] = useState<Gender>('female');
  const [drvAvatar, setDrvAvatar] = useState(AVATAR_PRESETS[0]);
  const [carModel, setCarModel] = useState('Toyota Corolla Cross Executive');
  const [plateNumber, setPlateNumber] = useState('FS 882-KZN');
  const [comfortTier, setComfortTier] = useState<CarComfortTier>('top_rated');
  const [womenOnlyMode, setWomenOnlyMode] = useState<boolean>(true);
  const [drvPromo, setDrvPromo] = useState('');

  const triggerMfaChallenge = async (email: string, name: string, targetTab: string) => {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setExpectedOtp(code);
    setPendingTargetTab(targetTab);
    setShowMfaModal(true);
    await sendPassengerEmail({
      to: email,
      type: 'otp',
      trackingNumber: 'AUTH-MFA',
      recipientName: name,
      otpCode: code,
    });
    showToast(`MFA OTP ${code} sent to ${email} (or use demo 482910).`, 'info', {
      title: 'SwiftMoto Auth OTP',
    });
  };

  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await loginUser({ email: loginEmail, password: loginPassword, role: loginRole });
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
    const res = loginWithGoogle(loginRole);
    const targetTab =
      loginRole === 'driver'
        ? 'portal-driver'
        : loginRole === 'management'
          ? 'portal-management'
          : 'portal-customer';

    if (res.requiresMfa) {
      await triggerMfaChallenge(loginEmail, 'Google User', targetTab);
      return;
    }
    setCurrentTab(targetTab);
    showToast('Signed in with Google.', 'success', { title: 'SwiftMoto Auth' });
  };

  const handleVerifyMfa = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = mfaCode.trim();
    if (clean !== expectedOtp && clean !== '482910') {
      showToast(`Invalid OTP. Enter ${expectedOtp} or demo 482910.`, 'error', {
        title: 'SwiftMoto Auth',
      });
      return;
    }
    completeMfaVerification();
    setShowMfaModal(false);
    setMfaCode('');
    setCurrentTab(pendingTargetTab);
  };

  const handlePassengerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const authRes = await registerUser({
      email: paxEmail,
      password: paxPassword,
      displayName: paxName,
      role: 'customer',
    });
    if (!authRes.ok) return;

    setupPassengerProfile({
      name: paxName,
      email: paxEmail,
      phone: paxPhone,
      gender: paxGender,
      avatar: paxAvatar,
      referralCodeInput: paxPromo,
    });
    setCurrentTab('portal-customer');
  };

  const handleDriverSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const authRes = await registerUser({
      email: drvEmail,
      password: drvPassword,
      displayName: drvName,
      role: 'driver',
    });
    if (!authRes.ok) return;

    setupDriverProfile({
      name: drvName,
      email: drvEmail,
      phone: drvPhone,
      gender: drvGender,
      avatar: drvAvatar,
      carModel,
      plateNumber,
      comfortTier,
      womenOnlyMode: drvGender === 'female' ? womenOnlyMode : false,
      referralCodeInput: drvPromo,
    });
    await triggerMfaChallenge(drvEmail, drvName, 'portal-driver');
  };

  return (
    <div className="max-w-3xl mx-auto px-6 sm:px-10 py-12 space-y-8">
      <div className="text-center space-y-2">
        <div className="eyebrow-label text-[#edfffe] justify-center">AUTHENTICATION &amp; ONBOARDING</div>
        <h1 className="text-3xl sm:text-4xl font-matter font-medium text-[#ffffff] tracking-[-0.04em]">
          SwiftMoto Taxi Access
        </h1>
        <p className="text-xs font-matter text-[#bbc7c6]">
          Sign in or set up an authenticated Passenger or Driver profile with OTP verification.
        </p>
      </div>

      {/* Mode Switch */}
      <div className="grid grid-cols-3 gap-2.5 max-w-xl mx-auto">
        <button
          type="button"
          onClick={() => setMode('signin')}
          className={`p-3 rounded-[8px] border text-xs font-matter uppercase tracking-[0.08em] flex items-center justify-center gap-1.5 transition-colors ${
            mode === 'signin'
              ? 'bg-[#003734] border-[#cbfffc] text-[#cbfffc]'
              : 'bg-[#011d1c] border-[#707777]/30 text-[#bbc7c6]'
          }`}
        >
          <Lock className="w-3.5 h-3.5" />
          <span>Sign In</span>
        </button>
        <button
          type="button"
          onClick={() => setMode('passenger')}
          className={`p-3 rounded-[8px] border text-xs font-matter uppercase tracking-[0.08em] flex items-center justify-center gap-1.5 transition-colors ${
            mode === 'passenger'
              ? 'bg-[#003734] border-[#cbfffc] text-[#cbfffc]'
              : 'bg-[#011d1c] border-[#707777]/30 text-[#bbc7c6]'
          }`}
        >
          <User className="w-3.5 h-3.5" />
          <span>Passenger Setup</span>
        </button>
        <button
          type="button"
          onClick={() => setMode('driver')}
          className={`p-3 rounded-[8px] border text-xs font-matter uppercase tracking-[0.08em] flex items-center justify-center gap-1.5 transition-colors ${
            mode === 'driver'
              ? 'bg-[#003734] border-[#cbfffc] text-[#cbfffc]'
              : 'bg-[#011d1c] border-[#707777]/30 text-[#bbc7c6]'
          }`}
        >
          <Car className="w-3.5 h-3.5" />
          <span>Driver Setup</span>
        </button>
      </div>

      {mode === 'signin' && (
        <form onSubmit={handleSignInSubmit} className="card-kelp border border-[#00827c] max-w-lg mx-auto space-y-5 swift-fade-scale">
          <div className="grid grid-cols-3 gap-2">
            {[
              { role: 'customer' as Role, label: 'Passenger', email: 'lerato.k@gmail.com' },
              { role: 'driver' as Role, label: 'Driver', email: 'vivian.k@swiftmoto.co.za' },
              { role: 'management' as Role, label: 'Dispatch', email: 'dispatch@swiftmoto.co.za' },
            ].map((item) => (
              <button
                key={item.role}
                type="button"
                onClick={() => {
                  setLoginRole(item.role);
                  setLoginEmail(item.email);
                }}
                className={`py-2 px-2 rounded-[6px] border text-[11px] font-mono uppercase transition-colors ${
                  loginRole === item.role
                    ? 'bg-[#012624] border-[#cbfffc] text-[#cbfffc]'
                    : 'bg-[#011d1c] border-[#707777]/30 text-[#bbc7c6]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-matter text-[#bbc7c6] mb-1">
              <Mail className="w-3.5 h-3.5" /> Email
            </label>
            <input
              type="email"
              required
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
            />
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-xs font-matter text-[#bbc7c6] mb-1">
              <Lock className="w-3.5 h-3.5" /> Password
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
            />
          </div>

          <button type="submit" className="w-full btn-aurora">
            <span>Sign In</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            className="w-full btn-kelp border border-[#707777]/40 justify-center text-xs"
          >
            Continue with Google
          </button>
        </form>
      )}

      {mode === 'passenger' && (
        <form onSubmit={handlePassengerSubmit} className="card-kelp border border-[#00827c] space-y-5 swift-fade-scale">
          <div className="border-b border-[#707777]/30 pb-3">
            <h2 className="font-matter font-medium text-lg text-[#ffffff]">Automated Passenger Setup</h2>
            <p className="text-xs font-matter text-[#bbc7c6]">
              Creates your authenticated account, in-app wallet, 5-star rider profile, and permanent referral promo code.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Full Name</label>
              <input
                type="text"
                required
                value={paxName}
                onChange={(e) => setPaxName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
              />
            </div>
            <div>
              <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Gender (For Women-Only Matching)</label>
              <select
                value={paxGender}
                onChange={(e) => setPaxGender(e.target.value as Gender)}
                className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
              >
                <option value="female">Female</option>
                <option value="male">Male</option>
                <option value="other">Other / Prefer not to say</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Email (For Resend OTPs &amp; Alerts)</label>
              <input
                type="email"
                required
                value={paxEmail}
                onChange={(e) => setPaxEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
              />
            </div>
            <div>
              <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Password (Min 8 chars)</label>
              <input
                type="password"
                required
                minLength={8}
                value={paxPassword}
                onChange={(e) => setPaxPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
              />
            </div>
            <div>
              <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Mobile Number</label>
              <input
                type="tel"
                required
                value={paxPhone}
                onChange={(e) => setPaxPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
              />
            </div>
            <div>
              <label className="flex items-center gap-1.5 text-xs font-matter text-[#edfffe] mb-1">
                <Tag className="w-3.5 h-3.5 text-[#cbfffc]" />
                <span>Referral Promotion Code (Optional)</span>
              </label>
              <input
                type="text"
                value={paxPromo}
                onChange={(e) => setPaxPromo(e.target.value)}
                placeholder="e.g. SWIFT-VIVIAN-101"
                className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs font-mono text-[#ffffff]"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-matter text-[#bbc7c6]">Passenger Face Photo (Visible to Drivers for Safety)</label>
            <div className="flex items-center gap-3">
              {AVATAR_PRESETS.map((url, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setPaxAvatar(url)}
                  className={`w-12 h-12 rounded-[8px] overflow-hidden border-2 transition-all ${
                    paxAvatar === url ? 'border-[#cbfffc] scale-105' : 'border-[#707777]/40 opacity-70'
                  }`}
                >
                  <img src={url} alt={`Passenger avatar ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          <button type="submit" className="w-full btn-aurora">
            <span>Create &amp; Activate Passenger Account</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </form>
      )}

      {mode === 'driver' && (
        <form onSubmit={handleDriverSubmit} className="card-kelp border border-[#00827c] space-y-5 swift-fade-scale">
          <div className="border-b border-[#707777]/30 pb-3">
            <h2 className="font-matter font-medium text-lg text-[#ffffff]">Automated Driver Setup</h2>
            <p className="text-xs font-matter text-[#bbc7c6]">
              Passengers review your profile photo, comfort tier, and 5-star rating before paying into your account.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Full Name (Used in Greetings)</label>
              <input
                type="text"
                required
                value={drvName}
                onChange={(e) => setDrvName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
              />
            </div>
            <div>
              <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Driver Gender</label>
              <select
                value={drvGender}
                onChange={(e) => setDrvGender(e.target.value as Gender)}
                className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
              >
                <option value="female">Female</option>
                <option value="male">Male</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Email</label>
              <input
                type="email"
                required
                value={drvEmail}
                onChange={(e) => setDrvEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
              />
            </div>
            <div>
              <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Password (Min 8 chars)</label>
              <input
                type="password"
                required
                minLength={8}
                value={drvPassword}
                onChange={(e) => setDrvPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
              />
            </div>
            <div>
              <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Mobile Number</label>
              <input
                type="tel"
                required
                value={drvPhone}
                onChange={(e) => setDrvPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
              />
            </div>
            <div>
              <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Car Make &amp; Model</label>
              <input
                type="text"
                required
                value={carModel}
                onChange={(e) => setCarModel(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff]"
              />
            </div>
            <div>
              <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Number Plate</label>
              <input
                type="text"
                required
                value={plateNumber}
                onChange={(e) => setPlateNumber(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs font-mono text-[#ffffff]"
              />
            </div>
            <div>
              <label className="block text-xs font-matter text-[#bbc7c6] mb-1">Referral Code (Optional)</label>
              <input
                type="text"
                value={drvPromo}
                onChange={(e) => setDrvPromo(e.target.value)}
                placeholder="Optional referral code"
                className="w-full px-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs font-mono text-[#ffffff]"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-matter text-[#bbc7c6]">Driver Profile Photo (Visible to Passengers)</label>
            <div className="flex items-center gap-3">
              {AVATAR_PRESETS.map((url, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setDrvAvatar(url)}
                  className={`w-12 h-12 rounded-[8px] overflow-hidden border-2 transition-all ${
                    drvAvatar === url ? 'border-[#cbfffc] scale-105' : 'border-[#707777]/40 opacity-70'
                  }`}
                >
                  <img src={url} alt={`Driver avatar ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-1.5 text-xs font-matter text-[#edfffe]">
              <Sparkles className="w-3.5 h-3.5 text-[#fde9ff]" />
              <span>Car Comfort Tier (Sets Your Ride Pricing Multiplier)</span>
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
                  className={`p-3 rounded-[8px] border text-left transition-colors ${
                    comfortTier === tier.id
                      ? 'bg-[#012624] border-[#cbfffc] text-[#ffffff]'
                      : 'bg-[#011d1c] border-[#707777]/30 text-[#bbc7c6]'
                  }`}
                >
                  <div className="text-xs font-matter font-medium">{tier.title}</div>
                  <div className="text-[10px] font-mono text-[#cbfffc]">{tier.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {drvGender === 'female' && (
            <label className="flex items-center justify-between p-4 rounded-[8px] bg-[#011d1c] border border-[#00827c] cursor-pointer">
              <div className="space-y-0.5 pr-4">
                <div className="flex items-center gap-2 text-xs font-matter font-medium text-[#cbfffc]">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Women-Only Driving Mode</span>
                </div>
                <p className="text-[11px] font-matter text-[#bbc7c6]">
                  Only women passengers can request you. You can reject any male or male companion, or name your own price.
                </p>
              </div>
              <input
                type="checkbox"
                checked={womenOnlyMode}
                onChange={(e) => setWomenOnlyMode(e.target.checked)}
                className="w-4 h-4 accent-[#00827c]"
              />
            </label>
          )}

          <button type="submit" className="w-full btn-aurora">
            <span>Create Driver Account &amp; Verify MFA</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </form>
      )}

      {/* 6-Digit MFA OTP Verification Modal */}
      {showMfaModal && (
        <div className="fixed inset-0 bg-[#011d1c]/90 backdrop-blur-md z-[1200] flex items-center justify-center p-4">
          <form
            onSubmit={handleVerifyMfa}
            className="swift-slide-up card-kelp border border-[#00827c] max-w-sm w-full p-6 space-y-4"
          >
            <div className="eyebrow-label text-[#edfffe]">MFA VERIFICATION</div>
            <h3 className="font-matter font-medium text-lg text-[#ffffff]">
              Enter 6-Digit Verification OTP
            </h3>
            <p className="text-xs font-matter text-[#bbc7c6]">
              Enter the OTP sent via Resend email (or demo code <strong className="font-mono text-[#cbfffc]">482910</strong>).
            </p>
            <input
              type="text"
              required
              maxLength={6}
              value={mfaCode}
              onChange={(e) => setMfaCode(e.target.value)}
              placeholder="6-digit OTP"
              className="w-full px-4 py-3 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-center font-mono text-lg tracking-widest text-[#ffffff]"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowMfaModal(false)}
                className="flex-1 btn-kelp"
              >
                Cancel
              </button>
              <button type="submit" className="flex-1 btn-aurora">
                Verify &amp; Unlock
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
