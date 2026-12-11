import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowUpRight,
  BadgeDollarSign,
  Users,
  Wallet,
  TrendingDown,
  TrendingUp,
  Minus,
  Lightbulb,
  Target,
  RefreshCw,
} from "lucide-react";

/*
 * Démonstration avec données fictives.
 * Dans Academix ERP, remplacer reportData par les données retournées
 * par les endpoints statistiques de l'établissement.
 *
 * IMPORTANT :
 * revenue représente ici le montant attendu / à recouvrer pour l'année,
 * et non le bénéfice net de l'établissement.
 */
const reportData = {
  "2023-2024": {
    totalStudents: 420,
    cycles: {
      Maternelle: { students: 80, revenue: 4000 },
      Primaire: { students: 180, revenue: 9000 },
      Humanité: { students: 160, revenue: 12000 },
    },
  },
  "2024-2025": {
    totalStudents: 510,
    cycles: {
      Maternelle: { students: 90, revenue: 4500 },
      Primaire: { students: 210, revenue: 10500 },
      Humanité: { students: 210, revenue: 16500 },
    },
  },
};

const formatNumber = (value) =>
  new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(
    Number(value) || 0
  );

const formatMoney = (value) =>
  `${new Intl.NumberFormat("fr-FR", {
    maximumFractionDigits: 0,
  }).format(Number(value) || 0)} $`;

const formatPercent = (value) => {
  if (!Number.isFinite(value)) return "—";
  return `${value > 0 ? "+" : ""}${value.toFixed(1).replace(".", ",")} %`;
};

const sumRevenue = (data) =>
  Object.values(data?.cycles || {}).reduce(
    (sum, cycle) => sum + (Number(cycle.revenue) || 0),
    0
  );

const sumStudents = (data) =>
  Object.values(data?.cycles || {}).reduce(
    (sum, cycle) => sum + (Number(cycle.students) || 0),
    0
  );

const calculateVariation = (current, previous) => {
  if (!previous) return null;
  return ((current - previous) / previous) * 100;
};

function MetricCard({
  title,
  value,
  description,
  icon: Icon,
  tone = "blue",
  highlight = false,
}) {
  const tones = {
    blue: "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
    green:
      "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
    red: "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300",
    amber:
      "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
    violet:
      "bg-violet-50 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300",
  };

  return (
    <motion.article
      whileHover={{ y: -3 }}
      transition={{ duration: 0.18 }}
      className={`rounded-2xl border p-5 shadow-sm transition-colors duration-300 ${
        highlight
          ? "border-blue-900 bg-blue-950 text-white dark:border-blue-800 dark:bg-blue-950"
          : "border-slate-200 bg-white dark:border-gray-700 dark:bg-gray-800"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p
            className={`text-sm font-medium ${
              highlight ? "text-blue-100" : "text-slate-500 dark:text-gray-400"
            }`}
          >
            {title}
          </p>
          <p
            className={`mt-3 break-words text-2xl font-extrabold tracking-tight sm:text-3xl ${
              highlight ? "text-white" : "text-slate-900 dark:text-white"
            }`}
          >
            {value}
          </p>
        </div>
        <div
          className={`rounded-xl p-3 ${
            highlight ? "bg-white/10 text-white" : tones[tone]
          }`}
        >
          <Icon size={21} />
        </div>
      </div>
      <p
        className={`mt-3 text-xs leading-5 ${
          highlight ? "text-blue-100/80" : "text-slate-500 dark:text-gray-400"
        }`}
      >
        {description}
      </p>
    </motion.article>
  );
}

function Panel({ title, subtitle, children, className = "" }) {
  return (
    <section
      className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors duration-300 dark:border-gray-700 dark:bg-gray-800 sm:p-6 ${className}`}
    >
      <div className="mb-5">
        <h2 className="font-bold text-slate-900 dark:text-white">{title}</h2>
        {subtitle && (
          <p className="mt-1 text-sm text-slate-500 dark:text-gray-400">
            {subtitle}
          </p>
        )}
      </div>
      {children}
    </section>
  );
}

function Variation({ value }) {
  if (value === null || !Number.isFinite(value)) {
    return (
      <span className="text-xs font-semibold text-slate-500 dark:text-gray-400">
        Non calculable
      </span>
    );
  }

  const positive = value > 0;
  const neutral = value === 0;
  const Icon = positive ? ArrowUpRight : neutral ? Minus : ArrowDownRight;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
        positive
          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
          : neutral
          ? "bg-slate-100 text-slate-600 dark:bg-gray-700 dark:text-gray-300"
          : "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300"
      }`}
    >
      <Icon size={14} />
      {formatPercent(value)}
    </span>
  );
}

export default function RapportGlobal() {
  const years = Object.keys(reportData).sort();
  const [yearA, setYearA] = useState(years[0] || "");
  const [yearB, setYearB] = useState(years[1] || years[0] || "");

  const dataA = reportData[yearA];
  const dataB = reportData[yearB];

  const analysis = useMemo(() => {
    if (!dataA || !dataB) return null;

    const previousRevenue = sumRevenue(dataA);
    const currentRevenue = sumRevenue(dataB);
    const previousStudents = sumStudents(dataA);
    const currentStudents = sumStudents(dataB);
    const financialDifference = currentRevenue - previousRevenue;
    const financialGrowth = calculateVariation(
      currentRevenue,
      previousRevenue
    );
    const studentGrowth = calculateVariation(currentStudents, previousStudents);
    const previousPerStudent =
      previousStudents > 0 ? previousRevenue / previousStudents : 0;
    const currentPerStudent =
      currentStudents > 0 ? currentRevenue / currentStudents : 0;
    const perStudentGrowth = calculateVariation(
      currentPerStudent,
      previousPerStudent
    );

    const cycles = Object.keys(dataA.cycles || {}).map((cycleName) => {
      const previous = dataA.cycles?.[cycleName] || {
        students: 0,
        revenue: 0,
      };
      const current = dataB.cycles?.[cycleName] || {
        students: 0,
        revenue: 0,
      };

      return {
        name: cycleName,
        previousStudents: Number(previous.students) || 0,
        previousRevenue: Number(previous.revenue) || 0,
        currentStudents: Number(current.students) || 0,
        currentRevenue: Number(current.revenue) || 0,
        revenueGrowth: calculateVariation(
          Number(current.revenue) || 0,
          Number(previous.revenue) || 0
        ),
        studentGrowth: calculateVariation(
          Number(current.students) || 0,
          Number(previous.students) || 0
        ),
      };
    });

    const strongestCycle = [...cycles].sort(
      (a, b) => b.currentRevenue - a.currentRevenue
    )[0];

    let decision;
    let explanation;
    let recommendation;
    if (financialGrowth === null) {
      decision = "Référence insuffisante";
      explanation =
        "Le montant de l'année de référence est nul. Le taux d'évolution ne peut pas être calculé.";
      recommendation =
        "Vérifiez les montants programmés pour les deux années scolaires avant de conclure.";
    } else if (financialGrowth > 0) {
      decision = "Potentiel de recettes en hausse";
      explanation = `Le montant prévisionnel augmente de ${formatMoney(
        financialDifference
      )} par rapport à ${yearA}, soit ${formatPercent(financialGrowth)}.`;
      recommendation =
        "Consolidez cette progression en suivant les paiements réellement encaissés et les arriérés.";
    } else if (financialGrowth < 0) {
      decision = "Potentiel de recettes en baisse";
      explanation = `Le montant prévisionnel diminue de ${formatMoney(
        Math.abs(financialDifference)
      )} par rapport à ${yearA}, soit ${formatPercent(financialGrowth)}.`;
      recommendation =
        "Analysez les effectifs par cycle, les tarifs appliqués et les inscriptions non finalisées afin d'identifier la cause du recul.";
    } else {
      decision = "Potentiel de recettes stable";
      explanation =
        "Le montant prévisionnel est identique à celui de l'année de référence.";
      recommendation =
        "Cherchez à améliorer les effectifs et le recouvrement sans dégrader la qualité des services.";
    }

    return {
      previousRevenue,
      currentRevenue,
      previousStudents,
      currentStudents,
      financialDifference,
      financialGrowth,
      studentGrowth,
      previousPerStudent,
      currentPerStudent,
      perStudentGrowth,
      cycles,
      strongestCycle,
      decision,
      explanation,
      recommendation,
    };
  }, [dataA, dataB, yearA]);

  if (!analysis) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-slate-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300">
        Aucune donnée comparative disponible.
      </div>
    );
  }

  const isGrowth = analysis.financialGrowth > 0;
  const isDecline = analysis.financialGrowth < 0;
  const DecisionIcon = isGrowth
    ? TrendingUp
    : isDecline
    ? TrendingDown
    : Minus;
  const decisionTone = isGrowth
    ? "emerald"
    : isDecline
    ? "red"
    : "amber";

  return (
    <main className="min-h-screen space-y-6 bg-slate-50/70 pb-8 transition-colors duration-300 dark:bg-gray-950">
      {/* En-tête */}
      <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-blue-800 px-6 py-7 text-white shadow-lg sm:px-8">
        <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-white/5" />
        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <span className="inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-blue-100">
              PILOTAGE FINANCIER · PROMOTER
            </span>
            <h1 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Rapport global de performance
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-blue-100/80">
              Comparez le potentiel de recettes de deux années scolaires et
              identifiez les évolutions qui nécessitent une décision.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="text-xs font-semibold text-blue-100">
              Année de référence
              <select
                value={yearA}
                onChange={(event) => setYearA(event.target.value)}
                className="mt-1 block w-full rounded-xl border border-white/20 bg-white/10 px-3 py-2.5 text-sm text-white outline-none focus:border-white/60"
              >
                {years.map((year) => (
                  <option className="text-slate-900" key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs font-semibold text-blue-100">
              Année à analyser
              <select
                value={yearB}
                onChange={(event) => setYearB(event.target.value)}
                className="mt-1 block w-full rounded-xl border border-white/20 bg-white/10 px-3 py-2.5 text-sm text-white outline-none focus:border-white/60"
              >
                {years.map((year) => (
                  <option className="text-slate-900" key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </header>

      {/* Résultat décisionnel */}
      <section
        className={`rounded-2xl border p-5 shadow-sm sm:p-6 ${
          isGrowth
            ? "border-emerald-200 bg-emerald-50 dark:border-emerald-900/60 dark:bg-emerald-950/30"
            : isDecline
            ? "border-red-200 bg-red-50 dark:border-red-900/60 dark:bg-red-950/30"
            : "border-amber-200 bg-amber-50 dark:border-amber-900/60 dark:bg-amber-950/30"
        }`}
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-start">
          <div
            className={`rounded-xl p-3 ${
              isGrowth
                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300"
                : isDecline
                ? "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300"
                : "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300"
            }`}
          >
            <DecisionIcon size={25} />
          </div>
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                {analysis.decision}
              </h2>
              <Variation value={analysis.financialGrowth} />
            </div>
            <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-gray-300">
              {analysis.explanation}
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-gray-400">
              <strong>Décision recommandée :</strong> {analysis.recommendation}
            </p>
          </div>
        </div>
      </section>

      {/* Indicateurs clés */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title={`Potentiel ${yearA}`}
          value={formatMoney(analysis.previousRevenue)}
          description="Montant global de référence de l'année précédente"
          icon={Wallet}
          tone="blue"
        />
        <MetricCard
          title={`À recouvrer · ${yearB}`}
          value={formatMoney(analysis.currentRevenue)}
          description="Montant prévisionnel calculé à partir des élèves et des recettes par cycle"
          icon={BadgeDollarSign}
          tone="green"
          highlight
        />
        <MetricCard
          title="Écart financier"
          value={`${analysis.financialDifference > 0 ? "+" : analysis.financialDifference < 0 ? "−" : ""}${formatMoney(
            Math.abs(analysis.financialDifference)
          )}`}
          description="Différence entre le montant actuel et celui de l'année de référence"
          icon={analysis.financialDifference >= 0 ? TrendingUp : TrendingDown}
          tone={analysis.financialDifference >= 0 ? "green" : "red"}
        />
        <MetricCard
          title="Évolution des effectifs"
          value={formatPercent(analysis.studentGrowth)}
          description={`${formatNumber(
            analysis.previousStudents
          )} élèves auparavant contre ${formatNumber(
            analysis.currentStudents
          )} actuellement`}
          icon={Users}
          tone="violet"
        />
      </section>

      {/* Lecture par élève */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <MetricCard
          title="Recette moyenne par élève · référence"
          value={formatMoney(analysis.previousPerStudent)}
          description={`Moyenne calculée sur ${formatNumber(
            analysis.previousStudents
          )} élèves`}
          icon={Users}
          tone="blue"
        />
        <MetricCard
          title="Recette moyenne par élève · actuelle"
          value={formatMoney(analysis.currentPerStudent)}
          description={`Moyenne calculée sur ${formatNumber(
            analysis.currentStudents
          )} élèves`}
          icon={Target}
          tone="green"
        />
        <MetricCard
          title="Évolution moyenne par élève"
          value={formatPercent(analysis.perStudentGrowth)}
          description="Permet de distinguer l'effet des effectifs de celui du montant moyen par élève"
          icon={RefreshCw}
          tone="amber"
        />
      </section>

      {/* Comparaison par cycle */}
      <Panel
        title="Comparaison détaillée par cycle"
        subtitle="Effectifs et montants prévisionnels à recouvrer pour chaque année scolaire"
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:border-gray-700 dark:bg-gray-900/60 dark:text-gray-400">
                <th className="px-4 py-3 text-left">Cycle</th>
                <th className="px-4 py-3 text-right">{yearA} · Élèves</th>
                <th className="px-4 py-3 text-right">{yearA} · Montant</th>
                <th className="px-4 py-3 text-right">{yearB} · Élèves</th>
                <th className="px-4 py-3 text-right">{yearB} · À recouvrer</th>
                <th className="px-4 py-3 text-right">Évolution</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-gray-700">
              {analysis.cycles.map((cycle) => (
                <tr
                  key={cycle.name}
                  className="transition hover:bg-slate-50 dark:hover:bg-gray-700/40"
                >
                  <td className="whitespace-nowrap px-4 py-4 font-bold text-slate-800 dark:text-gray-100">
                    {cycle.name}
                  </td>
                  <td className="px-4 py-4 text-right text-slate-600 dark:text-gray-300">
                    {formatNumber(cycle.previousStudents)}
                  </td>
                  <td className="px-4 py-4 text-right text-slate-600 dark:text-gray-300">
                    {formatMoney(cycle.previousRevenue)}
                  </td>
                  <td className="px-4 py-4 text-right text-slate-600 dark:text-gray-300">
                    {formatNumber(cycle.currentStudents)}
                  </td>
                  <td className="px-4 py-4 text-right font-semibold text-slate-900 dark:text-white">
                    {formatMoney(cycle.currentRevenue)}
                  </td>
                  <td className="px-4 py-4 text-right">
                    <Variation value={cycle.revenueGrowth} />
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-slate-50 font-extrabold text-slate-900 dark:bg-gray-900/60 dark:text-white">
                <td className="px-4 py-4">TOTAL</td>
                <td className="px-4 py-4 text-right">
                  {formatNumber(analysis.previousStudents)}
                </td>
                <td className="px-4 py-4 text-right">
                  {formatMoney(analysis.previousRevenue)}
                </td>
                <td className="px-4 py-4 text-right">
                  {formatNumber(analysis.currentStudents)}
                </td>
                <td className="px-4 py-4 text-right">
                  {formatMoney(analysis.currentRevenue)}
                </td>
                <td className="px-4 py-4 text-right">
                  <Variation value={analysis.financialGrowth} />
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </Panel>

      {/* Interprétation de gestion */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Panel
          title="Interprétation des résultats"
          subtitle="Éléments à examiner avant de prendre une décision"
        >
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-blue-50 p-2 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                <Users size={18} />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800 dark:text-white">
                  Évolution des élèves
                </p>
                <p className="mt-1 text-sm text-slate-600 dark:text-gray-400">
                  {analysis.studentGrowth === null
                    ? "La comparaison des effectifs n'est pas calculable."
                    : analysis.studentGrowth > 0
                    ? `Les effectifs progressent de ${formatPercent(
                        analysis.studentGrowth
                      )}.`
                    : analysis.studentGrowth < 0
                    ? `Les effectifs diminuent de ${formatPercent(
                        analysis.studentGrowth
                      )}. Il faut examiner les départs et les nouvelles inscriptions.`
                    : "Les effectifs restent au même niveau."}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-violet-50 p-2 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300">
                <Lightbulb size={18} />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800 dark:text-white">
                  Cycle au montant prévisionnel le plus élevé
                </p>
                <p className="mt-1 text-sm text-slate-600 dark:text-gray-400">
                  {analysis.strongestCycle
                    ? `${analysis.strongestCycle.name} représente le montant le plus élevé cette année (${formatMoney(
                        analysis.strongestCycle.currentRevenue
                      )}).`
                    : "Aucun cycle disponible."}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-amber-50 p-2 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
                <Target size={18} />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800 dark:text-white">
                  Montant moyen par élève
                </p>
                <p className="mt-1 text-sm text-slate-600 dark:text-gray-400">
                  {analysis.perStudentGrowth === null
                    ? "La moyenne par élève ne peut pas être comparée."
                    : `La moyenne par élève évolue de ${formatPercent(
                        analysis.perStudentGrowth
                      )}. Cela aide à vérifier si la hausse globale vient seulement des effectifs ou aussi du montant moyen attendu.`}
                </p>
              </div>
            </div>
          </div>
        </Panel>

        <Panel
          title="Décision de pilotage"
          subtitle="Conclusion automatique basée sur les données disponibles"
        >
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-gray-700 dark:bg-gray-900/60">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-gray-400">
              Diagnostic
            </p>
            <p className="mt-2 text-lg font-extrabold text-slate-900 dark:text-white">
              {analysis.decision}
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-gray-300">
              {analysis.explanation}
            </p>
          </div>
          <div className="mt-4">
            <p className="text-sm font-bold text-slate-800 dark:text-white">
              Action recommandée
            </p>
            <p className="mt-1 text-sm leading-6 text-slate-600 dark:text-gray-400">
              {analysis.recommendation}
            </p>
          </div>
          <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800 dark:bg-amber-950/30 dark:text-amber-300">
            Ce diagnostic compare des montants prévisionnels. Pour mesurer la
            performance réelle de trésorerie, comparez ensuite les montants
            effectivement encaissés aux montants à recouvrer.
          </p>
        </Panel>
      </section>
    </main>
  );
}
