
import React from "react";
import { motion } from "framer-motion";
import {
  Building2,
  Users,
  DollarSign,
  TrendingUp,
  ArrowUpRight,
  MapPin,
  CalendarDays,
  Trophy,
  BarChart3,
  Activity,
  GraduationCap,
  Sparkles,
} from "lucide-react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts";

/* ================= MOCK DATA ================= */

const globalStats = {
  schools: 42,
  students: 18540,
  revenue: 37080,
  growth: 26.4,
};

const revenueEvolution = [
  { year: "2022", revenue: 8000 },
  { year: "2023", revenue: 14500 },
  { year: "2024", revenue: 22000 },
  { year: "2025", revenue: 31000 },
  { year: "2026", revenue: 37080 },
];

const schoolsEvolution = [
  { year: "2022", schools: 8 },
  { year: "2023", schools: 15 },
  { year: "2024", schools: 24 },
  { year: "2025", schools: 35 },
  { year: "2026", schools: 42 },
];

const topSchools = [
  { id: 1, name: "CS Saint Agathe", students: 2200, revenue: 4400, city: "Kinshasa" },
  { id: 2, name: "Institut Horizon", students: 1800, revenue: 3600, city: "Lubumbashi" },
  { id: 3, name: "CS Excellence", students: 1400, revenue: 2800, city: "Goma" },
  { id: 4, name: "Institut Lumière", students: 1000, revenue: 2000, city: "Kisangani" },
];

const pieData = [
  { name: "Kinshasa", value: 18 },
  { name: "Lubumbashi", value: 10 },
  { name: "Goma", value: 7 },
  { name: "Kisangani", value: 4 },
  { name: "Matadi", value: 3 },
];

const COLORS = ["#2563eb", "#7c3aed", "#0d9488", "#f59e0b", "#64748b"];

const formatNumber = (value) =>
  new Intl.NumberFormat("fr-FR").format(value);

/* ================= CUSTOM TOOLTIP ================= */

function ChartTooltip({ active, payload, label, suffix = "" }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xl dark:border-slate-700 dark:bg-slate-900">
      <p className="mb-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
        {label}
      </p>

      {payload.map((item, index) => (
        <p key={index} className="text-sm font-bold text-slate-900 dark:text-white">
          {formatNumber(item.value)}{suffix}
        </p>
      ))}
    </div>
  );
}

/* ================= MAIN COMPONENT ================= */

export default function StatistiqueEntreprise() {
  const totalSchools = pieData.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="min-h-screen bg-[#f5f7fb] px-4 py-6 dark:bg-[#080f1c] sm:px-6 lg:px-8">

      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mx-auto max-w-[1700px] space-y-7"
      >

        {/* ================= HEADER ================= */}

        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">

          <div>
            <div className="mb-3 flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-600/20">
                <BarChart3 size={19} />
              </div>

              <span className="text-xs font-bold uppercase tracking-[0.16em] text-blue-600 dark:text-blue-400">
                Academix ERP / Analytics
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Statistiques de l'entreprise
            </h1>

            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Vue d'ensemble des performances et de la croissance de la plateforme.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">

            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <CalendarDays size={18} className="text-blue-600 dark:text-blue-400" />

              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Période actuelle
                </p>
                <p className="text-sm font-bold text-slate-800 dark:text-white">
                  2026
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
              <Activity size={17} />
              Plateforme en croissance
            </div>

          </div>
        </div>

        {/* ================= KPI ================= */}

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

          <StatCard
            title="Écoles partenaires"
            value={formatNumber(globalStats.schools)}
            description="Établissements enregistrés"
            icon={Building2}
            color="blue"
            trend="+18,5 %"
            delay={0}
          />

          <StatCard
            title="Élèves enregistrés"
            value={formatNumber(globalStats.students)}
            description="Effectif global des écoles"
            icon={GraduationCap}
            color="violet"
            trend="+22,8 %"
            delay={0.08}
          />

          <StatCard
            title="Revenus entreprise"
            value={`${formatNumber(globalStats.revenue)} $`}
            description="Revenus générés"
            icon={DollarSign}
            color="emerald"
            trend="+26,4 %"
            delay={0.16}
          />

          <StatCard
            title="Croissance annuelle"
            value={`${globalStats.growth} %`}
            description="Progression des revenus"
            icon={TrendingUp}
            color="amber"
            trend="En hausse"
            delay={0.24}
          />

        </div>

        {/* ================= REVENUE + SCHOOLS CHARTS ================= */}

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

          {/* REVENUE */}

          <ChartCard
            title="Évolution des revenus"
            subtitle="Progression annuelle des revenus de la plateforme"
            icon={DollarSign}
            badge="Revenus"
            badgeColor="emerald"
            value="37 080 $"
            caption="Revenus cumulés en 2026"
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={revenueEvolution}
                margin={{ top: 15, right: 15, left: 0, bottom: 5 }}
              >
                <defs>
                  <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2563eb" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="4 4"
                  vertical={false}
                  stroke="#94a3b8"
                  opacity={0.2}
                />

                <XAxis
                  dataKey="year"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#94a3b8", fontSize: 12 }}
                  dy={10}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#94a3b8", fontSize: 11 }}
                  tickFormatter={(value) => `${value / 1000}k`}
                  width={40}
                />

                <Tooltip content={<ChartTooltip suffix=" $" />} />

                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#2563eb"
                  strokeWidth={3}
                  dot={{ r: 4, fill: "#2563eb", strokeWidth: 2, stroke: "#fff" }}
                  activeDot={{ r: 7, strokeWidth: 3, stroke: "#bfdbfe" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* SCHOOLS */}

          <ChartCard
            title="Croissance des écoles"
            subtitle="Évolution du nombre d'établissements partenaires"
            icon={Building2}
            badge="Établissements"
            badgeColor="blue"
            value="42 écoles"
            caption="Établissements enregistrés en 2026"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={schoolsEvolution}
                margin={{ top: 15, right: 15, left: 0, bottom: 5 }}
              >
                <CartesianGrid
                  strokeDasharray="4 4"
                  vertical={false}
                  stroke="#94a3b8"
                  opacity={0.2}
                />

                <XAxis
                  dataKey="year"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#94a3b8", fontSize: 12 }}
                  dy={10}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#94a3b8", fontSize: 11 }}
                  width={35}
                />

                <Tooltip content={<ChartTooltip suffix=" écoles" />} />

                <Bar
                  dataKey="schools"
                  fill="#2563eb"
                  radius={[7, 7, 0, 0]}
                  maxBarSize={48}
                />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

        </div>

        {/* ================= SECOND ROW ================= */}

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">

          {/* TOP SCHOOLS */}

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 xl:col-span-2">

            <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-6 py-5 dark:border-slate-800 sm:flex-row sm:items-center">

              <div>
                <div className="flex items-center gap-2">
                  <Trophy size={19} className="text-amber-500" />
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    Écoles les plus rentables
                  </h2>
                </div>

                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Classement selon les revenus générés
                </p>
              </div>

              <span className="w-fit rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                Top 4 établissements
              </span>

            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-sm">

                <thead>
                  <tr className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                    <th className="px-6 py-4 text-left font-semibold">Établissement</th>
                    <th className="px-6 py-4 text-left font-semibold">Ville</th>
                    <th className="px-6 py-4 text-right font-semibold">Élèves</th>
                    <th className="px-6 py-4 text-right font-semibold">Revenus</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">

                  {topSchools.map((school, index) => (
                    <motion.tr
                      key={school.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.08 }}
                      className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    >

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">

                          <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                            index === 0
                              ? "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400"
                              : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                          }`}>
                            {index === 0 ? <Trophy size={16} /> : `0${index + 1}`}
                          </div>

                          <span className="font-semibold text-slate-800 dark:text-white">
                            {school.name}
                          </span>

                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                          <MapPin size={14} />
                          {school.city}
                        </div>
                      </td>

                      <td className="px-6 py-4 text-right font-medium text-slate-700 dark:text-slate-300">
                        {formatNumber(school.students)}
                      </td>

                      <td className="px-6 py-4 text-right">
                        <span className="font-bold text-emerald-600 dark:text-emerald-400">
                          {formatNumber(school.revenue)} $
                        </span>
                      </td>

                    </motion.tr>
                  ))}

                </tbody>
              </table>
            </div>

            <div className="border-t border-slate-100 px-6 py-4 dark:border-slate-800">
              <p className="text-xs text-slate-400">
                Classement basé sur les données de démonstration.
              </p>
            </div>

          </section>

          {/* GEOGRAPHIC DISTRIBUTION */}

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">

            <div className="border-b border-slate-100 px-6 py-5 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <MapPin size={19} className="text-blue-600 dark:text-blue-400" />
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Répartition géographique
                </h2>
              </div>

              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Écoles par ville
              </p>
            </div>

            <div className="p-5">

              <div className="relative mx-auto h-[205px] max-w-[280px]">

                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={62}
                      outerRadius={88}
                      paddingAngle={4}
                      stroke="none"
                    >
                      {pieData.map((entry, index) => (
                        <Cell
                          key={entry.name}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>

                    <Tooltip content={<ChartTooltip suffix=" écoles" />} />
                  </PieChart>
                </ResponsiveContainer>

                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold text-slate-900 dark:text-white">
                    {totalSchools}
                  </span>
                  <span className="text-xs text-slate-400">
                    Écoles
                  </span>
                </div>

              </div>

              <div className="mt-4 space-y-3">

                {pieData.map((item, index) => {
                  const percentage = (item.value / totalSchools) * 100;

                  return (
                    <div key={item.name}>
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: COLORS[index] }}
                          />
                          <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                            {item.name}
                          </span>
                        </div>

                        <span className="text-xs font-bold text-slate-800 dark:text-white">
                          {item.value}
                        </span>
                      </div>

                      <div className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${percentage}%`,
                            backgroundColor: COLORS[index],
                          }}
                        />
                      </div>
                    </div>
                  );
                })}

              </div>

            </div>
          </section>

        </div>

        {/* ================= FOOTER ================= */}

        <div className="flex flex-col gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-5 dark:border-blue-500/20 dark:bg-blue-500/5 sm:flex-row sm:items-center">

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400">
            <Sparkles size={19} />
          </div>

          <div>
            <p className="text-sm font-semibold text-slate-800 dark:text-white">
              Analyse globale de la plateforme
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Ces indicateurs présentent les performances consolidées
              d'Academix ERP. Les données affichées sont actuellement fictives.
            </p>
          </div>

        </div>

      </motion.div>
    </div>
  );
}

/* ================= KPI CARD ================= */

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  color,
  trend,
  delay,
}) {
  const styles = {
    blue: {
      icon: "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
      line: "bg-blue-600",
    },
    violet: {
      icon: "bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400",
      line: "bg-violet-600",
    },
    emerald: {
      icon: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
      line: "bg-emerald-600",
    },
    amber: {
      icon: "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
      line: "bg-amber-500",
    },
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
    >

      <div className="flex items-start justify-between">

        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {title}
          </p>

          <h3 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {value}
          </h3>

          <p className="mt-2 text-xs text-slate-400">
            {description}
          </p>
        </div>

        <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${styles[color].icon}`}>
          <Icon size={23} strokeWidth={1.8} />
        </div>

      </div>

      <div className="mt-5 flex items-center gap-2">
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
          <ArrowUpRight size={13} />
          {trend}
        </span>
        <span className="text-xs text-slate-400">
          vs période précédente
        </span>
      </div>

      <div className={`absolute bottom-0 left-0 h-1 w-full ${styles[color].line}`} />

    </motion.div>
  );
}

/* ================= CHART CARD ================= */

function ChartCard({
  title,
  subtitle,
  icon: Icon,
  badge,
  badgeColor,
  value,
  caption,
  children,
}) {
  const badgeStyles = {
    blue: "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",
    emerald: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
  };

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">

      <div className="flex flex-col justify-between gap-4 border-b border-slate-100 px-6 py-5 dark:border-slate-800 sm:flex-row sm:items-start">

        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
              <Icon size={18} />
            </div>

            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {title}
            </h2>
          </div>

          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {subtitle}
          </p>
        </div>

        <span className={`w-fit rounded-lg px-3 py-1.5 text-xs font-semibold ${badgeStyles[badgeColor]}`}>
          {badge}
        </span>

      </div>

      <div className="px-6 pt-5">
        <p className="text-2xl font-bold text-slate-900 dark:text-white">
          {value}
        </p>
        <p className="mt-1 text-xs text-slate-400">
          {caption}
        </p>
      </div>

      <div className="h-[300px] p-5 pt-3 sm:h-[340px]">
        {children}
      </div>

    </section>
  );
}
