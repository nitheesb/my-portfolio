import { useEffect, useRef, useState } from 'react';
import { LEDGER, PROFILE, ROLES, SKILLS } from '../data/content';
import { yearsSince } from '../lib/hooks';

/**
 * Terminal easter egg — opened with the backtick key.
 *
 * Code-split, so none of this ships until someone actually opens it. It reads
 * from the same content model as the page, so it can never disagree with it.
 */

type Line = { kind: 'in' | 'out' | 'err'; text: string };

const BANNER = [
  `${PROFILE.name.toLowerCase().replace(/ /g, '-')} — interactive shell`,
  `type 'help' for commands, 'exit' or Esc to close`,
];

export default function Terminal({ onClose }: { onClose: () => void }) {
  const [lines, setLines] = useState<Line[]>(BANNER.map((text) => ({ kind: 'out', text })));
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [histIndex, setHistIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines]);

  const run = (raw: string) => {
    const cmd = raw.trim();
    const out: Line[] = [{ kind: 'in', text: cmd }];
    const [name, ...args] = cmd.toLowerCase().split(/\s+/);

    const say = (...text: string[]) => text.forEach((t) => out.push({ kind: 'out', text: t }));

    switch (name) {
      case '':
        break;
      case 'help':
        say(
          'whoami      who is this',
          'ls          list sections',
          'cat <name>  read a section: experience, stack, ledger, contact',
          'uptime      years in production',
          'clear       clear the screen',
          'exit        close the terminal',
        );
        break;
      case 'whoami':
        say(
          `${PROFILE.name}`,
          `${PROFILE.role} · ${PROFILE.company}${PROFILE.client ? ` (client: ${PROFILE.client})` : ''}`,
          `${PROFILE.location} · ${PROFILE.tzLabel}`,
        );
        break;
      case 'uptime':
        say(
          `up ${yearsSince(PROFILE.careerStart)} years, 0 unplanned career restarts`,
          `load average: kubernetes, terraform, finops`,
        );
        break;
      case 'ls':
        say('experience/  stack/  ledger/  contact/');
        break;
      case 'cat': {
        const target = args[0]?.replace(/\/$/, '');
        if (target === 'experience') {
          ROLES.forEach((r) =>
            say(`${r.start.padEnd(9)} ${r.company} — ${r.title}${r.current ? '  [current]' : ''}`),
          );
        } else if (target === 'stack') {
          SKILLS.forEach((g) => {
            say(`[${g.group}]`);
            g.items.forEach((i) => say(`  ${i.name.padEnd(14)} ${i.note}`));
          });
        } else if (target === 'ledger') {
          LEDGER.forEach((l) =>
            say(`${(l.prefix ?? '') + l.value + (l.suffix ?? '')}`.padEnd(10) + l.label),
          );
        } else if (target === 'contact') {
          say(PROFILE.email, PROFILE.linkedin, PROFILE.github);
        } else {
          out.push({ kind: 'err', text: `cat: ${args[0] ?? ''}: no such section` });
        }
        break;
      }
      case 'sudo':
        out.push({ kind: 'err', text: `${PROFILE.short} is not in the sudoers file. This incident will be reported.` });
        break;
      case 'clear':
        setLines([]);
        setInput('');
        return;
      case 'exit':
        onClose();
        return;
      default:
        out.push({ kind: 'err', text: `${name}: command not found. Try 'help'.` });
    }

    setLines((l) => [...l, ...out]);
    if (cmd) setHistory((h) => [cmd, ...h]);
    setHistIndex(-1);
    setInput('');
  };

  return (
    <div
      className="fixed inset-0 z-[900] flex items-end justify-center bg-ink/40 p-3 backdrop-blur-sm sm:items-center"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Interactive terminal"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-[70vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0D0C0F] shadow-2xl"
      >
        <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-brand" />
          <span className="font-mono text-[11px] tracking-[0.1em] text-white/40">
            {PROFILE.initials.toLowerCase()}@bangkok:~
          </span>
          <button
            type="button"
            onClick={onClose}
            className="ml-auto font-mono text-[11px] text-white/40 hover:text-white"
          >
            esc
          </button>
        </div>

        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto px-4 py-3 font-mono text-[12.5px] leading-relaxed"
          onClick={() => inputRef.current?.focus()}
        >
          {lines.map((l, i) => (
            <div
              key={i}
              className={
                l.kind === 'in'
                  ? 'text-brand'
                  : l.kind === 'err'
                    ? 'text-red-400/80'
                    : 'whitespace-pre-wrap text-white/70'
              }
            >
              {l.kind === 'in' ? `$ ${l.text}` : l.text}
            </div>
          ))}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              run(input);
            }}
            className="mt-1 flex items-center gap-2"
          >
            <span className="text-brand">$</span>
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                // Shell-style history on the arrow keys.
                if (e.key === 'ArrowUp') {
                  e.preventDefault();
                  const next = Math.min(histIndex + 1, history.length - 1);
                  if (next >= 0) {
                    setHistIndex(next);
                    setInput(history[next]);
                  }
                }
                if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  const next = histIndex - 1;
                  setHistIndex(next);
                  setInput(next >= 0 ? history[next] : '');
                }
              }}
              spellCheck={false}
              autoComplete="off"
              aria-label="Terminal input"
              className="flex-1 bg-transparent text-white/90 caret-brand outline-none"
            />
          </form>
        </div>
      </div>
    </div>
  );
}
