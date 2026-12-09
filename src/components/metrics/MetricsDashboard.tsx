import React from 'react';
import { useApp } from '../../context/AppContext';
import { Flame, CheckCircle2, Clock, TrendingUp, Zap } from 'lucide-react';

export const MetricsDashboard: React.FC = () => {
  const { tasks, pomodoroSessions, currentStreak } = useApp();

  const last7Days: { dateStr: string; label: string; tasksCompleted: number; pomoMinutes: number }[] = [];
  const now = new Date();
  const todayStr = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString().split('T')[0];

  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const dayName = d.toLocaleDateString('es-ES', { weekday: 'short' });
    const dayNumber = d.getDate();

    const tasksCount = tasks.filter(t => t.completedAt && t.completedAt.split('T')[0] === dateStr).length;
    const pomoMinutes = pomodoroSessions
      .filter(p => p.completedAt.split('T')[0] === dateStr)
      .reduce((acc, curr) => acc + curr.durationMinutes, 0);

    last7Days.push({
      dateStr,
      label: `${dayName} ${dayNumber}`,
      tasksCompleted: tasksCount,
      pomoMinutes,
    });
  }

  const totalWeeklyPomoMinutes = last7Days.reduce((acc, d) => acc + d.pomoMinutes, 0);
  const totalWeeklyHours = (totalWeeklyPomoMinutes / 60).toFixed(1);
  const totalWeeklyTasks = last7Days.reduce((acc, d) => acc + d.tasksCompleted, 0);
  const todayPomoMinutes = last7Days.find(d => d.dateStr === todayStr)?.pomoMinutes || 0;
  const maxTaskIn7Days = Math.max(...last7Days.map(d => d.tasksCompleted), 1);

  return (
    <div className="space-y-5">
      {/* 4 KPI Cards with larger tabular data */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Racha Card */}
        <div className="liquid-card rounded-2xl p-5 flex items-center gap-4">
          <div className="p-3 bg-amber-500/15 border border-amber-500/25 rounded-2xl text-amber-500 dark:text-amber-400 shrink-0">
            <Flame className="w-7 h-7" />
          </div>
          <div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">
              Racha Actual
            </span>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-3xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                {currentStreak}
              </span>
              <span className="text-xs text-amber-600 dark:text-amber-400 font-semibold">
                {currentStreak === 1 ? 'día' : 'días'}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Días seguidos activos
            </p>
          </div>
        </div>

        {/* Today Focus Card */}
        <div className="liquid-card rounded-2xl p-5 flex items-center gap-4">
          <div className="p-3 bg-sky-500/15 border border-sky-500/25 rounded-2xl text-sky-600 dark:text-sky-400 shrink-0">
            <Zap className="w-7 h-7" />
          </div>
          <div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">
              Enfoque Hoy
            </span>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-3xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                {todayPomoMinutes}m
              </span>
              <span className="text-xs text-sky-600 dark:text-sky-400 font-semibold">
                Pomodoro
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Registrados hoy
            </p>
          </div>
        </div>

        {/* Weekly Focus Time Card */}
        <div className="liquid-card rounded-2xl p-5 flex items-center gap-4">
          <div className="p-3 bg-indigo-500/15 border border-indigo-500/25 rounded-2xl text-indigo-600 dark:text-indigo-400 shrink-0">
            <Clock className="w-7 h-7" />
          </div>
          <div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">
              Horas Semana
            </span>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-3xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                {totalWeeklyHours}h
              </span>
              <span className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold">
                ({totalWeeklyPomoMinutes}m)
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Últimos 7 días
            </p>
          </div>
        </div>

        {/* Weekly Tasks Card */}
        <div className="liquid-card rounded-2xl p-5 flex items-center gap-4">
          <div className="p-3 bg-emerald-500/15 border border-emerald-500/25 rounded-2xl text-emerald-600 dark:text-emerald-400 shrink-0">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">
              Completadas
            </span>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-3xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                {totalWeeklyTasks}
              </span>
              <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                tareas
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              En los últimos 7 días
            </p>
          </div>
        </div>
      </div>

      {/* 7-Day Bar Chart */}
      <div className="liquid-glass rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="w-4.5 h-4.5 text-indigo-500 dark:text-indigo-400" />
              <span>Productividad de los Últimos 7 Días (HU-12)</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Tareas finalizadas y minutos de enfoque acumulados por día.
            </p>
          </div>
          <span className="text-xs font-mono font-bold tabular-nums px-3 py-1 liquid-glass-subtle text-slate-700 dark:text-slate-200 rounded-full self-start sm:self-auto">
            {totalWeeklyTasks} tareas • {totalWeeklyHours}h enfoque
          </span>
        </div>

        {/* Bar Chart Visual */}
        <div className="h-48 flex items-end justify-between gap-3 sm:gap-5 pt-6 pb-2 px-2 border-b border-slate-900/10 dark:border-white/10">
          {last7Days.map(day => {
            const heightPercent =
              day.tasksCompleted > 0 ? Math.max((day.tasksCompleted / maxTaskIn7Days) * 100, 14) : 6;
            const isToday = day.dateStr === todayStr;

            return (
              <div key={day.dateStr} className="flex-1 flex flex-col items-center h-full justify-end group">
                {/* Always visible numeric badge when > 0, or hover details */}
                <div className="mb-1.5 text-xs font-mono font-bold tabular-nums text-slate-700 dark:text-slate-200">
                  {day.tasksCompleted > 0 ? day.tasksCompleted : ''}
                </div>

                {/* Hover detail popover */}
                <div className="opacity-0 group-hover:opacity-100 transition duration-150 mb-1 px-2.5 py-1 liquid-glass-elevated text-[11px] font-mono rounded-lg text-slate-800 dark:text-slate-100 pointer-events-none whitespace-nowrap">
                  {day.tasksCompleted} tareas • {day.pomoMinutes}m
                </div>

                {/* The Bar */}
                <div
                  style={{ height: `${heightPercent}%` }}
                  className={`w-full max-w-[44px] rounded-t-xl transition-all duration-300 ${
                    day.tasksCompleted > 0
                      ? isToday
                        ? 'bg-gradient-to-t from-indigo-600 to-sky-400 shadow-md shadow-indigo-500/30'
                        : 'bg-gradient-to-t from-indigo-600/80 to-indigo-400/90 group-hover:from-indigo-500 group-hover:to-sky-400'
                      : 'bg-slate-900/8 dark:bg-white/10'
                  }`}
                ></div>

                {/* Day Label */}
                <span
                  className={`text-xs font-mono mt-2.5 capitalize ${
                    isToday
                      ? 'text-indigo-600 dark:text-indigo-400 font-bold'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {day.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
