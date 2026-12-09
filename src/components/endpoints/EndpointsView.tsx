import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import type { EndpointItem } from '../../types';
import { EndpointModal } from './EndpointModal';
import {
  Globe,
  Plus,
  Search,
  CheckCircle2,
  AlertCircle,
  Edit2,
  Copy,
  Check,
  Send,
  Loader2,
  Trash2,
  Eraser,
} from 'lucide-react';

export const EndpointsView: React.FC = () => {
  const { endpoints, updateEndpoint, deleteEndpoint, showToast } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMethod, setSelectedMethod] = useState<string>('all');
  const [selectedEndpointForEdit, setSelectedEndpointForEdit] = useState<EndpointItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loadingMap, setLoadingMap] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleOpenCreateModal = () => {
    setSelectedEndpointForEdit(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (ep: EndpointItem) => {
    setSelectedEndpointForEdit(ep);
    setIsModalOpen(true);
  };

  const handleTestEndpoint = async (ep: EndpointItem) => {
    setLoadingMap(prev => ({ ...prev, [ep.id]: true }));
    const startTime = performance.now();

    try {
      const options: RequestInit = {
        method: ep.method,
        headers: ep.headers,
      };

      if (ep.method !== 'GET' && ep.body) {
        options.body = ep.body;
      }

      const res = await fetch(ep.url, options);
      const elapsedMs = Math.round(performance.now() - startTime);

      let responseText = '';
      try {
        const json = await res.json();
        responseText = JSON.stringify(json, null, 2);
      } catch {
        responseText = await res.text();
      }

      const byteSize = new Blob([responseText]).size;
      const sizeStr = byteSize > 1024 ? `${(byteSize / 1024).toFixed(1)} KB` : `${byteSize} B`;

      updateEndpoint(ep.id, {
        lastStatus: res.status,
        lastResponse: `// Tiempo: ${elapsedMs} ms • Tamaño: ${sizeStr} • Status: ${res.status} ${res.statusText}\n${responseText}`,
        lastTestedAt: new Date().toISOString(),
      });
    } catch (err: any) {
      updateEndpoint(ep.id, {
        lastStatus: 0,
        lastResponse: `Error de conexión / CORS:\n${err.message || 'No se pudo conectar con el servidor'}\n\nNota: Si pruebas una API local o externa desde el navegador, el servidor debe permitir CORS.`,
        lastTestedAt: new Date().toISOString(),
      });
    } finally {
      setLoadingMap(prev => ({ ...prev, [ep.id]: false }));
    }
  };

  const handleCopyResponse = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    showToast('Respuesta copiada');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleClearResponse = (id: string) => {
    updateEndpoint(id, { lastResponse: undefined, lastStatus: undefined, lastTestedAt: undefined });
  };

  const filteredEndpoints = endpoints.filter(ep => {
    const matchesSearch =
      ep.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ep.url.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesMethod = selectedMethod === 'all' || ep.method === selectedMethod;
    return matchesSearch && matchesMethod;
  });

  const getMethodBadge = (method: string) => {
    switch (method) {
      case 'GET':
        return 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25';
      case 'POST':
        return 'bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 border-indigo-500/25';
      case 'PUT':
        return 'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/25';
      case 'PATCH':
        return 'bg-purple-500/12 text-purple-700 dark:text-purple-300 border-purple-500/25';
      case 'DELETE':
        return 'bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/25';
      default:
        return 'liquid-glass-subtle text-slate-700 dark:text-slate-300';
    }
  };

  const getStatusBadge = (status?: number) => {
    if (status === undefined) return null;
    if (status >= 200 && status < 300) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold font-mono bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25">
          <CheckCircle2 className="w-3.5 h-3.5" />
          {status} OK
        </span>
      );
    }
    if (status >= 400 && status < 500) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold font-mono bg-amber-500/12 text-amber-700 dark:text-amber-300 border border-amber-500/25">
          <AlertCircle className="w-3.5 h-3.5" />
          {status} Error
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold font-mono bg-rose-500/12 text-rose-700 dark:text-rose-300 border border-rose-500/25">
        <AlertCircle className="w-3.5 h-3.5" />
        {status === 0 ? 'Fallo CORS' : `${status} Error`}
      </span>
    );
  };

  return (
    <div className="flex flex-col h-full space-y-4">
      {/* Top Filter Bar */}
      <div className="liquid-glass rounded-2xl p-3.5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-1 max-w-lg">
          <div className="relative w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar por nombre o URL de servicio..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 liquid-glass-subtle rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <select
            value={selectedMethod}
            onChange={e => setSelectedMethod(e.target.value)}
            className="px-3 py-2 liquid-glass-subtle rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
          >
            <option value="all" className="dark:bg-slate-900">Todos los Métodos</option>
            <option value="GET" className="dark:bg-slate-900">GET</option>
            <option value="POST" className="dark:bg-slate-900">POST</option>
            <option value="PUT" className="dark:bg-slate-900">PUT</option>
            <option value="PATCH" className="dark:bg-slate-900">PATCH</option>
            <option value="DELETE" className="dark:bg-slate-900">DELETE</option>
          </select>

          <button
            onClick={handleOpenCreateModal}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white rounded-xl text-xs sm:text-sm font-semibold transition active:scale-95 shadow-md shadow-indigo-500/25"
          >
            <Plus className="w-4 h-4" />
            <span>Nuevo Endpoint</span>
          </button>
        </div>
      </div>

      {/* Endpoints List */}
      <div className="space-y-3.5 flex-1 overflow-y-auto pr-1">
        {endpoints.length === 0 ? (
          <div className="py-16 text-center liquid-glass rounded-2xl p-8">
            <Globe className="w-12 h-12 text-slate-400 dark:text-slate-500 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Sin endpoints registrados</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto mt-1.5 mb-6 leading-relaxed">
              Registra las URLs de tus APIs o microservicios para monitorear su disponibilidad y probar respuestas JSON en vivo.
            </p>
            <button
              onClick={handleOpenCreateModal}
              className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white rounded-xl text-sm font-semibold transition active:scale-95 shadow-md shadow-indigo-500/25"
            >
              + Registrar Primer Endpoint
            </button>
          </div>
        ) : filteredEndpoints.length === 0 ? (
          <div className="py-12 text-center text-slate-500 dark:text-slate-400 text-sm">
            No se encontraron endpoints con los filtros seleccionados
          </div>
        ) : (
          filteredEndpoints.map(ep => {
            const isLoading = !!loadingMap[ep.id];
            const isCopied = copiedId === ep.id;

            return (
              <div
                key={ep.id}
                className="liquid-card rounded-2xl p-5 space-y-3.5"
              >
                {/* Top Info Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <span
                      className={`font-mono text-xs font-bold px-2.5 py-1 rounded-lg border shrink-0 ${getMethodBadge(
                        ep.method
                      )}`}
                    >
                      {ep.method}
                    </span>
                    <div className="min-w-0">
                      <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                        {ep.name}
                      </h4>
                      <p className="font-mono text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {ep.url}
                      </p>
                    </div>
                  </div>

                  {/* Actions & Status */}
                  <div className="flex items-center flex-wrap gap-2 shrink-0 self-end sm:self-auto">
                    {getStatusBadge(ep.lastStatus)}

                    <button
                      onClick={() => handleTestEndpoint(ep)}
                      disabled={isLoading}
                      className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 disabled:opacity-60 text-white rounded-xl text-xs font-semibold transition active:scale-95 shadow-sm"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Probando...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-3.5 h-3.5" />
                          <span>Probar</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => handleOpenEditModal(ep)}
                      className="p-2 text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-900/5 dark:hover:bg-white/10 rounded-xl transition"
                      title="Editar endpoint"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => {
                        if (window.confirm(`¿Eliminar el servicio "${ep.name}"?`)) {
                          deleteEndpoint(ep.id);
                        }
                      }}
                      className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 rounded-xl transition"
                      title="Eliminar endpoint"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Headers */}
                {ep.headers && Object.keys(ep.headers).length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="text-slate-500 dark:text-slate-400 font-semibold">Headers:</span>
                    {Object.entries(ep.headers).map(([k, v]) => (
                      <span
                        key={k}
                        className="liquid-glass-subtle text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded-md font-mono text-[11px]"
                      >
                        {k}: {v}
                      </span>
                    ))}
                  </div>
                )}

                {/* Response Viewer */}
                {ep.lastResponse && (
                  <div className="rounded-xl overflow-hidden bg-slate-950 border border-slate-800/80 dark:border-white/10">
                    <div className="flex items-center justify-between px-4 py-2 bg-slate-900/90 border-b border-slate-800 text-xs text-slate-400 font-mono">
                      <span>Respuesta HTTP</span>
                      <div className="flex items-center gap-3">
                        {ep.lastTestedAt && (
                          <span className="text-slate-500">
                            {new Date(ep.lastTestedAt).toLocaleTimeString()}
                          </span>
                        )}
                        <button
                          onClick={() => handleCopyResponse(ep.id, ep.lastResponse!)}
                          className="flex items-center gap-1 text-slate-300 hover:text-white"
                        >
                          {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{isCopied ? 'Copiado' : 'Copiar'}</span>
                        </button>
                        <button
                          onClick={() => handleClearResponse(ep.id)}
                          className="flex items-center gap-1 text-slate-400 hover:text-rose-400"
                          title="Limpiar respuesta"
                        >
                          <Eraser className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <pre className="p-4 text-[13px] font-mono text-emerald-300/95 overflow-x-auto max-h-60 leading-relaxed">
                      <code>{ep.lastResponse}</code>
                    </pre>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      <EndpointModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        endpoint={selectedEndpointForEdit}
      />
    </div>
  );
};
