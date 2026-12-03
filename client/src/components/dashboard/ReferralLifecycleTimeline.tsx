import { CheckCircle2, Radio } from 'lucide-react';
import type { ReferralLifecycleStep } from '@motherly/shared';
import { Card, CardHeader } from '../ui/Card';

interface ReferralLifecycleTimelineProps {
  steps: ReferralLifecycleStep[];
}

export function ReferralLifecycleTimeline({ steps }: ReferralLifecycleTimelineProps) {
  return (
    <Card>
      <CardHeader
        title="Referral Lifecycle Timeline"
        subtitle="End-to-end 7-stage Referral Relay tracking (facility & transport updates are simulated)"
      />
      <div className="p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-7">
          {steps.map((step, index) => (
            <div
              key={step.stage}
              className="relative flex flex-col justify-between rounded-xl border border-[#E4DDD0] bg-[#FAF8F4] p-3.5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#0F4C5C] text-[11px] font-bold text-white">
                    {index + 1}
                  </span>
                  {step.isSimulatedRelay ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F1F3] px-2 py-0.5 text-[10px] font-medium text-[#0F4C5C]">
                      <Radio className="h-2.5 w-2.5" />
                      Simulated
                    </span>
                  ) : (
                    <CheckCircle2 className="h-4 w-4 text-[#5F8D7E]" />
                  )}
                </div>
                <h3 className="mt-2.5 text-xs font-semibold text-[#15282B]">
                  {step.label}
                </h3>
                <p className="mt-1 text-[11px] leading-snug text-[#52676B]">
                  {step.description}
                </p>
              </div>
              <div className="mt-3 border-t border-[#E4DDD0] pt-2 text-xs font-semibold text-[#0F4C5C]">
                {step.count} {step.count === 1 ? 'case' : 'cases'}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
