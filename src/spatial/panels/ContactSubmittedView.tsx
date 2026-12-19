/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Check, CheckCircle2, Copy, Mail } from 'lucide-react';
import { useState } from 'react';
import { SPATIAL_SITE_CONFIG } from '../config/theme.ts';
import {
  buildInquiryMailtoHref,
  formatInquiryBrief,
  type ContactFormFields,
} from '../utils/contactForm.ts';

interface ContactSubmittedViewProps {
  refId: string;
  fields: ContactFormFields;
  onEdit: () => void;
}

export function ContactSubmittedView({
  refId,
  fields,
  onEdit,
}: ContactSubmittedViewProps) {
  const [copied, setCopied] = useState(false);
  const mailtoHref = buildInquiryMailtoHref(
    SPATIAL_SITE_CONFIG.contactEmail,
    refId,
    fields,
  );
  const brief = formatInquiryBrief(refId, fields);

  return (
    <div className="space-y-5" role="status" aria-live="polite">
      <div className="flex items-start gap-3">
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0DD3BC]" />
        <div className="space-y-1">
          <p className="font-mono text-xs text-[#0DD3BC]">
            Request prepared · {refId}
          </p>
          <h1 className="font-display text-xl font-semibold text-[#EEF3F8]">
            Walkthrough brief ready
          </h1>
          <p className="text-xs leading-relaxed text-[#CBD8E8]">
            {SPATIAL_SITE_CONFIG.contactEndpoint
              ? `Your request has been sent. FIORA responds ${SPATIAL_SITE_CONFIG.replySla}.`
              : `Open the prepared email draft below to send directly to ${SPATIAL_SITE_CONFIG.contactEmail}, or copy the brief to share with your team.`}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2.5 border-t border-white/10 pt-4">
        <a
          href={mailtoHref}
          className="inline-flex items-center gap-1.5 rounded-md bg-[#EEF3F8] px-4 py-2 text-xs font-semibold text-[#070D17]"
        >
          <Mail className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Open email draft</span>
        </a>

        <button
          type="button"
          onClick={() => {
            navigator.clipboard?.writeText(brief).catch(() => {});
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1800);
          }}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-white/15 px-3 py-2 font-mono text-xs text-[#CBD8E8] hover:border-white/35"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-[#0DD3BC]" />
          ) : (
            <Copy className="h-3.5 w-3.5" />
          )}
          <span>{copied ? 'Copied' : 'Copy brief'}</span>
        </button>

        <button
          type="button"
          onClick={onEdit}
          className="ml-auto cursor-pointer font-mono text-xs text-[#93A7C1] hover:text-[#EEF3F8]"
        >
          Edit details
        </button>
      </div>
    </div>
  );
}
