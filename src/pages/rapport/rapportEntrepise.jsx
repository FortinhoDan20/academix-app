
import React from "react";
import { motion } from "framer-motion";
import {
  Building2,
  GraduationCap,
  DollarSign,
  TrendingUp,
  Users,
  MapPin,
  CalendarDays,
  ArrowUpRight,
  ArrowUp,
  Sparkles,
  Wallet,
  Trophy,
} from "lucide-react";

/* ================= MOCK DATA ================= */

const companyData = {
  currentYear: {
    label: "2025 - 2026",
    schools: 24,
    students: 8420,
    revenue: 16840,
  },

  previousYear: {
    label: "2024 - 2025",
    schools: 17,
    students: 5900,
    revenue: 11800,
  },

  schools: [
    {
      id: 1,
      name: "Collège Saint Agathe",
      students: 1200,
      revenue: 2400,
      city: "Kinshasa",
    },
    {
      id: 2,
      name: "Institut Lumière",
      students: 800,
      revenue: 1600,
      city: "Lubumbashi",
    },
    {
      id: 3,
      name: "Complexe Scolaire Horizon",
      students: 1500,
      revenue: 3000,
      city: "Goma",
    },
  ],
};

/* ================= HELPERS ================= */

const formatNumber = (value) =>
  new Intl.NumberFormat("fr-FR").format(value);

const calculateGrowth = (current, previous) => {
  if (!previous) return 0;
  return ((current - previous) / previous) * 100;
};

const revenueGrowth = calculateGrowth(
  companyData.currentYear.revenue,
  companyData.previousYear.revenue
);

const schoolsGrowth = calculateGrowth(
  companyData.currentYear.schools,
  companyData.previousYear.schools
);

const studentsGrowth = calculateGrowth(
  companyData.currentYear.students,
  companyData.previousYear.students
);

const maxRevenue = Math.max(
  companyData.currentYear.revenue,
  companyData.previousYear.revenue
);

const sortedSchools = [...companyData.schools].sort(
  (a, b) => b.revenue - a.revenue
);

/* ================= MAIN COMPONENT ================= */

export default function RapportEntreprise() {
  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6 dark:bg-slate-950 sm:px-6 lg:px-8">

      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mx-auto max-w-[1500px] space-y-8"
      >

        {/* ================= HEADER ================= */}

        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">

          <div>
            <div className="mb-3 flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400">
                <Building2 size={17} />
              </span>

              <span className="text-xs font-bold uppercase tracking-[0.16em] text-blue-700 dark:text-blue-400">
                Administration de la plateforme
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Rapport entreprise
            </h1>

            <p className="mt-2 max-w-2xl text-sm text-slate-500 dark:text-slate-400">
              Suivez les performances globales d'Academix ERP,
              les établissements partenaires et les revenus générés.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:self-auto">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400">
              <CalendarDays size={19} />
            </div>

            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                Exercice actuel
              </p>
              <p className="text-sm font-bold text-slate-800 dark:text-white">
                {companyData.currentYear.label}
              </p>
            </div>
          </div>

        </div>

        {/* ================= KPI ================= */}

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

          <StatCard
            title="Écoles partenaires"
            value={formatNumber(companyData.currentYear.schools)}
            growth={schoolsGrowth}
            subtitle="Établissements enregistrés"
            icon={Building2}
            color="blue"
            delay={0}
          />

          <StatCard
            title="Élèves enregistrés"
            value={formatNumber(companyData.currentYear.students)}
            growth={studentsGrowth}
            subtitle="Effectif total des écoles"
            icon={GraduationCap}
            color="violet"
            delay={0.08}
          />

          <StatCard
            title="Revenus générés"
            value={`${formatNumber(companyData.currentYear.revenue)} $`}
            growth={revenueGrowth}
            subtitle="Revenus de la plateforme"
            icon={Wallet}
            color="emerald"
            delay={0.16}
          />

          <StatCard
            title="Croissance annuelle"
            value={`${revenueGrowth.toFixed(1)} %`}
            subtitle="Évolution des revenus"
            icon={TrendingUp}
            color="amber"
            delay={0.24}
          />

        </div>

        {/* ================= COMPARISON ================= */}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">

          <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-6 py-5 dark:border-slate-800 sm:flex-row sm:items-center">

            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Comparaison annuelle
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Analyse de l'évolution des performances
              </p>
            </div>

            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
              <TrendingUp size={14} />
              Progression positive
            </span>

          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-sm">

              <thead>
                <tr className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                  <th className="px-6 py-4 text-left font-semibold">Indicateurs</th>
                  <th className="px-6 py-4 text-center font-semibold">2024 - 2025</th>
                  <th className="px-6 py-4 text-center font-semibold">2025 - 2026</th>
                  <th className="px-6 py-4 text-right font-semibold">Évolution</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">

                <ComparisonRow
                  label="Écoles partenaires"
                  icon={Building2}
                  previous={companyData.previousYear.schools}
                  current={companyData.currentYear.schools}
                  growth={schoolsGrowth}
                />

                <ComparisonRow
                  label="Élèves enregistrés"
                  icon={Users}
                  previous={companyData.previousYear.students}
                  current={companyData.currentYear.students}
                  growth={studentsGrowth}
                />

                <ComparisonRow
                  label="Revenus générés"
                  icon={DollarSign}
                  previous={`${formatNumber(companyData.previousYear.revenue)} $`}
                  current={`${formatNumber(companyData.currentYear.revenue)} $`}
                  growth={revenueGrowth}
                  highlight
                />

              </tbody>

            </table>
          </div>

          {/* Revenue comparison bars */}

          <div className="grid gap-5 border-t border-slate-100 p-6 dark:border-slate-800 md:grid-cols-2">

            <RevenueBar
              label={companyData.previousYear.label}
              value={companyData.previousYear.revenue}
              max={maxRevenue}
            />

            <RevenueBar
              label={companyData.currentYear.label}
              value={companyData.currentYear.revenue}
              max={maxRevenue}
              active
            />

          </div>

        </section>

        {/* ================= SCHOOLS ================= */}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">

          <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-6 py-5 dark:border-slate-800 sm:flex-row sm:items-center">

            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Écoles les plus rentables
              </h2>

              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Classement selon les revenus générés
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <Trophy size={16} className="text-amber-500" />
              Top établissements
            </div>

          </div>

          <div className="overflow-x-auto">

            <table className="w-full min-w-[800px] text-sm">

              <thead>
                <tr className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                  <th className="px-6 py-4 text-left font-semibold">Rang / Établissement</th>
                  <th className="px-6 py-4 text-left font-semibold">Localisation</th>
                  <th className="px-6 py-4 text-right font-semibold">Élèves</th>
                  <th className="px-6 py-4 text-right font-semibold">Prix / élève</th>
                  <th className="px-6 py-4 text-right font-semibold">Revenus générés</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">

                {sortedSchools.map((school, index) => (

                  <motion.tr
                    key={school.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.08 }}
                    className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  >

                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">

                        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                          index === 0
                            ? "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400"
                            : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                        }`}>
                          {index === 0 ? <Trophy size={17} /> : `#${index + 1}`}
                        </div>

                        <div>
                          <p className="font-semibold text-slate-800 dark:text-white">
                            {school.name}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            Établissement partenaire
                          </p>
                        </div>

                      </div>
                    </td>

                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                        <MapPin size={15} />
                        {school.city}
                      </div>
                    </td>

                    <td className="px-6 py-5 text-right font-medium text-slate-700 dark:text-slate-300">
                      {formatNumber(school.students)}
                    </td>

                    <td className="px-6 py-5 text-right text-slate-500 dark:text-slate-400">
                      2 $
                    </td>

                    <td className="px-6 py-5 text-right">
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
              Données de démonstration — les montants seront reliés aux données réelles de la plateforme.
            </p>
          </div>

        </section>

        {/* ================= FOOTER INFO ================= */}

        <div className="flex flex-col gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-5 dark:border-blue-500/20 dark:bg-blue-500/5 sm:flex-row sm:items-center">

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400">
            <Sparkles size={19} />
          </div>

          <div>
            <p className="text-sm font-semibold text-slate-800 dark:text-white">
              Vue globale de l'entreprise
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Ce rapport présente les indicateurs consolidés de la plateforme
              Academix ERP pour l'exercice sélectionné.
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
  growth,
  subtitle,
  icon: Icon,
  color,
  delay,
}) {
  const styles = {
    blue: {
      icon: "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",
      line: "bg-blue-500",
    },
    violet: {
      icon: "bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-400",
      line: "bg-violet-500",
    },
    emerald: {
      icon: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
      line: "bg-emerald-500",
    },
    amber: {
      icon: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
      line: "bg-amber-500",
    },
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay }}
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
            {subtitle}
          </p>
        </div>

        <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${styles[color].icon}`}>
          <Icon size={22} strokeWidth={1.8} />
        </div>

      </div>

      {growth !== undefined && (
        <div className="mt-5 flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
            <ArrowUp size={12} />
            {growth.toFixed(1)} %
          </span>

          <span className="text-xs text-slate-400">
            vs exercice précédent
          </span>
        </div>
      )}

      <div className={`absolute bottom-0 left-0 h-1 w-full ${styles[color].line} opacity-70`} />

    </motion.div>
  );
}

/* ================= COMPARISON ROW ================= */

function ComparisonRow({
  label,
  icon: Icon,
  previous,
  current,
  growth,
  highlight,
}) {
  return (
    <tr className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40">

      <td className="px-6 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            <Icon size={17} />
          </div>

          <span className="font-semibold text-slate-700 dark:text-slate-200">
            {label}
          </span>
        </div>
      </td>

      <td className="px-6 py-5 text-center text-slate-500 dark:text-slate-400">
        {previous}
      </td>

      <td className={`px-6 py-5 text-center font-bold ${
        highlight
          ? "text-emerald-600 dark:text-emerald-400"
          : "text-slate-800 dark:text-white"
      }`}>
        {current}
      </td>

      <td className="px-6 py-5 text-right">
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
          <ArrowUp size={12} />
          {growth.toFixed(1)} %
        </span>
      </td>

    </tr>
  );
}

/* ================= REVENUE BAR ================= */

function RevenueBar({ label, value, max, active }) {
  const percentage = (value / max) * 100;

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
          {label}
        </span>

        <span className="text-sm font-bold text-slate-900 dark:text-white">
          {formatNumber(value)} $
        </span>
      </div>

      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className={`h-full rounded-full ${
            active ? "bg-blue-600" : "bg-slate-400"
          }`}
        />
      </div>
    </div>
  );
}
