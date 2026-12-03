import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ReferralActivityPoint } from '@motherly/shared';
import { Card, CardHeader } from '../ui/Card';
import { EmptyState } from '../ui/StateNotice';

interface ReferralActivityChartProps {
  data: ReferralActivityPoint[];
}

export function ReferralActivityChart({ data }: ReferralActivityChartProps) {
  return (
    <Card className="flex flex-col">
      <CardHeader
        title="Referral Activity"
        subtitle="7-day synthetic assessment, referral, and emergency-flag volume"
      />
      <div className="p-5">
        {data.length === 0 ? (
          <EmptyState
            title="No activity recorded"
            description="Assessment and referral volume will appear here once cases are logged."
          />
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFEAE0" vertical={false} />
                <XAxis
                  dataKey="day"
                  tick={{ fill: '#52676B', fontSize: 12 }}
                  axisLine={{ stroke: '#E4DDD0' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#52676B', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E4DDD0',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                <Bar
                  dataKey="assessments"
                  name="Assessments"
                  fill="#0F4C5C"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="referrals"
                  name="Referrals"
                  fill="#5F8D7E"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="emergencyCount"
                  name="Emergency Flags"
                  fill="#DC5442"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </Card>
  );
}
