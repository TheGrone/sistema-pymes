import React, { useState } from 'react';
import {
  CheckCircle2,
  FileText,
  Lock,
  Scale,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useTenant, type LegalSectionType } from '../../context/TenantContext';
import type { LegalClaim } from '../../types/erp';
import { formatChileanRut } from '../../utils/formatters';

export const LegalCenterModal: React.FC = () => {
  const {
    legalModalSection,
    openLegalModal,
    closeLegalModal,
    currentPyme,
    currentUser,
    submitLegalClaim,
  } = useTenant();

  const [claimType, setClaimType] = useState<LegalClaim['type']>('GARANTIA_LEGAL');
  const [customerName, setCustomerName] = useState(currentUser?.name || '');
  const [customerEmail, setCustomerEmail] = useState(currentUser?.email || '');
  const [customerRut, setCustomerRut] = useState(currentUser?.rut || '');
  const [orderReference, setOrderReference] = useState('');
  const [detail, setDetail] = useState('');
  const [createdTicket, setCreatedTicket] = useState<LegalClaim | null>(null);

  if (!legalModalSection) return null;

  const tabs: { id: LegalSectionType; label: string; icon: React.ReactNode }[] = [
    { id: 'terms', label: 'Términos (DS N° 6)', icon: <FileText className="h-3.5 w-3.5" /> },
    { id: 'consumer_rights', label: 'Garantía 6 Meses', icon: <ShieldCheck className="h-3.5 w-3.5" /> },
    { id: 'privacy', label: 'Privacidad (Ley 19.628)', icon: <Lock className="h-3.5 w-3.5" /> },
    { id: 'claims', label: 'Libro Postventa / Reclamos', icon: <Scale className="h-3.5 w-3.5" /> },
  ];

  const handleClaimSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ticket = submitLegalClaim({
      pymeId: currentPyme.id,
      pymeName: currentPyme.businessName,
      type: claimType,
      customerName: customerName.trim(),
      customerEmail: customerEmail.trim(),
      customerRut: customerRut.trim() || undefined,
      orderReference: orderReference.trim() || undefined,
      detail: detail.trim(),
    });
    setCreatedTicket(ticket);
    setDetail('');
    setOrderReference('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto">
      <div className="my-6 w-full max-w-3xl rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-7 shadow-2xl max-h-[92vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
        {/* Cabecera */}
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-slate-900 dark:bg-indigo-600 text-white flex items-center justify-center shrink-0">
              <Scale className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                Centro Normativo y Protección al Consumidor
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Cumplimiento Ley N° 19.496, Ley Pro-Consumidor N° 21.398, DS N° 6 y Ley N° 19.628 (Chile)
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              setCreatedTicket(null);
              closeLegalModal();
            }}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 transition cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navegación de Secciones Legales */}
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar py-3 border-b border-slate-100 dark:border-slate-800">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => {
                setCreatedTicket(null);
                openLegalModal(t.id);
              }}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                legalModalSection === t.id
                  ? 'bg-slate-900 text-white dark:bg-indigo-600'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {/* 1. TÉRMINOS Y CONDICIONES DE CONTRATACIÓN (DS N° 6) */}
        {legalModalSection === 'terms' && (
          <div className="mt-5 space-y-4 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-4 border border-slate-200/80 dark:border-slate-700">
              <h3 className="font-extrabold text-slate-900 dark:text-white text-sm mb-2">
                1. Identificación Oficial del Proveedor Vendedor (Art. 10 DS N° 6)
              </h3>
              <p>
                Cada transacción celebrada en la vitrina activa se realiza directamente con el proveedor{' '}
                <strong className="text-slate-900 dark:text-white">{currentPyme.razonSocial}</strong>, RUT{' '}
                <strong className="font-mono text-slate-900 dark:text-white">
                  {currentPyme.rutEmpresa}
                </strong>
                , giro comercial <em>"{currentPyme.giroComercial}"</em>, domiciliado en{' '}
                <strong>
                  {currentPyme.address}, {currentPyme.city}
                </strong>
                , representado en sede por <strong>{currentPyme.branchManagerName}</strong> (contacto:{' '}
                {currentPyme.ownerEmail} / {currentPyme.branchManagerPhone}).
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                2. Precios, Impuestos y Documentos Tributarios (SII)
              </h4>
              <p>
                Todos los precios publicados en pesos chilenos (CLP) incluyen el Impuesto al Valor
                Agregado (<strong>IVA 19%</strong>) conforme al artículo 30 de la Ley N° 19.496. Antes de
                confirmar el pago se exhibe el desglose exacto de Monto Neto, IVA y Total Final,
                permitiendo optar por <strong>Boleta Electrónica (DTE 39)</strong> o{' '}
                <strong>Factura Electrónica (DTE 33)</strong>.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                3. Disponibilidad de Stock, Entrega y Retiro en Sede
              </h4>
              <p>
                El stock informado en cada producto corresponde a inventario disponible en tiempo real.
                El retiro presencial en la sucursal informada es gratuito presentando el folio DTE.
              </p>
            </div>
          </div>
        )}

        {/* 2. DERECHOS DEL CONSUMIDOR Y GARANTÍA LEGAL 6 MESES */}
        {legalModalSection === 'consumer_rights' && (
          <div className="mt-5 space-y-4 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 p-4 border border-emerald-200 dark:border-emerald-800/70">
              <h3 className="font-extrabold text-emerald-950 dark:text-emerald-200 text-sm mb-1.5">
                Garantía Legal 6 Meses — Derecho de Triple Opción ("3x3" Ley N° 21.398)
              </h3>
              <p className="text-emerald-900 dark:text-emerald-300">
                Si un producto nuevo presenta fallas de fabricación, deficiencias de calidad o no es apto
                para su uso normal dentro de los <strong>6 meses siguientes a su recepción</strong>, el
                consumidor tiene derecho irrenunciable a elegir libremente entre:
              </p>
              <ul className="list-disc pl-5 mt-2 space-y-1 font-semibold text-emerald-950 dark:text-emerald-200">
                <li>1. El cambio gratuito del producto por uno nuevo;</li>
                <li>2. La reparación gratuita del bien; o</li>
                <li>3. La devolución íntegra del dinero pagado, presentando su Boleta o Factura.</li>
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                Derecho a Retracto en Compras Electrónicas (Art. 3 bis Ley N° 19.496)
              </h4>
              <p>
                En compras celebradas por medios electrónicos, el consumidor dispone de un plazo de{' '}
                <strong>10 días corridos contados desde la recepción del producto</strong> para poner
                término unilateral al contrato, restituyendo el bien sin uso y en su embalaje original.
              </p>
            </div>
          </div>
        )}

        {/* 3. POLÍTICA DE PRIVACIDAD Y PROTECCIÓN DE DATOS */}
        {legalModalSection === 'privacy' && (
          <div className="mt-5 space-y-4 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            <div className="space-y-2">
              <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                1. Protección de Datos Personales (Ley N° 19.628 y Ley N° 21.719)
              </h4>
              <p>
                Los datos personales recolectados (nombre, RUT, correo electrónico y teléfono) se utilizan
                única y exclusivamente para procesar pedidos, emitir documentos tributarios electrónicos
                ante el SII y gestionar garantías postventa. Nunca comercializamos ni cedemos datos a
                terceros sin consentimiento expreso.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                2. Seguridad Criptográfica y Aislamiento Multi-Tenant
              </h4>
              <p>
                Las contraseñas nunca se almacenan en texto plano: se derivan mediante{' '}
                <strong>PBKDF2-HMAC-SHA256 con 120.000 iteraciones</strong> y sal aleatoria única de 128
                bits, junto con bloqueo automático frente a intentos reiterados.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                3. Ejercicio de Derechos ARCO
              </h4>
              <p>
                El titular puede solicitar en todo momento el Acceso, Rectificación, Cancelación u
                Oposición de sus datos personales a través del Libro Digital de Postventa o escribiendo a{' '}
                <strong>{currentPyme.ownerEmail}</strong>.
              </p>
            </div>
          </div>
        )}

        {/* 4. LIBRO DIGITAL DE POSTVENTA, GARANTÍAS Y RECLAMOS */}
        {legalModalSection === 'claims' && (
          <div className="mt-5 space-y-4">
            {createdTicket && (
              <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 p-4 text-xs space-y-1.5">
                <div className="flex items-center gap-2 font-extrabold text-emerald-900 dark:text-emerald-200 text-sm">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  <span>Constancia Ingresada Oficialmente</span>
                </div>
                <p className="text-emerald-800 dark:text-emerald-300">
                  Código de Seguimiento: <strong className="font-mono">{createdTicket.ticketCode}</strong>{' '}
                  · Dirigida a <strong>{createdTicket.pymeName}</strong>. El proveedor responderá dentro
                  de un máximo de 48 horas hábiles.
                </p>
              </div>
            )}

            <form onSubmit={handleClaimSubmit} className="space-y-3.5 text-xs">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Tipo de Solicitud Legal *
                  </label>
                  <select
                    value={claimType}
                    onChange={(e) => setClaimType(e.target.value as LegalClaim['type'])}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-semibold dark:text-white"
                  >
                    <option value="GARANTIA_LEGAL">Garantía Legal 6 Meses (Ley 21.398)</option>
                    <option value="RETRACTO">Derecho a Retracto 10 Días</option>
                    <option value="RECLAMO">Reclamo Formal de Servicio</option>
                    <option value="CONSULTA">Ejercicio Derechos Datos ARCO / Consulta</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    N° Folio Boleta/Factura o Pedido (Opcional)
                  </label>
                  <input
                    type="text"
                    placeholder="Ej: DTE-39-482910"
                    value={orderReference}
                    onChange={(e) => setOrderReference(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 font-mono text-xs dark:text-white"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Nombre Completo *
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    RUT Consumidor
                  </label>
                  <input
                    type="text"
                    placeholder="18.456.720-2"
                    maxLength={12}
                    value={customerRut}
                    onChange={(e) => setCustomerRut(formatChileanRut(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 font-mono text-xs dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Correo de Respuesta *
                  </label>
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Detalle de los hechos y petición concreta *
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Describe el motivo de tu solicitud (cambio, devolución, retracto o reclamo)..."
                  value={detail}
                  onChange={(e) => setDetail(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs dark:text-white"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 dark:bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-slate-800 dark:hover:bg-indigo-500 transition cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                Registrar Solicitud con Folio Oficial
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
