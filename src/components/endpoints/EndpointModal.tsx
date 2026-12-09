import React, { useState, useEffect } from 'react';
import type { EndpointItem } from '../../types';
import { useApp } from '../../context/AppContext';
import { X, Globe, Plus, Trash2 } from 'lucide-react';

interface EndpointModalProps {
  endpoint: EndpointItem | null;
  isOpen: boolean;
  onClose: () => void;
}

export const EndpointModal: React.FC<EndpointModalProps> = ({ endpoint, isOpen, onClose }) => {
  const { addEndpoint, updateEndpoint, deleteEndpoint } = useApp();

  const [name, setName] = useState('');
  const [method, setMethod] = useState<EndpointItem['method']>('GET');
  const [url, setUrl] = useState('');
  const [headersList, setHeadersList] = useState<{ key: string; value: string }[]>([
    { key: 'Accept', value: 'application/json' },
  ]);
  const [body, setBody] = useState('');

  useEffect(() => {
    if (endpoint) {
      setName(endpoint.name);
      setMethod(endpoint.method);
      setUrl(endpoint.url);
      const hdrs = Object.entries(endpoint.headers || {}).map(([key, value]) => ({ key, value }));
      setHeadersList(hdrs.length > 0 ? hdrs : [{ key: 'Accept', value: 'application/json' }]);
      setBody(endpoint.body || '');
    } else {
      setName('');
      setMethod('GET');
      setUrl('');
      setHeadersList([{ key: 'Accept', value: 'application/json' }]);
      setBody('');
    }
  }, [endpoint, isOpen]);

  if (!isOpen) return null;

  const handleAddHeader = () => {
    setHeadersList([...headersList, { key: '', value: '' }]);
  };

  const handleRemoveHeader = (index: number) => {
    setHeadersList(headersList.filter((_, idx) => idx !== index));
  };

  const handleHeaderChange = (index: number, field: 'key' | 'value', val: string) => {
    const next = [...headersList];
    next[index][field] = val;
    setHeadersList(next);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !url.trim()) return;

    const headersRecord: Record<string, string> = {};
    headersList.forEach(h => {
      if (h.key.trim()) {
        headersRecord[h.key.trim()] = h.value.trim();
      }
    });

    if (endpoint) {
      updateEndpoint(endpoint.id, {
        name: name.trim(),
        method,
        url: url.trim(),
        headers: headersRecord,
        body: method !== 'GET' ? body.trim() : undefined,
      });
    } else {
      addEndpoint({
        name: name.trim(),
        method,
        url: url.trim(),
        headers: headersRecord,
        body: method !== 'GET' ? body.trim() : undefined,
      });
    }
    onClose();
  };

  const handleDelete = () => {
    if (endpoint && window.confirm('¿Seguro que deseas eliminar este servicio?')) {
      deleteEndpoint(endpoint.id);
      onClose();
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-md"
    >
      <div
        onClick={e => e.stopPropagation()}
        className="liquid-glass-elevated rounded-2xl w-full max-w-xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-900/10 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-indigo-500/15 border border-indigo-500/20 rounded-xl text-indigo-600 dark:text-indigo-400">
              <Globe className="w-4 h-4" />
            </div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {endpoint ? 'Editar Servicio / Endpoint' : 'Nuevo Servicio / Endpoint'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-900 dark:hover:text-white p-1.5 rounded-lg hover:bg-slate-900/5 dark:hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
              Nombre del Servicio <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              autoFocus
              placeholder="Ej: API de Usuarios, Auth Service..."
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 liquid-glass-subtle rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="sm:col-span-1">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                Método
              </label>
              <select
                value={method}
                onChange={e => setMethod(e.target.value as any)}
                className="w-full px-3 py-2.5 liquid-glass-subtle rounded-xl text-slate-900 dark:text-white font-mono font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/40 text-sm"
              >
                <option value="GET" className="dark:bg-slate-900">GET</option>
                <option value="POST" className="dark:bg-slate-900">POST</option>
                <option value="PUT" className="dark:bg-slate-900">PUT</option>
                <option value="PATCH" className="dark:bg-slate-900">PATCH</option>
                <option value="DELETE" className="dark:bg-slate-900">DELETE</option>
              </select>
            </div>

            <div className="sm:col-span-3">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                URL del Endpoint <span className="text-rose-500">*</span>
              </label>
              <input
                type="url"
                required
                placeholder="https://api.tudominio.com/v1/resource"
                value={url}
                onChange={e => setUrl(e.target.value)}
                className="w-full px-3.5 py-2.5 liquid-glass-subtle rounded-xl text-slate-900 dark:text-white font-mono text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
              />
            </div>
          </div>

          {/* Headers */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                Headers HTTP
              </label>
              <button
                type="button"
                onClick={handleAddHeader}
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Agregar Header</span>
              </button>
            </div>

            <div className="space-y-2">
              {headersList.map((hdr, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Clave (Authorization)"
                    value={hdr.key}
                    onChange={e => handleHeaderChange(idx, 'key', e.target.value)}
                    className="flex-1 px-3 py-2 liquid-glass-subtle rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 font-mono focus:outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Valor (Bearer ...)"
                    value={hdr.value}
                    onChange={e => handleHeaderChange(idx, 'value', e.target.value)}
                    className="flex-1 px-3 py-2 liquid-glass-subtle rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 font-mono focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveHeader(idx)}
                    className="p-1.5 text-slate-400 hover:text-rose-500"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Body if not GET */}
          {method !== 'GET' && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider mb-1.5">
                Cuerpo de la Petición (JSON)
              </label>
              <textarea
                rows={4}
                placeholder={'{\n  "email": "user@example.com"\n}'}
                value={body}
                onChange={e => setBody(e.target.value)}
                className="w-full p-3.5 bg-slate-950 border border-slate-800/80 dark:border-white/10 rounded-xl text-slate-100 font-mono text-[13px] focus:outline-none focus:ring-2 focus:ring-indigo-500/40 resize-none leading-relaxed"
              />
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-900/10 dark:border-white/10">
            {endpoint ? (
              <button
                type="button"
                onClick={handleDelete}
                className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 px-3 py-2 rounded-xl hover:bg-rose-500/10 transition"
              >
                <Trash2 className="w-4 h-4" />
                Eliminar
              </button>
            ) : (
              <div></div>
            )}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm text-slate-600 dark:text-slate-300 rounded-xl hover:bg-slate-900/5 dark:hover:bg-white/10 transition"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 rounded-xl shadow-md shadow-indigo-500/25 transition active:scale-95"
              >
                {endpoint ? 'Guardar Cambios' : 'Guardar Endpoint'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
