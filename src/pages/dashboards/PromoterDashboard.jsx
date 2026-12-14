
import React, { useCallback, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  getRegistrationStats,
  getRegistrationStatsByYear,
  selectRegistrationStats,
  selectRegistrationStatsByYear,
  selectRegistrationStatsByYearLoading,
  selectRegistrationStatsByYearError,
  selectRegisterLoading,
  selectRegisterError,
} from "../../features/register/registerSlice";

import {
  getAllPayment,
  getPaymentStatsByYear,
  selectPaymentList,
  selectPaymentStatsByYear,
  selectPaymentStatsByYearLoading,
  selectPaymentStatsByYearError,
  selectPaymentLoading,
  selectPaymentError,
} from "../../features/payment/paymentSlice";

import { getAllYears } from "../../features/year/yearSlice";

import {
  Users,
  UserCheck,
  Wallet,
  CreditCard,
  TrendingUp,
  Clock3,
  RefreshCw,
  AlertCircle,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  ArrowUpRight,
  ReceiptText,
  CircleDollarSign,
  Activity,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
} from "recharts";

/* =====================================================
   CONFIGURATION
===================================================== */

const COLORS = {
  navy: "#172554",
  blue: "#2563EB",
  cyan: "#0891B2",
  green: "#059669",
  amber: "#D97706",
  red: "#DC2626",
  violet: "#7C3AED",
  slate: "#64748B",
};

const PIE_COLORS = [
  COLORS.green,
  COLORS.amber,
  COLORS.red,
  COLORS.blue,
];

const numberFormat = new Intl.NumberFormat("fr-FR");

const formatNumber = (value) =>
  numberFormat.format(Number(value) || 0);

const formatCurrency = (value) =>
  `${formatNumber(value)} $`;

const formatCompactCurrency = (value) => {
  const amount = Number(value) || 0;

  if (Math.abs(amount) >= 1_000_000) {
    return `${(amount / 1_000_000).toFixed(1)} M`;
  }

  if (Math.abs(amount) >= 1_000) {
    return `${(amount / 1_000).toFixed(0)} K`;
  }

  return formatNumber(amount);
};

const formatDate = (value) => {
  if (!value) return "Date inconnue";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "Date invalide"
    : date.toLocaleDateString("fr-FR", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
};

/* =====================================================
   COMPOSANTS RÉUTILISABLES
===================================================== */

function Panel({
  title,
  subtitle,
  action,
  children,
  className = "",
}) {
  return (
    <section
      className={`min-w-0 rounded-2xl border border-slate-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-5 shadow-sm sm:p-6 ${className}`}
    >
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
            {title}
          </h2>

          {subtitle && (
            <p className="mt-1 text-sm text-slate-500 dark:text-gray-400">
              {subtitle}
            </p>
          )}
        </div>

        {action}
      </div>

      {children}
    </section>
  );
}

function MetricCard({
  title,
  value,
  helper,
  icon: Icon,
  accent = "blue",
  footnote,
}) {
  const styles = {
    blue: "bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 ring-blue-100 dark:ring-blue-900/50",
    green: "bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 ring-emerald-100 dark:ring-emerald-900/50",
    amber: "bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 ring-amber-100 dark:ring-amber-900/50",
    violet: "bg-violet-50 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 ring-violet-100 dark:ring-violet-900/50",
  };

  return (
    <article className="rounded-2xl border border-slate-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500 dark:text-gray-400">
            {title}
          </p>

          <p className="mt-3 break-words text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {value}
          </p>
        </div>

        <div
          className={`rounded-xl p-3 ring-1 ${
            styles[accent] || styles.blue
          }`}
        >
          <Icon size={21} strokeWidth={2.1} />
        </div>
      </div>

      <p className="mt-3 text-xs leading-5 text-slate-500 dark:text-gray-400">
        {helper}
      </p>

      {footnote && (
        <p className="mt-1 text-xs font-medium text-slate-400 dark:text-gray-500">
          {footnote}
        </p>
      )}
    </article>
  );
}

function ChartTooltip({
  active,
  payload,
  label,
  currency = false,
}) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 shadow-xl">
      <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-gray-400">
        {label}
      </p>

      <div className="space-y-2">
        {payload.map((entry, index) => (
          <div
            key={`${entry.dataKey}-${index}`}
            className="flex items-center justify-between gap-6 text-sm"
          >
            <span className="text-slate-500 dark:text-gray-400">
              {entry.name}
            </span>

            <span className="font-bold text-slate-900 dark:text-white">
              {currency
                ? formatCurrency(entry.value)
                : formatNumber(entry.value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="flex h-[270px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 dark:border-gray-700 bg-slate-50/70 dark:bg-gray-900 px-5 text-center">
      <BarChart3
        className="mb-3 text-slate-300 dark:text-gray-600"
        size={34}
      />

      <p className="text-sm font-semibold text-slate-600 dark:text-gray-300">
        Aucune donnée à afficher
      </p>

      <p className="mt-1 max-w-sm text-xs text-slate-400 dark:text-gray-500">
        {message ||
          "Les statistiques apparaîtront dès que les données seront disponibles."}
      </p>
    </div>
  );
}

function ErrorNotice({ title, message }) {
  if (!message) return null;

  return (
    <div className="flex items-start gap-3 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-900/30 px-4 py-3 text-red-800 dark:text-red-300">
      <AlertCircle className="mt-0.5 shrink-0" size={18} />

      <div>
        <p className="text-sm font-semibold">{title}</p>

        <p className="mt-0.5 text-sm text-red-700 dark:text-red-300">
          {message}
        </p>
      </div>
    </div>
  );
}

/* =====================================================
   PROMOTER DASHBOARD
===================================================== */

const PromoterDashboard = () => {
  const dispatch = useDispatch();

  /* ================= ANNÉES SCOLAIRES ================= */

  const allYears = useSelector(
    (state) => state.year?.allYears || []
  );

  const currentYear = allYears.find(
    (year) => year.current === true
  );

  /* ================= STATISTIQUES ================= */

  const stats = useSelector(selectRegistrationStats);

  const payments = useSelector(selectPaymentList);

  const registrationStatsByYear = useSelector(
    selectRegistrationStatsByYear
  );

  const paymentStatsByYear = useSelector(
    selectPaymentStatsByYear
  );

  /* ================= CHARGEMENT ================= */

  const registerLoading = useSelector(selectRegisterLoading);
  const paymentLoading = useSelector(selectPaymentLoading);

  const registerError = useSelector(selectRegisterError);
  const paymentError = useSelector(selectPaymentError);

  const registrationYearLoading = useSelector(
    selectRegistrationStatsByYearLoading
  );

  const paymentYearLoading = useSelector(
    selectPaymentStatsByYearLoading
  );

  const registrationYearError = useSelector(
    selectRegistrationStatsByYearError
  );

  const paymentYearError = useSelector(
    selectPaymentStatsByYearError
  );

  const loading =
    registerLoading ||
    paymentLoading ||
    registrationYearLoading ||
    paymentYearLoading;

  const paymentList = Array.isArray(payments)
    ? payments
    : [];

  const registrationRows = Array.isArray(
    registrationStatsByYear
  )
    ? registrationStatsByYear
    : [];

  const paymentRows = Array.isArray(paymentStatsByYear)
    ? paymentStatsByYear
    : [];

  /* ================= CHARGEMENT DASHBOARD ================= */

  const loadDashboard = useCallback(() => {
    dispatch(getAllYears());
    dispatch(getRegistrationStats());
    dispatch(getAllPayment());
    dispatch(getRegistrationStatsByYear());
    dispatch(getPaymentStatsByYear());
  }, [dispatch]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  /* ================= DONNÉES INSCRIPTIONS ================= */

  const registrationStatus = stats?.registerStatus || {};
  const registrationFees = stats?.registrationFees || {};
  const tuition = stats?.tuition || {};

  /* ================= TOTAL DES PAIEMENTS ================= */

  const paymentTotals = useMemo(() => {
    return paymentList.reduce(
      (acc, payment) => {
        const amount = Number(payment.amountPaid) || 0;

        acc.total += amount;

        if (payment.feeType === "REGISTRATION") {
          acc.registration += amount;
        }

        if (payment.feeType === "TUITION") {
          acc.tuition += amount;
        }

        return acc;
      },
      {
        total: 0,
        registration: 0,
        tuition: 0,
      }
    );
  }, [paymentList]);

  /* =====================================================
     NOUVEAU : PAIEMENTS DU JOUR ET DU MOIS
  ===================================================== */

  const paymentPeriodStats = useMemo(() => {
    const now = new Date();

    const todayPayments = paymentList.filter((payment) => {
      const paymentDate = new Date(
        payment.date || payment.createdAt
      );

      return (
        !Number.isNaN(paymentDate.getTime()) &&
        paymentDate.getDate() === now.getDate() &&
        paymentDate.getMonth() === now.getMonth() &&
        paymentDate.getFullYear() === now.getFullYear()
      );
    });

    const monthPayments = paymentList.filter((payment) => {
      const paymentDate = new Date(
        payment.date || payment.createdAt
      );

      return (
        !Number.isNaN(paymentDate.getTime()) &&
        paymentDate.getMonth() === now.getMonth() &&
        paymentDate.getFullYear() === now.getFullYear()
      );
    });

    const totalToday = todayPayments.reduce(
      (total, payment) =>
        total + (Number(payment.amountPaid) || 0),
      0
    );

    const totalMonth = monthPayments.reduce(
      (total, payment) =>
        total + (Number(payment.amountPaid) || 0),
      0
    );

    return {
      today: {
        amount: totalToday,
        count: todayPayments.length,
      },

      month: {
        amount: totalMonth,
        count: monthPayments.length,
      },
    };
  }, [paymentList]);

  /* ================= COMPARAISON PAR ANNÉE ================= */

  const comparativeData = useMemo(() => {
    const paymentMap = new Map(
      paymentRows.map((row) => [
        String(row.yearId),
        row,
      ])
    );

    const registrationMap = new Map(
      registrationRows.map((row) => [
        String(row.yearId),
        row,
      ])
    );

    const ids = [
      ...new Set(
        [...registrationRows, ...paymentRows].map(
          (row) => String(row.yearId)
        )
      ),
    ];

    return ids.map((id) => {
      const registration =
        registrationMap.get(id) || {};

      const payment = paymentMap.get(id) || {};

      const tuitionData =
        payment.tuition || registration.tuition || {};

      const registrationPayment =
        payment.registrationPayments || {};

      const tuitionPayment =
        payment.tuitionPayments || {};

      const totalPayment =
        payment.totalPayments || {};

      return {
        yearId: id,

        year:
          registration.year ||
          payment.year ||
          "Année inconnue",

        totalRegistrations:
          Number(registration.total) || 0,

        active:
          Number(registration.registerStatus?.ACTIVE) || 0,

        suspended:
          Number(registration.registerStatus?.SUSPENDED) || 0,

        cancelled:
          Number(registration.registerStatus?.CANCELLED) || 0,

        completed:
          Number(registration.registerStatus?.COMPLETED) || 0,

        registrationFeesPaid:
          Number(registration.registrationFees?.paid) || 0,

        registrationFeesUnpaid:
          Number(registration.registrationFees?.unpaid) || 0,

        registrationFeesAmount:
          Number(registration.registrationFees?.totalAmount) || 0,

        registrationPaymentCount:
          Number(registrationPayment.count) || 0,

        registrationPaymentAmount:
          Number(registrationPayment.amount) || 0,

        tuitionPaymentCount:
          Number(tuitionPayment.count) || 0,

        tuitionPaymentAmount:
          Number(tuitionPayment.amount) || 0,

        totalPaymentCount:
          Number(totalPayment.count) || 0,

        totalPaymentAmount:
          Number(totalPayment.amount) || 0,

        tuitionTotalAmount:
          Number(tuitionData.totalAmount) || 0,

        tuitionCollected:
          Number(tuitionData.collected) || 0,

        tuitionRemaining:
          Number(tuitionData.remaining) || 0,
      };
    });
  }, [registrationRows, paymentRows]);

  /* ================= DONNÉES GRAPHIQUES ================= */

  const registrationChartData = comparativeData.map(
    (row) => ({
      year: row.year,
      Inscriptions: row.totalRegistrations,
    })
  );

  const statusChartData = comparativeData.map((row) => ({
    year: row.year,
    Actives: row.active,
    Suspendues: row.suspended,
    Annulées: row.cancelled,
    Terminées: row.completed,
  }));

  const paymentChartData = comparativeData.map((row) => ({
    year: row.year,
    "Frais d'inscription": row.registrationPaymentAmount,
    Scolarité: row.tuitionPaymentAmount,
  }));

  const financialChartData = comparativeData.map((row) => ({
    year: row.year,
    Encaissé: row.tuitionCollected,
    "À recouvrer": row.tuitionRemaining,
  }));

  /* ================= STATUTS INSCRIPTIONS ================= */

  const currentStatusData = [
    {
      name: "Actives",
      value: Number(registrationStatus.ACTIVE) || 0,
    },
    {
      name: "Suspendues",
      value: Number(registrationStatus.SUSPENDED) || 0,
    },
    {
      name: "Annulées",
      value: Number(registrationStatus.CANCELLED) || 0,
    },
    {
      name: "Terminées",
      value: Number(registrationStatus.COMPLETED) || 0,
    },
  ].filter((item) => item.value > 0);

  /* ================= DERNIERS PAIEMENTS ================= */

  const recentPayments = useMemo(
    () =>
      [...paymentList]
        .sort(
          (a, b) =>
            new Date(b.date || b.createdAt || 0).getTime() -
            new Date(a.date || a.createdAt || 0).getTime()
        )
        .slice(0, 6),
    [paymentList]
  );

  /* ================= RECOUVREMENT ================= */

  const totalExpectedTuition =
    Number(tuition.totalAmount) || 0;

  const collectedTuition =
    Number(tuition.collected) || 0;

  const remainingTuition =
    Number(tuition.remaining) || 0;

  const recoveryRate =
    totalExpectedTuition > 0
      ? Math.min(
          100,
          Math.max(
            0,
            (collectedTuition / totalExpectedTuition) * 100
          )
        )
      : 0;

  /* ================= CHARGEMENT INITIAL ================= */

  const isInitialLoading =
    loading &&
    !stats &&
    paymentList.length === 0 &&
    registrationRows.length === 0 &&
    paymentRows.length === 0;

  if (isInitialLoading) {
    return (
      <div className="flex min-h-[420px] flex-col items-center justify-center gap-3 text-slate-500 dark:text-gray-400">
        <div className="rounded-2xl bg-blue-50 dark:bg-blue-900/30 p-4 text-blue-600 dark:text-blue-400">
          <RefreshCw size={28} className="animate-spin" />
        </div>

        <p className="text-sm font-semibold">
          Préparation de votre tableau de bord...
        </p>

        <p className="text-xs text-slate-400 dark:text-gray-500">
          Récupération des statistiques de l'établissement
        </p>
      </div>
    );
  }

  /* =====================================================
     AFFICHAGE
  ===================================================== */

  return (
    <main className="min-h-screen space-y-6 bg-slate-50/70 dark:bg-gray-900 pb-8">

      {/* ================= EN-TÊTE ================= */}

      <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-blue-800 px-6 py-7 text-white shadow-lg sm:px-8 sm:py-8">
        <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-white/5" />

        <div className="pointer-events-none absolute -bottom-28 right-40 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-blue-100">
              <Activity size={14} />
              ESPACE DE PILOTAGE · PROMOTER
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Vue d'ensemble de l'établissement
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-blue-100/80">
              Suivez les inscriptions, les encaissements et
              l'évolution des performances scolaires et financières.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 backdrop-blur">
              <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-blue-100/70">
                <CalendarDays size={13} />
                Période de référence
              </p>

              <p className="mt-1 text-sm font-bold">
                {currentYear?.year ||
                  "Aucune année scolaire active"}
              </p>
            </div>

            <button
              type="button"
              onClick={loadDashboard}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-blue-950 shadow-sm transition hover:bg-blue-50 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />

              {loading ? "Actualisation..." : "Actualiser"}
            </button>
          </div>
        </div>
      </header>

      {/* ================= ERREURS ================= */}

      <div className="space-y-2">
        <ErrorNotice
          title="Statistiques des inscriptions"
          message={registerError}
        />

        <ErrorNotice
          title="Liste des paiements"
          message={paymentError}
        />

        <ErrorNotice
          title="Comparaison des inscriptions"
          message={registrationYearError}
        />

        <ErrorNotice
          title="Comparaison des paiements"
          message={paymentYearError}
        />
      </div>

      {/* ================= INDICATEURS CLÉS ================= */}

      <section>
        <div className="mb-4 flex items-center gap-2">
          <div className="rounded-lg bg-blue-100 dark:bg-blue-900/40 p-2 text-blue-700 dark:text-blue-300">
            <BarChart3 size={18} />
          </div>

          <div>
            <h2 className="font-bold text-slate-900 dark:text-white">
              Indicateurs clés
            </h2>

            <p className="text-xs text-slate-500 dark:text-gray-400">
              Situation synthétique issue des statistiques de l'établissement
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            title="Inscriptions"
            value={formatNumber(stats?.total)}
            helper="Total communiqué par les statistiques d'inscription"
            icon={Users}
            accent="blue"
          />

          <MetricCard
            title="Inscriptions actives"
            value={formatNumber(registrationStatus.ACTIVE)}
            helper="Dossiers actuellement au statut actif"
            icon={UserCheck}
            accent="green"
          />

          <MetricCard
            title="Scolarité encaissée"
            value={formatCurrency(collectedTuition)}
            helper="Montant collecté selon la situation des frais scolaires"
            icon={Wallet}
            accent="green"
          />

          <MetricCard
            title="Reste à recouvrer"
            value={formatCurrency(remainingTuition)}
            helper="Solde restant communiqué par les statistiques scolaires"
            icon={Clock3}
            accent="amber"
          />
        </div>
      </section>

      {/* ================= INDICATEURS FINANCIERS ================= */}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Paiements chargés"
          value={formatCurrency(paymentTotals.total)}
          helper="Somme de la liste de paiements récupérée"
          icon={CircleDollarSign}
          accent="blue"
          footnote="Périmètre selon le résultat de l'API des paiements"
        />

        <MetricCard
          title="Frais d'inscription encaissés"
          value={formatCurrency(paymentTotals.registration)}
          helper="Paiements de type inscription dans la liste récupérée"
          icon={ReceiptText}
          accent="violet"
        />

        <MetricCard
          title="Paiements de scolarité"
          value={formatCurrency(paymentTotals.tuition)}
          helper="Paiements de type scolarité dans la liste récupérée"
          icon={CreditCard}
          accent="green"
        />

        <MetricCard
          title="Taux de recouvrement"
          value={`${recoveryRate.toFixed(1)} %`}
          helper="Scolarité collectée rapportée au montant total programmé"
          icon={TrendingUp}
          accent="amber"
        />
      </section>

      {/* ================= NOUVEAU : PAIEMENTS JOUR / MOIS ================= */}

      <section>
        <div className="mb-4 flex items-center gap-2">
          <div className="rounded-lg bg-emerald-100 dark:bg-emerald-900/40 p-2 text-emerald-700 dark:text-emerald-300">
            <Wallet size={18} />
          </div>

          <div>
            <h2 className="font-bold text-slate-900 dark:text-white">
              Suivi des encaissements
            </h2>

            <p className="text-xs text-slate-500 dark:text-gray-400">
              Activité financière quotidienne et mensuelle
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <MetricCard
            title="Paiements du jour"
            value={formatCurrency(paymentPeriodStats.today.amount)}
            helper={`${formatNumber(paymentPeriodStats.today.count)} opération(s) enregistrée(s) aujourd'hui`}
            icon={Wallet}
            accent="green"
            footnote="Total encaissé aujourd'hui"
          />

          <MetricCard
            title="Paiements du mois"
            value={formatCurrency(paymentPeriodStats.month.amount)}
            helper={`${formatNumber(paymentPeriodStats.month.count)} opération(s) enregistrée(s) ce mois`}
            icon={CalendarDays}
            accent="blue"
            footnote="Total encaissé depuis le début du mois"
          />
        </div>
      </section>

      {/* ================= RÉPARTITION ET RECOUVREMENT ================= */}

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <Panel
          title="Répartition des inscriptions"
          subtitle="Statuts selon les statistiques générales"
          className="xl:col-span-1"
        >
          {currentStatusData.length === 0 ? (
            <EmptyState message="Aucune inscription par statut n'est disponible." />
          ) : (
            <div className="h-[285px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={currentStatusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="46%"
                    innerRadius={65}
                    outerRadius={98}
                    paddingAngle={3}
                  >
                    {currentStatusData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={PIE_COLORS[index % PIE_COLORS.length]}
                      />
                    ))}
                  </Pie>

                  <Tooltip content={<ChartTooltip />} />

                  <Legend
                    verticalAlign="bottom"
                    iconType="circle"
                    wrapperStyle={{
                      fontSize: 12,
                      color: "var(--dashboard-chart-text, #94A3B8)",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="mt-2 grid grid-cols-2 gap-3 border-t border-slate-100 dark:border-gray-700 pt-4">
            <div>
              <p className="text-xs text-slate-500 dark:text-gray-400">
                Suspendues
              </p>

              <p className="mt-1 font-bold text-amber-600 dark:text-amber-400">
                {formatNumber(registrationStatus.SUSPENDED)}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500 dark:text-gray-400">
                Annulées
              </p>

              <p className="mt-1 font-bold text-red-600 dark:text-red-400">
                {formatNumber(registrationStatus.CANCELLED)}
              </p>
            </div>
          </div>
        </Panel>

        <Panel
          title="Suivi du recouvrement scolaire"
          subtitle="Montants communiqués par les statistiques des frais scolaires"
          className="xl:col-span-2"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl bg-slate-50 dark:bg-gray-700/50 p-4">
              <p className="text-xs font-medium text-slate-500 dark:text-gray-400">
                Montant programmé
              </p>

              <p className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">
                {formatCurrency(totalExpectedTuition)}
              </p>
            </div>

            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-900/30 p-4">
              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                Montant encaissé
              </p>

              <p className="mt-2 text-xl font-extrabold text-emerald-800 dark:text-emerald-300">
                {formatCurrency(collectedTuition)}
              </p>
            </div>

            <div className="rounded-xl bg-amber-50 dark:bg-amber-900/30 p-4">
              <p className="text-xs font-medium text-amber-700 dark:text-amber-300">
                Solde restant
              </p>

              <p className="mt-2 text-xl font-extrabold text-amber-800 dark:text-amber-300">
                {formatCurrency(remainingTuition)}
              </p>
            </div>
          </div>

          <div className="mt-7">
            <div className="mb-2 flex items-center justify-between gap-3 text-sm">
              <span className="font-semibold text-slate-700 dark:text-gray-200">
                Progression du recouvrement
              </span>

              <span className="font-extrabold text-emerald-700 dark:text-emerald-300">
                {recoveryRate.toFixed(1)} %
              </span>
            </div>

            <div className="h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-gray-700">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all"
                style={{ width: `${recoveryRate}%` }}
              />
            </div>

            <div className="mt-3 flex items-center justify-between text-xs text-slate-400 dark:text-gray-500">
              <span>0 %</span>
              <span>100 %</span>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 border-t border-slate-100 dark:border-gray-700 pt-5 sm:grid-cols-3">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-emerald-50 dark:bg-emerald-900/30 p-2 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 size={17} />
              </div>

              <div>
                <p className="text-xs text-slate-500 dark:text-gray-400">
                  Soldés
                </p>

                <p className="font-bold text-slate-900 dark:text-white">
                  {formatNumber(tuition.SOLDE)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-amber-50 dark:bg-amber-900/30 p-2 text-amber-600 dark:text-amber-400">
                <Clock3 size={17} />
              </div>

              <div>
                <p className="text-xs text-slate-500 dark:text-gray-400">
                  Paiement en cours
                </p>

                <p className="font-bold text-slate-900 dark:text-white">
                  {formatNumber(tuition.PAIEMENT_ENCOURS)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-red-50 dark:bg-red-900/30 p-2 text-red-600 dark:text-red-400">
                <AlertCircle size={17} />
              </div>

              <div>
                <p className="text-xs text-slate-500 dark:text-gray-400">
                  Aucun paiement
                </p>

                <p className="font-bold text-slate-900 dark:text-white">
                  {formatNumber(tuition.AUCUN_PAIEMENT)}
                </p>
              </div>
            </div>
          </div>
        </Panel>
      </section>

      {/* ================= FRAIS D'INSCRIPTION ================= */}

      <Panel
        title="Situation des frais d'inscription"
        subtitle="Suivi des inscriptions selon le paiement des frais d'inscription"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-slate-50 dark:bg-gray-700/50 p-4">
            <p className="text-xs font-medium text-slate-500 dark:text-gray-400">
              Montant total programmé
            </p>

            <p className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">
              {formatCurrency(registrationFees.totalAmount)}
            </p>
          </div>

          <div className="rounded-xl bg-emerald-50 dark:bg-emerald-900/30 p-4">
            <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
              Frais payés
            </p>

            <p className="mt-2 text-xl font-extrabold text-emerald-800 dark:text-emerald-300">
              {formatNumber(registrationFees.paid)}
            </p>
          </div>

          <div className="rounded-xl bg-red-50 dark:bg-red-900/30 p-4">
            <p className="text-xs font-medium text-red-700 dark:text-red-300">
              Frais non payés
            </p>

            <p className="mt-2 text-xl font-extrabold text-red-800 dark:text-red-300">
              {formatNumber(registrationFees.unpaid)}
            </p>
          </div>
        </div>
      </Panel>

      {/* ================= ANALYSE COMPARATIVE ================= */}

      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-violet-100 p-2 text-violet-700 dark:text-violet-300">
              <TrendingUp size={19} />
            </div>

            <div>
              <h2 className="font-bold text-slate-900 dark:text-white">
                Analyse comparative
              </h2>

              <p className="text-xs text-slate-500 dark:text-gray-400">
                Évolution par année scolaire, à partir des deux endpoints comparatifs
              </p>
            </div>
          </div>

          {loading && (
            <span className="inline-flex items-center gap-2 text-xs font-medium text-blue-600 dark:text-blue-400">
              <RefreshCw size={13} className="animate-spin" />
              Actualisation des données
            </span>
          )}
        </div>

        {registrationYearLoading || paymentYearLoading ? (
          <div className="flex min-h-[180px] items-center justify-center gap-3 rounded-2xl border border-slate-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-slate-500 dark:text-gray-400">
            <RefreshCw
              size={18}
              className="animate-spin text-blue-600 dark:text-blue-400"
            />
            Chargement des comparaisons...
          </div>
        ) : comparativeData.length === 0 ? (
          <EmptyState message="Les données comparatives ne sont pas disponibles pour le moment. Vérifiez les endpoints statistiques par année scolaire." />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

              {/* ÉVOLUTION INSCRIPTIONS */}

              <Panel
                title="Évolution des inscriptions"
                subtitle="Nombre total d'inscriptions par année scolaire"
              >
                <div className="h-[310px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={registrationChartData}
                      margin={{
                        top: 12,
                        right: 12,
                        left: -12,
                        bottom: 4,
                      }}
                    >
                      <CartesianGrid
                        stroke="#64748B"
                        strokeDasharray="4 4"
                        vertical={false}
                      />

                      <XAxis
                        dataKey="year"
                        tick={{ fill: COLORS.slate, fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />

                      <YAxis
                        allowDecimals={false}
                        tick={{ fill: COLORS.slate, fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />

                      <Tooltip content={<ChartTooltip />} />

                      <Line
                        type="monotone"
                        dataKey="Inscriptions"
                        stroke={COLORS.blue}
                        strokeWidth={3}
                        dot={{
                          r: 5,
                          fill: COLORS.blue,
                          strokeWidth: 2,
                          stroke: "white",
                        }}
                        activeDot={{ r: 7 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </Panel>

              {/* STATUTS PAR ANNÉE */}

              <Panel
                title="Statuts par année scolaire"
                subtitle="Répartition des inscriptions par statut (sans additionner le total)"
              >
                <div className="h-[310px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={statusChartData}
                      margin={{
                        top: 12,
                        right: 12,
                        left: -12,
                        bottom: 4,
                      }}
                    >
                      <CartesianGrid
                        stroke="#64748B"
                        strokeDasharray="4 4"
                        vertical={false}
                      />

                      <XAxis
                        dataKey="year"
                        tick={{ fill: COLORS.slate, fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />

                      <YAxis
                        allowDecimals={false}
                        tick={{ fill: COLORS.slate, fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />

                      <Tooltip content={<ChartTooltip />} />

                      <Legend
                        wrapperStyle={{
                          fontSize: 12,
                          color: "var(--dashboard-chart-text, #94A3B8)",
                        }}
                      />

                      <Bar
                        dataKey="Actives"
                        stackId="status"
                        fill={COLORS.green}
                        radius={[0, 0, 0, 0]}
                      />

                      <Bar
                        dataKey="Suspendues"
                        stackId="status"
                        fill={COLORS.amber}
                      />

                      <Bar
                        dataKey="Annulées"
                        stackId="status"
                        fill={COLORS.red}
                      />

                      <Bar
                        dataKey="Terminées"
                        stackId="status"
                        fill={COLORS.blue}
                        radius={[5, 5, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Panel>

              {/* COMPARAISON PAIEMENTS */}

              <Panel
                title="Comparaison des paiements"
                subtitle="Montants enregistrés pour les frais d'inscription et la scolarité"
              >
                <div className="h-[310px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={paymentChartData}
                      margin={{
                        top: 12,
                        right: 12,
                        left: 4,
                        bottom: 4,
                      }}
                    >
                      <CartesianGrid
                        stroke="#64748B"
                        strokeDasharray="4 4"
                        vertical={false}
                      />

                      <XAxis
                        dataKey="year"
                        tick={{ fill: COLORS.slate, fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />

                      <YAxis
                        tickFormatter={formatCompactCurrency}
                        tick={{ fill: COLORS.slate, fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />

                      <Tooltip content={<ChartTooltip currency />} />

                      <Legend
                        wrapperStyle={{
                          fontSize: 12,
                          color: "var(--dashboard-chart-text, #94A3B8)",
                        }}
                      />

                      <Bar
                        dataKey="Frais d'inscription"
                        fill={COLORS.violet}
                        radius={[5, 5, 0, 0]}
                      />

                      <Bar
                        dataKey="Scolarité"
                        fill={COLORS.blue}
                        radius={[5, 5, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Panel>

              {/* ÉVOLUTION RECOUVREMENT */}

              <Panel
                title="Évolution du recouvrement scolaire"
                subtitle="Montants collectés et soldes restant à payer par année scolaire"
              >
                <div className="h-[310px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={financialChartData}
                      margin={{
                        top: 12,
                        right: 12,
                        left: 4,
                        bottom: 4,
                      }}
                    >
                      <CartesianGrid
                        stroke="#64748B"
                        strokeDasharray="4 4"
                        vertical={false}
                      />

                      <XAxis
                        dataKey="year"
                        tick={{ fill: COLORS.slate, fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />

                      <YAxis
                        tickFormatter={formatCompactCurrency}
                        tick={{ fill: COLORS.slate, fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />

                      <Tooltip content={<ChartTooltip currency />} />

                      <Legend
                        wrapperStyle={{
                          fontSize: 12,
                          color: "var(--dashboard-chart-text, #94A3B8)",
                        }}
                      />

                      <Area
                        type="monotone"
                        dataKey="À recouvrer"
                        stroke={COLORS.amber}
                        fill={COLORS.amber}
                        fillOpacity={0.12}
                        strokeWidth={2}
                      />

                      <Area
                        type="monotone"
                        dataKey="Encaissé"
                        stroke={COLORS.green}
                        fill={COLORS.green}
                        fillOpacity={0.12}
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </Panel>
            </div>

            {/* SYNTHÈSE COMPARATIVE */}

            <Panel
              title="Synthèse comparative par année"
              subtitle="Lecture détaillée des effectifs et des montants remontés par les services statistiques"
            >
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-gray-700 bg-slate-50 dark:bg-gray-700/50 text-xs uppercase tracking-wide text-slate-500 dark:text-gray-400">
                      <th className="px-4 py-3 text-left font-semibold">
                        Année scolaire
                      </th>

                      <th className="px-4 py-3 text-right font-semibold">
                        Inscriptions
                      </th>

                      <th className="px-4 py-3 text-right font-semibold">
                        Frais d'inscription payés
                      </th>

                      <th className="px-4 py-3 text-right font-semibold">
                        Paiements inscription
                      </th>

                      <th className="px-4 py-3 text-right font-semibold">
                        Paiements scolarité
                      </th>

                      <th className="px-4 py-3 text-right font-semibold">
                        Total encaissé
                      </th>

                      <th className="px-4 py-3 text-right font-semibold">
                        Reste scolarité
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {comparativeData.map((row) => (
                      <tr
                        key={row.yearId}
                        className="transition hover:bg-blue-50/40 dark:hover:bg-gray-700/60"
                      >
                        <td className="whitespace-nowrap px-4 py-4 font-bold text-slate-800 dark:text-gray-100">
                          {row.year}
                        </td>

                        <td className="px-4 py-4 text-right font-semibold text-slate-700 dark:text-gray-200">
                          {formatNumber(row.totalRegistrations)}
                        </td>

                        <td className="px-4 py-4 text-right text-slate-600 dark:text-gray-300">
                          {formatNumber(row.registrationFeesPaid)}
                        </td>

                        <td className="px-4 py-4 text-right text-slate-600 dark:text-gray-300">
                          {formatCurrency(row.registrationPaymentAmount)}
                        </td>

                        <td className="px-4 py-4 text-right text-slate-600 dark:text-gray-300">
                          {formatCurrency(row.tuitionPaymentAmount)}
                        </td>

                        <td className="px-4 py-4 text-right font-bold text-emerald-700 dark:text-emerald-300">
                          {formatCurrency(row.totalPaymentAmount)}
                        </td>

                        <td className="px-4 py-4 text-right font-bold text-amber-700 dark:text-amber-300">
                          {formatCurrency(row.tuitionRemaining)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>
          </>
        )}
      </section>

      {/* ================= DERNIERS PAIEMENTS ================= */}

      <Panel
        title="Derniers paiements enregistrés"
        subtitle="Les six opérations les plus récentes parmi les paiements récupérés"
        action={
          <span className="rounded-full bg-blue-50 dark:bg-blue-900/30 px-3 py-1 text-xs font-bold text-blue-700 dark:text-blue-300">
            {formatNumber(paymentList.length)} opération(s) chargée(s)
          </span>
        }
      >
        {recentPayments.length === 0 ? (
          <div className="py-10 text-center">
            <Wallet
              size={30}
              className="mx-auto mb-3 text-slate-300 dark:text-gray-600"
            />

            <p className="text-sm font-semibold text-slate-600 dark:text-gray-300">
              Aucun paiement disponible
            </p>

            <p className="mt-1 text-xs text-slate-400 dark:text-gray-500">
              Les opérations apparaîtront ici après leur enregistrement.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-gray-700 text-xs uppercase tracking-wide text-slate-400 dark:text-gray-500">
                  <th className="pb-3 text-left font-semibold">
                    Date
                  </th>

                  <th className="pb-3 text-left font-semibold">
                    Élève
                  </th>

                  <th className="pb-3 text-left font-semibold">
                    Nature
                  </th>

                  <th className="pb-3 text-left font-semibold">
                    Mode
                  </th>

                  <th className="pb-3 text-right font-semibold">
                    Montant
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {recentPayments.map((payment, index) => (
                  <tr
                    key={
                      payment._id ||
                      `${payment.date || payment.createdAt}-${index}`
                    }
                    className="hover:bg-slate-50 dark:hover:bg-gray-700/60"
                  >
                    <td className="whitespace-nowrap py-4 text-slate-500 dark:text-gray-400">
                      {formatDate(payment.date || payment.createdAt)}
                    </td>

                    <td className="py-4 font-semibold text-slate-800 dark:text-gray-100">
                      {payment.student?.name ||
                        payment.student?.fullName ||
                        "Élève"}
                    </td>

                    <td className="py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                          payment.feeType === "REGISTRATION"
                            ? "bg-violet-50 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300"
                            : "bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300"
                        }`}
                      >
                        {payment.feeType === "REGISTRATION"
                          ? "Inscription"
                          : payment.feeType === "TUITION"
                            ? "Scolarité"
                            : payment.feeType || "Non précisé"}
                      </span>
                    </td>

                    <td className="py-4 text-slate-500 dark:text-gray-400">
                      {payment.paymentMode || "Non précisé"}
                    </td>

                    <td className="whitespace-nowrap py-4 text-right font-bold text-slate-900 dark:text-white">
                      {formatCurrency(payment.amountPaid)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      {/* ================= PIED DE PAGE ================= */}

      <footer className="flex flex-col items-center justify-between gap-2 border-t border-slate-200 dark:border-gray-700 pt-5 text-xs text-slate-400 dark:text-gray-500 sm:flex-row">
        <span>ACADEMIX ERP · Tableau de bord PROMOTER</span>

        <span className="inline-flex items-center gap-1.5">
          <ArrowUpRight size={13} />
          Accès en consultation — données de votre établissement
        </span>
      </footer>
    </main>
  );
};

export default PromoterDashboard;
