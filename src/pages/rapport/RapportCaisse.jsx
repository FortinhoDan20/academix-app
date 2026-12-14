import React, { useCallback, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getAllPayment, selectPaymentList, selectPaymentLoading, selectPaymentError } from "../../features/payment/paymentSlice";
import { motion } from "framer-motion";
import {
  Wallet,
  AlertTriangle,
  TrendingUp,
  Users,
  Receipt,
  CalendarDays,
  ArrowUpRight,
  Clock3,
  CheckCircle2,
  CircleDollarSign,
} from "lucide-react";

/*
 * DONNÉES DE DÉMONSTRATION
 * Remplacer caisseData par les statistiques et paiements de l'année scolaire
 * active retournés par l'API Academix ERP.
 *
 * Convention :
 * - revenue = montant réellement encaissé
 * - debt = montant restant à recouvrer
 * - total attendu = revenue + debt
 * - taux de recouvrement = encaissé / total attendu * 100
 */
const SCHOOL_YEAR = "Année scolaire en cours";

const caisseData = {
  totalRevenue: 18500,
  totalDebt: 3200,
  cycles: {
    Maternelle: {
      revenue: 4000,
      debt: 500,
      students: 80,
    },
    Primaire: {
      revenue: 9000,
      debt: 1200,
      students: 180,
    },
    Humanité: {
      revenue: 5500,
      debt: 1500,
      students: 160,
    },
  },

};

const numberFormat = new Intl.NumberFormat("fr-FR", {
  maximumFractionDigits: 0,
});

const formatNumber = (value) => numberFormat.format(Number(value) || 0);
const formatMoney = (value) => `${formatNumber(value)} $`;

const formatDate = (value) => {
  if (!value) return "Date inconnue";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

// Normalise les données de l'API pour l'affichage du rapport.
const getPaymentDate = (payment) => payment?.date || payment?.createdAt || null;
const getPaymentAmount = (payment) => Number(payment?.amountPaid) || 0;
const getStudentName = (payment) =>
  payment?.student?.name ||
  payment?.student?.fullName ||
  payment?.studentName ||
  "Élève";

const getPaymentStatusLabel = (payment) => {
  const status = String(payment?.status || payment?.paymentStatus || "").toUpperCase();
  if (["CANCELLED", "CANCELED", "ANNULÉ", "ANNULE", "VOID"].includes(status)) return "Annulé";
  if (["PENDING", "EN_ATTENTE", "UNPAID"].includes(status)) return "En attente";
  return "Payé";
};

function Panel({ title, subtitle, action, children, className = "" }) {
  return (
    <section
      className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors duration-300 dark:border-gray-700 dark:bg-gray-800 sm:p-6 ${className}`}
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

function StatCard({ title, value, description, icon: Icon, tone = "blue" }) {
  const toneStyles = {
    blue: "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
    green:
      "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
    red: "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300",
    violet:
      "bg-violet-50 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300",
  };

  return (
    <motion.article
      whileHover={{ y: -3 }}
      transition={{ duration: 0.18 }}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-colors duration-300 dark:border-gray-700 dark:bg-gray-800"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500 dark:text-gray-400">
            {title}
          </p>
          <p className="mt-3 break-words text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {value}
          </p>
        </div>
        <div className={`rounded-xl p-3 ${toneStyles[tone]}`}>
          <Icon size={22} strokeWidth={2.1} />
        </div>
      </div>
      <p className="mt-3 text-xs leading-5 text-slate-500 dark:text-gray-400">
        {description}
      </p>
    </motion.article>
  );
}

function CollectionRate({ rate, revenue, debt, expected }) {
  const safeRate = Math.min(100, Math.max(0, rate));

  return (
    <Panel
      title="Taux de recouvrement"
      subtitle="Part du montant attendu déjà encaissée pendant l'année scolaire en cours"
      className="h-full"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <div className="relative flex h-36 w-36 shrink-0 items-center justify-center self-center">
          <svg viewBox="0 0 120 120" className="h-36 w-36 -rotate-90">
            <circle
              cx="60"
              cy="60"
              r="48"
              fill="none"
              stroke="currentColor"
              className="text-slate-100 dark:text-gray-700"
              strokeWidth="12"
            />
            <circle
              cx="60"
              cy="60"
              r="48"
              fill="none"
              stroke="#10B981"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={`${(safeRate / 100) * 301.59} 301.59`}
            />
          </svg>
          <div className="absolute text-center">
            <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {rate.toFixed(1).replace(".", ",")}%
            </p>
            <p className="text-[11px] text-slate-500 dark:text-gray-400">
              Recouvré
            </p>
          </div>
        </div>

        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm text-slate-500 dark:text-gray-400">
              Encaissé
            </span>
            <span className="font-bold text-emerald-700 dark:text-emerald-400">
              {formatMoney(revenue)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm text-slate-500 dark:text-gray-400">
              Reste à recouvrer
            </span>
            <span className="font-bold text-red-600 dark:text-red-400">
              {formatMoney(debt)}
            </span>
          </div>
          <div className="border-t border-slate-100 pt-3 dark:border-gray-700">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-semibold text-slate-700 dark:text-gray-300">
                Total attendu
              </span>
              <span className="text-lg font-extrabold text-slate-900 dark:text-white">
                {formatMoney(expected)}
              </span>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-gray-700">
        <div
          className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all"
          style={{ width: `${safeRate}%` }}
        />
      </div>
    </Panel>
  );
}

export default function RapportCaisse() {
  const dispatch = useDispatch();
  const paymentsFromStore = useSelector(selectPaymentList);
  const paymentLoading = useSelector(selectPaymentLoading);
  const paymentError = useSelector(selectPaymentError);

  const paymentList = Array.isArray(paymentsFromStore) ? paymentsFromStore : [];

  const loadPayments = useCallback(() => {
    dispatch(getAllPayment());
  }, [dispatch]);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  const cycles = useMemo(() => {
    return Object.entries(caisseData.cycles).map(([name, data]) => {
      const revenue = Number(data.revenue) || 0;
      const debt = Number(data.debt) || 0;
      return {
        name,
        students: Number(data.students) || 0,
        revenue,
        debt,
        expected: revenue + debt,
        rate: revenue + debt > 0 ? (revenue / (revenue + debt)) * 100 : 0,
      };
    });
  }, []);

  const totals = useMemo(() => {
    const cycleTotals = cycles.reduce(
      (acc, cycle) => {
        acc.students += cycle.students;
        acc.revenue += cycle.revenue;
        acc.debt += cycle.debt;
        acc.expected += cycle.expected;
        return acc;
      },
      { students: 0, revenue: 0, debt: 0, expected: 0 }
    );

    // Les totaux affichés sont calculés à partir des cycles pour éviter
    // un écart entre les KPI et le tableau détaillé.
    return {
      ...cycleTotals,
      collectionRate:
        cycleTotals.expected > 0
          ? (cycleTotals.revenue / cycleTotals.expected) * 100
          : 0,
    };
  }, [cycles]);

  // Les transactions proviennent maintenant de la même API Redux
  // que celles utilisées dans PromoterDashboard.
  const transactions = useMemo(
    () =>
      [...paymentList]
        .sort(
          (a, b) =>
            new Date(getPaymentDate(b) || 0).getTime() -
            new Date(getPaymentDate(a) || 0).getTime()
        )
        .map((payment) => ({
          ...payment,
          id: payment._id || payment.id,
          student: getStudentName(payment),
          reference: payment.reference || payment.paymentReference || payment.receiptNumber || payment._id,
          cycle:
            payment.register?.cycle?.name ||
            payment.student?.cycle?.name ||
            payment.cycle?.name ||
            payment.cycle ||
            "—",
          type:
            payment.feeType === "REGISTRATION"
              ? "Inscription"
              : payment.feeType === "TUITION"
                ? "Scolarité"
                : payment.feeType || "Paiement",
          amount: getPaymentAmount(payment),
          date: getPaymentDate(payment),
          displayStatus: getPaymentStatusLabel(payment),
        })),
    [paymentList]
  );

  // Même logique de période que PromoterDashboard :
  // date || createdAt, amountPaid, date locale du navigateur.
  const paymentPeriodStats = useMemo(() => {
    const now = new Date();

    const validPayments = paymentList.filter((payment) => {
      const dateValue = getPaymentDate(payment);
      return dateValue && !Number.isNaN(new Date(dateValue).getTime());
    });

    const todayPayments = validPayments.filter((payment) => {
      const date = new Date(getPaymentDate(payment));
      return (
        date.getDate() === now.getDate() &&
        date.getMonth() === now.getMonth() &&
        date.getFullYear() === now.getFullYear()
      );
    });

    const monthPayments = validPayments.filter((payment) => {
      const date = new Date(getPaymentDate(payment));
      return (
        date.getMonth() === now.getMonth() &&
        date.getFullYear() === now.getFullYear()
      );
    });

    const sumAmounts = (items) =>
      items.reduce((total, payment) => total + getPaymentAmount(payment), 0);

    return {
      today: { amount: sumAmounts(todayPayments), count: todayPayments.length },
      month: { amount: sumAmounts(monthPayments), count: monthPayments.length },
    };
  }, [paymentList]);

  return (
    <main className="min-h-screen space-y-6 bg-slate-50/70 pb-8 transition-colors duration-300 dark:bg-gray-950">
      {/* En-tête */}
      <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-blue-800 px-6 py-7 text-white shadow-lg sm:px-8">
        <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-white/5" />
        <div className="pointer-events-none absolute -bottom-28 right-40 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-blue-100">
              <Wallet size={14} /> PILOTAGE FINANCIER · CAISSE
            </span>
            <h1 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Situation de la caisse
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-blue-100/80">
              Suivi des recettes encaissées, des dettes des élèves et du
              recouvrement par cycle pour l'année scolaire active.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 self-start rounded-xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur sm:self-auto">
            <CalendarDays size={17} className="text-blue-100" />
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-blue-100/70">
                Période
              </p>
              <p className="text-sm font-bold">{SCHOOL_YEAR}</p>
            </div>
          </div>
        </div>
      </header>

      {paymentError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-900/20 dark:text-red-300">
          Impossible de charger les paiements : {String(paymentError)}
        </div>
      )}

      {paymentLoading && (
        <div className="flex items-center gap-2 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-700 dark:border-blue-900/50 dark:bg-blue-900/20 dark:text-blue-300">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
          Chargement des paiements...
        </div>
      )}

      {/* KPI globaux de l'année scolaire */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total revenus encaissés"
          value={formatMoney(totals.revenue)}
          description="Somme des paiements effectivement reçus sur l'année active"
          icon={Wallet}
          tone="green"
        />
        <StatCard
          title="Total dette des élèves"
          value={formatMoney(totals.debt)}
          description="Montant restant à recouvrer auprès des élèves inscrits"
          icon={AlertTriangle}
          tone="red"
        />
        <StatCard
          title="Total attendu"
          value={formatMoney(totals.expected)}
          description="Montant encaissé additionné au solde restant dû"
          icon={CircleDollarSign}
          tone="blue"
        />
        <StatCard
          title="Taux de recouvrement"
          value={`${totals.collectionRate.toFixed(1).replace(".", ",")}%`}
          description="Part du montant attendu déjà encaissée"
          icon={TrendingUp}
          tone="violet"
        />
      </section>

      {/* Encaissements du jour et du mois */}
      <section>
        <div className="mb-4 flex items-center gap-2">
          <div className="rounded-lg bg-emerald-100 p-2 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
            <CalendarDays size={18} />
          </div>
          <div>
            <h2 className="font-bold text-slate-900 dark:text-white">
              Suivi des encaissements
            </h2>
            <p className="text-xs text-slate-500 dark:text-gray-400">
              Paiements effectivement reçus aujourd'hui et durant le mois en cours
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <StatCard
            title="Paiements du jour"
            value={formatMoney(paymentPeriodStats.today.amount)}
            description={`${formatNumber(paymentPeriodStats.today.count)} opération(s) encaissée(s) aujourd'hui`}
            icon={Wallet}
            tone="green"
          />
          <StatCard
            title="Paiements du mois"
            value={formatMoney(paymentPeriodStats.month.amount)}
            description={`${formatNumber(paymentPeriodStats.month.count)} opération(s) encaissée(s) ce mois`}
            icon={CalendarDays}
            tone="blue"
          />
        </div>
      </section>

      {/* Taux et lecture synthétique */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-5">
        <div className="xl:col-span-3">
          <CollectionRate rate={totals.collectionRate} revenue={totals.revenue} debt={totals.debt} expected={totals.expected} />
        </div>
        <Panel
          title="Lecture de la situation"
          subtitle="Indicateurs utiles pour le pilotage de la caisse"
          className="xl:col-span-2"
        >
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-emerald-50 p-2 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">
                <CheckCircle2 size={18} />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800 dark:text-white">
                  Montant déjà récupéré
                </p>
                <p className="mt-1 text-sm text-slate-600 dark:text-gray-400">
                  {formatMoney(totals.revenue)} ont été encaissés sur un total
                  attendu de {formatMoney(totals.expected)}.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-red-50 p-2 text-red-700 dark:bg-red-900/30 dark:text-red-300">
                <Clock3 size={18} />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800 dark:text-white">
                  Créances à suivre
                </p>
                <p className="mt-1 text-sm text-slate-600 dark:text-gray-400">
                  {formatMoney(totals.debt)} restent à recouvrer. Le suivi doit
                  être effectué par élève, classe et échéance.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="rounded-lg bg-blue-50 p-2 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                <Users size={18} />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800 dark:text-white">
                  Effectif concerné
                </p>
                <p className="mt-1 text-sm text-slate-600 dark:text-gray-400">
                  {formatNumber(totals.students)} élèves sont pris en compte
                  dans la situation financière de l'année en cours.
                </p>
              </div>
            </div>
          </div>
        </Panel>
      </section>

      {/* Situation financière par cycle */}
      <Panel
        title="Contribution financière par cycle"
        subtitle="Montant encaissé, dette restante et total attendu pour chaque cycle de l'année scolaire active"
        action={
          <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
            {formatNumber(cycles.length)} cycles
          </span>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:border-gray-700 dark:bg-gray-900/60 dark:text-gray-400">
                <th className="px-4 py-3 text-left font-semibold">Cycle</th>
                <th className="px-4 py-3 text-right font-semibold">
                  Nombre d'élèves
                </th>
                <th className="px-4 py-3 text-right font-semibold">
                  Montant recouvré
                </th>
                <th className="px-4 py-3 text-right font-semibold">
                  Reste à recouvrer
                </th>
                <th className="px-4 py-3 text-right font-semibold">
                  Total attendu
                </th>
                <th className="px-4 py-3 text-right font-semibold">
                  Recouvrement
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-gray-700">
              {cycles.map((cycle) => (
                <tr
                  key={cycle.name}
                  className="transition hover:bg-blue-50/50 dark:hover:bg-gray-700/40"
                >
                  <td className="whitespace-nowrap px-4 py-4 font-bold text-slate-800 dark:text-gray-100">
                    {cycle.name}
                  </td>
                  <td className="px-4 py-4 text-right text-slate-600 dark:text-gray-300">
                    {formatNumber(cycle.students)}
                  </td>
                  <td className="px-4 py-4 text-right font-semibold text-emerald-700 dark:text-emerald-400">
                    {formatMoney(cycle.revenue)}
                  </td>
                  <td className="px-4 py-4 text-right font-semibold text-red-600 dark:text-red-400">
                    {formatMoney(cycle.debt)}
                  </td>
                  <td className="px-4 py-4 text-right font-bold text-slate-900 dark:text-white">
                    {formatMoney(cycle.expected)}
                  </td>
                  <td className="px-4 py-4 text-right">
                    <span className="font-bold text-slate-700 dark:text-gray-200">
                      {cycle.rate.toFixed(1).replace(".", ",")}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-slate-50 font-extrabold text-slate-900 dark:bg-gray-900/60 dark:text-white">
                <td className="px-4 py-4">TOTAL GÉNÉRAL</td>
                <td className="px-4 py-4 text-right">
                  {formatNumber(totals.students)}
                </td>
                <td className="px-4 py-4 text-right text-emerald-700 dark:text-emerald-400">
                  {formatMoney(totals.revenue)}
                </td>
                <td className="px-4 py-4 text-right text-red-600 dark:text-red-400">
                  {formatMoney(totals.debt)}
                </td>
                <td className="px-4 py-4 text-right">
                  {formatMoney(totals.expected)}
                </td>
                <td className="px-4 py-4 text-right">
                  {totals.collectionRate.toFixed(1).replace(".", ",")}%
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
        <p className="mt-3 text-xs text-slate-400 dark:text-gray-500">
          Le total général est recalculé à partir des données de chaque cycle.
        </p>
      </Panel>

      {/* Transactions récentes */}
      <Panel
        title="Transactions récentes"
        subtitle="Dernières opérations de paiement enregistrées pendant l'année scolaire active"
        action={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={loadPayments}
              disabled={paymentLoading}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
            >
              {paymentLoading ? "Actualisation..." : "Actualiser"}
            </button>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
              <Receipt size={13} />
              {formatNumber(transactions.length)} opérations
            </span>
          </div>
        }
      >
        {transactions.length === 0 ? (
          <div className="flex min-h-48 flex-col items-center justify-center text-center">
            <Receipt className="mb-3 text-slate-300 dark:text-gray-600" size={32} />
            <p className="text-sm font-semibold text-slate-700 dark:text-gray-300">
              Aucune transaction disponible
            </p>
            <p className="mt-1 text-xs text-slate-400 dark:text-gray-500">
              Les paiements enregistrés apparaîtront ici.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-gray-700">
            <table className="w-full min-w-[900px] text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:border-gray-700 dark:bg-gray-900/60 dark:text-gray-400">
                  <th className="px-4 py-3 text-left font-semibold">Élève</th>
                  <th className="px-4 py-3 text-left font-semibold">Référence</th>
                  <th className="px-4 py-3 text-center font-semibold">Cycle</th>
                  <th className="px-4 py-3 text-center font-semibold">
                    Type de paiement
                  </th>
                  <th className="px-4 py-3 text-right font-semibold">Montant</th>
                  <th className="px-4 py-3 text-center font-semibold">Statut</th>
                  <th className="px-4 py-3 text-right font-semibold">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-gray-700">
                {transactions.map((transaction) => {
                  const isPaid = transaction.displayStatus === "Payé";
                  return (
                    <tr
                      key={transaction.id || `${transaction.date}-${transaction.reference}`}
                      className="transition hover:bg-slate-50 dark:hover:bg-gray-700/40"
                    >
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-800 dark:bg-blue-900/40 dark:text-blue-200">
                            {transaction.student?.charAt(0) || "É"}
                          </div>
                          <span className="font-semibold text-slate-800 dark:text-gray-100">
                            {transaction.student}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-xs text-slate-500 dark:text-gray-400">
                        {transaction.reference || `#${transaction.id}`}
                      </td>
                      <td className="px-4 py-4 text-center text-slate-600 dark:text-gray-300">
                        {transaction.cycle}
                      </td>
                      <td className="px-4 py-4 text-center">
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 dark:bg-gray-700 dark:text-gray-300">
                          {transaction.type}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-right font-bold text-slate-900 dark:text-white">
                        {formatMoney(transaction.amount)}
                      </td>
                      <td className="px-4 py-4 text-center">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                            isPaid
                              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                              : "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300"
                          }`}
                        >
                          {isPaid ? (
                            <CheckCircle2 size={12} />
                          ) : (
                            <Clock3 size={12} />
                          )}
                          {isPaid ? "Payé" : "En attente"}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-right text-slate-500 dark:text-gray-400">
                        {formatDate(transaction.date)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <footer className="flex flex-col items-center justify-between gap-2 border-t border-slate-200 pt-5 text-xs text-slate-400 dark:border-gray-800 dark:text-gray-500 sm:flex-row">
        <span>ACADEMIX ERP · Rapport de caisse PROMOTER</span>
        <span>Consultation financière · {SCHOOL_YEAR}</span>
      </footer>
    </main>
  );
}
