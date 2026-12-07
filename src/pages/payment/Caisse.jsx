
import React, { useEffect, useMemo, useState } from "react";
import moment from "moment";
import {
  AlertCircle,
  Search,
  CreditCard,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Wallet,
  Users,
  RefreshCw,
  Filter,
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

const getPaymentStatus = (register) => {
  if (register?.registrationFeePaid !== true) {
    return {
      label: "Inscription non payée",
      className: "bg-red-50 text-red-700 border-red-200",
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
  } = useSelector((state) => state.payment);

  const [search, setSearch] = useState("");

  const [selectedCycle, setSelectedCycle] = useState("");
  const [selectedSubCycle, setSelectedSubCycle] = useState("");
  const [selectedSection, setSelectedSection] = useState("");
  const [selectedOption, setSelectedOption] = useState("");
  const [selectedGroup, setSelectedGroup] = useState("");
  const [selectedYear, setSelectedYear] = useState("");

  const [currentPage, setCurrentPage] = useState(1);

  const [openModal, setOpenModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);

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
        cycleId: group?.cycleId?._id || "",
        subCycle: group?.subCycle || "",
        section: getObjectName(group?.sectionId),
        sectionId: group?.sectionId?._id || "",
        option: getObjectName(group?.optionId),
        optionId: group?.optionId?._id || "",
        groupName: group?.name || "",
        groupId: group?._id || "",
        classroom: getObjectName(group?.classroomId),
        year: getObjectName(register?.yearId),
        yearId: register?.yearId?._id || "",
      };
    });
  }, [registers]);

  const uniqueValues = (values) =>
    [...new Set(values.filter(Boolean))].sort((a, b) =>
      a.localeCompare(b, "fr")
    );

  const cycles = useMemo(
    () => uniqueValues(pedagogicalData.map((item) => item.cycle)),
    [pedagogicalData]
  );

  const selectedCycleIsSecondary = useMemo(() => {
    const selected = pedagogicalData.find(
      (item) => item.cycle === selectedCycle
    );

    return (
      selectedCycle.toLowerCase().includes("secondaire") ||
      selected?.cycleId !== undefined &&
        registers.some(
          (register) =>
            getObjectName(register?.classGroupId?.cycleId) === selectedCycle &&
            register?.classGroupId?.subCycle
        )
    );
  }, [selectedCycle, pedagogicalData, registers]);

  const subCycles = useMemo(() => {
    return uniqueValues(
      pedagogicalData
        .filter((item) => !selectedCycle || item.cycle === selectedCycle)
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

  const years = useMemo(
    () => uniqueValues(pedagogicalData.map((item) => item.year)),
    [pedagogicalData]
  );

  // --------------------------------------------------
  // FILTRAGE DES INSCRIPTIONS
  // --------------------------------------------------

  const filteredStudents = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return registers.filter((register) => {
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
        !selectedSubCycle || group?.subCycle === selectedSubCycle;

      const matchesSection =
        !selectedSection ||
        getObjectName(group?.sectionId) === selectedSection;

      const matchesOption =
        !selectedOption ||
        getObjectName(group?.optionId) === selectedOption;

      const matchesGroup =
        !selectedGroup || group?.name === selectedGroup;

      const matchesYear =
        !selectedYear ||
        getObjectName(register?.yearId) === selectedYear;

      const hasOutstandingAmount = getOutstandingAmount(register) > 0;

      return (
        matchesSearch &&
        matchesCycle &&
        matchesSubCycle &&
        matchesSection &&
        matchesOption &&
        matchesGroup &&
        matchesYear &&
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
  ]);

  // --------------------------------------------------
  // FILTRAGE DES PAIEMENTS POUR LES STATISTIQUES
  // --------------------------------------------------

  const filteredPayments = useMemo(() => {
    return paymentList.filter((payment) => {
      const register = payment?.registerId || {};
      const group = register?.classGroupId || {};
      const student = register?.studentId || {};

      const searchValue = search.trim().toLowerCase();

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
        !selectedSubCycle || group?.subCycle === selectedSubCycle;

      const matchesSection =
        !selectedSection ||
        getObjectName(group?.sectionId) === selectedSection;

      const matchesOption =
        !selectedOption ||
        getObjectName(group?.optionId) === selectedOption;

      const matchesGroup =
        !selectedGroup || group?.name === selectedGroup;

      const matchesYear =
        !selectedYear ||
        getObjectName(payment?.yearId) === selectedYear ||
        getObjectName(register?.yearId) === selectedYear;

      return (
        matchesSearch &&
        matchesCycle &&
        matchesSubCycle &&
        matchesSection &&
        matchesOption &&
        matchesGroup &&
        matchesYear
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
  ]);

  // --------------------------------------------------
  // STATISTIQUES
  // --------------------------------------------------

  const todayPayments = useMemo(() => {
    return filteredPayments.filter(
      (payment) =>
        payment?.date &&
        moment(payment.date).isSame(moment(), "day")
    );
  }, [filteredPayments]);

  const monthPayments = useMemo(() => {
    return filteredPayments.filter(
      (payment) =>
        payment?.date &&
        moment(payment.date).isSame(moment(), "month")
    );
  }, [filteredPayments]);

  const todayAmount = todayPayments.reduce(
    (total, payment) => total + Number(payment?.amountPaid || 0),
    0
  );

  const monthAmount = monthPayments.reduce(
    (total, payment) => total + Number(payment?.amountPaid || 0),
    0
  );

  const totalAmountExpected = filteredStudents.reduce(
    (total, student) => total + getOutstandingAmount(student),
    0
  );

  const waitingCount = filteredStudents.length;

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
  // CHANGEMENT DES FILTRES DÉPENDANTS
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
  };

  const openPaymentModal = (student) => {
    setSelectedStudent(student);
    setOpenModal(true);
  };

  const closePaymentModal = () => {
    setOpenModal(false);
    setSelectedStudent(null);

    // Actualiser les données après fermeture du modal.
    dispatch(getAllRegisters());
    dispatch(getAllPayment());
  };

  // --------------------------------------------------
  // AFFICHAGE
  // --------------------------------------------------

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6">

      <PaymentModal
        open={openModal}
        student={selectedStudent}
        onClose={closePaymentModal}
      />

      {/* HEADER */}

      <div className="mb-6 flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:flex-row md:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <div className="rounded-xl bg-sky-100 p-2 text-sky-700">
              <Wallet size={22} />
            </div>

            <span className="text-sm font-semibold uppercase tracking-wider text-sky-700">
              Gestion financière
            </span>
          </div>

          <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">
            Caisse scolaire
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Suivi des frais d'inscription et des frais scolaires à encaisser.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            dispatch(getAllRegisters());
            dispatch(getAllPayment());
          }}
          disabled={registersLoading || paymentsLoading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={
              registersLoading || paymentsLoading ? "animate-spin" : ""
            }
          />
          Actualiser
        </button>
      </div>

      {/* STATISTIQUES */}

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <div className="rounded-2xl border border-red-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                En attente de paiement
              </p>
              <h2 className="mt-2 text-3xl font-bold text-red-600">
                {waitingCount}
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Inscriptions avec un montant restant
              </p>
            </div>

            <div className="rounded-xl bg-red-50 p-3 text-red-600">
              <AlertCircle size={26} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-sky-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Paiement aujourd'hui
              </p>
              <h2 className="mt-2 text-2xl font-bold text-sky-700">
                {formatMoney(todayAmount)}
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                {todayPayments.length} transaction(s)
              </p>
            </div>

            <div className="rounded-xl bg-sky-50 p-3 text-sky-700">
              <CreditCard size={26} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Paiement au cours du mois
              </p>
              <h2 className="mt-2 text-2xl font-bold text-violet-700">
                {formatMoney(monthAmount)}
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                {monthPayments.length} transaction(s)
              </p>
            </div>

            <div className="rounded-xl bg-violet-50 p-3 text-violet-700">
              <CalendarDays size={26} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Montant à encaisser
              </p>
              <h2 className="mt-2 text-2xl font-bold text-emerald-700">
                {formatMoney(totalAmountExpected)}
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Solde restant de la sélection
              </p>
            </div>

            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
              <Wallet size={26} />
            </div>
          </div>
        </div>

      </div>

      {/* TABLEAU ET FILTRES */}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="border-b border-slate-200 p-5">

          <div className="mb-5 flex flex-col justify-between gap-3 md:flex-row md:items-center">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Élèves en attente de paiement
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {filteredStudents.length} résultat(s) correspondant aux filtres
              </p>
            </div>

            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              <Filter size={16} />
              Réinitialiser les filtres
            </button>
          </div>

          {/* RECHERCHE */}

          <div className="mb-4">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-3.5 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher par matricule, nom, postnom ou prénom..."
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
              />
            </div>
          </div>

          {/* FILTRES PÉDAGOGIQUES */}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

            <select
              value={selectedCycle}
              onChange={(e) => handleCycleChange(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-sky-500"
            >
              <option value="">Tous les cycles</option>
              {cycles.map((cycle) => (
                <option key={cycle} value={cycle}>
                  {cycle}
                </option>
              ))}
            </select>

            {selectedCycleIsSecondary && (
              <select
                value={selectedSubCycle}
                onChange={(e) => handleSubCycleChange(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-sky-500"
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
            )}

            {showHumanitiesFields && (
              <>
                <select
                  value={selectedSection}
                  onChange={(e) => handleSectionChange(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-sky-500"
                >
                  <option value="">Toutes les sections</option>
                  {sections.map((section) => (
                    <option key={section} value={section}>
                      {section}
                    </option>
                  ))}
                </select>

                <select
                  value={selectedOption}
                  onChange={(e) => handleOptionChange(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-sky-500"
                  disabled={!selectedSection}
                >
                  <option value="">Toutes les options</option>
                  {options.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </>
            )}

            <select
              value={selectedGroup}
              onChange={(e) => setSelectedGroup(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-sky-500"
            >
              <option value="">Tous les groupes pédagogiques</option>
              {groups.map((group) => (
                <option key={group} value={group}>
                  {group}
                </option>
              ))}
            </select>

            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-sky-500"
            >
              <option value="">Toutes les années scolaires</option>
              {years.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>

          </div>
        </div>

        {/* ERREUR */}

        {registersError && (
          <div className="m-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {registersError}
          </div>
        )}

        {/* TABLEAU */}

        <div className="overflow-x-auto">

          <table className="w-full min-w-[1000px]">

            <thead>
              <tr className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                <th className="px-5 py-4">Matricule</th>
                <th className="px-5 py-4">Élève</th>
                <th className="px-5 py-4">Groupe pédagogique</th>
                <th className="px-5 py-4">Cycle</th>
                <th className="px-5 py-4">Année scolaire</th>
                <th className="px-5 py-4">Montant restant</th>
                <th className="px-5 py-4">Statut</th>
                <th className="px-5 py-4 text-center">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">

              {registersLoading ? (
                <tr>
                  <td colSpan="8" className="px-5 py-12 text-center text-slate-500">
                    Chargement des inscriptions...
                  </td>
                </tr>
              ) : currentStudents.length === 0 ? (
                <tr>
                  <td colSpan="8" className="px-5 py-12 text-center">
                    <div className="flex flex-col items-center gap-2 text-slate-400">
                      <Users size={32} />
                      <p className="font-medium text-slate-600">
                        Aucun élève en attente de paiement
                      </p>
                      <p className="text-sm">
                        Modifiez vos filtres ou réinitialisez la recherche.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                currentStudents.map((student) => {
                  const status = getPaymentStatus(student);
                  const group = student?.classGroupId || {};

                  return (
                    <tr
                      key={student?._id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="whitespace-nowrap px-5 py-4 text-sm font-semibold text-slate-700">
                        {student?.studentId?.matricule || "—"}
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-800">
                          {getStudentName(student) || "Nom indisponible"}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        <p className="font-medium text-slate-700">
                          {group?.name || "—"}
                        </p>
                        <p className="text-xs text-slate-400">
                          {getObjectName(group?.classroomId)}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        {getObjectName(group?.cycleId) || "—"}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">
                        {getObjectName(student?.yearId) || "—"}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-sm font-bold text-red-600">
                        {formatMoney(getOutstandingAmount(student))}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold ${status.className}`}
                        >
                          {status.label}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-center">
                        <button
                          type="button"
                          onClick={() => openPaymentModal(student)}
                          className="rounded-lg bg-sky-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-900"
                        >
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

        <div className="flex flex-col justify-between gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center">

          <p className="text-sm text-slate-500">
            Affichage de{" "}
            {filteredStudents.length === 0
              ? 0
              : (currentPage - 1) * ITEMS_PER_PAGE + 1}
            {" "}à{" "}
            {Math.min(
              currentPage * ITEMS_PER_PAGE,
              filteredStudents.length
            )}
            {" "}sur {filteredStudents.length} élèves
          </p>

          <div className="flex items-center gap-2">

            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={18} />
            </button>

            <span className="px-3 text-sm font-medium text-slate-600">
              Page {currentPage} / {totalPages}
            </span>

            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() =>
                setCurrentPage((page) => Math.min(totalPages, page + 1))
              }
              className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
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
