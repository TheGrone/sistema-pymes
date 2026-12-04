import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  Fingerprint,
  KeyRound,
  Lock,
  Mail,
  MapPin,
  Phone,
  Plus,
  Power,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  X,
  XCircle,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import { formatChileanRut, isValidChileanRut } from '../../utils/formatters';
import { OperationsHealthPanel } from './OperationsHealthPanel';

const BRAND_COLORS = ['#b45309', '#0369a1', '#047857', '#6d28d9', '#be123c', '#0f172a'];

export const PlatformManager: React.FC = () => {
  const {
    pymes,
    pendingPymes,
    auditLogs,
    approvePymeApplication,
    rejectPymeApplication,
    createPyme,
    togglePymeActive,
    selectPymeById,
    setRole,
  } = useTenant();

  // Inicia en la bandeja de solicitudes si existen PyMEs esperando validación
  const [adminTab, setAdminTab] = useState<'requests' | 'directory' | 'security' | 'operations'>(
    pendingPymes.length > 0 ? 'requests' : 'directory'
  );
  const [severityFilter, setSeverityFilter] = useState<'ALL' | 'INFO' | 'WARN' | 'CRITICAL'>('ALL');

  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    businessName: '',
    razonSocial: '',
    rutEmpresa: '',
    ownerEmail: '',
    rubro: '',
    city: 'Viña del Mar',
    accentColor: BRAND_COLORS[0],
    address: '',
    branchManagerName: '',
    branchManagerRole: 'Representante Legal',
    branchManagerPhone: '+56 9 ',
    branchManagerEmail: '',
    branchHours: 'Lunes a Viernes: 09:00 a 19:00 hrs',
    password: 'Pyme#2026!Secure',
  });

  const approvedPymes = useMemo(
    () => pymes.filter((p) => !p.approvalStatus || p.approvalStatus === 'APPROVED'),
    [pymes]
  );

  const rejectedPymes = useMemo(
    () => pymes.filter((p) => p.approvalStatus === 'REJECTED'),
    [pymes]
  );

  const filteredLogs = useMemo(() => {
    if (severityFilter === 'ALL') return auditLogs;
    return auditLogs.filter((l) => l.severity === severityFilter);
  }, [auditLogs, severityFilter]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidChileanRut(form.rutEmpresa)) {
      alert('Por favor ingresa un RUT tributario válido (Módulo 11).');
      return;
    }
    setLoading(true);
    try {
      await createPyme(
        {
          businessName: form.businessName.trim(),
          razonSocial: form.razonSocial.trim() || `${form.businessName.trim()} SpA`,
          rutEmpresa: formatChileanRut(form.rutEmpresa),
          giroComercial: form.rubro.trim(),
          ownerEmail: form.ownerEmail.trim().toLowerCase(),
          rubro: form.rubro.trim(),
          city: form.city.trim(),
          accentColor: form.accentColor,
          address: form.address.trim() || `Av. Principal 100, ${form.city}`,
          branchManagerName: form.branchManagerName.trim() || 'Encargado Principal',
          branchManagerRole: form.branchManagerRole.trim(),
          branchManagerPhone: form.branchManagerPhone.trim(),
          branchManagerEmail: form.branchManagerEmail.trim() || form.ownerEmail.trim().toLowerCase(),
          branchHours: form.branchHours.trim(),
          mapQuery: `${form.address}, ${form.city}, Chile`,
          allowsRetracto: true,
        },
        form.password.trim() || 'Pyme#2026!Secure'
      );

      setForm({
        businessName: '',
        razonSocial: '',
        rutEmpresa: '',
        ownerEmail: '',
        rubro: '',
        city: 'Viña del Mar',
        accentColor: BRAND_COLORS[0],
        address: '',
        branchManagerName: '',
        branchManagerRole: 'Representante Legal',
        branchManagerPhone: '+56 9 ',
        branchManagerEmail: '',
        branchHours: 'Lunes a Viernes: 09:00 a 19:00 hrs',
        password: 'Pyme#2026!Secure',
      });
      setIsModalOpen(false);
    } catch {
      alert('Error registrando la nueva empresa.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmReject = (pymeId: string) => {
    rejectPymeApplication(
      pymeId,
      rejectReason || 'Antecedentes de carpeta tributaria o RUT representante no superaron auditoría.'
    );
    setRejectingId(null);
    setRejectReason('');
  };

  const enterPymeWorkspace = (pymeId: string) => {
    selectPymeById(pymeId);
    setRole('PYME_ADMIN');
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-3.5 py-4 sm:px-6 sm:py-6">
      {/* Cabecera Global Super Admin */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-sm">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                Consola Maestra & Gobernanza KYB
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Validación de PyMEs fidedignas, control multi-tenant y auditoría criptográfica en tiempo real.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 transition cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Alta Directa Verificada
        </button>
      </div>

      {/* Pestañas del Panel Maestro */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar border-b border-slate-200 pb-3 dark:border-slate-800">
        <button
          onClick={() => setAdminTab('requests')}
          className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
            adminTab === 'requests'
              ? 'bg-amber-500 text-slate-950 shadow-sm'
              : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          <ClipboardCheck className="h-4 w-4" />
          <span>Solicitudes de Ingreso PyME</span>
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-black ${
              adminTab === 'requests'
                ? 'bg-slate-950 text-amber-300'
                : pendingPymes.length > 0
                  ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                  : 'bg-slate-100 text-slate-500 dark:bg-slate-800'
            }`}
          >
            {pendingPymes.length}
          </span>
        </button>

        <button
          onClick={() => setAdminTab('directory')}
          className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
            adminTab === 'directory'
              ? 'bg-slate-900 text-white shadow-sm dark:bg-indigo-600'
              : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          <Building2 className="h-4 w-4" />
          <span>PyMEs Verificadas ({approvedPymes.length})</span>
        </button>

        <button
          onClick={() => setAdminTab('security')}
          className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
            adminTab === 'security'
              ? 'bg-slate-900 text-white shadow-sm dark:bg-indigo-600'
              : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          <Fingerprint className="h-4 w-4 text-emerald-500" />
          <span>Seguridad & Auditoría ({auditLogs.length})</span>
        </button>

        <button
          onClick={() => setAdminTab('operations')}
          className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
            adminTab === 'operations'
              ? 'bg-slate-900 text-white shadow-sm dark:bg-indigo-600'
              : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          <Activity className="h-4 w-4 text-indigo-500" />
          <span>Backups, SEO & Analítica (20/20)</span>
        </button>
      </div>

      {/* =====================================================================
          PESTAÑA 1: SOLICITUDES DE INGRESO KYB (VALIDACIÓN DE PYMES FIDEDIGNAS)
         ===================================================================== */}
      {adminTab === 'requests' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-amber-200/80 bg-amber-50/60 p-4 text-xs text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200 flex items-start gap-3">
            <ShieldAlert className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-extrabold text-sm">Protocolo de Verificación Fidedigna (KYB)</p>
              <p className="mt-0.5 opacity-90">
                Revisa la consistencia algorítmica Módulo 11 del RUT Empresa, RUT Representante Legal,
                Folio de Carpeta Tributaria SII y sede física antes de habilitar la tienda en la vitrina
                pública.
              </p>
            </div>
          </div>

          {pendingPymes.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500 mb-2" />
              <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                ¡Todo al día! No hay solicitudes pendientes de revisión
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Cuando una nueva empresa solicite admisión desde el formulario de registro, aparecerá aquí.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {pendingPymes.map((pyme) => {
                const companyRutOk = isValidChileanRut(pyme.rutEmpresa);
                const repRutOk = pyme.legalRepRut ? isValidChileanRut(pyme.legalRepRut) : false;

                return (
                  <div
                    key={pyme.id}
                    className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-12 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 shrink-0">
                          {pyme.logoUrl ? (
                            <img
                              src={pyme.logoUrl}
                              alt={pyme.businessName}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div
                              className="flex h-full w-full items-center justify-center font-bold text-white"
                              style={{ backgroundColor: pyme.accentColor }}
                            >
                              {pyme.businessName.slice(0, 2).toUpperCase()}
                            </div>
                          )}
                        </div>
                        <div>
                          <span className="inline-block rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-black text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                            EN REVISIÓN DE ANTECEDENTES · {pyme.createdAt}
                          </span>
                          <h3 className="text-base font-black text-slate-900 dark:text-white mt-0.5">
                            {pyme.businessName}
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {pyme.razonSocial}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Matriz Automática de Validación Fidedigna */}
                    <div className="grid gap-2 sm:grid-cols-2 rounded-2xl bg-slate-50 p-3.5 text-xs dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70">
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">
                          RUT Empresa SII
                        </span>
                        <div className="flex items-center gap-1.5 font-mono font-bold text-slate-900 dark:text-white">
                          <span>{pyme.rutEmpresa}</span>
                          {companyRutOk ? (
                            <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-sans text-[10px] font-extrabold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                              ✓ Mód.11 Válido
                            </span>
                          ) : (
                            <span className="rounded bg-rose-100 px-1.5 py-0.5 font-sans text-[10px] font-extrabold text-rose-700">
                              Inválido
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">
                          RUT Representante Legal
                        </span>
                        <div className="flex items-center gap-1.5 font-mono font-bold text-slate-900 dark:text-white">
                          <span>{pyme.legalRepRut || 'No informado'}</span>
                          {repRutOk && (
                            <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-sans text-[10px] font-extrabold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                              ✓ Verificado
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">
                          Carpeta Tributaria SII
                        </span>
                        <p className="font-mono font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1">
                          <FileCheck2 className="h-3.5 w-3.5 shrink-0" />
                          {pyme.siiFolderCode || 'SII-PENDIENTE'}
                        </p>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[10px] font-bold uppercase text-slate-400 block">
                          Giro Declarado
                        </span>
                        <p className="text-slate-700 dark:text-slate-300 truncate" title={pyme.giroComercial}>
                          {pyme.giroComercial}
                        </p>
                      </div>
                    </div>

                    {/* Datos de Contacto y Sede */}
                    <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                      <p className="flex items-center gap-2">
                        <UserCheck className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <span>
                          <strong>Representante:</strong> {pyme.branchManagerName} ({pyme.branchManagerRole})
                        </span>
                      </p>
                      <p className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <span>
                          <strong>Domicilio Sede:</strong> {pyme.address}, {pyme.city}
                        </span>
                      </p>
                      <p className="flex items-center gap-2">
                        <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <span className="font-mono text-[11px]">{pyme.ownerEmail}</span>
                        <span>•</span>
                        <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <span>{pyme.branchManagerPhone}</span>
                      </p>
                    </div>

                    {/* Cuadro de Motivo de Rechazo si está activo */}
                    {rejectingId === pyme.id && (
                      <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-3 space-y-2 dark:border-rose-900/60 dark:bg-rose-950/30">
                        <label className="block text-xs font-bold text-rose-900 dark:text-rose-200">
                          Indica la observación de rechazo para auditoría:
                        </label>
                        <input
                          type="text"
                          placeholder="Ej: Carpeta tributaria SII expirada o giro no coincidente..."
                          value={rejectReason}
                          onChange={(e) => setRejectReason(e.target.value)}
                          className="w-full rounded-xl border border-rose-300 bg-white px-3 py-1.5 text-xs dark:border-rose-800 dark:bg-slate-900 dark:text-white"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setRejectingId(null)}
                            className="rounded-lg px-3 py-1 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
                          >
                            Cancelar
                          </button>
                          <button
                            type="button"
                            onClick={() => handleConfirmReject(pyme.id)}
                            className="rounded-lg bg-rose-600 px-3 py-1 text-xs font-bold text-white hover:bg-rose-700 cursor-pointer"
                          >
                            Confirmar Rechazo
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Botones de Decisión del Super Admin */}
                    <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => setRejectingId(pyme.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-300 transition cursor-pointer"
                      >
                        <XCircle className="h-4 w-4" />
                        Rechazar
                      </button>

                      <button
                        type="button"
                        onClick={() => approvePymeApplication(pyme.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-4 py-2 text-xs font-extrabold text-white shadow-sm transition cursor-pointer"
                      >
                        <BadgeCheck className="h-4 w-4" />
                        Validar Fidedigna y Activar Tienda
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Historial de Solicitudes Rechazadas */}
          {rejectedPymes.length > 0 && (
            <div className="space-y-2.5 pt-4 border-t border-slate-200 dark:border-slate-800">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                Solicitudes Rechazadas ({rejectedPymes.length})
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {rejectedPymes.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-rose-200/60 bg-white p-3.5 text-xs dark:border-rose-900/40 dark:bg-slate-900"
                  >
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">
                        {p.businessName} <span className="font-mono text-slate-400">({p.rutEmpresa})</span>
                      </p>
                      <p className="text-[11px] text-rose-600 dark:text-rose-400">
                        Motivo: {p.rejectionReason}
                      </p>
                    </div>
                    <button
                      onClick={() => approvePymeApplication(p.id)}
                      className="shrink-0 rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-[11px] font-bold text-slate-700 dark:text-slate-300 hover:bg-emerald-50 hover:text-emerald-700 transition cursor-pointer"
                    >
                      Reconsiderar y Aprobar
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          PESTAÑA 2: DIRECTORIO DE PYMES VERIFICADAS Y OPERATIVAS
         ===================================================================== */}
      {adminTab === 'directory' && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {approvedPymes.map((pyme) => (
            <div
              key={pyme.id}
              className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-5 shadow-xs transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="h-12 w-12 rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-800">
                    {pyme.logoUrl ? (
                      <img
                        src={pyme.logoUrl}
                        alt={pyme.businessName}
                        className="h-full w-full rounded-xl object-cover"
                      />
                    ) : (
                      <div
                        className="flex h-full w-full items-center justify-center font-bold text-white text-sm rounded-xl"
                        style={{ backgroundColor: pyme.accentColor }}
                      >
                        {pyme.businessName.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                  </div>

                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      pyme.active
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                        : 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300'
                    }`}
                  >
                    {pyme.active ? 'Verificada · Operativa' : 'Suspendida'}
                  </span>
                </div>

                <h2 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                  {pyme.businessName}
                </h2>
                <p className="text-[11px] font-mono text-indigo-600 dark:text-indigo-400 font-semibold">
                  RUT {pyme.rutEmpresa} · {pyme.razonSocial}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {pyme.rubro} · {pyme.city}
                </p>

                <div className="mt-3 space-y-1.5 rounded-2xl bg-slate-50 p-2.5 text-xs text-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
                  <div className="flex items-center gap-1.5 font-mono text-[11px]">
                    <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{pyme.ownerEmail}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-400">
                    <UserCheck className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{pyme.branchManagerName}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-400">
                    <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{pyme.address}</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                <button
                  onClick={() => togglePymeActive(pyme.id)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
                >
                  <Power className="h-3.5 w-3.5" />
                  {pyme.active ? 'Suspender' : 'Reactivar'}
                </button>

                <button
                  onClick={() => enterPymeWorkspace(pyme.id)}
                  disabled={!pyme.active}
                  className="inline-flex items-center gap-1 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100 disabled:opacity-40 dark:bg-indigo-950/70 dark:text-indigo-300 dark:hover:bg-indigo-900/60 cursor-pointer"
                >
                  Auditar Panel
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* =====================================================================
          PESTAÑA 3: CENTRO DE SEGURIDAD CRIPTOGRÁFICA Y BITÁCORA DE AUDITORÍA
         ===================================================================== */}
      {adminTab === 'security' && (
        <div className="space-y-6">
          {/* Resumen de Capas Activas de Seguridad */}
          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                  Hash PBKDF2-SHA256
                </span>
                <Lock className="h-4 w-4 text-emerald-500" />
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                120.000 iteraciones + sal única de 128 bits y comparación constante anti-timing.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                  Doble Factor (2FA OTP)
                </span>
                <Fingerprint className="h-4 w-4 text-indigo-500" />
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Código temporal criptográfico de 6 dígitos obligatorio para Super Admin y PyMEs.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                  Sesión Firmada HMAC
                </span>
                <ShieldCheck className="h-4 w-4 text-violet-500" />
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Revocación inmediata ante intentos de adulterar roles o privilegios en almacenamiento local.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                  Rate-Limit & Anti-XSS
                </span>
                <AlertTriangle className="h-4 w-4 text-amber-500" />
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Bloqueo automático tras 5 fallos consecutivos y sanitización estricta de entradas.
              </p>
            </div>
          </div>

          {/* Bitácora Inmutable de Auditoría */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3 dark:border-slate-800">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Bitácora de Eventos de Seguridad y Gobernanza KYB
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Registro cronológico de accesos 2FA, bloqueos preventivos y resoluciones de PyMEs.
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                {(['ALL', 'INFO', 'WARN', 'CRITICAL'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    onClick={() => setSeverityFilter(lvl)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
                      severityFilter === lvl
                        ? 'bg-slate-900 text-white dark:bg-indigo-600'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {lvl === 'ALL' ? 'Todos' : lvl}
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-96 overflow-y-auto">
              {filteredLogs.map((log) => (
                <div
                  key={log.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-black ${
                          log.severity === 'CRITICAL'
                            ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                            : log.severity === 'WARN'
                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                              : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                        }`}
                      >
                        {log.severity} · {log.eventType}
                      </span>
                      <span className="font-mono text-[11px] font-bold text-slate-700 dark:text-slate-300">
                        {log.actorEmail}
                      </span>
                      <span className="text-[11px] text-slate-400">({log.deviceInfo})</span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300">{log.description}</p>
                  </div>

                  <span className="font-mono text-[11px] text-slate-400 shrink-0">
                    {log.timestamp}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          PESTAÑA 4: BACKUPS PROBADOS, CORE WEB VITALS, SEO Y ANALÍTICA GA4
         ===================================================================== */}
      {adminTab === 'operations' && <OperationsHealthPanel />}

      {/* Modal Alta Directa Verificada por Super Admin */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto">
          <div className="my-6 w-full max-w-lg rounded-3xl bg-white p-5 sm:p-6 shadow-2xl max-h-[92vh] overflow-y-auto dark:border dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Alta Directa de PyME Verificada
                </h2>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="mt-4 space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Nombre Comercial
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="Ej: Panadería El Faro"
                    value={form.businessName}
                    onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    RUT Empresa (SII)
                  </label>
                  <input
                    required
                    type="text"
                    maxLength={12}
                    placeholder="77.412.890-5"
                    value={form.rutEmpresa}
                    onChange={(e) => setForm({ ...form, rutEmpresa: formatChileanRut(e.target.value) })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Razón Social
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="Sociedad El Faro SpA"
                    value={form.razonSocial}
                    onChange={(e) => setForm({ ...form, razonSocial: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Giro Comercial
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="Alimentos, Ferretería..."
                    value={form.rubro}
                    onChange={(e) => setForm({ ...form, rubro: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Correo Corporativo (Login)
                  </label>
                  <input
                    required
                    type="email"
                    placeholder="admin@elfaro.cl"
                    value={form.ownerEmail}
                    onChange={(e) => setForm({ ...form, ownerEmail: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Contraseña Inicial de Acceso
                  </label>
                  <div className="relative mt-1">
                    <KeyRound className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      required
                      type="text"
                      placeholder="Mínimo 8 caracteres"
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 font-mono text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Ciudad
                  </label>
                  <input
                    required
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Dirección Sede
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="Calle Prat 123"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Nombre Representante
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="Carlos Martínez"
                    value={form.branchManagerName}
                    onChange={(e) => setForm({ ...form, branchManagerName: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Teléfono / WhatsApp
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="+56 9 1234 5678"
                    value={form.branchManagerPhone}
                    onChange={(e) => setForm({ ...form, branchManagerPhone: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Color de Marca
                </label>
                <div className="flex gap-2">
                  {BRAND_COLORS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setForm({ ...form, accentColor: hex })}
                      className={`h-7 w-7 rounded-full border-2 transition cursor-pointer ${
                        form.accentColor === hex
                          ? 'border-slate-900 scale-110 dark:border-white'
                          : 'border-transparent'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-xl bg-slate-900 px-5 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50 dark:bg-indigo-600 dark:hover:bg-indigo-700 cursor-pointer"
                >
                  {loading ? 'Creando PyME...' : 'Crear Espacio PyME'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
