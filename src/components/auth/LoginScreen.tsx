import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Layers, Lock, User, Eye, EyeOff, ArrowRight, Sun, Moon, Database, AlertCircle } from 'lucide-react';

export const LoginScreen: React.FC = () => {
  const { login, theme, toggleTheme, databaseError } = useApp();

  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      const res = await login(username, password);
      if (!res.ok) setError(res.error || 'Credenciales inválidas');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="ambient-canvas relative min-h-screen flex flex-col items-center justify-center p-4 overflow-hidden text-slate-900 dark:text-slate-100 transition-colors duration-300">
      {/* Ambient Grid & Floating Orbs */}
      <div className="pointer-events-none fixed inset-0 ambient-grid z-0" />
      <div className="pointer-events-none fixed -top-32 -left-24 w-[480px] h-[480px] rounded-full bg-indigo-400/25 dark:bg-indigo-600/25 blur-[120px] z-0" />
      <div className="pointer-events-none fixed bottom-0 -right-24 w-[440px] h-[440px] rounded-full bg-sky-400/20 dark:bg-sky-500/20 blur-[120px] z-0" />

      {/* Top Right Theme Switch */}
      <div className="fixed top-5 right-5 z-20">
        <button
          type="button"
          onClick={toggleTheme}
          className="p-2.5 rounded-xl liquid-glass hover:scale-105 transition text-slate-700 dark:text-slate-200"
          title={theme === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
        >
          {theme === 'dark' ? (
            <Sun className="w-5 h-5 text-amber-400" />
          ) : (
            <Moon className="w-5 h-5 text-indigo-600" />
          )}
        </button>
      </div>

      {/* Liquid Glass Login Card */}
      <div className="relative z-10 w-full max-w-md liquid-glass-elevated rounded-3xl p-7 sm:p-9 space-y-6">
        {/* Brand */}
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 via-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/35 ring-1 ring-white/30">
            <Layers className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              DevHub Workspace
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Inicia sesión para acceder a tus tareas, áreas y base de conocimiento
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {databaseError && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-3 text-xs text-amber-700 dark:text-amber-200">
              {databaseError}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              Usuario
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                autoFocus
                autoComplete="username"
                placeholder="admin"
                value={username}
                onChange={e => {
                  setUsername(e.target.value);
                  setError(null);
                }}
                className="w-full pl-10 pr-4 py-3 liquid-glass-subtle rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1.5">
              Contraseña
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                placeholder="••••"
                value={password}
                onChange={e => {
                  setPassword(e.target.value);
                  setError(null);
                }}
                className="w-full pl-10 pr-11 py-3 liquid-glass-subtle rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword(prev => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-1"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-rose-500/12 border border-rose-500/25 text-rose-600 dark:text-rose-300 text-xs font-semibold">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting || Boolean(databaseError)}
            className="w-full py-3 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-500/30 ring-1 ring-white/20 transition active:scale-[0.99] flex items-center justify-center gap-2"
          >
            <span>{isSubmitting ? 'Conectando...' : 'Entrar al Workspace'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Shared database information */}
        <div className="pt-4 border-t border-slate-900/10 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1.5 font-mono">
            <Database className="w-3.5 h-3.5 text-emerald-500" />
            Supabase: workspace compartido
          </span>
        </div>
      </div>
    </div>
  );
};
