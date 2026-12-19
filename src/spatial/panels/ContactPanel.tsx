/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AlertCircle, ArrowRight, Calendar, Phone } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { SPATIAL_COLORS, SPATIAL_SITE_CONFIG } from '../config/theme.ts';
import {
  type ContactFormFields,
  type InquiryProduct,
  validateInquiryForm,
} from '../utils/contactForm.ts';
import { ContactSubmittedView } from './ContactSubmittedView.tsx';

const PRODUCT_CHOICES: Array<{ id: InquiryProduct; label: string; accent: string }> = [
  { id: 'strata', label: 'FIORA Strata', accent: SPATIAL_COLORS.brandCyan },
  { id: 'iris', label: 'FIORA Iris', accent: SPATIAL_COLORS.iris },
  { id: 'not_sure', label: 'Both / Not sure', accent: SPATIAL_COLORS.text },
];

export function ContactPanel() {
  const [fields, setFields] = useState<ContactFormFields>({
    fullName: '',
    workEmail: '',
    organization: '',
    product: 'not_sure',
    roleOrEnvironment: '',
    honeypot: '',
  });
  const [status, setStatus] = useState<'idle' | 'submitting' | 'submitted' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [refId, setRefId] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validationError = validateInquiryForm(fields);
    if (validationError) {
      setErrorMessage(validationError);
      setStatus('error');
      return;
    }

    const generatedRef = `FIO-${Math.floor(1000 + Math.random() * 9000)}`;
    setErrorMessage('');
    setStatus('submitting');

    if (fields.honeypot.trim().length > 0 || !SPATIAL_SITE_CONFIG.contactEndpoint) {
      setRefId(generatedRef);
      setStatus('submitted');
      return;
    }

    try {
      const response = await fetch(SPATIAL_SITE_CONFIG.contactEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          refId: generatedRef,
          fullName: fields.fullName.trim(),
          workEmail: fields.workEmail.trim(),
          organization: fields.organization.trim(),
          product: fields.product,
          roleOrEnvironment: fields.roleOrEnvironment.trim(),
          submittedAt: new Date().toISOString(),
        }),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      setRefId(generatedRef);
      setStatus('submitted');
    } catch {
      setErrorMessage(
        `Unable to reach submission endpoint. Email ${SPATIAL_SITE_CONFIG.contactEmail} directly.`,
      );
      setStatus('error');
    }
  };

  if (status === 'submitted') {
    return (
      <ContactSubmittedView
        refId={refId}
        fields={fields}
        onEdit={() => setStatus('idle')}
      />
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <header className="space-y-1.5">
        <p className="font-mono text-xs tracking-[0.16em] text-[#93A7C1] uppercase">
          Talk to FIORA
        </p>
        <h1 className="font-display text-2xl font-semibold text-[#EEF3F8]">
          Request a 20-minute walkthrough
        </h1>
        <p className="text-xs text-[#93A7C1]">
          Response expected {SPATIAL_SITE_CONFIG.replySla}. Direct:{' '}
          <a
            href={`mailto:${SPATIAL_SITE_CONFIG.contactEmail}`}
            className="text-[#CBD8E8] underline hover:text-[#EEF3F8]"
          >
            {SPATIAL_SITE_CONFIG.contactEmail}
          </a>
          {' · '}
          <span className="inline-flex items-center gap-1">
            <Phone className="inline h-3 w-3" aria-hidden="true" />
            {SPATIAL_SITE_CONFIG.contactPhone}
          </span>
        </p>
      </header>

      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={fields.honeypot}
        onChange={(e) => setFields((f) => ({ ...f, honeypot: e.target.value }))}
        className="hidden"
      />

      <div className="flex flex-wrap gap-2">
        {PRODUCT_CHOICES.map((choice) => {
          const active = fields.product === choice.id;
          return (
            <button
              key={choice.id}
              type="button"
              onClick={() => setFields((f) => ({ ...f, product: choice.id }))}
              className={`cursor-pointer rounded-md border px-3 py-1.5 font-mono text-xs transition-colors ${
                active
                  ? 'border-white/40 bg-white/12 text-[#EEF3F8]'
                  : 'border-white/12 text-[#93A7C1] hover:text-[#CBD8E8]'
              }`}
              style={active ? { borderColor: choice.accent } : undefined}
            >
              {choice.label}
            </button>
          );
        })}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block space-y-1 text-xs text-[#CBD8E8]">
          <span>Full name *</span>
          <input
            type="text"
            required
            value={fields.fullName}
            onChange={(e) => setFields((f) => ({ ...f, fullName: e.target.value }))}
            placeholder="Your name"
            className="w-full rounded-md border border-white/15 bg-[#070D17] px-3 py-2 text-sm text-[#EEF3F8] placeholder:text-[#93A7C1]/50 focus:border-[#EEF3F8] focus:outline-none"
          />
        </label>

        <label className="block space-y-1 text-xs text-[#CBD8E8]">
          <span>Work email *</span>
          <input
            type="email"
            required
            value={fields.workEmail}
            onChange={(e) => setFields((f) => ({ ...f, workEmail: e.target.value }))}
            placeholder="name@organisation.com"
            className="w-full rounded-md border border-white/15 bg-[#070D17] px-3 py-2 text-sm text-[#EEF3F8] placeholder:text-[#93A7C1]/50 focus:border-[#EEF3F8] focus:outline-none"
          />
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block space-y-1 text-xs text-[#CBD8E8]">
          <span>Organisation</span>
          <input
            type="text"
            value={fields.organization}
            onChange={(e) => setFields((f) => ({ ...f, organization: e.target.value }))}
            placeholder="Bank, retail network, or facility"
            className="w-full rounded-md border border-white/15 bg-[#070D17] px-3 py-2 text-sm text-[#EEF3F8] placeholder:text-[#93A7C1]/50 focus:border-[#EEF3F8] focus:outline-none"
          />
        </label>

        <label className="block space-y-1 text-xs text-[#CBD8E8]">
          <span>Environment or focus</span>
          <input
            type="text"
            value={fields.roleOrEnvironment}
            onChange={(e) => setFields((f) => ({ ...f, roleOrEnvironment: e.target.value }))}
            placeholder="ALM, risk, branch operations..."
            className="w-full rounded-md border border-white/15 bg-[#070D17] px-3 py-2 text-sm text-[#EEF3F8] placeholder:text-[#93A7C1]/50 focus:border-[#EEF3F8] focus:outline-none"
          />
        </label>
      </div>

      {status === 'error' && errorMessage && (
        <p role="alert" className="flex items-center gap-2 font-mono text-xs text-[#E59A38]">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3 border-t border-white/10 pt-3">
        <button
          type="submit"
          disabled={status === 'submitting'}
          className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-[#EEF3F8] px-5 py-2.5 text-sm font-semibold text-[#070D17] hover:opacity-90 disabled:opacity-50"
        >
          <span>{status === 'submitting' ? 'Sending...' : 'Request walkthrough'}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>

        {SPATIAL_SITE_CONFIG.calendarUrl && (
          <a
            href={SPATIAL_SITE_CONFIG.calendarUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md border border-white/15 px-3.5 py-2.5 font-mono text-xs text-[#CBD8E8] hover:border-white/35"
          >
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Book calendar slot</span>
          </a>
        )}
      </div>
    </form>
  );
}
