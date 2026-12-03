import type {
  GuardianMissingField,
  HandoffGuardianCheck,
  UrgencyLevel,
} from '@motherly/shared';

export interface GuardianInput {
  urgencyLevel: UrgencyLevel;
  referringWorker?: string | null;
  destinationFacility?: string | null;
  referralReason?: string | null;
  transportMode?: string | null;
  clinicalNotes?: string | null;
}

/**
 * Referral Handoff Guardian:
 * Checks completeness of referral documentation and highlights missing fields.
 * Non-blocking safety rule: NEVER blocks or delays an emergency referral
 * due to missing optional or secondary documentation.
 */
export function evaluateHandoffGuardian(
  input: GuardianInput
): HandoffGuardianCheck {
  const missingFields: GuardianMissingField[] = [];

  if (!input.referringWorker || input.referringWorker.trim().length < 2) {
    missingFields.push({
      field: 'referringWorker',
      label: 'Referring Worker',
      severity: 'required_non_emergency',
      message: 'Assign the referring ASHA, ANM, or CHO reference.',
    });
  }

  if (!input.destinationFacility || input.destinationFacility.trim().length < 2) {
    missingFields.push({
      field: 'destinationFacility',
      label: 'Destination Facility',
      severity: 'required_non_emergency',
      message: 'Specify the receiving PHC, CHC, or FRU facility.',
    });
  }

  if (!input.referralReason || input.referralReason.trim().length < 3) {
    missingFields.push({
      field: 'referralReason',
      label: 'Referral Reason',
      severity: 'required_non_emergency',
      message: 'Document the primary clinical reason for referral.',
    });
  }

  if (!input.transportMode || input.transportMode.trim().length === 0) {
    missingFields.push({
      field: 'transportMode',
      label: 'Transport Mode',
      severity: 'recommended_optional',
      message: 'Log ambulance or arranged transport mode when available.',
    });
  }

  if (!input.clinicalNotes || input.clinicalNotes.trim().length === 0) {
    missingFields.push({
      field: 'clinicalNotes',
      label: 'Handoff Clinical Notes',
      severity: 'recommended_optional',
      message: 'Add brief stabilization or handoff notes for the receiving team.',
    });
  }

  const isEmergency = input.urgencyLevel === 'emergency_immediate';
  const hasRequiredGap = missingFields.some(
    (f) => f.severity === 'required_non_emergency'
  );

  return {
    isComplete: missingFields.length === 0,
    canProceedImmediately: isEmergency ? true : !hasRequiredGap,
    emergencyOverrideActive: isEmergency && missingFields.length > 0,
    missingFields,
  };
}
