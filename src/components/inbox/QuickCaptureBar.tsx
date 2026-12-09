import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Sparkles } from 'lucide-react';

export const QuickCaptureBar: React.FC = () => {
  const { addInboxItem } = useApp();
  const [text, setText] = useState('');

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const trimmed = text.trim();
      if (!trimmed) return;
      addInboxItem(trimmed);
      setText('');
    }
  };

  return (
    <div className="relative w-full">
      <div className="relative flex items-center group">
        <Sparkles className="w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 dark:group-focus-within:text-indigo-400 absolute left-3.5 top-1/2 -translate-y-1/2 transition" />
        <input
          type="text"
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Captura rápida al Inbox: escribe una idea, link o pendiente y presiona Enter..."
          className="w-full pl-10 pr-20 py-2 liquid-glass-subtle rounded-xl text-[13px] text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 transition"
        />
        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center pointer-events-none">
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 bg-slate-900/5 dark:bg-white/10 px-2 py-0.5 rounded-md">
            ↵ Enter
          </span>
        </div>
      </div>
    </div>
  );
};
