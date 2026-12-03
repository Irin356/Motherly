import {
  getSymptomsForStage,
  type DangerSignEvaluationResult,
  type EvaluateDangerSignsInput,
  type MatchedRule,
  type SymptomPolarity,
  type UrgencyLevel,
} from '@motherly/shared';
import { CLINICAL_PROTOCOL_VERSION, CLINICAL_RULES } from './rules.js';

/**
 * Layer C: Deterministic Clinical Rules Engine.
 * - Never diagnoses diseases or prescribes medication.
 * - Never labels a mother "No Risk" or "100% Safe".
 * - Missing/unmentioned symptoms remain `not_reported` (never `denied`).
 * - AI confidence scores are ignored and can never override positive danger-sign rules.
 */
export function evaluateDangerSigns(
  input: EvaluateDangerSignsInput
): DangerSignEvaluationResult {
  const stageCatalog = getSymptomsForStage(input.maternalStage);
  const polarityByCode = new Map<string, SymptomPolarity>();

  for (const entry of input.symptoms) {
    polarityByCode.set(entry.code, entry.polarity);
  }

  const presentSymptoms: string[] = [];
  const deniedSymptoms: string[] = [];
  const uncertainSymptoms: string[] = [];
  const notReportedSymptoms: string[] = [];

  const seenCodes = new Set<string>();

  for (const item of stageCatalog) {
    seenCodes.add(item.code);
    const polarity = polarityByCode.get(item.code) ?? 'not_reported';
    if (polarity === 'present') presentSymptoms.push(item.code);
    else if (polarity === 'denied') deniedSymptoms.push(item.code);
    else if (polarity === 'uncertain') uncertainSymptoms.push(item.code);
    else notReportedSymptoms.push(item.code);
  }

  // Include any additional submitted symptom codes outside the stage filter
  for (const entry of input.symptoms) {
    if (seenCodes.has(entry.code)) continue;
    if (entry.polarity === 'present') presentSymptoms.push(entry.code);
    else if (entry.polarity === 'denied') deniedSymptoms.push(entry.code);
    else if (entry.polarity === 'uncertain') uncertainSymptoms.push(entry.code);
    else notReportedSymptoms.push(entry.code);
  }

  const candidateRules =
    input.maternalStage === 'unknown'
      ? CLINICAL_RULES
      : CLINICAL_RULES.filter((rule) => rule.stage === input.maternalStage);

  const matchedRules: MatchedRule[] = [];

  for (const rule of candidateRules) {
    const matchedSymptoms = rule.symptomCodes.filter(
      (code) => polarityByCode.get(code) === 'present'
    );
    if (matchedSymptoms.length > 0) {
      matchedRules.push({
        ruleId: rule.ruleId,
        version: rule.version,
        title: rule.title,
        urgencyLevel: rule.urgencyLevel,
        matchedSymptoms,
        referralAction: rule.referralAction,
        immediateInstructions: rule.immediateInstructions,
        sourceTitle: rule.sourceTitle,
        sourceUrl: rule.sourceUrl,
        sourceSectionOrPage: rule.sourceSectionOrPage,
      });
    }
  }

  const hasEmergency = matchedRules.some(
    (r) => r.urgencyLevel === 'emergency_immediate'
  );
  const hasUrgent = matchedRules.some(
    (r) => r.urgencyLevel === 'urgent_same_day'
  );

  const humanReviewReasons: string[] = [];
  if (input.maternalStage === 'unknown') {
    humanReviewReasons.push('Maternal stage is unclear and requires worker verification.');
  }
  if (uncertainSymptoms.length > 0) {
    humanReviewReasons.push(
      `Uncertain symptom report(s): ${uncertainSymptoms.join(', ')}.`
    );
  }

  const requiresHumanReview = humanReviewReasons.length > 0;

  let overallUrgency: UrgencyLevel;
  if (hasEmergency) {
    // Emergency danger signs always take highest priority regardless of uncertainty or AI confidence
    overallUrgency = 'emergency_immediate';
  } else if (requiresHumanReview) {
    overallUrgency = 'human_review_required';
  } else if (hasUrgent) {
    overallUrgency = 'urgent_same_day';
  } else {
    overallUrgency = 'routine_monitoring';
  }

  let summaryNotice: string;
  if (overallUrgency === 'emergency_immediate') {
    summaryNotice =
      'IMMEDIATE EMERGENCY CARE REQUIRED: Protocol-listed maternal danger sign(s) detected. Initiate emergency referral and transport immediately without waiting for secondary documentation.';
  } else if (overallUrgency === 'human_review_required') {
    summaryNotice =
      'HUMAN CLINICAL REVIEW REQUIRED: Uncertain symptom report or unclear maternal stage detected. Escalate to CHO / Medical Officer for prompt verification.';
  } else if (overallUrgency === 'urgent_same_day') {
    summaryNotice =
      'URGENT SAME-DAY ASSESSMENT RECOMMENDED: Protocol-listed warning sign(s) reported. Arrange same-day clinical evaluation.';
  } else {
    summaryNotice =
      'No protocol-listed danger signs reported in confirmed inputs. Continue routine maternal monitoring and advise immediate return if any warning sign develops.';
  }

  return {
    caseId: input.caseId,
    evaluatedAt: new Date().toISOString(),
    protocolVersion: CLINICAL_PROTOCOL_VERSION,
    maternalStage: input.maternalStage,
    overallUrgency,
    requiresHumanReview,
    humanReviewReasons,
    emergencyBannerRequired: hasEmergency,
    summaryNotice,
    matchedRules,
    presentSymptoms,
    deniedSymptoms,
    uncertainSymptoms,
    notReportedSymptoms,
  };
}
