
import React from "react";

import {
  School,
  ShieldCheck,
  ShieldAlert,
  Wallet,
  TrendingUp,
  Users,
  CalendarDays,
  Activity,
} from "lucide-react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

// =====================================================
// DONNÉES DE DÉMONSTRATION
// À remplacer par les données provenant du backend
// =====================================================

const demoStats = {
  totalSchools: 120,
  activeSchools: 105,
  suspendedSchools: 15,
  totalRevenue: 12500,
};

const schoolEvolution = [
  { month: "Jan", schools: 8 },
  { month: "Fév", schools: 15 },
  { month: "Mar", schools: 23 },
  { month: "Avr", schools: 32 },
  { month: "Mai", schools: 45 },
  { month: "Juin", schools: 58 },
  { month: "Juil", schools: 70 },
  { month: "Août", schools: 82 },
  { month: "Sept", schools: 94 },
  { month: "Oct", schools: 105 },
  { month: "Nov", schools: 113 },
  { month: "Déc", schools: 120 },
];

const schoolStatus = [
  { name: "Actifs", value: 105 },
  { name: "Suspendus", value: 15 },
];

const revenueEvolution = [
  { month: "Jan", revenue: 350 },
  { month: "Fév", revenue: 500 },
  { month: "Mar", revenue: 650 },
  { month: "Avr", revenue: 750 },
  { month: "Mai", revenue: 900 },
  { month: "Juin", revenue: 1100 },
  { month: "Juil", revenue: 1250 },
  { month: "Août", revenue: 1400 },
  { month: "Sept", revenue: 1500 },
  { month: "Oct", revenue: 1700 },
  { month: "Nov", revenue: 1900 },
  { month: "Déc", revenue: 2200 },
];

const annualComparison = [
  { year: "2023", schools: 15, revenue: 1200 },
  { year: "2024", schools: 35, revenue: 3500 },
  { year: "2025", schools: 75, revenue: 7800 },
  { year: "2026", schools: 120, revenue: 12500 },
];

const monthlyActivity = [
  { month: "Jan", creations: 8, suspensions: 1 },
  { month: "Fév", creations: 7, suspensions: 2 },
  { month: "Mar", creations: 9, suspensions: 1 },
  { month: "Avr", creations: 9, suspensions: 3 },
  { month: "Mai", creations: 13, suspensions: 2 },
  { month: "Juin", creations: 13, suspensions: 1 },
  { month: "Juil", creations: 12, suspensions: 2 },
  { month: "Août", creations: 12, suspensions: 1 },
  { month: "Sept", creations: 12, suspensions: 2 },
  { month: "Oct", creations: 11, suspensions: 1 },
  { month: "Nov", creations: 8, suspensions: 1 },
  { month: "Déc", creations: 7, suspensions: 1 },
];

const COLORS = ["#16A34A", "#DC2626"];

// =====================================================
// FORMATTERS
// =====================================================

const formatMoney = (value) =>
  Number(value || 0).toLocaleString("fr-FR", {
    maximumFractionDigits: 2,
  });

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-3 shadow-lg dark:border-gray-700 dark:bg-gray-900">
      <p className="mb-2 text-sm font-semibold text-gray-800 dark:text-white">
        {label}
      </p>

      {payload.map((item, index) => (
        <p
          key={index}
          className="text-sm"
          style={{ color: item.color }}
        >
          {item.name}:{" "}
          {item.name?.toLowerCase().includes("revenu")
            ? `$${formatMoney(item.value)}`
            : formatMoney(item.value)}
        </p>
      ))}
    </div>
  );
};

// =====================================================
// STAT CARD
// =====================================================

const StatCard = ({
  title,
  value,
  description,
  icon: Icon,
  color,
}) => {
  const styles = {
    blue: "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400",
    green: "bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400",
    red: "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400",
    purple: "bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400",
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-gray-800 dark:bg-gray-900">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-gray-500">{title}</p>

          <h3 className="mt-3 text-2xl font-bold text-gray-900 dark:text-white">
            {value}
          </h3>

          <p className="mt-2 text-xs text-gray-500">
            {description}
          </p>
        </div>

        <div className={`rounded-xl p-3 ${styles[color]}`}>
          <Icon size={23} />
        </div>
      </div>
    </div>
  );
};

// =====================================================
// CHART CARD
// =====================================================

const ChartCard = ({ title, subtitle, children }) => (
  <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
    <div className="mb-6">
      <h3 className="font-bold text-gray-900 dark:text-white">
        {title}
      </h3>

      <p className="mt-1 text-xs text-gray-500">
        {subtitle}
      </p>
    </div>

    <div className="h-[300px] w-full">
      {children}
    </div>
  </div>
);

// =====================================================
// MAIN DASHBOARD
// =====================================================

const SuperAdminDashbord = () => {
  const stats = demoStats;

  return (
    <div className="space-y-8">

      {/* HEADER */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Dashboard Super Admin
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Vue générale et performances de la plateforme Academix ERP.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-700 dark:border-amber-900 dark:bg-amber-900/20 dark:text-amber-400">
          <Activity size={16} />
          Données de démonstration
        </div>
      </div>

      {/* STATISTICS */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Total établissements"
          value={stats.totalSchools}
          description="Établissements enregistrés"
          icon={School}
          color="blue"
        />

        <StatCard
          title="Établissements actifs"
          value={stats.activeSchools}
          description="Comptes actifs"
          icon={ShieldCheck}
          color="green"
        />

        <StatCard
          title="Établissements suspendus"
          value={stats.suspendedSchools}
          description="Comptes suspendus"
          icon={ShieldAlert}
          color="red"
        />

        <StatCard
          title="Revenus Academix"
          value={`$${formatMoney(stats.totalRevenue)}`}
          description="Revenus cumulés de la plateforme"
          icon={Wallet}
          color="purple"
        />

      </div>

      {/* CHARTS ROW 1 */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

        {/* LINE CHART */}
        <ChartCard
          title="Évolution des établissements"
          subtitle="Évolution mensuelle du nombre d'établissements"
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={schoolEvolution}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />

              <XAxis dataKey="month" tick={{ fontSize: 12 }} />

              <YAxis allowDecimals={false} />

              <Tooltip content={<CustomTooltip />} />

              <Legend />

              <Line
                type="monotone"
                dataKey="schools"
                name="Établissements"
                stroke="#2563EB"
                strokeWidth={3}
                dot={{ r: 4 }}
                activeDot={{ r: 7 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* PIE CHART */}
        <ChartCard
          title="Répartition des établissements"
          subtitle="Établissements actifs et suspendus"
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={schoolStatus}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={65}
                outerRadius={105}
                paddingAngle={4}
                label={({ name, percent }) =>
                  `${name} ${(percent * 100).toFixed(1)}%`
                }
              >
                {schoolStatus.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={COLORS[index]}
                  />
                ))}
              </Pie>

              <Tooltip />

              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

      </div>

      {/* CHARTS ROW 2 */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

        {/* BAR CHART */}
        <ChartCard
          title="Revenus mensuels"
          subtitle="Revenus générés par Academix en USD"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={revenueEvolution}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />

              <XAxis dataKey="month" tick={{ fontSize: 12 }} />

              <YAxis />

              <Tooltip content={<CustomTooltip />} />

              <Legend />

              <Bar
                dataKey="revenue"
                name="Revenus"
                fill="#7C3AED"
                radius={[7, 7, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* AREA CHART */}
        <ChartCard
          title="Activité de la plateforme"
          subtitle="Créations et suspensions mensuelles"
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthlyActivity}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />

              <XAxis dataKey="month" tick={{ fontSize: 12 }} />

              <YAxis allowDecimals={false} />

              <Tooltip content={<CustomTooltip />} />

              <Legend />

              <Area
                type="monotone"
                dataKey="creations"
                name="Créations"
                stroke="#2563EB"
                fill="#2563EB"
                fillOpacity={0.15}
              />

              <Area
                type="monotone"
                dataKey="suspensions"
                name="Suspensions"
                stroke="#DC2626"
                fill="#DC2626"
                fillOpacity={0.12}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

      </div>

      {/* ANNUAL COMPARISON */}
      <ChartCard
        title="Comparaison annuelle"
        subtitle="Évolution des établissements et des revenus"
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={annualComparison}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />

            <XAxis dataKey="year" />

            <YAxis yAxisId="left" />

            <YAxis
              yAxisId="right"
              orientation="right"
            />

            <Tooltip />

            <Legend />

            <Bar
              yAxisId="left"
              dataKey="schools"
              name="Établissements"
              fill="#2563EB"
              radius={[6, 6, 0, 0]}
            />

            <Bar
              yAxisId="right"
              dataKey="revenue"
              name="Revenus USD"
              fill="#16A34A"
              radius={[6, 6, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      {/* MANAGEMENT SHORTCUTS */}
      <div>
        <h2 className="mb-4 text-lg font-bold text-gray-900 dark:text-white">
          Administration de la plateforme
        </h2>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">

          <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
            <School className="mb-3 text-blue-600" size={25} />

            <h3 className="font-semibold text-gray-900 dark:text-white">
              Établissements
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Création, activation et suspension des écoles.
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
            <CalendarDays className="mb-3 text-purple-600" size={25} />

            <h3 className="font-semibold text-gray-900 dark:text-white">
              Années scolaires
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Création et initialisation des années scolaires.
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
            <Users className="mb-3 text-green-600" size={25} />

            <h3 className="font-semibold text-gray-900 dark:text-white">
              Utilisateurs
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Consultation et suivi des comptes de la plateforme.
            </p>
          </div>

        </div>
      </div>

    </div>
  );
};

export default SuperAdminDashbord;
