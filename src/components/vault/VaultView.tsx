import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Lock,
  Unlock,
  Key,
  Eye,
  EyeOff,
  Copy,
  Check,
  Plus,
  Trash2,
  FileCode2,
  X,
  Search,
  Upload,
} from 'lucide-react';

export const VaultView: React.FC = () => {
  const {
    secrets,
    addSecret,
    addManySecrets,
    deleteSecret,
    vaultPin,
    changeVaultPin,
    isVaultUnlocked,
    setIsVaultUnlocked,
    showToast,
  } = useApp();

  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [isImportingBlock, setIsImportingBlock] = useState(false);
  const [bulkEnvText, setBulkEnvText] = useState('');
  const [bulkEnvTarget, setBulkEnvTarget] = useState('development');

  const [newKey, setNewKey] = useState('');
  const [newValue, setNewValue] = useState('');
  const [newEnv, setNewEnv] = useState('development');

  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [isChangingPin, setIsChangingPin] = useState(false);
  const [currentPinAttempt, setCurrentPinAttempt] = useState('');
  const [newPinCandidate, setNewPinCandidate] = useState('');

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === vaultPin) {
      setIsVaultUnlocked(true);
      setPinError(false);
      setPinInput('');
      showToast('Bóveda desbloqueada');
    } else {
      setPinError(true);
    }
  };

  const handleLock = () => {
    setIsVaultUnlocked(false);
    setRevealedIds({});
    showToast('Bóveda bloqueada');
  };

  const toggleReveal = (id: string) => {
    setRevealedIds(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const allRevealed = secrets.length > 0 && secrets.every(s => revealedIds[s.id]);
  const toggleRevealAll = () => {
    if (allRevealed) {
      setRevealedIds({});
    } else {
      const next: Record<string, boolean> = {};
      secrets.forEach(s => {
        next[s.id] = true;
      });
      setRevealedIds(next);
    }
  };

  const handleCopyValue = (id: string, val: string) => {
    navigator.clipboard.writeText(val);
    setCopiedId(id);
    showToast('¡Valor copiado al portapapeles!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleAddSecret = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKey.trim() || !newValue.trim()) return;

    addSecret({
      key: newKey.trim().toUpperCase().replace(/\s+/g, '_'),
      value: newValue.trim(),
      environment: newEnv,
    });

    setNewKey('');
    setNewValue('');
    setIsAdding(false);
  };

  const handleBulkImport = (e: React.FormEvent) => {
    e.preventDefault();
    const lines = bulkEnvText.split('\n');
    const parsed: { key: string; value: string; environment: string }[] = [];

    lines.forEach(line => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) return;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx <= 0) return;
      const key = trimmed.slice(0, eqIdx).trim().toUpperCase().replace(/\s+/g, '_');
      let val = trimmed.slice(eqIdx + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (key) {
        parsed.push({ key, value: val, environment: bulkEnvTarget });
      }
    });

    if (parsed.length === 0) {
      showToast('No se detectaron líneas válidas KEY=VALUE');
      return;
    }

    addManySecrets(parsed);
    setBulkEnvText('');
    setIsImportingBlock(false);
  };

  const handleExportEnv = () => {
    if (secrets.length === 0) {
      showToast('No hay variables para exportar');
      return;
    }
    const envContent = secrets
      .map(s => `# [${s.environment}]\n${s.key}="${s.value}"`)
      .join('\n\n');

    const blob = new Blob([envContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '.env.backup';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Archivo .env descargado');
  };

  const handleChangePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentPinAttempt !== vaultPin) {
      showToast('El PIN actual es incorrecto');
      return;
    }
    if (newPinCandidate.length < 4) {
      showToast('El nuevo PIN debe tener al menos 4 caracteres');
      return;
    }
    changeVaultPin(newPinCandidate);
    setIsChangingPin(false);
    setCurrentPinAttempt('');
    setNewPinCandidate('');
  };

  const filteredSecrets = secrets.filter(
    s =>
      s.key.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.environment.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Header Info */}
      <div className="liquid-glass rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div
            className={`p-3 rounded-2xl border ${
              isVaultUnlocked
                ? 'bg-emerald-500/12 border-emerald-500/25 text-emerald-600 dark:text-emerald-400'
                : 'bg-rose-500/12 border-rose-500/25 text-rose-600 dark:text-rose-400'
            }`}
          >
            {isVaultUnlocked ? <Unlock className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Bóveda de Variables (.env)
              </h2>
              <span
                className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                  isVaultUnlocked
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                    : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30'
                }`}
              >
                {isVaultUnlocked ? 'Desbloqueada' : 'Bloqueada'}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Credenciales y cadenas de conexión protegidas por clave maestra.
            </p>
          </div>
        </div>

        <div className="flex items-center flex-wrap gap-2 self-end sm:self-auto">
          {isVaultUnlocked ? (
            <>
              {secrets.length > 0 && (
                <button
                  onClick={handleExportEnv}
                  className="flex items-center gap-1.5 px-3 py-2 liquid-glass-subtle hover:bg-white/80 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-semibold transition"
                  title="Descargar variables en formato .env"
                >
                  <FileCode2 className="w-3.5 h-3.5" />
                  <span>Exportar .env</span>
                </button>
              )}
              <button
                onClick={() => setIsChangingPin(true)}
                className="flex items-center gap-1.5 px-3 py-2 liquid-glass-subtle hover:bg-white/80 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-semibold transition"
              >
                <Key className="w-3.5 h-3.5" />
                <span>Cambiar PIN</span>
              </button>
              <button
                onClick={handleLock}
                className="flex items-center gap-1.5 px-3.5 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-semibold transition active:scale-95 shadow-sm"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Bloquear</span>
              </button>
            </>
          ) : (
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
              PIN por defecto: 1234
            </span>
          )}
        </div>
      </div>

      {/* Challenge screen if locked */}
      {!isVaultUnlocked ? (
        <div className="liquid-glass rounded-2xl p-8 sm:p-10 flex flex-col items-center justify-center text-center max-w-md mx-auto">
          <div className="p-4 liquid-glass-subtle rounded-2xl text-rose-500 dark:text-rose-400 mb-4">
            <Lock className="w-9 h-9" />
          </div>

          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Ingresa el PIN de la Bóveda
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 mb-6">
            Clave maestra requerida para revelar o copiar valores sensibles.
          </p>

          <form onSubmit={handleUnlock} className="w-full space-y-3">
            <input
              type="password"
              autoFocus
              maxLength={12}
              placeholder="PIN (por defecto 1234)"
              value={pinInput}
              onChange={e => {
                setPinInput(e.target.value);
                setPinError(false);
              }}
              className="w-full px-4 py-3 liquid-glass-subtle rounded-xl text-center text-lg font-mono tracking-widest text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />

            {pinError && (
              <p className="text-xs text-rose-500 font-semibold">PIN incorrecto. Intenta de nuevo.</p>
            )}

            <button
              type="submit"
              className="w-full py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white rounded-xl text-sm font-semibold transition active:scale-95 shadow-md shadow-indigo-500/25 flex items-center justify-center gap-2"
            >
              <Unlock className="w-4 h-4" />
              <span>Desbloquear Bóveda</span>
            </button>
          </form>
        </div>
      ) : (
        /* Unlocked */
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Filtrar variables o entorno..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 liquid-glass-subtle rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
              />
            </div>

            <div className="flex items-center flex-wrap gap-2">
              {secrets.length > 0 && (
                <button
                  onClick={toggleRevealAll}
                  className="flex items-center gap-1.5 px-3 py-2 liquid-glass-subtle hover:bg-white/80 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-semibold transition"
                >
                  {allRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{allRevealed ? 'Ocultar todas' : 'Revelar todas'}</span>
                </button>
              )}

              <button
                onClick={() => {
                  setIsImportingBlock(!isImportingBlock);
                  setIsAdding(false);
                }}
                className="flex items-center gap-1.5 px-3 py-2 liquid-glass-subtle hover:bg-white/80 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-semibold transition"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Pegar .env</span>
              </button>

              <button
                onClick={() => {
                  setIsAdding(!isAdding);
                  setIsImportingBlock(false);
                }}
                className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white rounded-xl text-xs font-semibold transition active:scale-95 shadow-md shadow-indigo-500/20"
              >
                <Plus className="w-4 h-4" />
                <span>Agregar Variable</span>
              </button>
            </div>
          </div>

          {/* Add single secret form */}
          {isAdding && (
            <form onSubmit={handleAddSecret} className="p-5 liquid-glass rounded-2xl space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  Nueva Variable de Entorno
                </span>
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="text-slate-400 hover:text-slate-900 dark:hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase mb-1">
                    Clave (.env key)
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="DATABASE_URL"
                    value={newKey}
                    onChange={e => setNewKey(e.target.value)}
                    className="w-full px-3.5 py-2 liquid-glass-subtle rounded-xl text-sm text-slate-900 dark:text-white font-mono placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase mb-1">
                    Valor Sensible
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="postgres://..."
                    value={newValue}
                    onChange={e => setNewValue(e.target.value)}
                    className="w-full px-3.5 py-2 liquid-glass-subtle rounded-xl text-sm text-slate-900 dark:text-white font-mono placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-500 dark:text-slate-400 font-semibold uppercase mb-1">
                    Entorno
                  </label>
                  <select
                    value={newEnv}
                    onChange={e => setNewEnv(e.target.value)}
                    className="w-full px-3.5 py-2 liquid-glass-subtle rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                  >
                    <option value="development" className="dark:bg-slate-900">development</option>
                    <option value="staging" className="dark:bg-slate-900">staging</option>
                    <option value="production" className="dark:bg-slate-900">production</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="px-3.5 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold transition"
                >
                  Guardar Variable
                </button>
              </div>
            </form>
          )}

          {/* Bulk import .env block */}
          {isImportingBlock && (
            <form onSubmit={handleBulkImport} className="p-5 liquid-glass rounded-2xl space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  Importar Bloque .env
                </span>
                <button
                  type="button"
                  onClick={() => setIsImportingBlock(false)}
                  className="text-slate-400 hover:text-slate-900 dark:hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <textarea
                rows={4}
                required
                placeholder={'API_KEY=sk_test_123\nDB_HOST=localhost'}
                value={bulkEnvText}
                onChange={e => setBulkEnvText(e.target.value)}
                className="w-full p-3.5 bg-slate-950 border border-slate-800/80 rounded-xl text-[13px] text-slate-100 font-mono placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 resize-none"
              />
              <div className="flex items-center justify-between">
                <select
                  value={bulkEnvTarget}
                  onChange={e => setBulkEnvTarget(e.target.value)}
                  className="px-3 py-1.5 liquid-glass-subtle rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none"
                >
                  <option value="development" className="dark:bg-slate-900">development</option>
                  <option value="staging" className="dark:bg-slate-900">staging</option>
                  <option value="production" className="dark:bg-slate-900">production</option>
                </select>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsImportingBlock(false)}
                    className="px-3.5 py-1.5 text-xs font-medium text-slate-500"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold transition"
                  >
                    Importar Variables
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* Secrets List */}
          <div className="space-y-2.5">
            {secrets.length === 0 ? (
              <div className="py-14 text-center liquid-glass rounded-2xl p-8 text-slate-500 dark:text-slate-400 text-sm">
                No hay variables en la bóveda. Presiona &quot;+ Agregar Variable&quot; o &quot;Pegar .env&quot; para comenzar.
              </div>
            ) : filteredSecrets.length === 0 ? (
              <div className="py-10 text-center text-slate-500 dark:text-slate-400 text-sm">
                No hay coincidencias para &quot;{searchQuery}&quot;
              </div>
            ) : (
              filteredSecrets.map(s => {
                const isRevealed = !!revealedIds[s.id];
                const isCopied = copiedId === s.id;

                return (
                  <div
                    key={s.id}
                    className="liquid-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2.5 mb-1.5">
                        <span className="font-mono text-sm font-bold text-slate-900 dark:text-white truncate">
                          {s.key}
                        </span>
                        <span className="text-[11px] px-2 py-0.5 rounded-md font-mono liquid-glass-subtle text-slate-600 dark:text-slate-300">
                          {s.environment}
                        </span>
                      </div>

                      <p className="font-mono text-[13px] break-all">
                        {isRevealed ? (
                          <span className="text-emerald-600 dark:text-emerald-400 select-all font-medium">
                            {s.value}
                          </span>
                        ) : (
                          <span className="tracking-widest text-slate-400 dark:text-slate-500 select-none">
                            ••••••••••••••••••••
                          </span>
                        )}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                      <button
                        onClick={() => toggleReveal(s.id)}
                        className="flex items-center gap-1.5 px-3 py-1.5 liquid-glass-subtle hover:bg-white/80 dark:hover:bg-white/10 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 transition"
                        title={isRevealed ? 'Ocultar valor' : 'Revelar valor'}
                      >
                        {isRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        <span>{isRevealed ? 'Ocultar' : 'Revelar'}</span>
                      </button>

                      <button
                        onClick={() => handleCopyValue(s.id, s.value)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold transition shadow-sm active:scale-95"
                        title="Copiar valor"
                      >
                        {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{isCopied ? '¡Copiado!' : 'Copiar'}</span>
                      </button>

                      <button
                        onClick={() => {
                          if (window.confirm(`¿Eliminar la variable ${s.key}?`)) {
                            deleteSecret(s.id);
                          }
                        }}
                        className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-xl transition"
                        title="Eliminar variable"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Change PIN Modal */}
      {isChangingPin && (
        <div
          onClick={() => setIsChangingPin(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-md"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="liquid-glass-elevated rounded-2xl w-full max-w-sm p-6 space-y-4"
          >
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Cambiar PIN de Bóveda</h3>
            <form onSubmit={handleChangePin} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  PIN Actual
                </label>
                <input
                  type="password"
                  required
                  value={currentPinAttempt}
                  onChange={e => setCurrentPinAttempt(e.target.value)}
                  className="w-full px-3.5 py-2 liquid-glass-subtle rounded-xl text-slate-900 dark:text-white font-mono text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  Nuevo PIN (mínimo 4 caracteres)
                </label>
                <input
                  type="password"
                  required
                  value={newPinCandidate}
                  onChange={e => setNewPinCandidate(e.target.value)}
                  className="w-full px-3.5 py-2 liquid-glass-subtle rounded-xl text-slate-900 dark:text-white font-mono text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsChangingPin(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold"
                >
                  Guardar PIN
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
