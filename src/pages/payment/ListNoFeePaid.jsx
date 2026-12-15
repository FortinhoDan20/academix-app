
import React, { useEffect, useMemo, useState } from "react";
import moment from "moment";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import {
  AlertCircle,
  Search,
  User,
  CreditCard,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import PaymentModal from "./PaymentModal";
import { useDispatch, useSelector } from "react-redux";

import {
  allRegistersNofeePaid,
  getAllRegisters,
  selectRegistersNoFeePaid,
} from "../../features/register/registerSlice";

import {
  getAllPayment,
  selectPaymentList,
} from "../../features/payment/paymentSlice";

const ListNoFeePaid = () => {
  const [search, setSearch] = useState("");
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedYear, setSelectedYear] = useState("");
  const [selectedCycle, setSelectedCycle] = useState("");
  const [openModal, setOpenModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [exportingPDF, setExportingPDF] = useState(false);

  const dispatch = useDispatch();

  // Date du jour
  const today = new Date().toLocaleDateString("fr-FR");

  // Inscriptions dont les frais ne sont pas payés
  const registersNoFeePaid = useSelector(selectRegistersNoFeePaid);

  // Toutes les inscriptions
  const allRegisters = useSelector(
    (state) => state.register.registers
  );

  const loading = useSelector((state) => state.register.loading);
  const error = useSelector((state) => state.register.error);

  // Tous les paiements enregistrés dans l'établissement
  const paymentList = useSelector(selectPaymentList);

  // Sécurisation des données
  const registers = Array.isArray(registersNoFeePaid)
    ? registersNoFeePaid
    : [];

  const allRegistrations = Array.isArray(allRegisters)
    ? allRegisters
    : [];

  // Récupération des informations de classe
  const getClassName = (registration) =>
    registration?.classGroupId?.classroomId?.name || "—";

  const getCycleName = (registration) =>
    registration?.classGroupId?.cycleId?.name || "—";

  const getYearName = (registration) =>
    registration?.yearId?.year || "—";

  // Liste des classes
  const classes = [
    ...new Set(
      registers
        .map((registration) => getClassName(registration))
        .filter((name) => name !== "—")
    ),
  ];

  // Liste des années scolaires
  const years = [
    ...new Set(
      registers
        .map((registration) => getYearName(registration))
        .filter((year) => year !== "—")
    ),
  ];

  // Liste des cycles
  const cycles = [
    ...new Set(
      registers
        .map((registration) => getCycleName(registration))
        .filter((cycle) => cycle !== "—")
    ),
  ];

  // Filtrage des inscriptions impayées
  const filteredStudents = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return registers.filter((registration) => {
      const student = registration?.studentId;

      const fullName = [
        student?.nom,
        student?.postnom,
        student?.prenom,
        student?.matricule,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchSearch = fullName.includes(searchValue);

      const matchClass =
        !selectedClass ||
        getClassName(registration) === selectedClass;

      const matchYear =
        !selectedYear ||
        String(getYearName(registration)) === selectedYear;

      const matchCycle =
        !selectedCycle ||
        getCycleName(registration) === selectedCycle;

      return (
        matchSearch &&
        matchClass &&
        matchYear &&
        matchCycle
      );
    });
  }, [
    registers,
    search,
    selectedClass,
    selectedYear,
    selectedCycle,
  ]);

  // Réinitialiser la pagination lorsque les filtres changent
  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedClass, selectedYear, selectedCycle]);

  const itemsPerPage = 5;

  // Nombre d'inscriptions en attente de paiement
  const waitingCount = registers.length;

  // Nombre de toutes les inscriptions enregistrées aujourd'hui.
  // On teste les deux dates séparément : si registerDate est invalide,
  // createdAt peut tout de même permettre de compter l'inscription.
  // Nombre de paiements réellement enregistrés aujourd'hui.
  // Le backend expose la date du paiement dans "date" et "createdAt".
  const payments = Array.isArray(paymentList) ? paymentList : [];

  const todayCount = payments.filter((payment) => {
    const paymentDate = payment?.date || payment?.createdAt;

    return (
      paymentDate &&
      moment(paymentDate).isValid() &&
      moment(paymentDate).isSame(moment(), "day")
    );
  }).length;

  // Nombre de résultats après filtrage
  const filteredCount = filteredStudents.length;

  // Montant total à encaisser
  const totalAmountExpected = filteredStudents.reduce(
    (total, registration) =>
      total + Number(registration?.fraisInscription || 0),
    0
  );

  // Pagination
  const totalPages = Math.ceil(filteredCount / itemsPerPage);

  const safeCurrentPage = Math.min(
    currentPage,
    Math.max(totalPages, 1)
  );

  const startIndex = (safeCurrentPage - 1) * itemsPerPage;

  const currentStudents = filteredStudents.slice(
    startIndex,
    startIndex + itemsPerPage
  );

  // Chargement des deux listes
  useEffect(() => {
    dispatch(allRegistersNofeePaid());
    dispatch(getAllRegisters());
    dispatch(getAllPayment());
  }, [dispatch]);

  // Vérification des filtres actifs
  const hasFilters = Boolean(
    search || selectedClass || selectedYear || selectedCycle
  );

  // Réinitialisation des filtres
  const resetFilters = () => {
    setSearch("");
    setSelectedClass("");
    setSelectedYear("");
    setSelectedCycle("");
  };

  // Export PDF des inscriptions impayées après application des filtres.
  const handleExportPDF = () => {
    try {
      setExportingPDF(true);

      const doc = new jsPDF("l", "mm", "a4");
      const exportDate = new Date().toLocaleDateString("fr-FR");

      doc.setFontSize(16);
      doc.text("RAPPORT DES FRAIS D'INSCRIPTION IMPAYÉS", 148, 16, {
        align: "center",
      });

      doc.setFontSize(9);
      doc.text(`Date d'édition : ${exportDate}`, 14, 25);
      doc.text(`Nombre d'inscriptions : ${filteredStudents.length}`, 14, 31);

      const activeFilters = [
        search ? `Recherche : ${search}` : "",
        selectedCycle ? `Cycle : ${selectedCycle}` : "",
        selectedClass ? `Classe : ${selectedClass}` : "",
        selectedYear ? `Année scolaire : ${selectedYear}` : "",
      ].filter(Boolean);

      if (activeFilters.length) {
        doc.text(`Filtres : ${activeFilters.join(" | ")}`, 14, 37);
      }

      const body = filteredStudents.map((registration, index) => {
        const student = registration?.studentId || {};
        const studentName = [
          student?.nom,
          student?.postnom,
          student?.prenom,
        ].filter(Boolean).join(" ");

        const registrationDate =
          registration?.registerDate || registration?.createdAt;

        return [
          index + 1,
          studentName || "Nom non disponible",
          student?.matricule || "—",
          getClassName(registration),
          getCycleName(registration),
          getYearName(registration),
          registrationDate && moment(registrationDate).isValid()
            ? moment(registrationDate).format("DD/MM/YYYY")
            : "—",
          `${Number(registration?.fraisInscription || 0).toLocaleString("fr-FR")} $`,
          "Impayé",
        ];
      });

      autoTable(doc, {
        startY: activeFilters.length ? 44 : 36,
        head: [[
          "N°",
          "Élève",
          "Matricule",
          "Classe",
          "Cycle",
          "Année scolaire",
          "Date d'inscription",
          "Frais attendus",
          "Statut",
        ]],
        body,
        theme: "grid",
        styles: {
          fontSize: 8,
          cellPadding: 2.5,
          valign: "middle",
        },
        headStyles: {
          fillColor: [49, 46, 129],
          textColor: 255,
          halign: "center",
          fontStyle: "bold",
        },
        columnStyles: {
          0: { halign: "center", cellWidth: 10 },
          2: { halign: "center" },
          5: { halign: "center" },
          6: { halign: "center" },
          7: { halign: "right" },
          8: { halign: "center" },
        },
      });

      const totalExpected = filteredStudents.reduce(
        (total, registration) =>
          total + Number(registration?.fraisInscription || 0),
        0
      );

      const finalY = doc.lastAutoTable?.finalY || 45;
      doc.setFontSize(10);
      doc.setFont("helvetica", "bold");
      doc.text(
        `TOTAL DES FRAIS À ENCAISSER : ${totalExpected.toLocaleString("fr-FR")} $`,
        14,
        finalY + 10
      );

      doc.save("rapport-frais-inscription-impayes.pdf");
    } catch (exportError) {
      console.error("Erreur lors de la génération du PDF :", exportError);
    } finally {
      setExportingPDF(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-sky-50 to-cyan-50 px-4 py-6 md:px-7">
      <PaymentModal
        open={openModal}
        student={selectedStudent}
        onClose={() => setOpenModal(false)}
      />

      <div className="mx-auto max-w-[1500px] space-y-6">

        {/* EN-TÊTE */}
        <header className="relative flex flex-col gap-4 overflow-hidden rounded-2xl border border-indigo-100 bg-gradient-to-r from-indigo-700 via-blue-700 to-cyan-600 p-5 text-white shadow-lg shadow-blue-900/10 md:flex-row md:items-center md:justify-between md:p-7">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-bold tracking-wider text-cyan-100">
              <span className="h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_0_4px_rgba(103,232,249,0.18)]" />
              GESTION DE LA CAISSE
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-white md:text-3xl">
              Frais d'inscription impayés
            </h1>

            <p className="mt-2 max-w-2xl text-sm text-blue-100">
              Identifiez les inscriptions en attente et procédez à leur encaissement.
            </p>
          </div>

          <div className="rounded-xl border border-white/20 bg-white/15 px-4 py-3 shadow-inner backdrop-blur-sm md:min-w-44">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-100">
              Date du jour
            </p>
            <p className="mt-1 text-lg font-bold text-white">
              {today}
            </p>
          </div>
        </header>

        {/* CARTES STATISTIQUES */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

          {/* INSCRIPTIONS EN ATTENTE */}
          <div className="rounded-2xl border border-orange-200 bg-gradient-to-br from-white via-orange-50 to-rose-100 p-5 shadow-md shadow-orange-900/5 transition hover:-translate-y-0.5 hover:shadow-lg">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  En attente de paiement
                </p>

                <p className="mt-3 text-3xl font-bold tabular-nums text-slate-900">
                  {waitingCount}
                </p>

                <p className="mt-1 text-xs font-medium text-orange-700">
                  Inscriptions non encaissées
                </p>
              </div>

              <div className="rounded-xl bg-gradient-to-br from-orange-500 to-rose-500 p-3 text-white shadow-md shadow-rose-500/20">
                <AlertCircle size={23} />
              </div>
            </div>
          </div>

          {/* INSCRIPTIONS DU JOUR */}
          <div className="rounded-2xl border border-cyan-200 bg-gradient-to-br from-white via-sky-50 to-cyan-100 p-5 shadow-md shadow-cyan-900/5 transition hover:-translate-y-0.5 hover:shadow-lg">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Paiements aujourd'hui
                </p>

                <p className="mt-3 text-3xl font-bold tabular-nums text-slate-900">
                  {todayCount}
                </p>

                <p className="mt-1 text-xs font-medium text-cyan-800">
                  Encaissés ce jour
                </p>
              </div>

              <div className="rounded-xl bg-gradient-to-br from-sky-500 to-cyan-500 p-3 text-white shadow-md shadow-cyan-500/20">
                <User size={23} />
              </div>
            </div>
          </div>

          {/* MONTANT À ENCAISSER */}
          <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-white via-emerald-50 to-teal-100 p-5 shadow-md shadow-emerald-900/5 transition hover:-translate-y-0.5 hover:shadow-lg sm:col-span-2 xl:col-span-1">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Montant à encaisser
                </p>

                <p className="mt-3 text-3xl font-bold tabular-nums text-emerald-700">
                  {totalAmountExpected.toLocaleString("fr-FR")} $
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Selon les résultats affichés après filtrage
                </p>
              </div>

              <div className="rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 p-3 text-white shadow-md shadow-emerald-500/20">
                <CreditCard size={23} />
              </div>
            </div>
          </div>
        </section>

        {/* TABLEAU DES INSCRIPTIONS IMPAYÉES */}
        <section className="overflow-hidden rounded-2xl border border-indigo-100 bg-white shadow-lg shadow-indigo-900/5">

          {/* RECHERCHE ET FILTRES */}
          <div className="border-b border-indigo-100 bg-gradient-to-r from-white via-indigo-50/70 to-sky-50 p-5 md:p-6">
            <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-lg font-bold text-indigo-950">
                  Inscriptions à régulariser
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Recherchez un élève ou filtrez la liste selon sa classe, son cycle et son année.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-medium text-slate-600">
                  {filteredCount} résultat{filteredCount > 1 ? "s" : ""}
                </p>
                <button
                  type="button"
                  onClick={handleExportPDF}
                  disabled={exportingPDF || filteredStudents.length === 0}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {exportingPDF ? "Génération..." : "Exporter le rapport PDF"}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">

              {/* RECHERCHE */}
              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Nom, prénom ou matricule..."
                  aria-label="Rechercher un élève"
                  className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-sky-500 focus:ring-4 focus:ring-sky-100"
                />
              </div>

              {/* CYCLE */}
              <select
                value={selectedCycle}
                onChange={(e) => setSelectedCycle(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-100"
              >
                <option value="">Tous les cycles</option>

                {cycles.map((cycle) => (
                  <option key={cycle} value={cycle}>
                    {cycle}
                  </option>
                ))}
              </select>

              {/* CLASSE */}
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-100"
              >
                <option value="">Toutes les classes</option>

                {classes.map((classe) => (
                  <option key={classe} value={classe}>
                    {classe}
                  </option>
                ))}
              </select>

              {/* ANNÉE SCOLAIRE */}
              <div className="flex gap-2">
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                  className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none focus:border-sky-500 focus:ring-4 focus:ring-sky-100"
                >
                  <option value="">Toutes les années</option>

                  {years.map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={resetFilters}
                  disabled={!hasFilters}
                  className="rounded-xl border border-slate-200 px-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  title="Réinitialiser les filtres"
                >
                  Effacer
                </button>
              </div>
            </div>
          </div>

          {/* TABLEAU */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left">

              <thead className="bg-gradient-to-r from-indigo-100 via-sky-100 to-cyan-100 text-xs uppercase tracking-wide text-indigo-800">
                <tr>
                  <th className="px-5 py-4 font-semibold">Élève</th>
                  <th className="px-5 py-4 font-semibold">Classe</th>
                  <th className="px-5 py-4 font-semibold">Cycle</th>
                  <th className="px-5 py-4 font-semibold">Année scolaire</th>
                  <th className="px-5 py-4 font-semibold">Date d'inscription</th>
                  <th className="px-5 py-4 font-semibold">Frais attendus</th>
                  <th className="px-5 py-4 text-center font-semibold">Statut</th>
                  <th className="px-5 py-4 text-right font-semibold">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">

                {loading ? (
                  <tr>
                    <td colSpan={8} className="px-5 py-14 text-center text-sm text-slate-500">
                      <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-2 border-slate-200 border-t-sky-700" />
                      Chargement des inscriptions...
                    </td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td colSpan={8} className="px-5 py-14 text-center text-sm text-rose-600">
                      {error}
                    </td>
                  </tr>
                ) : currentStudents.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-5 py-14 text-center">
                      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                        <Search size={22} />
                      </div>

                      <p className="font-semibold text-slate-700">
                        Aucune inscription trouvée
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        {hasFilters
                          ? "Essayez de modifier vos critères de recherche."
                          : "Aucun frais d'inscription en attente pour le moment."}
                      </p>

                      {hasFilters && (
                        <button
                          type="button"
                          onClick={resetFilters}
                          className="mt-3 text-sm font-semibold text-sky-700 hover:text-sky-900"
                        >
                          Effacer les filtres
                        </button>
                      )}
                    </td>
                  </tr>
                ) : (
                  currentStudents.map((registration) => {
                    const student = registration?.studentId;

                    const studentName = [
                      student?.nom,
                      student?.postnom,
                      student?.prenom,
                    ]
                      .filter(Boolean)
                      .join(" ");

                    const registrationDate =
                      registration?.registerDate ||
                      registration?.createdAt;

                    return (
                      <tr
                        key={registration._id}
                        className="transition hover:bg-gradient-to-r hover:from-indigo-50/80 hover:to-cyan-50/80"
                      >
                        {/* ÉLÈVE */}
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-cyan-500 text-sm font-bold text-white shadow-sm">
                              {(student?.nom || "E").charAt(0).toUpperCase()}
                            </div>

                            <div>
                              <p className="font-semibold text-slate-800">
                                {studentName || "Nom non disponible"}
                              </p>

                              <p className="mt-0.5 text-xs text-slate-500">
                                Matricule : {student?.matricule || "—"}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* CLASSE */}
                        <td className="px-5 py-4 text-sm text-slate-700">
                          {getClassName(registration)}
                        </td>

                        {/* CYCLE */}
                        <td className="px-5 py-4 text-sm text-slate-700">
                          {getCycleName(registration)}
                        </td>

                        {/* ANNÉE */}
                        <td className="px-5 py-4 text-sm text-slate-700">
                          {getYearName(registration)}
                        </td>

                        {/* DATE */}
                        <td className="px-5 py-4 text-sm text-slate-600">
                          {registrationDate &&
                          moment(registrationDate).isValid()
                            ? moment(registrationDate).format("DD/MM/YYYY HH:mm")
                            : "—"}
                        </td>

                        {/* FRAIS */}
                        <td className="px-5 py-4 text-sm font-semibold tabular-nums text-slate-800">
                          {Number(
                            registration?.fraisInscription || 0
                          ).toLocaleString("fr-FR")} $
                        </td>

                        {/* STATUT */}
                        <td className="px-5 py-4 text-center">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-gradient-to-r from-orange-100 to-rose-100 px-3 py-1.5 text-xs font-bold text-rose-700">
                            <span className="h-1.5 w-1.5 rounded-full bg-rose-500 shadow-[0_0_0_3px_rgba(244,63,94,0.12)]" />
                            Impayé
                          </span>
                        </td>

                        {/* ACTION */}
                        <td className="px-5 py-4 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedStudent(registration);
                              setOpenModal(true);
                            }}
                            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-600 px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-blue-600/20 transition hover:-translate-y-0.5 hover:from-indigo-700 hover:to-cyan-700 hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-cyan-100"
                          >
                            <CreditCard size={16} />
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
          <footer className="flex flex-col gap-3 border-t border-indigo-100 bg-gradient-to-r from-slate-50 to-indigo-50/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-500">
              {filteredCount === 0
                ? "Aucun résultat"
                : `Affichage de ${startIndex + 1} à ${Math.min(
                    startIndex + itemsPerPage,
                    filteredCount
                  )} sur ${filteredCount} inscription(s)`}
            </p>

            <div className="flex items-center gap-2">
              <span className="mr-2 text-sm text-slate-500">
                Page {safeCurrentPage} / {Math.max(totalPages, 1)}
              </span>

              <button
                type="button"
                disabled={safeCurrentPage <= 1 || loading}
                onClick={() => setCurrentPage((p) => p - 1)}
                className="rounded-lg border border-indigo-200 bg-white p-2 text-indigo-700 shadow-sm transition hover:border-indigo-400 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Page précédente"
              >
                <ChevronLeft size={18} />
              </button>

              <button
                type="button"
                disabled={safeCurrentPage >= totalPages || loading}
                onClick={() => setCurrentPage((p) => p + 1)}
                className="rounded-lg border border-indigo-200 bg-white p-2 text-indigo-700 shadow-sm transition hover:border-indigo-400 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Page suivante"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </footer>
        </section>
      </div>
    </div>
  );
};

export default ListNoFeePaid;