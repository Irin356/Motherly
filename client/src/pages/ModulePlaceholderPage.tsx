import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Layers } from 'lucide-react';
import type { ModuleConfig } from '../config/modules';
import { Badge } from '../components/ui/Badge';
import { Card, CardHeader } from '../components/ui/Card';

interface ModulePlaceholderPageProps {
  module: ModuleConfig;
}

export function ModulePlaceholderPage({ module }: ModulePlaceholderPageProps) {
  const Icon = module.icon;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E6F1F3] text-[#0F4C5C]">
            <Icon className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-[#15282B]">
                {module.name}
              </h1>
              <Badge variant="teal">{`Scheduled for Phase ${module.phase}`}</Badge>
            </div>
            <p className="mt-0.5 text-sm text-[#52676B]">{module.description}</p>
          </div>
        </div>

        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4DDD0] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F4C5C] transition hover:bg-[#FAF8F4]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Dashboard
        </Link>
      </div>

      <Card>
        <CardHeader
          title="Planned Implementation Scope"
          subtitle="Incremental build roadmap — no simulated or fake controls are rendered prior to backend implementation."
        />
        <div className="space-y-3 p-5">
          {module.plannedDeliverables.map((item) => (
            <div
              key={item}
              className="flex items-start gap-2.5 rounded-xl border border-[#EFEAE0] bg-[#FAF8F4] px-4 py-3 text-sm text-[#15282B]"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#5F8D7E]" />
              <span>{item}</span>
            </div>
          ))}
          <div className="mt-4 flex items-center gap-2 text-xs text-[#52676B]">
            <Layers className="h-4 w-4 text-[#0F4C5C]" />
            <span>
              Phase 1 delivers the project foundation, clinical safety shell, and live Dashboard.
            </span>
          </div>
        </div>
      </Card>
    </div>
  );
}
