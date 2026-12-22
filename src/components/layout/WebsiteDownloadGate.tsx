import React, { useEffect, useState } from 'react';
import { Download, Smartphone, ShieldCheck, ArrowUpRight, CheckCircle2 } from 'lucide-react';

interface WebsiteDownloadGateProps {
  onEnterApp: () => void;
}

export const WebsiteDownloadGate: React.FC<WebsiteDownloadGateProps> = ({ onEnterApp }) => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstructions, setShowInstructions] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleDownloadApp = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice?.outcome === 'accepted') {
        onEnterApp();
      }
      setDeferredPrompt(null);
      return;
    }
    setShowInstructions(true);
  };

  return (
    <div className="min-h-screen bg-white text-black flex flex-col justify-between px-6 py-10">
      {/* Minimal Website Header */}
      <header className="max-w-4xl w-full mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-black text-white flex items-center justify-center font-matter font-semibold text-sm">
            SM
          </div>
          <span className="font-matter font-semibold text-lg tracking-tight text-black">
            SwiftMoto Taxi
          </span>
        </div>
        <span className="px-3 py-1 rounded-lg bg-green-600 text-white text-xs font-mono uppercase tracking-wider">
          APP ONLY
        </span>
      </header>

      {/* Main Download Hero */}
      <main className="max-w-2xl w-full mx-auto text-center space-y-8 py-12 swift-page-enter">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg border border-zinc-300 bg-zinc-50 text-xs font-mono text-zinc-700">
          <Smartphone className="w-3.5 h-3.5 text-green-600" />
          <span>Available Exclusively as the SwiftMoto Mobile &amp; Desktop App</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-matter font-semibold tracking-tight text-black leading-[1.05]">
          Download the SwiftMoto Taxi App
        </h1>

        <p className="text-base text-zinc-600 max-w-lg mx-auto">
          The SwiftMoto Taxi platform runs exclusively inside the app for live IP/GPS tracking, encrypted calls, women-only rides, and instant in-app driver payments.
        </p>

        {/* Sizable Primary Black & Green Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={handleDownloadApp}
            className="btn-aurora w-full sm:w-auto min-w-[230px]"
          >
            <Download className="w-4 h-4" />
            <span>Download SwiftMoto App</span>
          </button>

          <button
            type="button"
            onClick={onEnterApp}
            className="btn-green w-full sm:w-auto min-w-[210px]"
          >
            <span>Open Installed App</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

        {showInstructions && (
          <div className="p-5 rounded-2xl border border-zinc-300 bg-zinc-50 text-left space-y-2.5 max-w-md mx-auto swift-slide-up">
            <div className="flex items-center gap-2 text-xs font-mono uppercase text-green-700 font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              <span>Install on Your Device</span>
            </div>
            <ul className="text-xs text-zinc-700 space-y-1.5 list-disc pl-4">
              <li><strong>iPhone / Safari:</strong> Tap Share, then <strong>Add to Home Screen</strong>.</li>
              <li><strong>Android / Chrome:</strong> Tap the browser menu, then <strong>Install App</strong>.</li>
              <li><strong>Desktop (Mac / Windows):</strong> Click the Install icon in the address bar.</li>
            </ul>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 text-left">
          {[
            { title: 'Live IP & GPS', desc: 'Pinpoint driver & passenger locations with speed ETA.' },
            { title: 'Women-Only Option', desc: 'Female drivers control matching & pricing.' },
            { title: 'Encrypted Calls', desc: 'Protected in-app WebRTC voice with masked numbers.' },
          ].map((feat) => (
            <div key={feat.title} className="p-4 rounded-xl border border-zinc-200 bg-zinc-50 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-black">
                <ShieldCheck className="w-3.5 h-3.5 text-green-600" />
                <span>{feat.title}</span>
              </div>
              <p className="text-xs text-zinc-600">{feat.desc}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="max-w-4xl w-full mx-auto text-center text-xs text-zinc-500">
        SwiftMoto Taxi • Bloemfontein
      </footer>
    </div>
  );
};
