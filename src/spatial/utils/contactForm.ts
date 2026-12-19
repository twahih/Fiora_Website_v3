/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type InquiryProduct = 'strata' | 'iris' | 'not_sure';

export interface ContactFormFields {
  fullName: string;
  workEmail: string;
  organization: string;
  product: InquiryProduct;
  roleOrEnvironment: string;
  honeypot: string;
}

export function validateInquiryForm(fields: ContactFormFields): string | null {
  if (fields.honeypot.trim().length > 0) {
    return null;
  }
  if (!fields.fullName.trim() || !fields.workEmail.trim()) {
    return 'Please enter your name and work email.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.workEmail.trim())) {
    return 'Please enter a valid work email address.';
  }
  return null;
}

export function formatInquiryBrief(
  refId: string,
  fields: ContactFormFields,
): string {
  const productLabel =
    fields.product === 'strata'
      ? 'FIORA Strata'
      : fields.product === 'iris'
        ? 'FIORA Iris'
        : 'FIORA (Discovery)';

  return [
    `FIORA Walkthrough Request (${refId})`,
    `Name: ${fields.fullName.trim()}`,
    `Email: ${fields.workEmail.trim()}`,
    `Organisation: ${fields.organization.trim() || 'Not specified'}`,
    `Product: ${productLabel}`,
    `Role / Environment: ${fields.roleOrEnvironment.trim() || 'Not specified'}`,
  ].join('\n');
}

export function buildInquiryMailtoHref(
  contactEmail: string,
  refId: string,
  fields: ContactFormFields,
): string {
  const subject = `20-minute walkthrough request (${refId})`;
  const body = formatInquiryBrief(refId, fields);
  return `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
