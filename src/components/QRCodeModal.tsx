import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { X, Copy, Check, QrCode, Smartphone, Wifi, ExternalLink } from 'lucide-react';
import { soundService } from '../services/sound';

interface QRCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  roomCode: string;
  hostAddress: string;
  hostPort: number;
}

export const QRCodeModal: React.FC<QRCodeModalProps> = ({
  isOpen,
  onClose,
  roomCode,
  hostAddress,
  hostPort
}) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  // Compute the join URL
  // If in browser and hostAddress matches hostname or is localhost, prefer window.location.origin
  let effectiveHost = hostAddress;
  let effectivePort = hostPort;

  if (typeof window !== 'undefined') {
    if (effectiveHost === 'localhost' || effectiveHost === '127.0.0.1') {
      effectiveHost = window.location.hostname;
      effectivePort = window.location.port ? parseInt(window.location.port, 10) : (window.location.protocol === 'https:' ? 443 : 80);
    }
  }

  const isHttps = typeof window !== 'undefined' && window.location.protocol === 'https:';
  const protocol = isHttps ? 'https' : 'http';
  const portStr = (effectivePort === 80 && !isHttps) || (effectivePort === 443 && isHttps) ? '' : `:${effectivePort}`;
  const joinUrl = `${protocol}://${effectiveHost}${portStr}?join=${roomCode}`;

  useEffect(() => {
    if (!isOpen) return;

    QRCode.toDataURL(joinUrl, {
      width: 320,
      margin: 2,
      color: {
        dark: '#1e293b',
        light: '#ffffff'
      },
      errorCorrectionLevel: 'M'
    })
      .then(url => setQrDataUrl(url))
      .catch(err => console.error('Failed to generate QR Code:', err));
  }, [isOpen, joinUrl]);

  if (!isOpen) return null;

  const handleCopyLink = () => {
    soundService.playClick();
    navigator.clipboard.writeText(joinUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyCode = () => {
    soundService.playClick();
    navigator.clipboard.writeText(roomCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
      <div className="retro-box-lg max-w-md w-full bg-[var(--surface)] rounded-2xl p-6 shadow-2xl relative space-y-5 animate-scaleUp">
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-[var(--border)] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border)] text-[var(--accent-primary)]">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-mono font-bold text-base tracking-wide text-[var(--text-primary)]">
                Scan to Join Room
              </h2>
              <p className="text-[11px] font-mono text-[var(--text-secondary)]">
                Instant LAN connection for mobile & tablets
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              soundService.playClick();
              onClose();
            }}
            className="p-1.5 rounded-lg border border-[var(--border)] hover:bg-[var(--bg-secondary)] text-[var(--text-secondary)] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* QR Code Canvas Frame */}
        <div className="flex flex-col items-center justify-center">
          <div className="p-4 rounded-xl bg-white border-4 border-[var(--border)] shadow-[4px_4px_0px_var(--shadow-color)] relative">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt={`QR Code to join room ${roomCode}`}
                className="w-56 h-56 rounded-md object-contain"
              />
            ) : (
              <div className="w-56 h-56 flex items-center justify-center font-mono text-xs text-slate-500">
                Generating QR code...
              </div>
            )}
            <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-[var(--accent-primary)] text-white px-3 py-0.5 rounded-full font-mono text-[11px] font-bold tracking-widest uppercase shadow-sm">
              {roomCode}
            </div>
          </div>
        </div>

        {/* Room Code & Copy Info */}
        <div className="space-y-2.5 pt-2">
          <div className="flex items-center justify-between p-2.5 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border)] text-xs font-mono">
            <div>
              <span className="text-[10px] text-[var(--text-secondary)] block">Direct Join URL</span>
              <span className="font-bold text-[var(--text-primary)] truncate max-w-[240px] block">
                {joinUrl}
              </span>
            </div>
            <button
              onClick={handleCopyLink}
              className="retro-btn text-xs px-2.5 py-1.5 rounded flex items-center gap-1 shrink-0"
              title="Copy URL"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedLink ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          <div className="flex items-center justify-between p-2.5 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border)] text-xs font-mono">
            <div>
              <span className="text-[10px] text-[var(--text-secondary)] block">Room Access Code</span>
              <span className="font-extrabold text-[var(--accent-primary)] text-sm tracking-wider">
                {roomCode}
              </span>
            </div>
            <button
              onClick={handleCopyCode}
              className="retro-btn text-xs px-2.5 py-1.5 rounded flex items-center gap-1 shrink-0"
              title="Copy Room Code"
            >
              {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedCode ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>

        {/* Wi-Fi LAN Reminder */}
        <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-start gap-2.5 text-xs text-amber-800 dark:text-amber-300 font-mono">
          <Wifi className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
          <p className="text-[11px] leading-relaxed">
            Make sure your phone or tablet is connected to the <strong>same Wi-Fi or LAN</strong> as the host device.
          </p>
        </div>

        {/* Footer */}
        <div className="flex justify-end pt-1">
          <button
            onClick={() => {
              soundService.playClick();
              onClose();
            }}
            className="retro-btn-primary text-xs px-6 py-2.5 rounded-lg font-mono font-bold"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
