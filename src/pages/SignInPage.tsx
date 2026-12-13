import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Role } from '../types';
import { ArrowUpRight, ShieldCheck, Mail, Lock, User, Phone, CheckCircle2 } from 'lucide-react';

export const SignInPage: React.FC = () => {
  const { setCurrentRole, setCurrentTab, showToast } = useApp();

  const [authMode, setAuthMode] = useState<'signin' | 'register'>('signin');
  const [selectedRole, setSelectedRole] = useState<Role>('customer');
  const [email, setEmail] = useState('lerato.k@gmail.com');
  const [password, setPassword] = useState('Password123!');
  const [fullName, setFullName] = useState('Lerato Khumalo');
  const [phone, setPhone] = useState('+27 82 555 1234');
  const [showMfaModal, setShowMfaModal] = useState(false);
  const [mfaCode, setMfaCode] = useState('');
  const [pendingRole, setPendingRole] = useState<Role>('customer');

  const handleEmailAuth = (e: React.FormEvent) => {
    e.preventDefault();
    processAuth(selectedRole, 'email', email);
  };

  const handleSocialAuth = (provider: 'Google' | 'Apple') => {
    const emailToUse = provider === 'Google' ? 'user.google@gmail.com' : 'apple.user@privaterelay.appleid.com';
    processAuth(selectedRole, provider, emailToUse);
  };

  const processAuth = (role: Role, providerName: string, userEmail: string) => {
    // If role is privileged (driver or dispatch), trigger MFA challenge
    if (role === 'driver' || role === 'management') {
      setPendingRole(role);
      setShowMfaModal(true);
      showToast(`MFA Challenge sent to registered device for ${role.toUpperCase()}`, 'info');
      return;
    }

    completeLogin(role, providerName, userEmail);
  };

  const completeLogin = (role: Role, providerName: string, userEmail: string) => {
    setCurrentRole(role);
    const targetTab =
      role === 'customer' ? 'portal-customer' :
      role === 'driver' ? 'portal-driver' :
      role === 'business' ? 'portal-business' : 'portal-management';

    setCurrentTab(targetTab);
    showToast(`Signed in via ${providerName} as ${role.toUpperCase()}`, 'success');
  };

  const handleVerifyMfa = (e: React.FormEvent) => {
    e.preventDefault();
    if (mfaCode.length !== 6 && mfaCode !== '482910') {
      showToast('Please enter a valid 6-digit TOTP code (Default Demo: 482910)', 'error');
      return;
    }
    setShowMfaModal(false);
    completeLogin(pendingRole, 'MFA-Verified Auth', email);
  };

  const handleQuickDemo = (role: Role, tab: string) => {
    setCurrentRole(role);
    setCurrentTab(tab);
    showToast(`Loaded ${role.toUpperCase()} portal demo mode`, 'info');
  };

  return (
    <div className="max-w-4xl mx-auto px-6 sm:px-10 py-16 space-y-10">
      
      <div className="text-center max-w-md mx-auto space-y-2">
        <div className="eyebrow-label text-[#edfffe] justify-center">ENTERPRISE AUTHENTICATION</div>
        <h1 className="text-3xl font-matter font-medium text-[#ffffff] tracking-[-0.04em]">
          {authMode === 'signin' ? 'Sign In to SwiftMoto' : 'Create SwiftMoto Account'}
        </h1>
        <p className="text-xs font-matter text-[#bbc7c6]">
          Multi-provider authentication with Google, Apple, and Email.
        </p>
      </div>

      {/* Role Selection Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto">
        {[
          { role: 'customer', label: 'CUSTOMER', email: 'lerato.k@gmail.com' },
          { role: 'driver', label: 'DRIVER HUD', email: 'kagiso.m@swiftmoto.co.za' },
          { role: 'business', label: 'MERCHANT', email: 'orders@prellergourmet.co.za' },
          { role: 'management', label: 'DISPATCH', email: 'dispatch@swiftmoto.co.za' }
        ].map((item) => {
          const isSelected = selectedRole === item.role;
          return (
            <button
              key={item.role}
              type="button"
              onClick={() => {
                setSelectedRole(item.role as Role);
                setEmail(item.email);
              }}
              className={`p-3.5 rounded-[8px] border text-center transition-all ${
                isSelected
                  ? 'border-[#cbfffc] bg-[#003734] text-[#ffffff] font-medium'
                  : 'border-[#707777]/30 bg-[#011d1c] text-[#bbc7c6] hover:border-[#cbfffc]/50'
              }`}
            >
              <span className="text-xs font-matter uppercase tracking-[0.12em]">{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Authentication Card */}
      <div className="max-w-md mx-auto card-kelp p-8 space-y-6">
        
        {/* Toggle Sign In / Register */}
        <div className="flex border-b border-[#707777]/30 pb-3">
          <button
            onClick={() => setAuthMode('signin')}
            className={`flex-1 text-center py-2 text-xs font-matter uppercase tracking-[0.12em] transition-colors ${
              authMode === 'signin' ? 'text-[#cbfffc] border-b-2 border-[#cbfffc] font-medium' : 'text-[#bbc7c6]'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => setAuthMode('register')}
            className={`flex-1 text-center py-2 text-xs font-matter uppercase tracking-[0.12em] transition-colors ${
              authMode === 'register' ? 'text-[#cbfffc] border-b-2 border-[#cbfffc] font-medium' : 'text-[#bbc7c6]'
            }`}
          >
            Register
          </button>
        </div>

        {/* Social Authentication Buttons */}
        <div className="space-y-3">
          {/* Google Sign-In Button */}
          <button
            type="button"
            onClick={() => handleSocialAuth('Google')}
            className="w-full py-3 px-4 rounded-[6px] bg-[#011d1c] border border-[#707777]/40 text-[#ffffff] hover:border-[#cbfffc] flex items-center justify-center gap-3 transition-all text-xs font-matter"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
            </svg>
            <span>Continue with Google</span>
          </button>

          {/* Apple Sign-In Button */}
          <button
            type="button"
            onClick={() => handleSocialAuth('Apple')}
            className="w-full py-3 px-4 rounded-[6px] bg-[#011d1c] border border-[#707777]/40 text-[#ffffff] hover:border-[#cbfffc] flex items-center justify-center gap-3 transition-all text-xs font-matter"
          >
            <svg className="w-4 h-4 fill-current" viewBox="0 0 170 170">
              <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.35.13-9.16-1.9-14.42-6.08-3.69-3.04-7.67-7.81-11.96-14.32-6.52-9.98-11.51-21.2-14.97-33.64-3.46-12.44-5.2-24.16-5.2-35.17 0-14.15 3.49-25.75 10.47-34.8 6.98-9.05 15.69-13.68 26.13-13.9 4.36 0 9.47 1.25 15.34 3.76 5.86 2.51 9.68 3.82 11.45 3.92 1.34 0 5.4-1.42 12.18-4.26 6.78-2.84 12.39-4.04 16.82-3.6 12.63.85 22.42 5.83 29.38 14.95-10.96 6.64-16.32 15.66-16.08 27.05.25 8.92 3.63 16.33 10.15 22.24 6.52 5.91 14.17 9.28 22.95 10.11-2.45 7.18-5.21 14.18-8.28 21zM119.22 33.51c0-6.96 2.57-13.56 7.72-19.8 5.15-6.24 11.55-10.23 19.2-11.97.66 2.94.99 5.8.99 8.58 0 7.07-2.67 13.88-8.01 20.43-5.34 6.55-11.97 10.42-19.9 11.61z" />
            </svg>
            <span>Sign in with Apple</span>
          </button>
        </div>

        <div className="relative flex py-2 items-center">
          <div className="flex-grow border-t border-[#707777]/30"></div>
          <span className="flex-shrink mx-4 text-[10px] font-matter text-[#bbc7c6] uppercase tracking-[0.12em]">OR EMAIL & PASSWORD</span>
          <div className="flex-grow border-t border-[#707777]/30"></div>
        </div>

        {/* Email & Password Form */}
        <form onSubmit={handleEmailAuth} className="space-y-4">
          {authMode === 'register' && (
            <>
              <div>
                <label className="block text-[11px] font-matter text-[#bbc7c6] mb-1">Full Name</label>
                <div className="relative">
                  <User className="w-3.5 h-3.5 absolute left-3 top-3 text-[#707777]" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full pl-9 pr-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff] focus:outline-none focus:border-[#cbfffc]"
                    placeholder="Enter full name"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-matter text-[#bbc7c6] mb-1">Mobile Phone (ZA)</label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 absolute left-3 top-3 text-[#707777]" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-9 pr-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff] focus:outline-none focus:border-[#cbfffc]"
                    placeholder="+27 82 ..."
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-[11px] font-matter text-[#bbc7c6] mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-3.5 h-3.5 absolute left-3 top-3 text-[#707777]" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-9 pr-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff] focus:outline-none focus:border-[#cbfffc]"
                placeholder="name@example.co.za"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-matter text-[#bbc7c6] mb-1">Password</label>
            <div className="relative">
              <Lock className="w-3.5 h-3.5 absolute left-3 top-3 text-[#707777]" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-9 pr-3.5 py-2.5 bg-[#012624] border border-[#707777]/40 rounded-[6px] text-xs text-[#ffffff] focus:outline-none focus:border-[#cbfffc]"
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn-aurora w-full py-3.5 mt-2"
          >
            <span>{authMode === 'signin' ? `Sign In (${selectedRole.toUpperCase()})` : 'Create Account'}</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </form>

        {/* Demo Portals Shortcuts */}
        <div className="pt-4 border-t border-[#707777]/30 space-y-2">
          <div className="text-[10px] font-matter uppercase tracking-[0.12em] text-[#bbc7c6] text-center">
            DIRECT DEMO INITIALIZERS:
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleQuickDemo('customer', 'portal-customer')}
              className="p-2 rounded-[6px] bg-[#012624] text-[#bbc7c6] hover:text-[#ffffff] text-xs font-matter uppercase tracking-[0.08em]"
            >
              Customer Demo
            </button>
            <button
              onClick={() => handleQuickDemo('driver', 'portal-driver')}
              className="p-2 rounded-[6px] bg-[#012624] text-[#bbc7c6] hover:text-[#ffffff] text-xs font-matter uppercase tracking-[0.08em]"
            >
              Driver HUD
            </button>
            <button
              onClick={() => handleQuickDemo('business', 'portal-business')}
              className="p-2 rounded-[6px] bg-[#012624] text-[#bbc7c6] hover:text-[#ffffff] text-xs font-matter uppercase tracking-[0.08em]"
            >
              Merchant B2B
            </button>
            <button
              onClick={() => handleQuickDemo('management', 'portal-management')}
              className="p-2 rounded-[6px] bg-[#012624] text-[#bbc7c6] hover:text-[#ffffff] text-xs font-matter uppercase tracking-[0.08em]"
            >
              Dispatch Radar
            </button>
          </div>
        </div>

      </div>

      {/* MFA Verification Modal */}
      {showMfaModal && (
        <div className="fixed inset-0 bg-[#012624]/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="card-kelp max-w-sm w-full p-6 space-y-5 border border-[#cbfffc]/40">
            <div className="text-center space-y-2">
              <ShieldCheck className="w-8 h-8 text-[#cbfffc] mx-auto" />
              <h3 className="text-lg font-matter font-medium text-[#ffffff]">Multi-Factor Authentication</h3>
              <p className="text-xs text-[#bbc7c6]">
                Mandatory MFA required for <strong className="text-[#ffffff]">{pendingRole.toUpperCase()}</strong> access. Enter the 6-digit TOTP authenticator code.
              </p>
            </div>

            <form onSubmit={handleVerifyMfa} className="space-y-4">
              <div>
                <input
                  type="text"
                  maxLength={6}
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value)}
                  placeholder="482910"
                  className="w-full text-center tracking-[0.3em] font-mono text-lg py-3 bg-[#012624] border border-[#707777]/50 rounded-[6px] text-[#ffffff] focus:outline-none focus:border-[#cbfffc]"
                  autoFocus
                />
                <p className="text-[10px] text-center text-[#707777] mt-1.5 font-matter">
                  Demo code: <span className="text-[#cbfffc]">482910</span>
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowMfaModal(false)}
                  className="flex-1 py-2.5 rounded-[6px] bg-[#011d1c] text-[#bbc7c6] text-xs font-matter"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 btn-aurora py-2.5 text-xs"
                >
                  <span>Verify Code</span>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
