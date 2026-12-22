import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  Phone,
  PhoneOff,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Lock,
} from 'lucide-react';
import { EncryptedCallSession } from '../../utils/encryptedCall';

interface EncryptedCallModalProps {
  session: EncryptedCallSession | null;
  onAccept: () => void;
  onEnd: () => void;
}

export const EncryptedCallModal: React.FC<EncryptedCallModalProps> = ({
  session,
  onAccept,
  onEnd,
}) => {
  const [muted, setMuted] = useState(false);
  const [speakerOn, setSpeakerOn] = useState(true);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    if (!session || session.status !== 'connected') {
      setElapsedSeconds(0);
      return;
    }

    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [session?.status, session?.callId]);

  if (!session || session.status === 'idle' || session.status === 'ended') {
    return null;
  }

  const formatDuration = (total: number) => {
    const mins = Math.floor(total / 60)
      .toString()
      .padStart(2, '0');
    const secs = (total % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

  const statusLabel = () => {
    switch (session.status) {
      case 'initializing':
        return 'Generating ECDH P-256 Session Keys...';
      case 'ringing':
        return 'Ringing via Encrypted SwiftMoto Relay...';
      case 'incoming':
        return 'Incoming Encrypted SwiftMoto Call';
      case 'connected':
        return `Encrypted Voice Active • ${formatDuration(elapsedSeconds)}`;
      default:
        return 'Connecting...';
    }
  };

  return (
    <div
      className="fixed inset-0 bg-[#011d1c]/85 backdrop-blur-md z-[1200] flex items-end sm:items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="SwiftMoto Encrypted Online Call"
    >
      <div className="swift-fade-scale card-kelp border border-[#00827c] max-w-sm w-full p-6 space-y-5">
        {/* Encryption Header */}
        <div className="flex items-center justify-between border-b border-[#707777]/30 pb-3">
          <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.12em] text-[#cbfffc]">
            <Lock className="w-3.5 h-3.5" />
            <span>E2EE PROTECTED LINE</span>
          </div>
          <span className="px-2 py-0.5 rounded-[4px] bg-[#012624] border border-[#00827c] text-[10px] font-mono text-[#edfffe]">
            {session.trackingNumber}
          </span>
        </div>

        {/* Peer Identity */}
        <div className="text-center space-y-2 py-2">
          <div className="w-16 h-16 mx-auto rounded-[12px] bg-[#012624] border border-[#cbfffc] flex items-center justify-center relative">
            <span className="swift-beacon-ring absolute inset-0 rounded-[12px] border border-[#cbfffc]/50" />
            <ShieldCheck className="w-7 h-7 text-[#cbfffc]" />
          </div>
          <div className="font-matter font-medium text-lg text-[#ffffff]">
            {session.peerName}
          </div>
          <div className="text-xs font-mono text-[#bbc7c6]">
            {session.maskedPeerPhone} • Number Masked
          </div>
          <div className="text-xs font-matter text-[#cbfffc] pt-1">
            {statusLabel()}
          </div>
        </div>

        {/* Cryptographic Verification Box */}
        <div className="bg-[#011d1c] border border-[#707777]/30 rounded-[8px] p-3.5 space-y-1.5 text-center">
          <div className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#bbc7c6]">
            {session.cipherSuite}
          </div>
          <div className="text-xs font-matter text-[#edfffe]">
            Verification SAS Code:{' '}
            <span className="font-mono font-medium text-[#fde9ff] tracking-widest">
              {session.sasCode}
            </span>
          </div>
          <div className="text-[10px] font-matter text-[#bbc7c6]">
            {session.micActive
              ? 'Microphone secured via DTLS-SRTP'
              : 'Encrypted WebRTC data/relay mode (mic optional)'}
          </div>
        </div>

        {/* Call Controls */}
        {session.status === 'incoming' ? (
          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={onEnd}
              className="py-3 px-4 rounded-[8px] bg-rose-900/80 hover:bg-rose-800 text-[#ffffff] font-matter text-xs uppercase tracking-[0.1em] flex items-center justify-center gap-2 transition-colors"
            >
              <PhoneOff className="w-4 h-4" />
              <span>Decline</span>
            </button>
            <button
              type="button"
              onClick={onAccept}
              className="btn-aurora py-3 px-4 text-xs"
            >
              <Phone className="w-4 h-4" />
              <span>Answer</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-4 pt-1">
            <button
              type="button"
              onClick={() => setMuted((prev) => !prev)}
              aria-label={muted ? 'Unmute microphone' : 'Mute microphone'}
              className={`p-3.5 rounded-[8px] border transition-colors ${
                muted
                  ? 'bg-[#011d1c] border-rose-700 text-[#fde9ff]'
                  : 'bg-[#012624] border-[#707777]/40 text-[#ffffff] hover:border-[#cbfffc]'
              }`}
            >
              {muted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>

            <button
              type="button"
              onClick={onEnd}
              aria-label="End encrypted call"
              className="px-6 py-3.5 rounded-[8px] bg-rose-800 hover:bg-rose-700 text-[#ffffff] font-matter text-xs uppercase tracking-[0.1em] flex items-center gap-2 transition-colors"
            >
              <PhoneOff className="w-4 h-4" />
              <span>End Call</span>
            </button>

            <button
              type="button"
              onClick={() => setSpeakerOn((prev) => !prev)}
              aria-label={speakerOn ? 'Mute speaker' : 'Enable speaker'}
              className={`p-3.5 rounded-[8px] border transition-colors ${
                speakerOn
                  ? 'bg-[#012624] border-[#00827c] text-[#cbfffc]'
                  : 'bg-[#011d1c] border-[#707777]/40 text-[#bbc7c6]'
              }`}
            >
              {speakerOn ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
