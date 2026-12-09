import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { Play, Pause, RotateCcw, Clock, Target } from 'lucide-react';
import confetti from 'canvas-confetti';

type TimerMode = 'work' | 'short_break' | 'long_break';

const MODE_CONFIG: Record<TimerMode, { name: string; minutes: number; badge: string }> = {
  work: {
    name: 'Enfoque / Trabajo',
    minutes: 25,
    badge: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/25',
  },
  short_break: {
    name: 'Descanso Corto',
    minutes: 5,
    badge: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
  },
  long_break: {
    name: 'Descanso Largo',
    minutes: 15,
    badge: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/25',
  },
};

const playCompletionChime = () => {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.18);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.55);
  } catch {
    // Audio optional
  }
};

export const PomodoroTimer: React.FC = () => {
  const { tasks, pomodoroSessions, addPomodoroSession } = useApp();
  const [mode, setMode] = useState<TimerMode>('work');
  const [secondsLeft, setSecondsLeft] = useState<number>(25 * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string>('');

  const timerRef = useRef<any>(null);

  const totalSeconds = MODE_CONFIG[mode].minutes * 60;
  const progressPercent = ((totalSeconds - secondsLeft) / totalSeconds) * 100;

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  // Update browser tab title while running
  useEffect(() => {
    const defaultTitle = 'DevHub - Workspace de Productividad del Desarrollador';
    if (isRunning) {
      document.title = `${formattedTime} • ${MODE_CONFIG[mode].name} | DevHub`;
    } else {
      document.title = defaultTitle;
    }
    return () => {
      document.title = defaultTitle;
    };
  }, [isRunning, formattedTime, mode]);

  const handleModeChange = (newMode: TimerMode) => {
    setIsRunning(false);
    setMode(newMode);
    setSecondsLeft(MODE_CONFIG[newMode].minutes * 60);
  };

  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setSecondsLeft(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            setIsRunning(false);
            handleCycleFinished();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, mode, selectedTaskId]);

  const handleCycleFinished = () => {
    playCompletionChime();
    confetti({ particleCount: 60, spread: 65, origin: { y: 0.6 } });

    if (mode === 'work') {
      const linkedTask = tasks.find(t => t.id === selectedTaskId);
      addPomodoroSession({
        taskId: linkedTask?.id,
        taskTitle: linkedTask?.title || 'Sesión Libre de Programación',
        durationMinutes: MODE_CONFIG.work.minutes,
      });
      handleModeChange('short_break');
    } else {
      handleModeChange('work');
    }
  };

  const handleToggle = () => setIsRunning(prev => !prev);
  const handleReset = () => {
    setIsRunning(false);
    setSecondsLeft(MODE_CONFIG[mode].minutes * 60);
  };

  const activeTasks = tasks.filter(t => t.status !== 'done');
  const todayStr = new Date().toISOString().split('T')[0];
  const todaySessions = pomodoroSessions.filter(p => p.completedAt.split('T')[0] === todayStr);

  return (
    <div className="liquid-glass rounded-2xl p-6 flex flex-col items-center justify-between">
      {/* Header Mode Selector */}
      <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <Clock className="w-4.5 h-4.5 text-indigo-500 dark:text-indigo-400" />
          <h3 className="font-bold text-slate-900 dark:text-white text-sm">
            Temporizador Pomodoro (HU-10)
          </h3>
        </div>

        <div className="flex items-center gap-1 liquid-glass-subtle p-1 rounded-xl text-xs">
          <button
            onClick={() => handleModeChange('work')}
            className={`px-2.5 py-1 rounded-lg font-semibold transition ${
              mode === 'work'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            25m Trabajo
          </button>
          <button
            onClick={() => handleModeChange('short_break')}
            className={`px-2.5 py-1 rounded-lg font-semibold transition ${
              mode === 'short_break'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            5m Descanso
          </button>
          <button
            onClick={() => handleModeChange('long_break')}
            className={`px-2.5 py-1 rounded-lg font-semibold transition ${
              mode === 'long_break'
                ? 'bg-sky-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            15m Largo
          </button>
        </div>
      </div>

      {/* Task Linker */}
      <div className="w-full mb-5">
        <div className="flex items-center gap-1.5 mb-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
          <Target className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
          <span>Vincular con tarea activa:</span>
        </div>
        <select
          value={selectedTaskId}
          onChange={e => setSelectedTaskId(e.target.value)}
          className="w-full px-3.5 py-2.5 liquid-glass-subtle rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40 cursor-pointer"
        >
          <option value="" className="dark:bg-slate-900">(Sin vincular / Modo Enfoque Libre)</option>
          {activeTasks.map(t => (
            <option key={t.id} value={t.id} className="dark:bg-slate-900">
              [{t.priority.toUpperCase()}] {t.title}
            </option>
          ))}
        </select>
      </div>

      {/* Circular Display */}
      <div className="relative flex items-center justify-center my-2">
        <svg className="w-56 h-56 transform -rotate-90">
          <circle
            cx="112"
            cy="112"
            r="96"
            className="text-slate-900/8 dark:text-white/10"
            strokeWidth="10"
            stroke="currentColor"
            fill="transparent"
          />
          <circle
            cx="112"
            cy="112"
            r="96"
            className={`${
              mode === 'work'
                ? 'text-indigo-500'
                : mode === 'short_break'
                ? 'text-emerald-500'
                : 'text-sky-500'
            } transition-all duration-500 ease-linear`}
            strokeWidth="10"
            strokeDasharray={2 * Math.PI * 96}
            strokeDashoffset={2 * Math.PI * 96 * (1 - progressPercent / 100)}
            strokeLinecap="round"
            stroke="currentColor"
            fill="transparent"
          />
        </svg>

        <div className="absolute flex flex-col items-center">
          <span className="text-4xl font-mono font-extrabold tabular-nums text-slate-900 dark:text-white tracking-wider">
            {formattedTime}
          </span>
          <span
            className={`text-xs font-semibold mt-2 px-3 py-0.5 rounded-full border ${MODE_CONFIG[mode].badge}`}
          >
            {MODE_CONFIG[mode].name}
          </span>
        </div>
      </div>

      {/* Control Buttons */}
      <div className="flex items-center gap-3 mt-5">
        <button
          onClick={handleToggle}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-sm transition active:scale-95 text-white shadow-md ${
            isRunning
              ? 'bg-amber-600 hover:bg-amber-500 shadow-amber-500/25'
              : 'bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 shadow-indigo-500/25'
          }`}
        >
          {isRunning ? (
            <>
              <Pause className="w-4 h-4" />
              <span>Pausar</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4" />
              <span>{secondsLeft === totalSeconds ? 'Iniciar Enfoque' : 'Continuar'}</span>
            </>
          )}
        </button>

        <button
          onClick={handleReset}
          className="p-2.5 liquid-glass-subtle hover:bg-white/80 dark:hover:bg-white/10 rounded-xl text-slate-600 dark:text-slate-300 transition"
          title="Reiniciar"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Today's sessions summary */}
      <div className="w-full mt-5 pt-4 border-t border-slate-900/10 dark:border-white/10 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-mono">
        <span>Sesiones hoy: <strong className="text-slate-900 dark:text-white">{todaySessions.length}</strong></span>
        <span>
          Total hoy:{' '}
          <strong className="text-indigo-600 dark:text-indigo-400">
            {todaySessions.reduce((acc, s) => acc + s.durationMinutes, 0)} min
          </strong>
        </span>
      </div>
    </div>
  );
};
