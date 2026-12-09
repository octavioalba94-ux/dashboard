import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Calendar, Save, CheckCircle2, AlertOctagon, Lightbulb, Trophy, History } from 'lucide-react';

export const DailyStandupForm: React.FC = () => {
  const { dailyStandups, saveDailyStandup, showToast } = useApp();

  const todayStr = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);

  const [achievements, setAchievements] = useState('');
  const [learnings, setLearnings] = useState('');
  const [blockers, setBlockers] = useState('');

  useEffect(() => {
    const existing = dailyStandups.find(s => s.date === selectedDate);
    if (existing) {
      setAchievements(existing.achievements);
      setLearnings(existing.learnings);
      setBlockers(existing.blockers);
    } else {
      setAchievements('');
      setLearnings('');
      setBlockers('');
    }
  }, [selectedDate, dailyStandups]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!achievements.trim() && !learnings.trim() && !blockers.trim()) {
      showToast('Por favor completa al menos una respuesta para guardar');
      return;
    }

    saveDailyStandup({
      date: selectedDate,
      achievements: achievements.trim(),
      learnings: learnings.trim(),
      blockers: blockers.trim(),
    });
  };

  const recentStandups = [...dailyStandups].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);

  return (
    <div className="liquid-glass rounded-2xl p-6 flex flex-col justify-between space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-900/10 dark:border-white/10">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Trophy className="w-4.5 h-4.5 text-amber-500" />
            <span>Cierre Diario (Daily Standup - HU-11)</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Reflexiona sobre tu avance, aprendizajes y bloqueos del día.
          </p>
        </div>

        {/* Date Selector */}
        <div className="flex items-center gap-2 liquid-glass-subtle px-3 py-1.5 rounded-xl self-start sm:self-auto text-xs">
          <Calendar className="w-4 h-4 text-slate-400" />
          <input
            type="date"
            value={selectedDate}
            onChange={e => setSelectedDate(e.target.value)}
            className="bg-transparent text-xs text-slate-900 dark:text-white focus:outline-none cursor-pointer font-mono font-semibold"
          />
        </div>
      </div>

      {/* 3 Questions */}
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>1. ¿Qué logré hoy?</span>
          </label>
          <textarea
            rows={2}
            value={achievements}
            onChange={e => setAchievements(e.target.value)}
            placeholder="Funcionalidades terminadas, tareas completadas, bugs resueltos..."
            className="w-full px-3.5 py-2 liquid-glass-subtle rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 resize-none leading-relaxed"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5 flex items-center gap-1.5">
            <Lightbulb className="w-4 h-4 text-amber-500" />
            <span>2. ¿Qué aprendí nuevo?</span>
          </label>
          <textarea
            rows={2}
            value={learnings}
            onChange={e => setLearnings(e.target.value)}
            placeholder="Nuevas funciones, conceptos de código, comandos aprendidos..."
            className="w-full px-3.5 py-2 liquid-glass-subtle rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 resize-none leading-relaxed"
          />
        </div>

        <div>
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5 flex items-center gap-1.5">
            <AlertOctagon className="w-4 h-4 text-rose-500" />
            <span>3. ¿Qué me bloqueó?</span>
          </label>
          <textarea
            rows={2}
            value={blockers}
            onChange={e => setBlockers(e.target.value)}
            placeholder="Dudas técnicas, problemas de dependencias, falta de contexto..."
            className="w-full px-3.5 py-2 liquid-glass-subtle rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 resize-none leading-relaxed"
          />
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-900/10 dark:border-white/10">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
            {dailyStandups.some(s => s.date === selectedDate)
              ? '✓ Guardado para esta fecha'
              : 'Sin registro para esta fecha'}
          </span>
          <button
            type="submit"
            className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white rounded-xl text-xs font-semibold transition active:scale-95 shadow-md shadow-indigo-500/20"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Guardar Cierre</span>
          </button>
        </div>
      </form>

      {/* Recent Standups History */}
      {recentStandups.length > 0 && (
        <div className="pt-3 border-t border-slate-900/10 dark:border-white/10 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400">
            <History className="w-3.5 h-3.5" />
            <span>Registros recientes:</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {recentStandups.map(entry => (
              <button
                key={entry.id}
                type="button"
                onClick={() => setSelectedDate(entry.date)}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono transition ${
                  selectedDate === entry.date
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'liquid-glass-subtle text-slate-600 dark:text-slate-300 hover:bg-white/80 dark:hover:bg-white/10'
                }`}
              >
                {entry.date}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
