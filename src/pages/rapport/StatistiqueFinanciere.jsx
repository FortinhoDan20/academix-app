
import React from "react";
import { motion } from "framer-motion";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  DollarSign,
  CreditCard,
  Receipt,
  Building2,
  CalendarDays,
  ArrowUpRight,
  ArrowDownRight,
  CircleDollarSign,
  Landmark,
  PieChart as PieIcon,
  BarChart3,
  Activity,
  Download,
  Sparkles,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

/* ================= MOCK DATA ================= */

const financialStats = {
  totalRevenue: 37080,
  platformRevenue: 25956,
  schoolRevenue: 11124,
  currentMonth: 4250,
  previousMonth: 3500,
  pendingPayments: 1850,
  transactions: 1248,
  growth: 21.4,
};

const monthlyRevenue = [
  { month: "Jan", platform: 1800, school: 700 },
  { month: "Fév", platform: 2100, school: 850 },
  { month: "Mar", platform: 2300, school: 900 },
  { month: "Avr", platform: 1900, school: 750 },
  { month: "Mai", platform: 2600, school: 1100 },
  { month: "Juin", platform: 2800, school: 1200 },
  { month: "Juil", platform: 2400, school: 950 },
  { month: "Août", platform: 3100, school: 1300 },
  { month: "Sep", platform: 3300, school: 1400 },
  { month: "Oct", platform: 3600, school: 1500 },
  { month: "Nov", platform: 3900, school: 1600 },
  { month: "Déc", platform: 4156, school: 874 },
];

const annualRevenue = [
  { year: "2022", revenue: 8000 },
  { year: "2023", revenue: 14500 },
  { year: "2024", revenue: 22000 },
  { year: "2025", revenue: 31000 },
  { year: "2026", revenue: 37080 },
];

const revenueDistribution = [
  { name: "Part plateforme", value: 25956 },
  { name: "Part établissements", value: 11124 },
];

const recentTransactions = [
  {
    id: "TRX-2026-001",
    school: "Collège Saint Agathe",
    date: "10/12/2026",
    amount: 450,
    type: "Contribution plateforme",
    status: "Payé",
  },
  {
    id: "TRX-2026-002",
    school: "Institut Horizon",
    date: "09/12/2026",
    amount: 320,
    type: "Contribution plateforme",
    status: "Payé",
  },
  {
    id: "TRX-2026-003",
    school: "CS Excellence",
    date: "08/12/2026",
    amount: 180,
    type: "Contribution établissement",
    status: "En attente",
  },
  {
    id: "TRX-2026-004",
    school: "Institut Lumière",
    date: "07/12/2026",
    amount: 275,
    type: "Contribution plateforme",
    status: "Payé",
  },
];

const COLORS = ["#2563eb", "#0d9488"];

const formatMoney = (value) =>
  new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);

const formatNumber = (value) =>
  new Intl.NumberFormat("fr-FR").format(value);

const monthlyGrowth =
  ((financialStats.currentMonth - financialStats.previousMonth) /
    financialStats.previousMonth) *
  100;

/* ================= TOOLTIP ================= */

function FinancialTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xl dark:border-slate-700 dark:bg-slate-900">
      <p className="mb-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
        {label}
      </p>

      {payload.map((item, index) => (
        <p
          key={index}
          className="text-sm font-bold"
          style={{ color: item.color }}
        >
          {item.name}: {formatMoney(item.value)}
        </p>
      ))}
    </div>
  );
}

/* ================= MAIN COMPONENT ================= */

export default function StatistiqueFinanciere() {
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
                <Landmark size={19} />
              </div>

              <span className="text-xs font-bold uppercase tracking-[0.16em] text-blue-600 dark:text-blue-400">
                Academix ERP / Finance
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Statistiques financières
            </h1>

            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Suivi des revenus, des encaissements et de la répartition financière de la plateforme.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">

            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <CalendarDays size={18} className="text-blue-600 dark:text-blue-400" />
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Exercice
                </p>
                <p className="text-sm font-bold text-slate-800 dark:text-white">
                  2026
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
            >
              <Download size={17} />
              Exporter
            </button>

          </div>
        </div>

        {/* ================= KPI ================= */}

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

          <StatCard
            title="Revenus totaux"
            value={formatMoney(financialStats.totalRevenue)}
            description="Revenus cumulés"
            icon={Wallet}
            color="blue"
            trend="+21,4 %"
          />

          <StatCard
            title="Revenus plateforme"
            value={formatMoney(financialStats.platformRevenue)}
            description="Part revenant à Academix"
            icon={Landmark}
            color="emerald"
            trend="70 % du total"
          />

          <StatCard
            title="Revenus établissements"
            value={formatMoney(financialStats.schoolRevenue)}
            description="Part revenant aux écoles"
            icon={Building2}
            color="violet"
            trend="30 % du total"
          />

          <StatCard
            title="Paiements en attente"
            value={formatMoney(financialStats.pendingPayments)}
            description="Montants non encore encaissés"
            icon={CreditCard}
            color="amber"
            trend="À recouvrer"
            warning
          />

        </div>

        {/* ================= MONTHLY REVENUE ================= */}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">

          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 px-6 py-5 dark:border-slate-800 sm:flex-row sm:items-center">

            <div>
              <div className="flex items-center gap-2">
                <Activity size={19} className="text-blue-600 dark:text-blue-400" />
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Évolution mensuelle des revenus
                </h2>
              </div>

              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Répartition des revenus entre la plateforme et les établissements
              </p>
            </div>

            <span className="w-fit rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 dark:bg-blue-500/10 dark:text-blue-400">
              Année 2026
            </span>

          </div>

          <div className="grid gap-6 p-6 lg:grid-cols-[1fr_220px]">

            <div className="h-[320px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={monthlyRevenue}
                  margin={{ top: 10, right: 10, left: 0, bottom: 5 }}
                >
                  <defs>
                    <linearGradient id="platformGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#2563eb" stopOpacity={0.25} />
                      <stop offset="100%" stopColor="#2563eb" stopOpacity={0} />
                    </linearGradient>

                    <linearGradient id="schoolGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#0d9488" stopOpacity={0.25} />
                      <stop offset="100%" stopColor="#0d9488" stopOpacity={0} />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    strokeDasharray="4 4"
                    vertical={false}
                    stroke="#94a3b8"
                    opacity={0.2}
                  />

                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#94a3b8", fontSize: 11 }}
                    dy={10}
                  />

                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#94a3b8", fontSize: 11 }}
                    tickFormatter={(value) => `${value / 1000}k`}
                    width={40}
                  />

                  <Tooltip content={<FinancialTooltip />} />

                  <Area
                    type="monotone"
                    dataKey="platform"
                    name="Plateforme"
                    stroke="#2563eb"
                    strokeWidth={3}
                    fill="url(#platformGradient)"
                  />

                  <Area
                    type="monotone"
                    dataKey="school"
                    name="Établissements"
                    stroke="#0d9488"
                    strokeWidth={3}
                    fill="url(#schoolGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="flex flex-col justify-center gap-5 border-t border-slate-100 pt-5 dark:border-slate-800 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">

              <div>
                <p className="text-xs text-slate-400">
                  Revenus du mois
                </p>
                <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                  {formatMoney(financialStats.currentMonth)}
                </p>
                <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                  <ArrowUpRight size={13} />
                  +{monthlyGrowth.toFixed(1)} %
                </span>
              </div>

              <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
                <p className="text-xs text-slate-400">
                  Mois précédent
                </p>
                <p className="mt-2 text-lg font-bold text-slate-700 dark:text-slate-200">
                  {formatMoney(financialStats.previousMonth)}
                </p>
              </div>

              <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
                <p className="text-xs text-slate-400">
                  Transactions
                </p>
                <p className="mt-2 text-lg font-bold text-slate-700 dark:text-slate-200">
                  {formatNumber(financialStats.transactions)}
                </p>
              </div>

            </div>
          </div>
        </section>

        {/* ================= ANNUAL + DISTRIBUTION ================= */}

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">

          {/* ANNUAL REVENUE */}

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 xl:col-span-2">

            <div className="border-b border-slate-100 px-6 py-5 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <BarChart3 size={19} className="text-blue-600 dark:text-blue-400" />
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Revenus annuels
                </h2>
              </div>

              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Comparaison des revenus générés sur plusieurs exercices
              </p>
            </div>

            <div className="h-[300px] p-6">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={annualRevenue}
                  margin={{ top: 10, right: 10, left: 0, bottom: 5 }}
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
                    tickFormatter={(value) => `${value / 1000}k`}
                    width={40}
                  />

                  <Tooltip
                    content={<FinancialTooltip />}
                  />

                  <Bar
                    dataKey="revenue"
                    name="Revenus"
                    fill="#2563eb"
                    radius={[7, 7, 0, 0]}
                    maxBarSize={55}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* DISTRIBUTION */}

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">

            <div className="border-b border-slate-100 px-6 py-5 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <PieIcon size={19} className="text-blue-600 dark:text-blue-400" />
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Répartition des revenus
                </h2>
              </div>

              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Part de chaque bénéficiaire
              </p>
            </div>

            <div className="p-5">

              <div className="relative mx-auto h-[210px] max-w-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={revenueDistribution}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={65}
                      outerRadius={92}
                      paddingAngle={4}
                      stroke="none"
                    >
                      {revenueDistribution.map((item, index) => (
                        <Cell
                          key={item.name}
                          fill={COLORS[index]}
                        />
                      ))}
                    </Pie>

                    <Tooltip
                      formatter={(value) => formatMoney(value)}
                    />
                  </PieChart>
                </ResponsiveContainer>

                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-bold text-slate-900 dark:text-white">
                    {formatMoney(financialStats.totalRevenue)}
                  </span>
                  <span className="text-xs text-slate-400">
                    Total
                  </span>
                </div>
              </div>

              <div className="mt-4 space-y-4">
                {revenueDistribution.map((item, index) => {
                  const percentage =
                    (item.value / financialStats.totalRevenue) * 100;

                  return (
                    <div key={item.name}>
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: COLORS[index] }}
                          />
                          <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                            {item.name}
                          </span>
                        </div>

                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          {percentage.toFixed(1)} %
                        </span>
                      </div>

                      <p className="mb-2 text-sm font-bold text-slate-800 dark:text-white">
                        {formatMoney(item.value)}
                      </p>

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

        {/* ================= RECENT TRANSACTIONS ================= */}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">

          <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-6 py-5 dark:border-slate-800 sm:flex-row sm:items-center">

            <div>
              <div className="flex items-center gap-2">
                <Receipt size={19} className="text-blue-600 dark:text-blue-400" />
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Transactions récentes
                </h2>
              </div>

              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Dernières opérations financières enregistrées
              </p>
            </div>

            <span className="w-fit rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {recentTransactions.length} opérations
            </span>

          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] text-sm">

              <thead>
                <tr className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                  <th className="px-6 py-4 text-left font-semibold">Référence</th>
                  <th className="px-6 py-4 text-left font-semibold">Établissement</th>
                  <th className="px-6 py-4 text-left font-semibold">Date</th>
                  <th className="px-6 py-4 text-left font-semibold">Type</th>
                  <th className="px-6 py-4 text-right font-semibold">Montant</th>
                  <th className="px-6 py-4 text-center font-semibold">Statut</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {recentTransactions.map((transaction) => (
                  <tr
                    key={transaction.id}
                    className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-6 py-4 font-semibold text-blue-600 dark:text-blue-400">
                      {transaction.id}
                    </td>

                    <td className="px-6 py-4 font-medium text-slate-800 dark:text-white">
                      {transaction.school}
                    </td>

                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400">
                      {transaction.date}
                    </td>

                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400">
                      {transaction.type}
                    </td>

                    <td className="px-6 py-4 text-right font-bold text-slate-900 dark:text-white">
                      {formatMoney(transaction.amount)}
                    </td>

                    <td className="px-6 py-4 text-center">
                      <StatusBadge status={transaction.status} />
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>

          <div className="border-t border-slate-100 px-6 py-4 dark:border-slate-800">
            <p className="text-xs text-slate-400">
              Données de démonstration — les transactions seront reliées aux enregistrements réels.
            </p>
          </div>

        </section>

        {/* ================= FOOTER ================= */}

        <div className="flex flex-col gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-5 dark:border-blue-500/20 dark:bg-blue-500/5 sm:flex-row sm:items-center">

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400">
            <Sparkles size={19} />
          </div>

          <div>
            <p className="text-sm font-semibold text-slate-800 dark:text-white">
              Tableau de bord financier
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Cette vue permet de suivre les performances financières
              d'Academix ERP. Les montants affichés sont fictifs et doivent
              être remplacés par les données comptables réelles.
            </p>
          </div>

        </div>

      </motion.div>
    </div>
  );
}

/* ================= STAT CARD ================= */

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  color,
  trend,
  warning,
}) {
  const styles = {
    blue: "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
    emerald: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
    violet: "bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400",
    amber: "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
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

        <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${styles[color]}`}>
          <Icon size={23} strokeWidth={1.8} />
        </div>
      </div>

      <div className="mt-5 flex items-center gap-2">
        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
          warning
            ? "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400"
            : "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
        }`}>
          {warning ? <ArrowDownRight size={13} /> : <ArrowUpRight size={13} />}
          {trend}
        </span>
      </div>

      <div className={`absolute bottom-0 left-0 h-1 w-full ${
        color === "blue" ? "bg-blue-600" :
        color === "emerald" ? "bg-emerald-600" :
        color === "violet" ? "bg-violet-600" : "bg-amber-500"
      }`} />

    </motion.div>
  );
}

/* ================= STATUS BADGE ================= */

function StatusBadge({ status }) {
  const isPaid = status === "Payé";

  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
      isPaid
        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
        : "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400"
    }`}>
      <span className={`mr-1.5 h-1.5 w-1.5 rounded-full ${
        isPaid ? "bg-emerald-500" : "bg-amber-500"
      }`} />
      {status}
    </span>
  );
}
