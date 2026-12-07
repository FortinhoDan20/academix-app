
import React, { useEffect, useMemo, useState } from "react";
import moment from "moment";
import {
  Search,
  Filter,
  CreditCard,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Wallet,
  AlertCircle,
  Users,
  RefreshCw,
  TrendingUp,
  Sparkles,
  Receipt,
  GraduationCap,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";

import PaymentModal from "./PaymentModal";
import { getAllRegisters } from "../../features/register/registerSlice";
import { getAllPayment } from "../../features/payment/paymentSlice";

const ITEMS_PER_PAGE = 10;

const formatMoney = (amount) =>
  `${Number(amount || 0).toLocaleString("fr-FR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} $`;

const getObjectName = (value) => {
  if (!value) return "";
  if (typeof value === "string") return value;
  return value.name || value.year || "";
};

const getStudentName = (student) =>
  [
    student?.studentId?.nom,
    student?.studentId?.postnom,
    student?.studentId?.prenom,
  ]
    .filter(Boolean)
    .join(" ");

const getOutstandingAmount = (register) => {
  if (register?.registrationFeePaid === true) {
    return Math.max(0, Number(register?.reste || 0));
  }

  return Math.max(0, Number(register?.fraisInscription || 0));
};

// Détermine le type de frais encore à payer.
// Les frais d'inscription sont prioritaires.
// Les frais scolaires sont proposés après paiement de l'inscription.
const getPendingFeeType = (register) => {
  if (register?.registrationFeePaid !== true) {
    return "REGISTRATION";
  }

  if (Number(register?.reste || 0) > 0) {
    return "TUITION";
  }

  return null;
};

const getFeeTypeLabel = (feeType) => {
  if (feeType === "REGISTRATION") return "Frais d'inscription";
  if (feeType === "TUITION") return "Frais scolaires";
  return "—";
};

const getPaymentStatus = (register) => {
  if (register?.registrationFeePaid !== true) {
    return {
      label: "Inscription non payée",
      className: "bg-amber-50 text-amber-700 border-amber-200",
    };
  }

  switch (register?.paidStatus) {
    case "SOLDE":
      return {
        label: "Soldé",
        className: "bg-emerald-50 text-emerald-700 border-emerald-200",
      };

    case "PAIEMENT_ENCOURS":
      return {
        label: "Paiement en cours",
        className: "bg-orange-50 text-orange-700 border-orange-200",
      };

    case "AUCUN_PAIEMENT":
    default:
      return {
        label: "Aucun paiement scolaire",
        className: "bg-red-50 text-red-700 border-red-200",
      };
  }
};

const Caisse = () => {
  const dispatch = useDispatch();

  const {
    registers = [],
    loading: registersLoading,
    error: registersError,
  } = useSelector((state) => state.register);

  const {
    paymentList = [],
    loading: paymentsLoading,
    error: paymentsError,
  } = useSelector((state) => state.payment);

  // RECHERCHE ET FILTRES
  const [search, setSearch] = useState("");

  const [selectedCycle, setSelectedCycle] = useState("");
  const [selectedSubCycle, setSelectedSubCycle] = useState("");
  const [selectedSection, setSelectedSection] = useState("");
  const [selectedOption, setSelectedOption] = useState("");
  const [selectedGroup, setSelectedGroup] = useState("");
  const [selectedYear, setSelectedYear] = useState("");
  const [selectedFeeType, setSelectedFeeType] = useState("");

  // MODAL
  const [openModal, setOpenModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);

  // PAGINATION
  const [currentPage, setCurrentPage] = useState(1);

  // CHARGEMENT INITIAL
  useEffect(() => {
    dispatch(getAllRegisters());
    dispatch(getAllPayment());
  }, [dispatch]);

  // --------------------------------------------------
  // DONNÉES PÉDAGOGIQUES
  // --------------------------------------------------

  const pedagogicalData = useMemo(() => {
    return registers.map((register) => {
      const group = register?.classGroupId || {};

      return {
        cycle: getObjectName(group?.cycleId),
        subCycle: group?.subCycle || "",
        section: getObjectName(group?.sectionId),
        option: getObjectName(group?.optionId),
        groupName: group?.name || "",
        classroom: getObjectName(group?.classroomId),
        year: getObjectName(register?.yearId),
      };
    });
  }, [registers]);

  const uniqueValues = (values) =>
    [...new Set(values.filter(Boolean))].sort((a, b) =>
      String(a).localeCompare(String(b), "fr")
    );

  const cycles = useMemo(
    () => uniqueValues(pedagogicalData.map((item) => item.cycle)),
    [pedagogicalData]
  );

  const years = useMemo(
    () => uniqueValues(pedagogicalData.map((item) => item.year)),
    [pedagogicalData]
  );

  const selectedCycleIsSecondary = useMemo(() => {
    if (!selectedCycle) return false;

    return pedagogicalData.some(
      (item) =>
        item.cycle === selectedCycle &&
        Boolean(item.subCycle)
    );
  }, [pedagogicalData, selectedCycle]);

  const subCycles = useMemo(() => {
    return uniqueValues(
      pedagogicalData
        .filter(
          (item) => !selectedCycle || item.cycle === selectedCycle
        )
        .map((item) => item.subCycle)
    );
  }, [pedagogicalData, selectedCycle]);

  const showHumanitiesFields =
    selectedCycleIsSecondary &&
    selectedSubCycle === "HUMANITIES";

  const sections = useMemo(() => {
    return uniqueValues(
      pedagogicalData
        .filter(
          (item) =>
            (!selectedCycle || item.cycle === selectedCycle) &&
            (!selectedSubCycle || item.subCycle === selectedSubCycle)
        )
        .map((item) => item.section)
    );
  }, [pedagogicalData, selectedCycle, selectedSubCycle]);

  const options = useMemo(() => {
    return uniqueValues(
      pedagogicalData
        .filter(
          (item) =>
            (!selectedCycle || item.cycle === selectedCycle) &&
            (!selectedSubCycle || item.subCycle === selectedSubCycle) &&
            (!selectedSection || item.section === selectedSection)
        )
        .map((item) => item.option)
    );
  }, [
    pedagogicalData,
    selectedCycle,
    selectedSubCycle,
    selectedSection,
  ]);

  const groups = useMemo(() => {
    return uniqueValues(
      pedagogicalData
        .filter(
          (item) =>
            (!selectedCycle || item.cycle === selectedCycle) &&
            (!selectedSubCycle || item.subCycle === selectedSubCycle) &&
            (!selectedSection || item.section === selectedSection) &&
            (!selectedOption || item.option === selectedOption)
        )
        .map((item) => item.groupName)
    );
  }, [
    pedagogicalData,
    selectedCycle,
    selectedSubCycle,
    selectedSection,
    selectedOption,
  ]);

  // --------------------------------------------------
  // FILTRAGE DES INSCRIPTIONS EN ATTENTE
  // --------------------------------------------------

  const filteredStudents = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return registers.filter((register) => {
      const group = register?.classGroupId || {};
      const student = register?.studentId || {};

      const pendingFeeType = getPendingFeeType(register);

      const matchesSearch =
        !searchValue ||
        [
          student?.matricule,
          student?.nom,
          student?.postnom,
          student?.prenom,
        ]
          .filter(Boolean)
          .some((value) =>
            String(value).toLowerCase().includes(searchValue)
          );

      const matchesCycle =
        !selectedCycle ||
        getObjectName(group?.cycleId) === selectedCycle;

      const matchesSubCycle =
        !selectedSubCycle ||
        group?.subCycle === selectedSubCycle;

      const matchesSection =
        !selectedSection ||
        getObjectName(group?.sectionId) === selectedSection;

      const matchesOption =
        !selectedOption ||
        getObjectName(group?.optionId) === selectedOption;

      const matchesGroup =
        !selectedGroup ||
        group?.name === selectedGroup;

      const matchesYear =
        !selectedYear ||
        getObjectName(register?.yearId) === selectedYear;

      const matchesFeeType =
        !selectedFeeType ||
        pendingFeeType === selectedFeeType;

      const hasOutstandingAmount =
        pendingFeeType !== null &&
        getOutstandingAmount(register) > 0;

      return (
        matchesSearch &&
        matchesCycle &&
        matchesSubCycle &&
        matchesSection &&
        matchesOption &&
        matchesGroup &&
        matchesYear &&
        matchesFeeType &&
        hasOutstandingAmount
      );
    });
  }, [
    registers,
    search,
    selectedCycle,
    selectedSubCycle,
    selectedSection,
    selectedOption,
    selectedGroup,
    selectedYear,
    selectedFeeType,
  ]);

  // --------------------------------------------------
  // FILTRAGE DES TRANSACTIONS
  // --------------------------------------------------

  const filteredPayments = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return paymentList.filter((payment) => {
      const register = payment?.registerId || {};
      const group = register?.classGroupId || {};
      const student = register?.studentId || {};

      const matchesSearch =
        !searchValue ||
        [
          student?.matricule,
          student?.nom,
          student?.postnom,
          student?.prenom,
        ]
          .filter(Boolean)
          .some((value) =>
            String(value).toLowerCase().includes(searchValue)
          );

      const matchesCycle =
        !selectedCycle ||
        getObjectName(group?.cycleId) === selectedCycle;

      const matchesSubCycle =
        !selectedSubCycle ||
        group?.subCycle === selectedSubCycle;

      const matchesSection =
        !selectedSection ||
        getObjectName(group?.sectionId) === selectedSection;

      const matchesOption =
        !selectedOption ||
        getObjectName(group?.optionId) === selectedOption;

      const matchesGroup =
        !selectedGroup ||
        group?.name === selectedGroup;

      const matchesYear =
        !selectedYear ||
        getObjectName(payment?.yearId) === selectedYear ||
        getObjectName(register?.yearId) === selectedYear;

      // IMPORTANT : le champ du modèle est feeType.
      const matchesFeeType =
        !selectedFeeType ||
        payment?.feeType === selectedFeeType;

      return (
        matchesSearch &&
        matchesCycle &&
        matchesSubCycle &&
        matchesSection &&
        matchesOption &&
        matchesGroup &&
        matchesYear &&
        matchesFeeType
      );
    });
  }, [
    paymentList,
    search,
    selectedCycle,
    selectedSubCycle,
    selectedSection,
    selectedOption,
    selectedGroup,
    selectedYear,
    selectedFeeType,
  ]);

  // --------------------------------------------------
  // STATISTIQUES
  // --------------------------------------------------

  const todayPayments = useMemo(
    () =>
      filteredPayments.filter(
        (payment) =>
          payment?.date &&
          moment(payment.date).isSame(moment(), "day")
      ),
    [filteredPayments]
  );

  const monthPayments = useMemo(
    () =>
      filteredPayments.filter(
        (payment) =>
          payment?.date &&
          moment(payment.date).isSame(moment(), "month")
      ),
    [filteredPayments]
  );

  const todayAmount = todayPayments.reduce(
    (total, payment) =>
      total + Number(payment?.amountPaid || 0),
    0
  );

  const monthAmount = monthPayments.reduce(
    (total, payment) =>
      total + Number(payment?.amountPaid || 0),
    0
  );

  const totalAmountExpected = filteredStudents.reduce(
    (total, student) =>
      total + getOutstandingAmount(student),
    0
  );

  const waitingCount = filteredStudents.length;

  // --------------------------------------------------
  // CHANGEMENT DES FILTRES
  // --------------------------------------------------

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

  const resetFilters = () => {
    setSearch("");
    setSelectedCycle("");
    setSelectedSubCycle("");
    setSelectedSection("");
    setSelectedOption("");
    setSelectedGroup("");
    setSelectedYear("");
    setSelectedFeeType("");
  };

  // --------------------------------------------------
  // PAGINATION
  // --------------------------------------------------

  useEffect(() => {
    setCurrentPage(1);
  }, [
    search,
    selectedCycle,
    selectedSubCycle,
    selectedSection,
    selectedOption,
    selectedGroup,
    selectedYear,
    selectedFeeType,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredStudents.length / ITEMS_PER_PAGE)
  );

  const currentStudents = filteredStudents.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // --------------------------------------------------
  // MODAL ET ACTUALISATION
  // --------------------------------------------------

  const openPaymentModal = (student) => {
    setSelectedStudent(student);
    setOpenModal(true);
  };

  const closePaymentModal = () => {
    setOpenModal(false);
    setSelectedStudent(null);

    dispatch(getAllRegisters());
    dispatch(getAllPayment());
  };

  const refreshData = () => {
    dispatch(getAllRegisters());
    dispatch(getAllPayment());
  };

  // --------------------------------------------------
  // AFFICHAGE
  // --------------------------------------------------

  return (
    <div className="min-h-screen bg-[#F4F6FC] p-4 md:p-7 space-y-7">

      <PaymentModal
        open={openModal}
        student={selectedStudent}
        onClose={closePaymentModal}
      />

      {/* HEADER */}
      <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#172554] via-[#263B83] to-[#4F46E5] p-7 md:p-9 text-white shadow-xl shadow-indigo-200/50">

        <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-28 right-40 h-64 w-64 rounded-full bg-cyan-400/10 blur-2xl" />

        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">

          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold tracking-wider text-indigo-100 backdrop-blur">
              <Sparkles size={15} />
              ESPACE FINANCIER
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">
              Gestion de la caisse
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-indigo-100 md:text-base">
              Gérez les frais d'inscription, les frais scolaires,
              suivez les encaissements et contrôlez les soldes.
            </p>
          </div>

          <button
            type="button"
            onClick={refreshData}
            disabled={registersLoading || paymentsLoading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={
                registersLoading || paymentsLoading
                  ? "animate-spin"
                  : ""
              }
            />
            Actualiser
          </button>

        </div>

        <div className="relative z-10 mt-8 flex flex-wrap gap-6 border-t border-white/15 pt-5 text-sm text-indigo-100">
          <div className="flex items-center gap-2">
            <Users size={17} />
            <span>{registers.length} inscriptions chargées</span>
          </div>

          <div className="flex items-center gap-2">
            <CalendarDays size={17} />
            <span>{moment().format("DD MMMM YYYY")}</span>
          </div>
        </div>
      </div>

      {/* STATISTIQUES */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

        <div className="group relative overflow-hidden rounded-3xl border border-rose-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-rose-100">
          <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-rose-50 transition group-hover:scale-125" />

          <div className="relative flex items-start justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-500">
                En attente de paiement
              </p>
              <h2 className="mt-4 text-4xl font-extrabold text-slate-900">
                {waitingCount}
              </h2>
              <p className="mt-2 text-xs font-medium text-rose-600">
                Inscriptions avec un solde restant
              </p>
            </div>

            <div className="rounded-2xl bg-gradient-to-br from-rose-500 to-red-600 p-4 text-white shadow-lg shadow-rose-200">
              <AlertCircle size={25} />
            </div>
          </div>
        </div>

        <div className="group relative overflow-hidden rounded-3xl border border-sky-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-sky-100">
          <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-sky-50 transition group-hover:scale-125" />

          <div className="relative flex items-start justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-500">
                Paiements aujourd'hui
              </p>
              <h2 className="mt-4 text-2xl font-extrabold text-slate-900">
                {formatMoney(todayAmount)}
              </h2>
              <p className="mt-2 text-xs font-medium text-sky-600">
                {todayPayments.length} transaction(s)
              </p>
            </div>

            <div className="rounded-2xl bg-gradient-to-br from-sky-500 to-blue-700 p-4 text-white shadow-lg shadow-sky-200">
              <CreditCard size={25} />
            </div>
          </div>
        </div>

        <div className="group relative overflow-hidden rounded-3xl border border-violet-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-violet-100">
          <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-violet-50 transition group-hover:scale-125" />

          <div className="relative flex items-start justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-500">
                Paiements du mois
              </p>
              <h2 className="mt-4 text-2xl font-extrabold text-slate-900">
                {formatMoney(monthAmount)}
              </h2>
              <p className="mt-2 text-xs font-medium text-violet-600">
                {monthPayments.length} transaction(s)
              </p>
            </div>

            <div className="rounded-2xl bg-gradient-to-br from-violet-500 to-purple-700 p-4 text-white shadow-lg shadow-violet-200">
              <TrendingUp size={25} />
            </div>
          </div>
        </div>

        <div className="group relative overflow-hidden rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-emerald-100">
          <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-emerald-50 transition group-hover:scale-125" />

          <div className="relative flex items-start justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-500">
                Montant à encaisser
              </p>
              <h2 className="mt-4 text-2xl font-extrabold text-emerald-700">
                {formatMoney(totalAmountExpected)}
              </h2>
              <p className="mt-2 text-xs font-medium text-emerald-600">
                Solde restant de la sélection
              </p>
            </div>

            <div className="rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 p-4 text-white shadow-lg shadow-emerald-200">
              <Wallet size={25} />
            </div>
          </div>
        </div>

      </div>

      {/* ZONE DE GESTION */}
      <div className="overflow-hidden rounded-[28px] border border-slate-200/80 bg-white shadow-sm">

        {/* TITRE */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white p-6 md:flex-row md:items-center">

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-100 p-3 text-indigo-700">
              <Users size={22} />
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Élèves en attente
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Suivi des dossiers et encaissement des frais
              </p>
            </div>
          </div>

          <div className="inline-flex w-fit items-center gap-2 rounded-full bg-indigo-50 px-4 py-2 text-sm font-bold text-indigo-700">
            <span className="h-2 w-2 rounded-full bg-indigo-500" />
            {filteredStudents.length} résultat(s)
          </div>
        </div>

        {/* FILTRES */}
        <div className="border-b border-slate-100 bg-[#FAFBFF] p-6">

          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
              <Filter size={17} className="text-indigo-600" />
              Recherche et filtres pédagogiques
            </div>

            <button
              type="button"
              onClick={resetFilters}
              className="rounded-lg px-3 py-2 text-xs font-bold text-indigo-600 transition hover:bg-indigo-50"
            >
              Réinitialiser les filtres
            </button>
          </div>

          {/* RECHERCHE */}
          <div className="mb-4">
            <div className="relative">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher par matricule, nom, postnom ou prénom..."
                className="w-full rounded-2xl border border-slate-200 bg-white py-3.5 pl-12 pr-4 text-sm text-slate-700 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
              />
            </div>
          </div>

          {/* FILTRES */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600">
                Type de frais
              </label>

              <select
                value={selectedFeeType}
                onChange={(e) => setSelectedFeeType(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              >
                <option value="">Tous les types de frais</option>
                <option value="REGISTRATION">
                  Frais d'inscription
                </option>
                <option value="TUITION">
                  Frais scolaires
                </option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600">
                Cycle
              </label>

              <select
                value={selectedCycle}
                onChange={(e) => handleCycleChange(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              >
                <option value="">Tous les cycles</option>
                {cycles.map((cycle) => (
                  <option key={cycle} value={cycle}>
                    {cycle}
                  </option>
                ))}
              </select>
            </div>

            {selectedCycleIsSecondary && (
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-600">
                  Sous-cycle
                </label>

                <select
                  value={selectedSubCycle}
                  onChange={(e) => handleSubCycleChange(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                >
                  <option value="">Tous les sous-cycles</option>

                  {subCycles.map((subCycle) => (
                    <option key={subCycle} value={subCycle}>
                      {subCycle === "ORIENTATION"
                        ? "Orientation"
                        : subCycle === "HUMANITIES"
                          ? "Humanités"
                          : subCycle}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {showHumanitiesFields && (
              <>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600">
                    Section
                  </label>

                  <select
                    value={selectedSection}
                    onChange={(e) => handleSectionChange(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  >
                    <option value="">Toutes les sections</option>
                    {sections.map((section) => (
                      <option key={section} value={section}>
                        {section}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600">
                    Option
                  </label>

                  <select
                    value={selectedOption}
                    onChange={(e) => handleOptionChange(e.target.value)}
                    disabled={!selectedSection}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-100 disabled:text-slate-400"
                  >
                    <option value="">Toutes les options</option>
                    {options.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600">
                Groupe pédagogique
              </label>

              <select
                value={selectedGroup}
                onChange={(e) => setSelectedGroup(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              >
                <option value="">Tous les groupes</option>
                {groups.map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600">
                Année scolaire
              </label>

              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              >
                <option value="">Toutes les années</option>
                {years.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>

          </div>

          {/* RÉSUMÉ DES FILTRES */}
          <div className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3 rounded-xl border border-indigo-100 bg-indigo-50/70 px-4 py-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700">
                <Receipt size={17} />
              </div>

              <div>
                <p className="text-xs font-bold text-indigo-800">
                  Filtrage intelligent
                </p>
                <p className="text-xs text-indigo-600">
                  Les résultats et les indicateurs sont actualisés automatiquement.
                </p>
              </div>
            </div>

            {selectedFeeType && (
              <div className="inline-flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-800">
                <GraduationCap size={16} />
                {getFeeTypeLabel(selectedFeeType)}
              </div>
            )}
          </div>
        </div>

        {/* ERREURS */}
        {(registersError || paymentsError) && (
          <div className="m-5 space-y-2">
            {registersError && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                Erreur inscriptions : {registersError}
              </div>
            )}

            {paymentsError && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                Erreur paiements : {paymentsError}
              </div>
            )}
          </div>
        )}

        {/* TABLEAU */}
        <div className="overflow-x-auto">

          <table className="w-full min-w-[1100px]">

            <thead>
              <tr className="bg-[#F8FAFF] text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                <th className="px-6 py-5">Matricule</th>
                <th className="px-6 py-5">Élève</th>
                <th className="px-6 py-5">Groupe pédagogique</th>
                <th className="px-6 py-5">Cycle</th>
                <th className="px-6 py-5">Année scolaire</th>
                <th className="px-6 py-5">Type de frais</th>
                <th className="px-6 py-5">Reste à payer</th>
                <th className="px-6 py-5">Statut</th>
                <th className="px-6 py-5 text-center">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">

              {registersLoading ? (
                <tr>
                  <td colSpan="9" className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center gap-3 text-slate-500">
                      <RefreshCw
                        size={28}
                        className="animate-spin text-indigo-600"
                      />
                      <span className="text-sm font-medium">
                        Chargement des inscriptions...
                      </span>
                    </div>
                  </td>
                </tr>
              ) : currentStudents.length === 0 ? (
                <tr>
                  <td colSpan="9" className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="rounded-2xl bg-slate-100 p-5 text-slate-400">
                        <Users size={32} />
                      </div>

                      <p className="font-bold text-slate-700">
                        Aucun élève trouvé
                      </p>

                      <p className="text-sm text-slate-400">
                        Modifiez les filtres ou réinitialisez la recherche.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                currentStudents.map((student) => {
                  const status = getPaymentStatus(student);
                  const group = student?.classGroupId || {};
                  const pendingFeeType = getPendingFeeType(student);

                  return (
                    <tr
                      key={student?._id}
                      className="group transition duration-200 hover:bg-indigo-50/40"
                    >
                      <td className="whitespace-nowrap px-6 py-5">
                        <span className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700">
                          {student?.studentId?.matricule || "—"}
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-100 to-violet-100 text-sm font-extrabold text-indigo-700">
                            {(student?.studentId?.nom || "?")
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <div>
                            <p className="font-bold text-slate-800">
                              {getStudentName(student) || "Nom indisponible"}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              Élève inscrit
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        <p className="font-semibold text-slate-700">
                          {group?.name || "—"}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {getObjectName(group?.classroomId)}
                        </p>
                      </td>

                      <td className="px-6 py-5 text-sm text-slate-600">
                        {getObjectName(group?.cycleId) || "—"}
                      </td>

                      <td className="whitespace-nowrap px-6 py-5 text-sm text-slate-600">
                        {getObjectName(student?.yearId) || "—"}
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`inline-flex whitespace-nowrap items-center gap-2 rounded-full px-3 py-2 text-xs font-bold ${
                            pendingFeeType === "REGISTRATION"
                              ? "bg-amber-50 text-amber-700"
                              : "bg-indigo-50 text-indigo-700"
                          }`}
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-current" />
                          {getFeeTypeLabel(pendingFeeType)}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-6 py-5">
                        <span className="font-extrabold text-rose-600">
                          {formatMoney(getOutstandingAmount(student))}
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`inline-flex whitespace-nowrap items-center gap-2 rounded-full border px-3 py-2 text-xs font-bold ${status.className}`}
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-current" />
                          {status.label}
                        </span>
                      </td>

                      <td className="px-6 py-5 text-center">
                        <button
                          type="button"
                          onClick={() => openPaymentModal(student)}
                          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-200 transition duration-200 hover:-translate-y-0.5 hover:from-indigo-700 hover:to-blue-700 hover:shadow-lg active:scale-95"
                        >
                          <CreditCard size={15} />
                          Encaisser
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}

            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <div className="flex flex-col justify-between gap-4 border-t border-slate-100 bg-[#FAFBFF] px-6 py-5 sm:flex-row sm:items-center">

          <p className="text-sm text-slate-500">
            Affichage de{" "}
            <span className="font-bold text-slate-800">
              {filteredStudents.length === 0
                ? 0
                : (currentPage - 1) * ITEMS_PER_PAGE + 1}
            </span>
            {" "}à{" "}
            <span className="font-bold text-slate-800">
              {Math.min(
                currentPage * ITEMS_PER_PAGE,
                filteredStudents.length
              )}
            </span>
            {" "}sur{" "}
            <span className="font-bold text-slate-800">
              {filteredStudents.length}
            </span>
            {" "}élèves
          </p>

          <div className="flex items-center gap-2">

            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() =>
                setCurrentPage((page) => Math.max(1, page - 1))
              }
              className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 shadow-sm transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={18} />
            </button>

            <span className="rounded-xl bg-indigo-50 px-4 py-2.5 text-sm font-bold text-indigo-700">
              {currentPage} / {totalPages}
            </span>

            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() =>
                setCurrentPage((page) =>
                  Math.min(totalPages, page + 1)
                )
              }
              className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-600 shadow-sm transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>

          </div>
        </div>

      </div>
    </div>
  );
};

export default Caisse;
