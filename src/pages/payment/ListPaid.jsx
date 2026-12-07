
import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  Filter,
  DollarSign,
  RefreshCcw,
  FileText,
  Wallet,
  TrendingUp,
  Users,
  CalendarDays,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";

import { getAllPayment } from "../../features/payment/paymentSlice";
import { getAllRegisters } from "../../features/register/registerSlice";

/* =====================================================
   HELPERS
===================================================== */

const getAmount = (value) => {
  const amount = Number(value);
  return Number.isFinite(amount) ? amount : 0;
};

const formatMoney = (value) =>
  `${getAmount(value).toLocaleString("fr-FR")} $`;

const getStudentName = (student) =>
  [
    student?.nom,
    student?.postnom,
    student?.prenom,
  ]
    .filter(Boolean)
    .join(" ") || "Élève non renseigné";

const getClassGroup = (register) => register?.classGroupId || {};

const getYear = (payment) =>
  payment?.yearId?.year ||
  payment?.registerId?.yearId?.year ||
  "Année inconnue";

const getFeeTypeLabel = (feeType) => {
  if (feeType === "REGISTRATION") return "Inscription";
  if (feeType === "TUITION") return "Frais scolaires";
  return feeType || "Non renseigné";
};

const getPaymentDate = (date) => {
  if (!date) return "-";

  return new Date(date).toLocaleDateString("fr-FR");
};

/* =====================================================
   CARD
===================================================== */

const StatCard = ({ title, value, subtitle, icon: Icon, color }) => {
  const colors = {
    blue: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    green:
      "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    amber:
      "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
    red: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  };

  return (
    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5 shadow-sm">
      <div className="flex justify-between items-start gap-3">
        <div>
          <p className="text-sm text-gray-500">{title}</p>

          <p className="text-xl lg:text-2xl font-bold text-gray-800 dark:text-white mt-2">
            {value}
          </p>

          <p className="text-xs text-gray-500 mt-2">{subtitle}</p>
        </div>

        <div
          className={`w-11 h-11 rounded-xl flex items-center justify-center ${
            colors[color] || colors.blue
          }`}
        >
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
};

/* =====================================================
   MAIN COMPONENT
===================================================== */

const ListPaid = () => {
  const dispatch = useDispatch();

  const {
    paymentList = [],
    loading: paymentLoading,
    error: paymentError,
  } = useSelector((state) => state.payment);

  const {
    registers = [],
    loading: registerLoading,
    error: registerError,
  } = useSelector((state) => state.register);

  /* FILTERS */

  const [search, setSearch] = useState("");
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedYear, setSelectedYear] = useState("");
  const [selectedCycle, setSelectedCycle] = useState("");
  const [selectedOption, setSelectedOption] = useState("");
  const [selectedSection, setSelectedSection] = useState("");
  const [selectedFeeType, setSelectedFeeType] = useState("");

  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 10;

  /* =====================================================
     LOAD DATA
  ===================================================== */

  useEffect(() => {
    dispatch(getAllPayment());
    dispatch(getAllRegisters());
  }, [dispatch]);

  /* =====================================================
     CURRENT SCHOOL YEAR REGISTRATIONS

     yearStatus = ONGOING identifies registrations
     belonging to the ongoing school year.
  ===================================================== */

  const currentYearRegisters = useMemo(() => {
    return registers.filter(
      (register) => register?.yearStatus === "ONGOING",
    );
  }, [registers]);

  /* =====================================================
     CURRENT SCHOOL YEAR STATISTICS

     Registration fees:
       fraisInscription
       registrationFeePaid

     Tuition:
       tuitionFee
       montantPaye
       reste
  ===================================================== */

  const currentYearStats = useMemo(() => {
    const totalRegistrationExpected = currentYearRegisters.reduce(
      (sum, register) => sum + getAmount(register.fraisInscription),
      0,
    );

    const totalRegistrationCollected = currentYearRegisters.reduce(
      (sum, register) =>
        sum +
        (register.registrationFeePaid
          ? getAmount(register.fraisInscription)
          : 0),
      0,
    );

    const totalTuitionExpected = currentYearRegisters.reduce(
      (sum, register) => sum + getAmount(register.tuitionFee),
      0,
    );

    const totalTuitionCollected = currentYearRegisters.reduce(
      (sum, register) => sum + getAmount(register.montantPaye),
      0,
    );

    const totalExpected =
      totalRegistrationExpected + totalTuitionExpected;

    const totalCollected =
      totalRegistrationCollected + totalTuitionCollected;

    const totalRemaining = Math.max(
      0,
      totalExpected - totalCollected,
    );

    const recoveryRate =
      totalExpected > 0
        ? (totalCollected / totalExpected) * 100
        : 0;

    return {
      totalStudents: currentYearRegisters.length,
      totalRegistrationExpected,
      totalRegistrationCollected,
      totalTuitionExpected,
      totalTuitionCollected,
      totalExpected,
      totalCollected,
      totalRemaining,
      recoveryRate,
    };
  }, [currentYearRegisters]);

  /* =====================================================
     HISTORICAL PAYMENTS

     All payments except payments belonging to
     the ongoing school year.
  ===================================================== */

  const historicalStats = useMemo(() => {
    const currentYearIds = new Set(
      currentYearRegisters
        .map((register) => register?.yearId?._id)
        .filter(Boolean)
        .map(String),
    );

    const historicalPayments = paymentList.filter((payment) => {
      const paymentYearId =
        payment?.yearId?._id ||
        payment?.yearId ||
        payment?.registerId?.yearId?._id;

      return (
        paymentYearId &&
        !currentYearIds.has(String(paymentYearId))
      );
    });

    const totalCollected = historicalPayments.reduce(
      (sum, payment) => sum + getAmount(payment.amountPaid),
      0,
    );

    const registrationCollected = historicalPayments
      .filter((payment) => payment.feeType === "REGISTRATION")
      .reduce(
        (sum, payment) => sum + getAmount(payment.amountPaid),
        0,
      );

    const tuitionCollected = historicalPayments
      .filter((payment) => payment.feeType === "TUITION")
      .reduce(
        (sum, payment) => sum + getAmount(payment.amountPaid),
        0,
      );

    return {
      totalCollected,
      registrationCollected,
      tuitionCollected,
      totalTransactions: historicalPayments.length,
    };
  }, [paymentList, currentYearRegisters]);

  /* =====================================================
     FILTER OPTIONS
  ===================================================== */

  const filterOptions = useMemo(() => {
    const classGroups = paymentList.map(getClassGroup);

    return {
      years: [
        ...new Set(
          paymentList
            .map(getYear)
            .filter((year) => year !== "Année inconnue"),
        ),
      ].sort(),

      classes: [
        ...new Set(
          classGroups
            .map((group) => group?.classroomId?.name)
            .filter(Boolean),
        ),
      ].sort(),

      cycles: [
        ...new Set(
          classGroups
            .map((group) => group?.cycleId?.name)
            .filter(Boolean),
        ),
      ].sort(),

      sections: [
        ...new Set(
          classGroups
            .map((group) => group?.sectionId?.name)
            .filter(Boolean),
        ),
      ].sort(),

      options: [
        ...new Set(
          classGroups
            .map((group) => group?.optionId?.name)
            .filter(Boolean),
        ),
      ].sort(),
    };
  }, [paymentList]);

  /* =====================================================
     SEARCH AND FILTER PAYMENTS
  ===================================================== */

  const filteredPayments = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return paymentList.filter((payment) => {
      const register = payment?.registerId;
      const student = register?.studentId;
      const group = getClassGroup(register);

      const studentName = getStudentName(student).toLowerCase();
      const matricule = student?.matricule?.toLowerCase() || "";
      const receipt = payment?.paymentNumber?.toLowerCase() || "";

      const matchesSearch =
        !normalizedSearch ||
        studentName.includes(normalizedSearch) ||
        matricule.includes(normalizedSearch) ||
        receipt.includes(normalizedSearch);

      const matchesClass =
        !selectedClass ||
        group?.classroomId?.name === selectedClass;

      const matchesYear =
        !selectedYear || getYear(payment) === selectedYear;

      const matchesCycle =
        !selectedCycle ||
        group?.cycleId?.name === selectedCycle;

      const matchesSection =
        !selectedSection ||
        group?.sectionId?.name === selectedSection;

      const matchesOption =
        !selectedOption ||
        group?.optionId?.name === selectedOption;

      const matchesFeeType =
        !selectedFeeType ||
        payment?.feeType === selectedFeeType;

      return (
        matchesSearch &&
        matchesClass &&
        matchesYear &&
        matchesCycle &&
        matchesSection &&
        matchesOption &&
        matchesFeeType
      );
    });
  }, [
    paymentList,
    search,
    selectedClass,
    selectedYear,
    selectedCycle,
    selectedSection,
    selectedOption,
    selectedFeeType,
  ]);

  /* =====================================================
     TABLE TOTAL
  ===================================================== */

  const filteredTotal = useMemo(() => {
    return filteredPayments.reduce(
      (sum, payment) => sum + getAmount(payment.amountPaid),
      0,
    );
  }, [filteredPayments]);

  /* =====================================================
     PAGINATION
  ===================================================== */

  const totalPages = Math.ceil(
    filteredPayments.length / itemsPerPage,
  );

  const paginatedPayments = filteredPayments.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  /* =====================================================
     ACTIONS
  ===================================================== */

  const handleResetFilters = () => {
    setSearch("");
    setSelectedClass("");
    setSelectedYear("");
    setSelectedCycle("");
    setSelectedSection("");
    setSelectedOption("");
    setSelectedFeeType("");
    setCurrentPage(1);
  };

  const handleRefresh = () => {
    dispatch(getAllPayment());
    dispatch(getAllRegisters());
  };

  const handleExportPDF = () => {
    window.print();
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [
    search,
    selectedClass,
    selectedYear,
    selectedCycle,
    selectedSection,
    selectedOption,
    selectedFeeType,
  ]);

  /* =====================================================
     RENDER
  ===================================================== */

  const loading = paymentLoading || registerLoading;
  const error = paymentError || registerError;

  return (
    <div className="space-y-6">

      {/* HEADER */}

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
            <DollarSign className="text-sky-900" />
            Paiements globaux
          </h1>

          <p className="text-sm text-gray-500 mt-1">
            Historique des paiements de toutes les années scolaires
          </p>
        </div>

        <button
          onClick={handleRefresh}
          disabled={loading}
          className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-sky-900 text-white hover:bg-sky-800 disabled:opacity-50"
        >
          <RefreshCcw size={18} />
          Actualiser
        </button>
      </div>

      {/* HISTORICAL SUMMARY */}

      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <CalendarDays className="text-sky-700" size={21} />

          <h2 className="text-lg font-bold text-gray-800 dark:text-white">
            Récapitulatif des années antérieures
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard
            title="Total encaissé"
            value={formatMoney(historicalStats.totalCollected)}
            subtitle="Toutes les années antérieures"
            icon={Wallet}
            color="green"
          />

          <StatCard
            title="Frais d'inscription"
            value={formatMoney(historicalStats.registrationCollected)}
            subtitle="Montants encaissés"
            icon={FileText}
            color="blue"
          />

          <StatCard
            title="Frais scolaires"
            value={formatMoney(historicalStats.tuitionCollected)}
            subtitle="Montants encaissés"
            icon={DollarSign}
            color="amber"
          />

          <StatCard
            title="Transactions"
            value={historicalStats.totalTransactions.toLocaleString("fr-FR")}
            subtitle="Nombre de paiements enregistrés"
            icon={TrendingUp}
            color="blue"
          />
        </div>
      </section>

      {/* CURRENT YEAR SUMMARY */}

      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <CalendarDays className="text-green-700" size={21} />

          <div>
            <h2 className="text-lg font-bold text-gray-800 dark:text-white">
              Année scolaire en cours
            </h2>

            <p className="text-xs text-gray-500">
              Calcul basé sur les inscriptions ayant yearStatus = ONGOING
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard
            title="Total attendu"
            value={formatMoney(currentYearStats.totalExpected)}
            subtitle="Inscription + frais scolaires"
            icon={Wallet}
            color="blue"
          />

          <StatCard
            title="Total recouvré"
            value={formatMoney(currentYearStats.totalCollected)}
            subtitle="Montants effectivement encaissés"
            icon={TrendingUp}
            color="green"
          />

          <StatCard
            title="Reste à recouvrer"
            value={formatMoney(currentYearStats.totalRemaining)}
            subtitle="Montant encore dû"
            icon={DollarSign}
            color="red"
          />

          <StatCard
            title="Taux de recouvrement"
            value={`${currentYearStats.recoveryRate.toFixed(1)} %`}
            subtitle={`${currentYearStats.totalStudents} inscription(s)`}
            icon={Users}
            color="amber"
          />
        </div>

        {/* DETAIL CURRENT YEAR */}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5">
            <h3 className="font-semibold text-gray-800 dark:text-white mb-4">
              Frais d'inscription
            </h3>

            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-500">Montant attendu</span>
              <strong>{formatMoney(currentYearStats.totalRegistrationExpected)}</strong>
            </div>

            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-500">Montant encaissé</span>
              <strong className="text-green-600">
                {formatMoney(currentYearStats.totalRegistrationCollected)}
              </strong>
            </div>

            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Reste</span>
              <strong className="text-red-600">
                {formatMoney(
                  currentYearStats.totalRegistrationExpected -
                  currentYearStats.totalRegistrationCollected
                )}
              </strong>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5">
            <h3 className="font-semibold text-gray-800 dark:text-white mb-4">
              Frais scolaires
            </h3>

            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-500">Montant attendu</span>
              <strong>{formatMoney(currentYearStats.totalTuitionExpected)}</strong>
            </div>

            <div className="flex justify-between text-sm mb-2">
              <span className="text-gray-500">Montant encaissé</span>
              <strong className="text-green-600">
                {formatMoney(currentYearStats.totalTuitionCollected)}
              </strong>
            </div>

            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Reste</span>
              <strong className="text-red-600">
                {formatMoney(
                  currentYearStats.totalTuitionExpected -
                  currentYearStats.totalTuitionCollected
                )}
              </strong>
            </div>
          </div>
        </div>
      </section>

      {/* FILTERS */}

      <section className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-200 dark:border-gray-800 shadow-sm p-5 md:p-6 print:hidden">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-2xl bg-sky-100 dark:bg-sky-900/30 flex items-center justify-center">
            <Filter size={20} className="text-sky-700 dark:text-sky-400" />
          </div>

          <div>
            <h3 className="text-lg font-bold text-gray-800 dark:text-white">
              Filtres des paiements
            </h3>

            <p className="text-sm text-gray-500">
              Rechercher et filtrer les transactions de toutes les années.
            </p>
          </div>
        </div>

        <div className="mb-4 relative">
          <Search
            size={19}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par nom, matricule ou numéro de reçu..."
            className="w-full rounded-xl border border-gray-300 dark:border-gray-700 dark:bg-gray-800 p-3 pl-12 outline-none focus:ring-2 focus:ring-sky-700"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">

          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="w-full rounded-xl border border-gray-300 dark:border-gray-700 dark:bg-gray-800 p-3"
          >
            <option value="">Toutes les années</option>
            {filterOptions.years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>

          <select
            value={selectedCycle}
            onChange={(e) => setSelectedCycle(e.target.value)}
            className="w-full rounded-xl border border-gray-300 dark:border-gray-700 dark:bg-gray-800 p-3"
          >
            <option value="">Tous les cycles</option>
            {filterOptions.cycles.map((cycle) => (
              <option key={cycle} value={cycle}>
                {cycle}
              </option>
            ))}
          </select>

          <select
            value={selectedSection}
            onChange={(e) => setSelectedSection(e.target.value)}
            className="w-full rounded-xl border border-gray-300 dark:border-gray-700 dark:bg-gray-800 p-3"
          >
            <option value="">Toutes les sections</option>
            {filterOptions.sections.map((section) => (
              <option key={section} value={section}>
                {section}
              </option>
            ))}
          </select>

          <select
            value={selectedOption}
            onChange={(e) => setSelectedOption(e.target.value)}
            className="w-full rounded-xl border border-gray-300 dark:border-gray-700 dark:bg-gray-800 p-3"
          >
            <option value="">Toutes les options</option>
            {filterOptions.options.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>

          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            className="w-full rounded-xl border border-gray-300 dark:border-gray-700 dark:bg-gray-800 p-3"
          >
            <option value="">Toutes les classes</option>
            {filterOptions.classes.map((classe) => (
              <option key={classe} value={classe}>
                {classe}
              </option>
            ))}
          </select>

          <select
            value={selectedFeeType}
            onChange={(e) => setSelectedFeeType(e.target.value)}
            className="w-full rounded-xl border border-gray-300 dark:border-gray-700 dark:bg-gray-800 p-3"
          >
            <option value="">Tous les frais</option>
            <option value="REGISTRATION">Frais d'inscription</option>
            <option value="TUITION">Frais scolaires</option>
          </select>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row justify-between gap-3">
          <p className="text-sm text-gray-500 self-center">
            {filteredPayments.length} transaction(s) trouvée(s)
          </p>

          <div className="flex flex-wrap justify-end gap-3">
            <button
              onClick={handleResetFilters}
              className="flex items-center gap-2 px-5 py-3 rounded-xl border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/20 dark:border-red-800 dark:text-red-400"
            >
              <RefreshCcw size={18} />
              Réinitialiser
            </button>

            <button
              onClick={handleExportPDF}
              className="flex items-center gap-2 px-5 py-3 rounded-xl bg-red-900 hover:bg-red-800 text-white shadow-md"
            >
              <FileText size={18} />
              Imprimer / PDF
            </button>
          </div>
        </div>
      </section>

      {/* PAYMENT TABLE */}

      <section className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden">
        <div className="p-5 border-b border-gray-100 dark:border-gray-800 flex flex-col sm:flex-row sm:justify-between gap-2">
          <div>
            <h3 className="font-bold text-gray-800 dark:text-white">
              Historique global des paiements
            </h3>

            <p className="text-xs text-gray-500 mt-1">
              Transactions de toutes les années scolaires
            </p>
          </div>

          <div className="text-sm font-semibold text-green-600">
            Total filtré : {formatMoney(filteredTotal)}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[1000px]">
            <thead className="bg-sky-900 text-white">
              <tr>
                <th className="px-4 py-4 text-center">N°</th>
                <th className="px-5 py-4 text-left">Élève</th>
                <th className="px-4 py-4 text-center">Classe</th>
                <th className="px-4 py-4 text-center">Cycle / Section</th>
                <th className="px-4 py-4 text-center">Année</th>
                <th className="px-4 py-4 text-center">Reçu</th>
                <th className="px-4 py-4 text-center">Date</th>
                <th className="px-4 py-4 text-right">Montant</th>
                <th className="px-4 py-4 text-center">Mode</th>
                <th className="px-4 py-4 text-center">Type</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={10} className="text-center py-10 text-gray-500">
                    Chargement des paiements...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={10} className="text-center py-10 text-red-600">
                    {typeof error === "string"
                      ? error
                      : "Une erreur est survenue lors du chargement."}
                  </td>
                </tr>
              ) : filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={10} className="text-center py-10 text-gray-500">
                    Aucun paiement trouvé.
                  </td>
                </tr>
              ) : (
                paginatedPayments.map((payment, index) => {
                  const register = payment?.registerId;
                  const student = register?.studentId;
                  const group = getClassGroup(register);

                  return (
                    <tr
                      key={payment._id}
                      className="border-b border-gray-100 dark:border-gray-800 hover:bg-sky-50 dark:hover:bg-gray-800"
                    >
                      <td className="text-center px-4 py-4 text-gray-500">
                        {(currentPage - 1) * itemsPerPage + index + 1}
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-800 dark:text-white">
                          {getStudentName(student)}
                        </p>

                        <p className="text-xs text-sky-700 font-medium">
                          {student?.matricule || "-"}
                        </p>
                      </td>

                      <td className="text-center px-4 py-4">
                        {group?.classroomId?.name || "-"}
                      </td>

                      <td className="text-center px-4 py-4">
                        <p>{group?.cycleId?.name || "-"}</p>

                        <p className="text-xs text-gray-500">
                          {group?.sectionId?.name || "-"}
                          {group?.optionId?.name
                            ? ` / ${group.optionId.name}`
                            : ""}
                        </p>
                      </td>

                      <td className="text-center px-4 py-4">
                        {getYear(payment)}
                      </td>

                      <td className="text-center px-4 py-4">
                        <span className="font-mono text-sky-700 font-semibold">
                          {payment?.paymentNumber || "-"}
                        </span>
                      </td>

                      <td className="text-center px-4 py-4">
                        {getPaymentDate(payment?.date)}
                      </td>

                      <td className="text-right px-4 py-4">
                        <span className="font-bold text-green-600">
                          {formatMoney(payment?.amountPaid)}
                        </span>
                      </td>

                      <td className="text-center px-4 py-4">
                        <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-semibold">
                          {payment?.paymentMode || "-"}
                        </span>
                      </td>

                      <td className="text-center px-4 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            payment?.feeType === "REGISTRATION"
                              ? "bg-amber-100 text-amber-700"
                              : "bg-green-100 text-green-700"
                          }`}
                        >
                          {getFeeTypeLabel(payment?.feeType)}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-4 border-t border-gray-100 dark:border-gray-800">
          <p className="text-sm text-gray-500">
            Page {currentPage} sur {totalPages || 1}
          </p>

          <div className="flex items-center gap-2">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((page) => page - 1)}
              className="px-4 py-2 rounded-xl border text-sm disabled:opacity-40 hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              Précédent
            </button>

            <span className="text-sm text-gray-500">
              {currentPage} / {totalPages || 1}
            </span>

            <button
              disabled={currentPage >= totalPages || totalPages === 0}
              onClick={() => setCurrentPage((page) => page + 1)}
              className="px-4 py-2 rounded-xl border text-sm disabled:opacity-40 hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              Suivant
            </button>
          </div>
        </div>
      </section>

      <style>{`
        @media print {
          body {
            background: white !important;
          }

          button,
          input,
          select {
            display: none !important;
          }

          .print\\:hidden {
            display: none !important;
          }

          table {
            font-size: 10px !important;
          }
        }
      `}</style>
    </div>
  );
};

export default ListPaid;
