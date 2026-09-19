"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { MONTHLY_LESSONS, WEEKLY_MINUTES } from "@/data/learner";
import { formatDuration } from "@/lib/format";

/**
 * Ikkita grafik — ko'p emas.
 *
 * Birinchisi: shu hafta qancha o'qidingiz (kunlar bo'yicha).
 * Ikkinchisi: oxirgi 12 haftada nechta dars tugatildi (trend).
 * Boshqa hamma narsa raqam sifatida kartalarda ko'rsatiladi.
 */
export function WeeklyChart() {
  const total = WEEKLY_MINUTES.reduce((sum, d) => sum + d.minutes, 0);

  return (
    <div className="surface p-5">
      <div className="flex items-baseline justify-between">
        <div className="h2">Bu hafta</div>
        <span className="text-[13px] text-muted-foreground">
          {formatDuration(total)}
        </span>
      </div>

      <div className="mt-5 h-[180px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={WEEKLY_MINUTES}
            margin={{ top: 4, right: 0, left: -24, bottom: 0 }}
          >
            <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.05)" />
            <XAxis
              dataKey="day"
              tickLine={false}
              axisLine={false}
              tick={{ fill: "#5E636C", fontSize: 11 }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fill: "#5E636C", fontSize: 11 }}
            />
            <Tooltip
              cursor={{ fill: "rgba(255,255,255,0.03)" }}
              content={<ChartTooltip unit="daqiqa" />}
            />
            <Bar
              dataKey="minutes"
              fill="#93ABFF"
              radius={[5, 5, 0, 0]}
              maxBarSize={38}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function MonthlyChart() {
  const total = MONTHLY_LESSONS.reduce((sum, d) => sum + d.lessons, 0);

  return (
    <div className="surface p-5">
      <div className="flex items-baseline justify-between">
        <div className="h2">Oxirgi 12 hafta</div>
        <span className="text-[13px] text-muted-foreground">{total} dars</span>
      </div>

      <div className="mt-5 h-[180px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={MONTHLY_LESSONS}
            margin={{ top: 4, right: 0, left: -24, bottom: 0 }}
          >
            <defs>
              <linearGradient id="lessonsFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#B69CFF" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#B69CFF" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.05)" />
            <XAxis
              dataKey="week"
              tickLine={false}
              axisLine={false}
              tick={{ fill: "#5E636C", fontSize: 11 }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fill: "#5E636C", fontSize: 11 }}
            />
            <Tooltip
              cursor={{ stroke: "rgba(255,255,255,0.1)" }}
              content={<ChartTooltip unit="dars" />}
            />
            <Area
              type="monotone"
              dataKey="lessons"
              stroke="#B69CFF"
              strokeWidth={2}
              fill="url(#lessonsFill)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

/** Recharts ning standart tooltip'i dizaynga mos emas — o'zimiznikini beramiz. */
function ChartTooltip({
  active,
  payload,
  label,
  unit,
}: {
  active?: boolean;
  payload?: { value: number }[];
  label?: string;
  unit: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-[9px] border border-border-strong bg-[#111318] px-2.5 py-1.5 text-[12px]">
      <div className="text-dim">{label}</div>
      <div className="text-foreground">
        {payload[0].value} {unit}
      </div>
    </div>
  );
}
