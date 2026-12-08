import { Terminal as TerminalIcon, X } from 'lucide-react';
import { FormEvent, useRef, useState } from 'react';
import {
  executeSafeLinuxCommand,
  LINUX_QUICK_COMMANDS,
  TerminalCommandResult,
} from '../core/exhibitionLogic';

interface LinuxTerminalModalProps {
  open: boolean;
  onClose: () => void;
}

export function LinuxTerminalModal({ open, onClose }: LinuxTerminalModalProps) {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<TerminalCommandResult[]>(() => [
    executeSafeLinuxCommand('systemctl status'),
  ]);
  const outputEndRef = useRef<HTMLDivElement | null>(null);

  if (!open) return null;

  const runCommand = (cmd: string) => {
    const res = executeSafeLinuxCommand(cmd);
    if (res.clear) {
      setHistory([]);
    } else if (res.command) {
      setHistory((prev) => [...prev.slice(-12), res]);
    }
    setInput('');
    setTimeout(() => {
      outputEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 30);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    runCommand(input);
  };

  const lastEntry = history[history.length - 1];

  return (
    <div
      role="dialog"
      aria-label="Интерактивті Linux терминалы"
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/65 p-4"
    >
      <div className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-emerald-500/30 bg-[#070d12] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 bg-[#0b131b] px-4 py-3">
          <div className="flex items-center gap-2.5">
            <TerminalIcon className="h-4 w-4 text-emerald-400" />
            <h2 className="font-display text-sm font-semibold text-slate-100">
              Linux серверлік терминалы — node-alpha.datacenter.kz
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Терминалды жабу"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Quick Example Commands */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-white/10 bg-[#091017] px-4 py-2.5">
          <span className="mr-1 text-xs text-slate-400">Мысал пәрмендер:</span>
          {LINUX_QUICK_COMMANDS.map((item) => (
            <button
              key={item.command}
              type="button"
              onClick={() => runCommand(item.command)}
              className="rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 font-mono-tech text-xs text-emerald-200 hover:bg-emerald-500/20 transition-colors cursor-pointer"
              title={item.shortDesc}
            >
              {item.command}
            </button>
          ))}
        </div>

        {/* Terminal Scroll Output */}
        <div className="flex-1 overflow-y-auto bg-[#05090e] p-4 font-mono-tech text-xs leading-relaxed text-slate-200 space-y-4">
          {history.length === 0 && (
            <p className="text-slate-500">
              Терминал тазартылды. Жоғарыдағы пәрмендердің бірін таңдаңыз немесе «help» деп теріңіз.
            </p>
          )}
          {history.map((entry, idx) => (
            <div key={`${entry.command}-${idx}`} className="space-y-1">
              <div className="flex items-center gap-2 text-emerald-400">
                <span>admin@node-alpha:~$</span>
                <span className="text-slate-100 font-semibold">{entry.command}</span>
              </div>
              <pre
                className={`whitespace-pre-wrap pl-2 ${
                  entry.isError ? 'text-amber-300' : 'text-slate-300'
                }`}
              >
                {entry.outputLines.join('\n')}
              </pre>
            </div>
          ))}
          <div ref={outputEndRef} />
        </div>

        {/* Kazakh Explanation of Last Command */}
        {lastEntry && (
          <div className="border-t border-emerald-500/20 bg-[#0a151c] px-4 py-3">
            <div className="text-xs font-semibold text-emerald-300">
              «{lastEntry.command}» пәрменінің түсіндірмесі
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-200">{lastEntry.explanationKk}</p>
          </div>
        )}

        {/* Command Input Line */}
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 border-t border-white/10 bg-[#080f16] px-4 py-2.5"
        >
          <span className="font-mono-tech text-xs text-emerald-400 shrink-0">
            admin@node-alpha:~$
          </span>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Пәрмен теріңіз (мысалы: df -h, free -h, top)..."
            aria-label="Linux пәрменін енгізу"
            className="flex-1 bg-transparent font-mono-tech text-xs text-white placeholder-slate-500 focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 transition-colors cursor-pointer"
          >
            Орындау
          </button>
        </form>
      </div>
    </div>
  );
}
