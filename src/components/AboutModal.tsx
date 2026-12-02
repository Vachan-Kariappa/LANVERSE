import React from 'react';
import { Network, Terminal, Heart, Download } from 'lucide-react';
import { MascotCat } from './brand/MascotCat';
import { soundService } from '../services/sound';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="retro-box-lg w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-xl p-5 md:p-6 bg-[var(--surface)] text-[var(--text-primary)] space-y-5">
        
        {/* Header with Cat Mascot */}
        <div className="flex items-center justify-between pb-3 border-b-2 border-[var(--border)]">
          <div className="flex items-center gap-3">
            <MascotCat size={44} showBadge />
            <div>
              <h2 className="font-arcade text-xl tracking-wide text-[var(--text-primary)]">
                LANVERSE
              </h2>
              <span className="text-xs font-mono text-[var(--accent-primary)] font-bold">
                “Your Network. Your Universe.”
              </span>
            </div>
          </div>
          <button
            onClick={() => {
              soundService.playClick();
              onClose();
            }}
            className="p-1 rounded-lg border-2 border-[var(--border)] hover:bg-[var(--bg-secondary)]"
          >
            ✕
          </button>
        </div>

        {/* Overview */}
        <div className="space-y-3 text-xs leading-relaxed text-[var(--text-secondary)]">
          <p>
            <strong className="text-[var(--text-primary)]">LANVERSE</strong> is a dedicated local multiplayer gaming hub created for friends on the same Wi-Fi, Ethernet, or mobile hotspot. No online accounts, no subscriptions, and zero cloud game servers required.
          </p>

          <div className="p-3.5 rounded-lg bg-[var(--bg-secondary)] border-2 border-[var(--border)] space-y-2">
            <span className="font-mono text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5 uppercase">
              <Network className="w-4 h-4 text-[var(--accent-primary)]" />
              How LAN Play Works
            </span>
            <p className="text-[11px] font-mono">
              1. One computer launches LANVERSE and clicks <strong>Host Game</strong> to start the room.<br />
              2. Other computers or phones on the same network enter the host's <strong>IP address</strong>, <strong>Port (3000)</strong>, and <strong>Room Code</strong>.<br />
              3. The connection connects directly over the local network with instant zero-lag response.
            </p>
          </div>
        </div>

        {/* Credits Section */}
        <div className="p-4 rounded-xl bg-[var(--surface-card)] border-2 border-[var(--border)] shadow-[2px_2px_0px_var(--shadow-color)] space-y-3">
          <div className="flex items-center gap-1.5 font-arcade text-xs uppercase text-[var(--text-primary)]">
            <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
            Developer Credits
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            {['Vachan', 'Vaishnav', 'Shubash'].map(dev => (
              <div
                key={dev}
                className="p-2.5 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border)] font-mono text-xs font-bold text-[var(--text-primary)] shadow-sm"
              >
                {dev}
              </div>
            ))}
          </div>
        </div>

        {/* Desktop Packaging Info & Direct Downloads */}
        <div className="p-3.5 rounded-lg bg-[var(--bg-secondary)]/70 border border-[var(--border-subtle)] space-y-2 text-xs text-[var(--text-secondary)]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 font-bold font-mono text-[var(--text-primary)]">
              <Download className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
              Windows Desktop Executable
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold border border-emerald-500/20">
              LAN Ready
            </span>
          </div>
          <p className="text-[11px] font-mono leading-relaxed">
            The full Node.js server runtime, WebSocket engine, and offline UI are bundled directly inside the Windows release (`LANVERSE.exe`). End users do not need Node.js, Python, or any developer tools!
          </p>
          <div className="flex flex-col sm:flex-row gap-2 pt-1">
            <a
              href="/downloads/LANVERSE-Windows-x64.zip"
              download="LANVERSE-Windows-x64.zip"
              onClick={() => soundService.playClick()}
              className="retro-btn-primary text-xs py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 font-mono text-center flex-1 shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Windows Package (.zip)</span>
            </a>
            <a
              href="/downloads/LANVERSE.exe"
              download="LANVERSE.exe"
              onClick={() => soundService.playClick()}
              className="retro-btn text-xs py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 font-mono text-center shadow-sm"
              title="Download standalone executable directly"
            >
              <span>LANVERSE.exe</span>
            </a>
          </div>
        </div>

        {/* Close Button */}
        <div className="pt-2 flex justify-end">
          <button
            onClick={() => {
              soundService.playClick();
              onClose();
            }}
            className="retro-btn-primary text-xs px-5 py-2 rounded-lg"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
