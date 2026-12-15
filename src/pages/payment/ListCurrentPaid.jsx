
import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  Filter,
  DollarSign,
  RefreshCcw,
  FileText,
  Wallet,
  AlertCircle,
  UserCheck,
  TrendingUp,
  GraduationCap,
  CalendarDays,
  Receipt,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { getAllCurrentPaid } from "../../features/payment/paymentSlice";
import PageLoader from "./PageLoader";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const ITEMS_PER_PAGE = 10;

const formatAmount = (amount) =>
  Number(amount || 0).toLocaleString("fr-FR");

const getFeeTypeLabel = (feeType) => {
  if (feeType === "REGISTRATION") return "Frais d'inscription";
  if (feeType === "TUITION") return "Frais scolaires";
  return "Non défini";
};

const getSubCycleLabel = (value) => {
  if (value === "ORIENTATION") return "Orientation";
  if (value === "HUMANITIES") return "Humanités";
  return value || "-";
};

const uniqueSorted = (values) =>
  [...new Set(values.filter((value) => value !== null && value !== undefined && value !== ""))]
    .sort((a, b) => String(a).localeCompare(String(b), "fr"));

const ListCurrentPaid = () => {
  const dispatch = useDispatch();

  // Recherche
  const [search, setSearch] = useState("");

  // Filtres pédagogiques
  const [selectedYear, setSelectedYear] = useState("");
  const [selectedCycle, setSelectedCycle] = useState("");
  const [selectedSubCycle, setSelectedSubCycle] = useState("");
  const [selectedSection, setSelectedSection] = useState("");
  const [selectedOption, setSelectedOption] = useState("");
  const [selectedGroup, setSelectedGroup] = useState("");
  const [selectedTypeFees, setSelectedTypeFees] = useState("");
  const [selectedPaymentMode, setSelectedPaymentMode] = useState("");
  const [selectedPaymentMonth, setSelectedPaymentMonth] = useState("");
  const [selectedTranche, setSelectedTranche] = useState("");

  // Pagination et export
  const [currentPage, setCurrentPage] = useState(1);
  const [exportingPDF, setExportingPDF] = useState(false);

  // IMPORTANT : getAllCurrentPaid remplit currentPayments
  const {
    currentPayments = [],
    loading,
    error,
  } = useSelector((state) => state.payment);

  const paymentList = Array.isArray(currentPayments)
    ? currentPayments
    : [];

  useEffect(() => {
    dispatch(getAllCurrentPaid());
  }, [dispatch]);

  const handleRefresh = () => {
    dispatch(getAllCurrentPaid());
  };

  // Accès aux données
  const getStudent = (payment) =>
    payment?.registerId?.studentId || {};

  // Même logique que ListInscrit : le groupe pédagogique est le ClassGroup
  // lié à l'inscription, pas la salle physique (Classroom).
  const getClassGroup = (payment) =>
    payment?.registerId?.classGroupId ||
    payment?.registerId?.classGroup ||
    {};

  const getYear = (payment) =>
    payment?.registerId?.yearId?.year ||
    payment?.yearId?.year ||
    "";

  const getPedagogicalGroup = (payment) =>
    getClassGroup(payment)?.name || "";

  const getCycle = (payment) =>
    getClassGroup(payment)?.cycleId?.name || "";

  const getSubCycle = (payment) =>
    getClassGroup(payment)?.subCycle || "";

  const getSection = (payment) =>
    getClassGroup(payment)?.sectionId?.name || "";

  const getOption = (payment) =>
    getClassGroup(payment)?.optionId?.name || "";

  // Mois scolaire associé au paiement (champ Payment.month, 1 à 12).
  const getPaymentMonth = (payment) => {
    const month = Number(payment?.month);
    return Number.isInteger(month) && month >= 1 && month <= 12
      ? String(month).padStart(2, "0")
      : "";
  };

  const monthLabels = [
    "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
    "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre",
  ];

  // --------------------------------------------------
  // FILTRES DÉPENDANTS
  // Les options affichées dépendent des choix précédents
  // --------------------------------------------------

  const yearOptions = useMemo(
    () => uniqueSorted(paymentList.map(getYear)),
    [paymentList]
  );

  const paymentModeOptions = useMemo(
    () => uniqueSorted(paymentList.map((payment) => payment?.paymentMode || "Espèces")),
    [paymentList]
  );

  const paymentMonthOptions = useMemo(
    () => uniqueSorted(paymentList.map(getPaymentMonth)).sort((a, b) => Number(a) - Number(b)),
    [paymentList]
  );

  // Les tranches proviennent directement du champ Payment.tranche.
  const trancheOptions = useMemo(
    () => uniqueSorted(paymentList.map((payment) => payment?.tranche)),
    [paymentList]
  );

  const paymentsForCycles = useMemo(
    () =>
      paymentList.filter(
        (payment) =>
          !selectedYear || getYear(payment) === selectedYear
      ),
    [paymentList, selectedYear]
  );

  const cycleOptions = useMemo(
    () => uniqueSorted(paymentsForCycles.map(getCycle)),
    [paymentsForCycles]
  );

  const paymentsForSubCycles = useMemo(
    () =>
      paymentsForCycles.filter(
        (payment) =>
          !selectedCycle || getCycle(payment) === selectedCycle
      ),
    [paymentsForCycles, selectedCycle]
  );

  const subCycleOptions = useMemo(
    () => uniqueSorted(paymentsForSubCycles.map(getSubCycle)),
    [paymentsForSubCycles]
  );

  const paymentsForSections = useMemo(
    () =>
      paymentsForSubCycles.filter(
        (payment) =>
          !selectedSubCycle ||
          getSubCycle(payment) === selectedSubCycle
      ),
    [paymentsForSubCycles, selectedSubCycle]
  );

  const sectionOptions = useMemo(
    () => uniqueSorted(paymentsForSections.map(getSection)),
    [paymentsForSections]
  );

  const paymentsForOptions = useMemo(
    () =>
      paymentsForSections.filter(
        (payment) =>
          !selectedSection ||
          getSection(payment) === selectedSection
      ),
    [paymentsForSections, selectedSection]
  );

  const optionOptions = useMemo(
    () => uniqueSorted(paymentsForOptions.map(getOption)),
    [paymentsForOptions]
  );

  const paymentsForClasses = useMemo(
    () =>
      paymentsForOptions.filter(
        (payment) =>
          !selectedOption ||
          getOption(payment) === selectedOption
      ),
    [paymentsForOptions, selectedOption]
  );

  const groupOptions = useMemo(
    () => uniqueSorted(paymentsForClasses.map(getPedagogicalGroup)),
    [paymentsForClasses]
  );

  // --------------------------------------------------
  // GESTION DES CHANGEMENTS DE FILTRES
  // Quand un filtre parent change, les filtres enfants
  // sont réinitialisés pour éviter les combinaisons invalides.
  // --------------------------------------------------

  const handleYearChange = (value) => {
    setSelectedYear(value);
    setSelectedCycle("");
    setSelectedSubCycle("");
    setSelectedSection("");
    setSelectedOption("");
    setSelectedGroup("");
  };

  const handleCycleChange = (value) => {
    setSelectedCycle(value);
    setSelectedSubCycle("");
    setSelectedSection("");
    setSelectedOption("");
    setSelectedGroup("");
  };

  const handleSubCycleChange = (value) => {
    setSelectedSubCycle(value);
    setSelectedSection("");
    setSelectedOption("");
    setSelectedGroup("");
  };

  const handleSectionChange = (value) => {
    setSelectedSection(value);
    setSelectedOption("");
    setSelectedGroup("");
  };

  const handleOptionChange = (value) => {
    setSelectedOption(value);
    setSelectedGroup("");
  };

  // --------------------------------------------------
  // FILTRAGE FINAL DES PAIEMENTS
  // --------------------------------------------------

  const filteredPayments = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return paymentList.filter((payment) => {
      const student = getStudent(payment);

      const studentSearch = [
        student?.nom,
        student?.postnom,
        student?.prenom,
        student?.matricule,
        payment?.paymentNumber,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !normalizedSearch ||
        studentSearch.includes(normalizedSearch);

      const matchesYear =
        !selectedYear || getYear(payment) === selectedYear;

      const matchesCycle =
        !selectedCycle || getCycle(payment) === selectedCycle;

      const matchesSubCycle =
        !selectedSubCycle ||
        getSubCycle(payment) === selectedSubCycle;

      const matchesSection =
        !selectedSection ||
        getSection(payment) === selectedSection;

      const matchesOption =
        !selectedOption || getOption(payment) === selectedOption;

      const matchesClass =
        !selectedGroup ||
        getPedagogicalGroup(payment) === selectedGroup;

      const matchesFeeType =
        !selectedTypeFees ||
        payment?.feeType === selectedTypeFees;

      const matchesPaymentMode =
        !selectedPaymentMode ||
        (payment?.paymentMode || "Espèces") === selectedPaymentMode;

      const matchesPaymentMonth =
        !selectedPaymentMonth ||
        getPaymentMonth(payment) === selectedPaymentMonth;

      const matchesTranche =
        !selectedTranche || String(payment?.tranche || "") === selectedTranche;

      return (
        matchesSearch &&
        matchesYear &&
        matchesCycle &&
        matchesSubCycle &&
        matchesSection &&
        matchesOption &&
        matchesClass &&
        matchesFeeType &&
        matchesPaymentMode &&
        matchesPaymentMonth &&
        matchesTranche
      );
    });
  }, [
    paymentList,
    search,
    selectedYear,
    selectedCycle,
    selectedSubCycle,
    selectedSection,
    selectedOption,
    selectedGroup,
    selectedTypeFees,
    selectedPaymentMode,
    selectedPaymentMonth,
    selectedTranche,
  ]);

  // --------------------------------------------------
  // STATISTIQUES
  // --------------------------------------------------

  const stats = useMemo(() => {
    const registers = [
      ...new Map(
        filteredPayments
          .filter((payment) => payment?.registerId?._id)
          .map((payment) => [
            payment.registerId._id,
            payment.registerId,
          ])
      ).values(),
    ];

    const totalPaid = filteredPayments.reduce(
      (sum, payment) =>
        sum + Number(payment?.amountPaid || 0),
      0
    );

    const totalRemaining = registers.reduce(
      (sum, register) =>
        sum + Number(register?.reste || 0),
      0
    );

    const totalExpected = totalPaid + totalRemaining;

    const paidStudents = registers.filter(
      (register) => Number(register?.reste || 0) === 0
    ).length;

    const unpaidStudents = registers.length - paidStudents;

    const recoveryRate =
      totalExpected > 0
        ? ((totalPaid / totalExpected) * 100).toFixed(1)
        : 0;

    return {
      totalPaid,
      totalRemaining,
      totalExpected,
      paidStudents,
      unpaidStudents,
      recoveryRate,
      totalStudents: registers.length,
    };
  }, [filteredPayments]);

  // --------------------------------------------------
  // RÉINITIALISATION
  // --------------------------------------------------

  const handleResetFilters = () => {
    setSearch("");
    setSelectedYear("");
    setSelectedCycle("");
    setSelectedSubCycle("");
    setSelectedSection("");
    setSelectedOption("");
    setSelectedGroup("");
    setSelectedTypeFees("");
    setSelectedPaymentMode("");
    setSelectedPaymentMonth("");
    setSelectedTranche("");
    setCurrentPage(1);
  };

  const activeFiltersCount = [
    search,
    selectedYear,
    selectedCycle,
    selectedSubCycle,
    selectedSection,
    selectedOption,
    selectedGroup,
    selectedTypeFees,
    selectedPaymentMode,
    selectedPaymentMonth,
    selectedTranche,
  ].filter(Boolean).length;

  // --------------------------------------------------
  // PAGINATION
  // --------------------------------------------------

  const totalPages = Math.ceil(
    filteredPayments.length / ITEMS_PER_PAGE
  );

  const paginatedPayments = filteredPayments.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [
    search,
    selectedYear,
    selectedCycle,
    selectedSubCycle,
    selectedSection,
    selectedOption,
    selectedGroup,
    selectedTypeFees,
    selectedPaymentMode,
    selectedPaymentMonth,
    selectedTranche,
    paymentList,
  ]);

  // --------------------------------------------------
  // EXPORT PDF
  // --------------------------------------------------

  const handleExportPDF = () => {
    try {
      setExportingPDF(true);

      const doc = new jsPDF("l", "mm", "a4");
      const today = new Date();

      const filters = {
        Recherche: search,
        "Année scolaire": selectedYear,
        Cycle: selectedCycle,
        "Sous-cycle": selectedSubCycle
          ? getSubCycleLabel(selectedSubCycle)
          : "",
        Section: selectedSection,
        Option: selectedOption,
        "Groupe pédagogique": selectedGroup,
        "Type de frais": selectedTypeFees
          ? getFeeTypeLabel(selectedTypeFees)
          : "",
        "Mode de paiement": selectedPaymentMode,
        "Mois de paiement": selectedPaymentMonth
          ? monthLabels[Number(selectedPaymentMonth) - 1]
          : "",
        "Tranche de paiement": selectedTranche,
      };

      const activeFilters = Object.entries(filters)
        .filter(([_, value]) => value)
        .map(([key, value]) => `${key} : ${value}`);

      doc.setFontSize(18);
      doc.setTextColor(15, 23, 42);
      doc.text(
        "RAPPORT DES PAIEMENTS SCOLAIRES",
        148,
        18,
        { align: "center" }
      );

      let tableStartY = 35;

      if (activeFilters.length > 0) {
        doc.setFontSize(11);
        doc.text("FILTRES APPLIQUÉS", 14, 30);

        doc.setFontSize(9);
        activeFilters.forEach((filter, index) => {
          doc.text(`- ${filter}`, 20, 38 + index * 5);
        });

        tableStartY = 45 + activeFilters.length * 5;
      }

      doc.setFontSize(9);
      doc.setTextColor(100);
      doc.text(
        `Date : ${today.toLocaleDateString("fr-FR")}`,
        14,
        tableStartY
      );

      doc.text(
        `Nombre de paiements : ${filteredPayments.length}`,
        14,
        tableStartY + 5
      );

      const body = filteredPayments.map((payment, index) => {
        const student = getStudent(payment);

        return [
          index + 1,
          student?.nom || "",
          student?.postnom || "",
          student?.prenom || "",
          student?.matricule || "",
          getClassGroup(payment)?.classroomId?.name || "-",
          getYear(payment) || "-",
          payment?.paymentNumber || "-",
          getFeeTypeLabel(payment?.feeType),
          payment?.tranche || "-",
          `${formatAmount(payment?.amountPaid)} $`,
          `${formatAmount(payment?.registerId?.reste)} $`,
        ];
      });

      autoTable(doc, {
        startY: tableStartY + 12,
        head: [[
          "N°",
          "Nom",
          "Postnom",
          "Prénom",
          "Matricule",
          "Groupe pédagogique",
          "Année",
          "Reçu",
          "Type de frais",
          "Tranche",
          "Montant payé",
          "Reste à recouvrer",
        ]],
        body,
        theme: "grid",
        styles: {
          fontSize: 8,
          valign: "middle",
          cellPadding: 3,
        },
        headStyles: {
          fillColor: [15, 23, 42],
          textColor: 255,
          halign: "center",
          fontStyle: "bold",
        },
        columnStyles: {
          0: { halign: "center", cellWidth: 10 },
          4: { halign: "center" },
          6: { halign: "center" },
          7: { halign: "center" },
          8: { halign: "center" },
          9: { halign: "center" },
          10: { halign: "right" },
          11: { halign: "right" },
        },
      });

      const pdfBlob = doc.output("blob");
      const pdfUrl = URL.createObjectURL(pdfBlob);
      window.open(pdfUrl, "_blank");

      setTimeout(() => URL.revokeObjectURL(pdfUrl), 60000);
    } catch (exportError) {
      console.error("Erreur génération PDF :", exportError);
    } finally {
      setExportingPDF(false);
    }
  };

  // --------------------------------------------------
  // CLASSES CSS
  // --------------------------------------------------

  const inputClass =
    "w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2.5 text-sm text-slate-800 dark:text-slate-100 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-100 dark:focus:ring-sky-900/40";

  const labelClass =
    "mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400";

  // --------------------------------------------------
  // AFFICHAGE
  // --------------------------------------------------

  if (loading && paymentList.length === 0) {
    return <PageLoader />;
  }

  return (
    <div className="space-y-6 pb-8">

      {/* HEADER */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-900 text-white shadow-lg shadow-sky-900/20">
            <DollarSign size={27} />
          </div>

          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white md:text-3xl">
              Paiements scolaires
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Historique et suivi des paiements des élèves
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 shadow-sm transition hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50"
        >
          <RefreshCcw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          {loading ? "Actualisation..." : "Actualiser"}
        </button>
      </div>

      {/* ERREUR */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/20 dark:text-red-400">
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      )}

      {/* STATISTIQUES */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <div className="group relative overflow-hidden rounded-2xl border border-emerald-100 dark:border-emerald-900/50 bg-white dark:bg-slate-900 p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
          <div className="absolute -right-6 -top-6 h-28 w-28 rounded-full bg-emerald-100/70 dark:bg-emerald-900/20 blur-2xl" />
          <div className="relative flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                Montant encaissé
              </p>
              <h3 className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white">
                {formatAmount(stats.totalPaid)} $
              </h3>
              <p className="mt-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                Total déjà perçu
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-md">
              <Wallet size={23} />
            </div>
          </div>
        </div>

        <div className="group relative overflow-hidden rounded-2xl border border-red-100 dark:border-red-900/50 bg-white dark:bg-slate-900 p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
          <div className="absolute -right-6 -top-6 h-28 w-28 rounded-full bg-red-100/70 dark:bg-red-900/20 blur-2xl" />
          <div className="relative flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                Reste à encaisser
              </p>
              <h3 className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white">
                {formatAmount(stats.totalRemaining)} $
              </h3>
              <p className="mt-2 text-xs font-semibold text-red-600 dark:text-red-400">
                Montant restant
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-500 text-white shadow-md">
              <AlertCircle size={23} />
            </div>
          </div>
        </div>

        <div className="group relative overflow-hidden rounded-2xl border border-sky-100 dark:border-sky-900/50 bg-white dark:bg-slate-900 p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
          <div className="absolute -right-6 -top-6 h-28 w-28 rounded-full bg-sky-100/70 dark:bg-sky-900/20 blur-2xl" />
          <div className="relative flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                Élèves en règle
              </p>
              <h3 className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white">
                {stats.paidStudents}
                <span className="ml-1 text-base font-semibold text-slate-400">
                  / {stats.totalStudents}
                </span>
              </h3>
              <p className="mt-2 text-xs font-semibold text-sky-600 dark:text-sky-400">
                {stats.unpaidStudents} élève(s) restant(s)
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sky-500 text-white shadow-md">
              <UserCheck size={23} />
            </div>
          </div>
        </div>

        <div className="group relative overflow-hidden rounded-2xl border border-amber-100 dark:border-amber-900/50 bg-white dark:bg-slate-900 p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
          <div className="absolute -right-6 -top-6 h-28 w-28 rounded-full bg-amber-100/70 dark:bg-amber-900/20 blur-2xl" />
          <div className="relative flex items-start justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                Taux de recouvrement
              </p>
              <h3 className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white">
                {stats.recoveryRate}%
              </h3>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-amber-100 dark:bg-amber-900/30">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-500 transition-all duration-500"
                  style={{
                    width: `${Math.min(
                      100,
                      Number(stats.recoveryRate) || 0
                    )}%`,
                  }}
                />
              </div>
              <p className="mt-2 text-xs font-semibold text-amber-600 dark:text-amber-400">
                Progression des paiements
              </p>
            </div>
            <div className="ml-3 flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500 text-white shadow-md">
              <TrendingUp size={23} />
            </div>
          </div>
        </div>
      </div>

      {/* FILTRES */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">

        <div className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/40 px-5 py-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 dark:bg-sky-900/40 text-sky-700 dark:text-sky-300">
                <Filter size={19} />
              </div>
              <div>
                <h2 className="font-bold text-slate-900 dark:text-white">
                  Filtres des paiements
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Les choix proposés dépendent des filtres précédents
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-sky-100 dark:bg-sky-900/40 px-3 py-1 text-xs font-semibold text-sky-700 dark:text-sky-300">
                {filteredPayments.length} résultat(s)
              </span>
              {activeFiltersCount > 0 && (
                <span className="rounded-full bg-amber-100 dark:bg-amber-900/30 px-3 py-1 text-xs font-semibold text-amber-700 dark:text-amber-300">
                  {activeFiltersCount} filtre(s) actif(s)
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="p-5">

          {/* RECHERCHE */}
          <div className="mb-5">
            <label className={labelClass}>
              Recherche d'un paiement
            </label>
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Nom, postnom, prénom, matricule ou numéro de reçu..."
                className={`${inputClass} pl-10 pr-10`}
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-red-500"
                >
                  <X size={17} />
                </button>
              )}
            </div>
          </div>

          {/* FILTRES PÉDAGOGIQUES */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

            <div>
              <label className={labelClass}>Année scolaire</label>
              <select
                value={selectedYear}
                onChange={(e) => handleYearChange(e.target.value)}
                className={inputClass}
              >
                <option value="">Toutes les années</option>
                {yearOptions.map((year) => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Cycle</label>
              <select
                value={selectedCycle}
                onChange={(e) => handleCycleChange(e.target.value)}
                disabled={!cycleOptions.length}
                className={inputClass}
              >
                <option value="">Tous les cycles</option>
                {cycleOptions.map((cycle) => (
                  <option key={cycle} value={cycle}>{cycle}</option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Sous-cycle</label>
              <select
                value={selectedSubCycle}
                onChange={(e) => handleSubCycleChange(e.target.value)}
                disabled={!selectedCycle || !subCycleOptions.length}
                className={inputClass}
              >
                <option value="">Tous les sous-cycles</option>
                {subCycleOptions.map((subCycle) => (
                  <option key={subCycle} value={subCycle}>
                    {getSubCycleLabel(subCycle)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Section</label>
              <select
                value={selectedSection}
                onChange={(e) => handleSectionChange(e.target.value)}
                disabled={!sectionOptions.length}
                className={inputClass}
              >
                <option value="">Toutes les sections</option>
                {sectionOptions.map((section) => (
                  <option key={section} value={section}>{section}</option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Option</label>
              <select
                value={selectedOption}
                onChange={(e) => handleOptionChange(e.target.value)}
                disabled={!optionOptions.length}
                className={inputClass}
              >
                <option value="">Toutes les options</option>
                {optionOptions.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Groupe pédagogique</label>
              <select
                value={selectedGroup}
                onChange={(e) => setSelectedGroup(e.target.value)}
                disabled={!groupOptions.length}
                className={inputClass}
              >
                <option value="">Tous les groupes pédagogiques</option>
                {groupOptions.map((group) => (
                  <option key={group} value={group}>{group}</option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Type de frais</label>
              <select
                value={selectedTypeFees}
                onChange={(e) => setSelectedTypeFees(e.target.value)}
                className={`${inputClass} font-medium`}
              >
                <option value="">Tous les frais</option>
                <option value="REGISTRATION">Frais d'inscription</option>
                <option value="TUITION">Frais scolaires</option>
              </select>
            </div>

            <div>
              <label className={labelClass}>Mode de paiement</label>
              <select
                value={selectedPaymentMode}
                onChange={(e) => setSelectedPaymentMode(e.target.value)}
                className={inputClass}
              >
                <option value="">Tous les modes</option>
                {paymentModeOptions.map((mode) => (
                  <option key={mode} value={mode}>{mode}</option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Mois de paiement</label>
              <select
                value={selectedPaymentMonth}
                onChange={(e) => setSelectedPaymentMonth(e.target.value)}
                className={inputClass}
              >
                <option value="">Tous les mois</option>
                {paymentMonthOptions.map((month) => (
                  <option key={month} value={month}>
                    {monthLabels[Number(month) - 1]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Tranche de paiement</label>
              <select
                value={selectedTranche}
                onChange={(e) => setSelectedTranche(e.target.value)}
                disabled={!trancheOptions.length}
                className={inputClass}
              >
                <option value="">Toutes les tranches</option>
                {trancheOptions.map((tranche) => (
                  <option key={tranche} value={tranche}>{tranche}</option>
                ))}
              </select>
            </div>
          </div>

          {/* ACTIONS */}
          <div className="mt-5 flex flex-col gap-3 border-t border-slate-100 dark:border-slate-800 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Les listes de choix se mettent à jour selon les critères sélectionnés.
            </p>

            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 dark:border-red-900/50 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm font-semibold text-red-600 dark:text-red-400 transition hover:bg-red-50 dark:hover:bg-red-950/30"
              >
                <RefreshCcw size={16} />
                Réinitialiser
              </button>

              <button
                type="button"
                onClick={handleExportPDF}
                disabled={exportingPDF || filteredPayments.length === 0}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-900 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <FileText size={16} />
                {exportingPDF ? "Génération..." : "Exporter le rapport PDF"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* TABLEAU */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">

        <div className="flex flex-col gap-3 border-b border-slate-100 dark:border-slate-800 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300">
              <Receipt size={19} />
            </div>
            <div>
              <h2 className="font-bold text-slate-900 dark:text-white">
                Historique des paiements
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Liste des transactions enregistrées
              </p>
            </div>
          </div>

          <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
            {filteredPayments.length} paiement(s)
          </span>
        </div>

        {filteredPayments.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400">
              <Receipt size={28} />
            </div>
            <h3 className="font-bold text-slate-800 dark:text-white">
              Aucun paiement trouvé
            </h3>
            <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
              Aucun paiement ne correspond aux critères sélectionnés.
              Modifiez les filtres ou réinitialisez la recherche.
            </p>
            {activeFiltersCount > 0 && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-sky-900 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-800"
              >
                <RefreshCcw size={15} />
                Réinitialiser les filtres
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1100px] text-sm">
                <thead className="bg-slate-900 text-white">
                  <tr>
                    <th className="px-4 py-4 text-center font-semibold">N°</th>
                    <th className="px-5 py-4 text-left font-semibold">Élève</th>
                    <th className="px-4 py-4 text-center font-semibold">Groupe pédagogique</th>
                    <th className="px-4 py-4 text-center font-semibold">Cycle / Section</th>
                    <th className="px-4 py-4 text-center font-semibold">Année</th>
                    <th className="px-4 py-4 text-center font-semibold">Reçu</th>
                    <th className="px-4 py-4 text-center font-semibold">Type de frais</th>
                    <th className="px-4 py-4 text-center font-semibold">Paiement</th>
                    <th className="px-4 py-4 text-right font-semibold">Montant</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {paginatedPayments.map((payment, index) => {
                    const student = getStudent(payment);
                    const group = getClassGroup(payment);
                    const isRegistration =
                      payment?.feeType === "REGISTRATION";

                    return (
                      <tr
                        key={payment?._id || index}
                        className="transition-colors hover:bg-sky-50/70 dark:hover:bg-slate-800/60"
                      >
                        <td className="px-4 py-4 text-center font-semibold text-slate-400">
                          {(currentPage - 1) * ITEMS_PER_PAGE + index + 1}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-100 dark:bg-sky-900/30 text-sm font-bold text-sky-700 dark:text-sky-300">
                              {student?.nom?.charAt(0)?.toUpperCase() || "É"}
                            </div>
                            <div className="min-w-0">
                              <p className="font-bold text-slate-900 dark:text-white">
                                {student?.nom || ""} {student?.postnom || ""}
                              </p>
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                {student?.prenom || ""}
                              </p>
                              <span className="mt-1 inline-flex rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[11px] font-semibold text-sky-700 dark:text-sky-300">
                                {student?.matricule || "-"}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-4 text-center">
                          <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                            <GraduationCap size={14} />
                            {group?.classroomId?.name || "-"}
                          </span>
                        </td>

                        <td className="px-4 py-4 text-center">
                          <div className="flex flex-col items-center gap-1">
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                              {group?.cycleId?.name || "-"}
                            </span>
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                              {group?.sectionId?.name || "Aucune section"}
                            </span>
                            {group?.subCycle && (
                              <span className="text-[10px] text-slate-400">
                                {getSubCycleLabel(group.subCycle)}
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="px-4 py-4 text-center">
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                            <CalendarDays size={14} />
                            {getYear(payment) || "-"}
                          </span>
                        </td>

                        <td className="px-4 py-4 text-center">
                          <span className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 font-mono text-xs font-bold text-slate-700 dark:text-slate-200">
                            {payment?.paymentNumber || "-"}
                          </span>
                        </td>

                        <td className="px-4 py-4 text-center">
                          <span
                            className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-bold ${
                              isRegistration
                                ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300"
                                : payment?.feeType === "TUITION"
                                  ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
                                  : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                            }`}
                          >
                            {getFeeTypeLabel(payment?.feeType)}
                          </span>
                        </td>

                        <td className="px-4 py-4 text-center">
                          <span className="inline-flex rounded-full bg-blue-100 dark:bg-blue-900/30 px-3 py-1.5 text-xs font-semibold text-blue-700 dark:text-blue-300">
                            {payment?.paymentMode || "Espèces"}
                          </span>
                        </td>

                        <td className="px-4 py-4 text-right">
                          <span className="text-base font-extrabold text-emerald-600 dark:text-emerald-400">
                            {formatAmount(payment?.amountPaid)} $
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* PAGINATION */}
            <div className="flex flex-col gap-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/30 px-5 py-4 md:flex-row md:items-center md:justify-between">
              <div className="text-sm text-slate-500 dark:text-slate-400">
                <p className="font-semibold text-slate-700 dark:text-slate-200">
                  Page {currentPage} sur {totalPages || 1}
                </p>
                <p className="mt-0.5 text-xs">
                  Affichage de {paginatedPayments.length} paiement(s) sur{" "}
                  {filteredPayments.length}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() =>
                    setCurrentPage((previous) =>
                      Math.max(1, previous - 1)
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-600 dark:text-slate-300 transition hover:bg-slate-100 dark:hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                  Précédent
                </button>

                {Array.from(
                  { length: totalPages },
                  (_, index) => index + 1
                )
                  .filter(
                    (page) =>
                      page === 1 ||
                      page === totalPages ||
                      Math.abs(page - currentPage) <= 1
                  )
                  .map((page, index, pages) => (
                    <React.Fragment key={page}>
                      {index > 0 && pages[index - 1] !== page - 1 && (
                        <span className="px-1 text-slate-400">...</span>
                      )}
                      <button
                        type="button"
                        onClick={() => setCurrentPage(page)}
                        className={`h-10 min-w-10 rounded-xl px-3 text-sm font-bold transition ${
                          currentPage === page
                            ? "bg-sky-900 text-white shadow-md"
                            : "border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                        }`}
                      >
                        {page}
                      </button>
                    </React.Fragment>
                  ))}

                <button
                  type="button"
                  disabled={currentPage === totalPages || totalPages === 0}
                  onClick={() =>
                    setCurrentPage((previous) =>
                      Math.min(totalPages, previous + 1)
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-semibold text-slate-600 dark:text-slate-300 transition hover:bg-slate-100 dark:hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Suivant
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ListCurrentPaid;