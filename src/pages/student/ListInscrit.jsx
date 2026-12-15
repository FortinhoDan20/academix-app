import React, { useEffect, useMemo, useState } from "react";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import { motion } from "framer-motion";
import {
  Download,
  Search,
  RotateCcw,
  Eye,
  Edit,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Pencil,
  MoreHorizontal,
  PauseCircle,
  XCircle,
} from "lucide-react";
import { useDispatch } from "react-redux";
import {
  getAllRegisters,
  getRegisterById,
  updateRegistration,
  suspendRegistration,
  reactivateRegistration,
  cancelRegistration,
} from "../../features/register/registerSlice";
import { useSelector } from "react-redux";
import { getAllCycle } from "../../features/cycle/cycleSlice";
import { getAllSection } from "../../features/section/sectionSlice";
import { getAllYears } from "../../features/year/yearSlice";
import { getAllOptions } from "../../features/option/optionSlice";
import {
  getStudentPaymentHistory,
  clearStudentPaymentHistory,
  selectStudentPaymentHistory,
} from "../../features/payment/paymentSlice";
import { GraduationCap, BookOpen } from "lucide-react";
import { User } from "lucide-react";
import { Users } from "lucide-react";

export default function ListInscrit() {
  const dispatch = useDispatch();

  const { registers = [], loading } = useSelector((state) => state.register);

  const { cycles = [] } = useSelector((state) => state.cycle);
  const { sections = [] } = useSelector((state) => state.section);
  const { allYears = [] } = useSelector((state) => state.year);
  const { options = [] } = useSelector((state) => state.option);
  const paymentHistory = useSelector(selectStudentPaymentHistory);

  const [filters, setFilters] = useState({
    search: "",
    cycle: "",
    subCycle: "",
    section: "",
    option: "",
    classGroup: "",
    year: "",
    status: "",
  });

  const [page, setPage] = useState(1);
  const perPage = 5;

  // Gestion des modales d'actions sur une inscription
  const [activeModal, setActiveModal] = useState(null);
  const [modalRegistration, setModalRegistration] = useState(null);
  const [editClassGroupId, setEditClassGroupId] = useState("");
  const [actionReason, setActionReason] = useState("");
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  /* ================= FILTER CASCADE ================= */

// Register pointe vers ClassGroup : les informations pédagogiques sont donc
// lues à travers classGroupId. Les accès directs restent en fallback.
const getClassGroup = (registration) =>
  registration?.classGroupId || registration?.classGroup || {};

const getId = (value) =>
  typeof value === "string" ? value : value?._id || "";

const getGroupCycleId = (registration) =>
  getId(getClassGroup(registration)?.cycleId) ||
  getId(registration?.cycleId);

const getGroupSubCycle = (registration) =>
  getClassGroup(registration)?.subCycle ||
  getClassGroup(registration)?.stage ||
  registration?.subCycle ||
  registration?.stage ||
  "";

const getGroupSectionId = (registration) =>
  getId(getClassGroup(registration)?.sectionId) ||
  getId(registration?.sectionId);

const getGroupOptionId = (registration) =>
  getId(getClassGroup(registration)?.optionId) ||
  getId(registration?.optionId);

const getGroupId = (registration) =>
  getId(getClassGroup(registration)?._id) ||
  getId(registration?.classGroupId) ||
  getId(registration?.classGroup?._id);

const selectedCycle = cycles.find((cycle) => cycle?._id === filters.cycle);
const isSecondaryCycle =
  selectedCycle?.name?.toLowerCase().includes("second") ||
  selectedCycle?.type?.toLowerCase().includes("second");

const isHumanities = filters.subCycle === "HUMANITIES";
const showSectionAndOption = isSecondaryCycle && isHumanities;

const subCycleOptions = [
  { _id: "ORIENTATION", name: "Orientation" },
  { _id: "HUMANITIES", name: "Humanités" },
];

const filteredSections = useMemo(() => {
  if (!showSectionAndOption) return [];
  return sections.filter((section) => getId(section?.cycleId) === filters.cycle);
}, [sections, filters.cycle, showSectionAndOption]);

const filteredOptions = useMemo(() => {
  if (!showSectionAndOption || !filters.section) return [];
  return options.filter((option) => getId(option?.sectionId) === filters.section);
}, [options, filters.section, showSectionAndOption]);

// Les groupes pédagogiques sont les ClassGroup associés aux inscriptions,
// et non les salles physiques (Classroom).
const filteredClassGroups = useMemo(() => {
  const uniqueGroups = new Map();

  (registers || []).forEach((registration) => {
    const group = getClassGroup(registration);
    const groupId = getGroupId(registration);
    if (!groupId || !group?._id) return;

    const matchesYear = !filters.year || getId(registration?.yearId) === filters.year;
    const matchesCycle = !filters.cycle || getGroupCycleId(registration) === filters.cycle;
    const matchesSubCycle =
      !filters.subCycle || getGroupSubCycle(registration) === filters.subCycle;
    const matchesSection =
      !filters.section || getGroupSectionId(registration) === filters.section;
    const matchesOption =
      !filters.option || getGroupOptionId(registration) === filters.option;

    if (
      matchesYear &&
      matchesCycle &&
      matchesSubCycle &&
      matchesSection &&
      matchesOption
    ) {
      uniqueGroups.set(groupId, group);
    }
  });

  return [...uniqueGroups.values()];
}, [registers, filters.year, filters.cycle, filters.subCycle, filters.section, filters.option]);

  const filtered = useMemo(() => {
    const searchValue = filters.search
      .trim()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();

    const safeRegisters = registers ?? [];

    return safeRegisters.filter((item) => {
      const fullname = [
        item?.studentId?.matricule,
        item?.studentId?.nom,
        item?.studentId?.postnom,
        item?.studentId?.prenom,
      ]
        .filter(Boolean)
        .join(" ")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();

      const matchSearch = !searchValue || fullname.includes(searchValue);

      const matchCycle =
        !filters.cycle || getGroupCycleId(item) === filters.cycle;

      const matchSubCycle =
        !filters.subCycle || getGroupSubCycle(item) === filters.subCycle;

      const matchSection =
        !filters.section || getGroupSectionId(item) === filters.section;

      const matchOption =
        !filters.option || getGroupOptionId(item) === filters.option;

      const matchClassGroup =
        !filters.classGroup || getGroupId(item) === filters.classGroup;

      const matchYear =
        !filters.year || getId(item?.yearId) === filters.year;

      const itemStatus = String(
        item?.registerStatus ||
          item?.status ||
          item?.registrationStatus ||
          "ACTIVE"
      ).toLowerCase();

      const matchStatus =
        !filters.status || itemStatus === filters.status;

      return (
        matchSearch &&
        matchCycle &&
        matchSubCycle &&
        matchSection &&
        matchOption &&
        matchClassGroup &&
        matchYear &&
        matchStatus
      );
    });
  }, [registers, filters]);

  /* ================= PAGINATION ================= */
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));

  const paginated = useMemo(() => {
    const start = (page - 1) * perPage;
    return filtered.slice(start, start + perPage);
  }, [filtered, page]);

  /*==================FILTER STATS ===================*/

  const filteredStats = useMemo(() => {
    const normalize = (value) =>
      String(value ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();

    const classified = (filtered || []).map((registration) => {
      const group = getClassGroup(registration);

      // Le cycle peut être un objet populated ou un simple ID
      const cycleValue =
        group?.cycleId ?? registration?.cycleId;

      const cycleId = getId(cycleValue);

      // Si le cycle n'est pas populated, on le retrouve
      // dans la liste des cycles chargés depuis Redux
      const cycle =
        typeof cycleValue === "object" && cycleValue?.name
          ? cycleValue
          : cycles.find((item) => item?._id === cycleId);

      const cycleLabel = normalize(
        `${cycle?.name || ""} ${cycle?.type || ""}`
      );

      const subCycle = normalize(
        getGroupSubCycle(registration)
      );

      const isMaternelle =
        cycleLabel.includes("maternelle") ||
        cycleLabel.includes("kindergarten");

      const isPrimaire =
        cycleLabel.includes("primaire") ||
        cycleLabel.includes("primary");

      const isSecondaire =
        cycleLabel.includes("secondaire") ||
        cycleLabel.includes("secondary");

      const isOrientation =
        subCycle.includes("orientation");

      const isHumanities =
        subCycle.includes("humanit") ||
        subCycle.includes("humanities");

      return {
        sexe: normalize(registration?.studentId?.sexe),
        maternelle: isMaternelle,
        primaire: isPrimaire,
        orientation: isSecondaire && isOrientation,
        humanites: isSecondaire && isHumanities,
      };
    });

    return {
      total: classified.length,

      garcons: classified.filter(
        (item) => item.sexe === "m"
      ).length,

      filles: classified.filter(
        (item) => item.sexe === "f"
      ).length,

      maternelle: classified.filter(
        (item) => item.maternelle
      ).length,

      primaire: classified.filter(
        (item) => item.primaire
      ).length,

      orientation: classified.filter(
        (item) => item.orientation
      ).length,

      humanites: classified.filter(
        (item) => item.humanites
      ).length,
    };
  }, [filtered, cycles]);


  useEffect(() => {
    setPage(1);
  }, [filters]);

  useEffect(() => {
    dispatch(getAllRegisters());
    dispatch(getAllCycle());
    dispatch(getAllSection());
    dispatch(getAllYears());
    dispatch(getAllOptions());
  }, [dispatch]);

  const Stat = ({ label, value, icon: Icon, color, subtitle }) => {
    return (
      <div className="relative min-w-0 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 sm:p-3.5 shadow-sm hover:shadow-md transition-all duration-300">
        <div className={`absolute inset-y-0 left-0 w-1 ${color}`} />
        <div className="flex min-w-0 items-center justify-between gap-2 pl-1">
          <div className="min-w-0 flex-1">
            <p className="text-xs sm:text-sm font-semibold leading-tight text-slate-500 dark:text-slate-400 truncate">
              {label}
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-800 dark:text-white tabular-nums">
              {value}
            </h2>
            <p className="mt-1 text-[10px] sm:text-xs leading-tight text-slate-400 dark:text-slate-500 line-clamp-2">
              {subtitle}
            </p>
          </div>
          <div className={`h-9 w-9 sm:h-10 sm:w-10 shrink-0 rounded-lg ${color} bg-opacity-10 text-slate-600 dark:text-slate-300 flex items-center justify-center`}>
            <Icon size={19} />
          </div>
        </div>
      </div>
    );
  };

  const resetFilters = () => {
    setFilters({
      search: "",
      cycle: "",
      subCycle: "",
      section: "",
      option: "",
      classGroup: "",
      year: "",
      status: "",
    });

    setPage(1);
  };

  const handleCycleChange = (value) => {
    setFilters((prev) => ({
      ...prev,
      cycle: value,
      subCycle: "",
      section: "",
      option: "",
      classGroup: "",
    }));
  };

  const handleSubCycleChange = (value) => {
    setFilters((prev) => ({
      ...prev,
      subCycle: value,
      section: "",
      option: "",
      classGroup: "",
    }));
  };

  const handleSectionChange = (value) => {
    setFilters((prev) => ({
      ...prev,
      section: value,
      option: "",
      classGroup: "",
    }));
  };

  const handleOptionChange = (value) => {
    setFilters((prev) => ({
      ...prev,
      option: value,
      classGroup: "",
    }));
  };

  const FilterSelect = ({
    label,
    value,
    options = [],
    onChange,
    optionLabel = "name",
    disabled = false,
  }) => {
    return (
      <select
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full h-11 px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-sm outline-none transition
        ${
          disabled
            ? "bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed"
            : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
        }`}
      >
        <option value="">{label}</option>

        {options.map((item) => (
          <option key={item._id} value={item._id}>
            {item[optionLabel]}
          </option>
        ))}
      </select>
    );
  };

  const getRegistrationStatus = (registration) => {
  const status = String(
    registration?.registerStatus ||
      registration?.status ||
      registration?.registrationStatus ||
      "ACTIVE"
  ).toLowerCase();

  const statusConfig = {
    active: {
      label: "Active",
      className:
        "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
    },
    suspended: {
      label: "Suspendue",
      className:
        "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
    },
    cancelled: {
      label: "Annulée",
      className:
        "bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400",
    },
    completed: {
      label: "Terminée",
      className:
        "bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300",
    },
  };

  return statusConfig[status] || statusConfig.active;
};

  const getCurrentStatus = (registration) =>
    String(
      registration?.registerStatus ||
        registration?.status ||
        registration?.registrationStatus ||
        "ACTIVE"
    ).toLowerCase();

  // Prépare une ligne homogène pour les exports Excel et PDF.
  const getExportRows = () =>
    filtered.map((registration, index) => {
      const student = registration?.studentId || {};
      const group = getClassGroup(registration);
      const status = getCurrentStatus(registration);
      const statusLabels = {
        active: "Active",
        suspended: "Suspendue",
        cancelled: "Annulée",
        completed: "Terminée",
      };

      return {
        Numero: index + 1,
        Matricule: student?.matricule || "—",
        Nom: student?.nom || "—",
        Postnom: student?.postnom || "—",
        Prenom: student?.prenom || "—",
        Sexe: student?.sexe === "M" ? "Masculin" : student?.sexe === "F" ? "Féminin" : "—",
        Cycle: group?.cycleId?.name || registration?.cycleId?.name || "—",
        Section: group?.sectionId?.name || registration?.sectionId?.name || "—",
        Option: group?.optionId?.name || registration?.optionId?.name || "—",
        Groupe: group?.name || "—",
        AnneeScolaire:
          registration?.yearId?.name ||
          registration?.yearId?.label ||
          registration?.yearId?.year ||
          "—",
        Statut: statusLabels[status] || status,
      };
    });

  const handleExportExcel = () => {
    const rows = getExportRows();
    const worksheet = XLSX.utils.json_to_sheet(rows);
    worksheet["!cols"] = [
      { wch: 8 }, { wch: 18 }, { wch: 20 }, { wch: 20 },
      { wch: 20 }, { wch: 14 }, { wch: 18 }, { wch: 20 },
      { wch: 20 }, { wch: 24 }, { wch: 18 }, { wch: 16 },
    ];
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Inscriptions");
    XLSX.writeFile(
      workbook,
      `liste_inscriptions_${new Date().toISOString().slice(0, 10)}.xlsx`
    );
  };

  const handleExportPDF = () => {
    const rows = getExportRows();
    const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
    const dateEdition = new Date().toLocaleDateString("fr-FR");

    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text("LISTE DES ELEVES INSCRITS", 14, 16);
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.text(`Date d'edition : ${dateEdition}`, 14, 23);
    doc.text(`Nombre d'inscriptions : ${rows.length}`, 14, 29);

    // Les libellés doivent correspondre aux valeurs visibles dans les sélecteurs.
    const selectedYear = allYears.find((item) => item?._id === filters.year);
    const selectedCycleForExport = cycles.find((item) => item?._id === filters.cycle);
    const selectedSection = sections.find((item) => item?._id === filters.section);
    const selectedOption = options.find((item) => item?._id === filters.option);
    const selectedGroup = filteredClassGroups.find((item) => item?._id === filters.classGroup);
    const subCycleLabel = subCycleOptions.find((item) => item._id === filters.subCycle)?.name;
    const statusLabels = {
      active: "Active",
      suspended: "Suspendue",
      cancelled: "Annulée",
      completed: "Terminée",
    };

    const activeFilters = [
      filters.search ? `Recherche : ${filters.search}` : null,
      filters.year
        ? `Année scolaire : ${selectedYear?.year || selectedYear?.name || selectedYear?.label || rows.find((row) => row.AnneeScolaire !== "—")?.AnneeScolaire || "Non renseignée"}`
        : null,
      filters.cycle ? `Cycle : ${selectedCycleForExport?.name || "Non renseigné"}` : null,
      filters.subCycle ? `Sous-cycle : ${subCycleLabel || filters.subCycle}` : null,
      filters.section ? `Section : ${selectedSection?.name || "Non renseignée"}` : null,
      filters.option ? `Option : ${selectedOption?.name || "Non renseignée"}` : null,
      filters.classGroup ? `Groupe pédagogique : ${selectedGroup?.name || rows.find((row) => row.Groupe !== "—")?.Groupe || "Non renseigné"}` : null,
      filters.status ? `Statut : ${statusLabels[filters.status] || filters.status}` : null,
    ].filter(Boolean);
    let tableStartY = 36;
    if (activeFilters.length) {
      const filterText = `Filtres : ${activeFilters.join(" | ")}`;
      const filterLines = doc.splitTextToSize(filterText, 265);
      doc.text(filterLines, 14, 35);
      tableStartY = 35 + filterLines.length * 4 + 4;
    }

    autoTable(doc, {
      startY: tableStartY,
      head: [["N°", "Matricule", "Nom", "Postnom", "Prenom", "Sexe", "Cycle", "Section", "Option", "Groupe", "Annee", "Statut"]],
      body: rows.map((row) => [
        row.Numero, row.Matricule, row.Nom, row.Postnom, row.Prenom,
        row.Sexe, row.Cycle, row.Section, row.Option, row.Groupe,
        row.AnneeScolaire, row.Statut,
      ]),
      styles: { fontSize: 7, cellPadding: 2, overflow: "linebreak" },
      headStyles: { fillColor: [30, 58, 138], textColor: 255 },
      alternateRowStyles: { fillColor: [245, 247, 250] },
      margin: { left: 10, right: 10 },
    });

    // Ouvre le PDF dans un nouvel onglet au lieu de le télécharger automatiquement.
    doc.output("dataurlnewwindow");
  };

  const closeModal = () => {
    setActiveModal(null);
    setModalRegistration(null);
    setEditClassGroupId("");
    setActionReason("");
    setModalError("");
    setModalLoading(false);
    dispatch(clearStudentPaymentHistory());
  };

  const handleViewDetails = async (registration) => {
    setModalRegistration(registration);
    setModalError("");
    setActiveModal("details");
    setModalLoading(true);

    dispatch(clearStudentPaymentHistory());

    try {
      const [details] = await Promise.all([
        dispatch(getRegisterById(registration._id)).unwrap(),
        dispatch(getStudentPaymentHistory(registration._id)).unwrap(),
      ]);
      setModalRegistration(details || registration);
    } catch (error) {
      setModalError(
        typeof error === "string"
          ? error
          : error?.message || "Impossible de charger les détails de cette inscription."
      );
    } finally {
      setModalLoading(false);
    }
  };

  const handleEditRegistration = (registration) => {
    if (getCurrentStatus(registration) === "suspended") {
      setModalError("Réactivez d'abord cette inscription avant de la modifier.");
      setModalRegistration(registration);
      setActiveModal("message");
      return;
    }

    setModalRegistration(registration);
    setEditClassGroupId(getGroupId(registration));
    setModalError("");
    setActiveModal("edit");
  };

  const handleSaveEdit = async (event) => {
    event.preventDefault();
    if (!modalRegistration?._id || !editClassGroupId) {
      setModalError("Veuillez sélectionner un groupe pédagogique.");
      return;
    }

    setModalLoading(true);
    setModalError("");

    try {
      await dispatch(
        updateRegistration({
          registrationId: modalRegistration._id,
          data: { classGroupId: editClassGroupId },
        })
      ).unwrap();

      await dispatch(getAllRegisters()).unwrap();
      setSuccessMessage("L'inscription a été modifiée avec succès.");
      closeModal();
    } catch (error) {
      setModalError(
        typeof error === "string"
          ? error
          : "La modification de l'inscription a échoué."
      );
    } finally {
      setModalLoading(false);
    }
  };

  const handleSuspendRegistration = (registration) => {
    setModalRegistration(registration);
    setActionReason("");
    setModalError("");
    setActiveModal("suspend");
  };

  const handleCancelRegistration = (registration) => {
    setModalRegistration(registration);
    setActionReason("");
    setModalError("");
    setActiveModal("cancel");
  };

  const handleReactivateRegistration = async (registration) => {
    setModalRegistration(registration);
    setModalError("");
    setModalLoading(true);
    setActiveModal("reactivate");

    try {
      await dispatch(reactivateRegistration(registration._id)).unwrap();
      await dispatch(getAllRegisters()).unwrap();
      setSuccessMessage("L'inscription a été réactivée avec succès.");
      closeModal();
    } catch (error) {
      setModalError(
        typeof error === "string"
          ? error
          : "La réactivation de l'inscription a échoué."
      );
    } finally {
      setModalLoading(false);
    }
  };

  const handleSubmitStatusAction = async (event) => {
    event.preventDefault();

    const reason = actionReason.trim();
    if (!reason) {
      setModalError("Le motif est obligatoire.");
      return;
    }

    if (!modalRegistration?._id) {
      setModalError("Inscription introuvable.");
      return;
    }

    setModalLoading(true);
    setModalError("");

    try {
      if (activeModal === "suspend") {
        await dispatch(
          suspendRegistration({
            registrationId: modalRegistration._id,
            reason,
          })
        ).unwrap();
        setSuccessMessage("L'inscription a été suspendue.");
      } else {
        await dispatch(
          cancelRegistration({
            registrationId: modalRegistration._id,
            reason,
          })
        ).unwrap();
        setSuccessMessage("L'inscription a été annulée.");
      }

      await dispatch(getAllRegisters()).unwrap();
      closeModal();
    } catch (error) {
      setModalError(
        typeof error === "string"
          ? error
          : "L'opération sur l'inscription a échoué."
      );
    } finally {
      setModalLoading(false);
    }
  };

  const modalStudentName = modalRegistration?.studentId
    ? [
        modalRegistration.studentId.nom,
        modalRegistration.studentId.postnom,
        modalRegistration.studentId.prenom,
      ].filter(Boolean).join(" ")
    : "Élève non renseigné";

  const modalGroup = getClassGroup(modalRegistration || {});
  const modalYear = modalRegistration?.yearId;

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-slate-100 via-slate-50 to-indigo-100/70 dark:from-slate-950 dark:via-gray-950 dark:to-indigo-950/30 p-4 sm:p-6 xl:p-8">
      {loading && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/70 dark:bg-black/60 backdrop-blur-sm">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{
              repeat: Infinity,
              duration: 0.8,
              ease: "linear",
            }}
            className="w-14 h-14 border-4 border-blue-300 border-t-blue-900 rounded-full"
          />
        </div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1 }}
        /* 🔥 W I D T H   U L T R A   L A R G E */
        className="max-w-[1600px] mx-auto bg-white/95 dark:bg-slate-900/95 rounded-3xl border border-white/70 dark:border-slate-800 shadow-xl shadow-slate-900/5 overflow-hidden"
      >
        {/* ================= HEADER ================= */}
        <div className="relative bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-900 rounded-2xl border border-slate-800 shadow-lg p-6 sm:p-8 mb-6 text-white overflow-hidden">
          <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6">
            {/* TITLE */}
            <div className="flex items-center gap-5">
              <div className="h-14 w-14 rounded-2xl bg-white/10 ring-1 ring-white/20 flex items-center justify-center shadow-inner">
                <GraduationCap size={30} className="text-white" />
              </div>

              <div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                  Gestion des élèves
                </h1>

                <p className="mt-2 max-w-2xl text-sm sm:text-base text-blue-100/80">
                  Consultation, recherche et gestion complète des inscriptions.
                </p>
              </div>
            </div>

            {/* ACTIONS */}
            <div className="flex flex-wrap gap-3">
              <button
                onClick={resetFilters}
                className="h-11 px-4 rounded-xl border border-white/20 bg-white/10 text-white flex items-center gap-2 hover:bg-white/15 hover:border-white/30 transition"
              >
                <RotateCcw size={17} />
                Réinitialiser
              </button>

              <button
                type="button"
                onClick={handleExportExcel}
                disabled={filtered.length === 0}
                title="Exporter toutes les inscriptions filtrées au format Excel"
                className="h-11 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed text-white flex items-center gap-2 shadow-sm transition"
              >
                <Download size={17} />
                Excel
              </button>

              <button
                type="button"
                onClick={handleExportPDF}
                disabled={filtered.length === 0}
                title="Exporter toutes les inscriptions filtrées au format PDF"
                className="h-11 px-4 rounded-xl bg-rose-500 hover:bg-rose-400 disabled:opacity-50 disabled:cursor-not-allowed text-white flex items-center gap-2 shadow-sm transition"
              >
                <Download size={17} />
                PDF
              </button>
            </div>
          </div>
        </div>

        {/* ================= STATS ================= */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-2 sm:gap-3 px-5 sm:px-8 pb-5">
          <Stat
            label="Total élèves"
            value={filteredStats.total}
            subtitle="Total des inscriptions"
            color="bg-blue-600"
            icon={GraduationCap}
          />

          <Stat
            label="Maternelle"
            value={filteredStats.maternelle}
            subtitle="Cycle maternel"
            color="bg-amber-500"
            icon={Users}
          />

          <Stat
            label="Primaire"
            value={filteredStats.primaire}
            subtitle="Cycle primaire"
            color="bg-indigo-600"
            icon={BookOpen}
          />

          <Stat
            label="Orientation"
            value={filteredStats.orientation}
            subtitle="Secondaire — 7e et 8e"
            color="bg-cyan-600"
            icon={GraduationCap}
          />

          <Stat
            label="Humanités"
            value={filteredStats.humanites}
            subtitle="Secondaire — 1re à 4e"
            color="bg-purple-600"
            icon={GraduationCap}
          />
        </div>

        {/* ================= FILTRES SCOLAIRES ================= */}
        <div className="mx-5 sm:mx-8 mb-6 bg-slate-50/80 dark:bg-slate-950/40 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-white">
                Filtrer les inscriptions
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Affinez la liste selon l'année et l'organisation pédagogique.
              </p>
            </div>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center justify-center gap-2 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-indigo-300 hover:text-indigo-600 transition"
            >
              <RotateCcw size={14} />
              Effacer les filtres
            </button>
          </div>

          {/* Niveau 1 : recherche, année, cycle */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                className="w-full h-11 pl-11 pr-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-700 dark:text-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition"
                placeholder="Nom, prénom ou matricule..."
                value={filters.search}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, search: e.target.value }))
                }
              />
            </div>

            <FilterSelect
              label="Année scolaire : toutes"
              value={filters.year}
              options={allYears}
              optionLabel="year"
              onChange={(value) =>
                setFilters((prev) => ({
                  ...prev,
                  year: value,
                  classGroup: "",
                }))
              }
            />

            <FilterSelect
              label="Cycle : tous"
              value={filters.cycle}
              options={cycles}
              onChange={handleCycleChange}
            />

            <FilterSelect
              label="Statut : tous"
              value={filters.status}
              options={[
                { _id: "active", name: "Active" },
                { _id: "suspended", name: "Suspendue" },
                { _id: "cancelled", name: "Annulée" },
                { _id: "completed", name: "Terminée" },
              ]}
              onChange={(value) =>
                setFilters((prev) => ({ ...prev, status: value }))
              }
            />
          </div>

          {/* Niveau 2 : sous-cycle, section, option */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            <FilterSelect
              label="Sous-cycle : tous"
              value={filters.subCycle}
              options={isSecondaryCycle ? subCycleOptions : []}
              onChange={handleSubCycleChange}
              disabled={!isSecondaryCycle}
            />

            <FilterSelect
              label="Section : toutes"
              value={filters.section}
              options={filteredSections}
              onChange={handleSectionChange}
              disabled={!showSectionAndOption}
            />

            <FilterSelect
              label="Option : toutes"
              value={filters.option}
              options={filteredOptions}
              onChange={handleOptionChange}
              disabled={!showSectionAndOption || !filters.section}
            />
          </div>

          {/* Niveau 3 : groupe pédagogique */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            <FilterSelect
              label="Groupe pédagogique : tous"
              value={filters.classGroup}
              options={filteredClassGroups}
              onChange={(value) =>
                setFilters((prev) => ({ ...prev, classGroup: value }))
              }
              disabled={!filters.cycle}
            />
            <div className="md:col-span-2 flex items-center rounded-xl border border-indigo-100 dark:border-indigo-900/50 bg-indigo-50/60 dark:bg-indigo-950/20 px-4 py-3">
              <p className="text-xs leading-5 text-indigo-700 dark:text-indigo-300">
                {showSectionAndOption
                  ? "En Humanités, sélectionnez d'abord la section, puis l'option pour affiner les groupes pédagogiques."
                  : isSecondaryCycle
                    ? "En Orientation, les filtres Section et Option sont désactivés."
                    : "Choisissez un cycle pour afficher les groupes pédagogiques correspondants."}
              </p>
            </div>
          </div>
        </div>

        {/* ================= TABLE (AIR + SPACE UX) ================= */}
        <div className="mx-5 sm:mx-8 mb-8 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 px-5 sm:px-6 py-5 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-slate-800 dark:text-white">
                Liste des élèves
              </h2>
              <p className="text-sm text-gray-500">
                {filteredStats.total} élève(s) trouvé(s)
              </p>
            </div>

            <button
              onClick={() => dispatch(getAllRegisters())}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white transition"
            >
              Actualiser
            </button>
          </div>

        {/* Table */}
<div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
  <table className="w-full min-w-[1100px]">
    <thead className="bg-slate-50 dark:bg-slate-800/80">
      <tr className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-300">
        <th className="px-5 py-4 text-left">Élève</th>
        <th className="px-3 py-4 text-center">Sexe</th>
        <th className="px-3 py-4 text-center">Cycle</th>
        <th className="px-3 py-4 text-center">Section</th>
        <th className="px-3 py-4 text-center">Option</th>
        <th className="px-3 py-4 text-center">Groupe pédagogique</th>
        <th className="px-3 py-4 text-center">Statut</th>
        <th className="px-5 py-4 text-center">Actions</th>
      </tr>
    </thead>

    <tbody>
      {paginated.length > 0 ? (
        paginated.map((s) => {
          const status = getRegistrationStatus(s);

          const currentStatus = getCurrentStatus(s);

          return (
            <tr
              key={s._id}
              className="border-t border-slate-100 transition-colors hover:bg-indigo-50/60 dark:border-slate-800 dark:hover:bg-indigo-950/20"
            >
              {/* Élève */}
              <td className="px-5 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-blue-700 font-bold text-white shadow-sm">
                    {`${s?.studentId?.nom?.[0] || ""}${
                      s?.studentId?.postnom?.[0] || ""
                    }`.toUpperCase()}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate font-semibold text-gray-800 dark:text-white">
                      {s?.studentId?.nom} {s?.studentId?.postnom}
                    </p>

                    <p className="truncate text-sm text-gray-500 dark:text-gray-400">
                      {s?.studentId?.prenom || "—"}
                    </p>
                  </div>
                </div>
              </td>

              {/* Sexe */}
              <td className="px-3 py-4 text-center">
                <span
                  className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                    s?.studentId?.sexe === "M"
                      ? "bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400"
                      : "bg-pink-100 text-pink-700 dark:bg-pink-500/10 dark:text-pink-400"
                  }`}
                >
                  {s?.studentId?.sexe === "M" ? "Masculin" : "Féminin"}
                </span>
              </td>

              {/* Cycle */}
              <td className="px-3 py-4 text-center text-sm text-slate-600 dark:text-slate-300">
                {getClassGroup(s)?.cycleId?.name ||
                  s?.cycleId?.name ||
                  "—"}
              </td>

              {/* Section */}
              <td className="px-3 py-4 text-center text-sm text-slate-600 dark:text-slate-300">
                {getClassGroup(s)?.sectionId?.name ||
                  s?.sectionId?.name ||
                  "—"}
              </td>

              {/* Option */}
              <td className="px-3 py-4 text-center text-sm text-slate-600 dark:text-slate-300">
                {getClassGroup(s)?.optionId?.name ||
                  s?.optionId?.name ||
                  "—"}
              </td>

              {/* Groupe pédagogique */}
              <td className="px-3 py-4 text-center text-sm text-slate-600 dark:text-slate-300">
                {getClassGroup(s)?.name ||
                  s?.classGroupId?.name ||
                  "—"}
              </td>

              {/* Statut */}
              <td className="px-3 py-4 text-center">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${status.className}`}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                  {status.label}
                </span>
              </td>

              {/* Actions */}
              <td className="px-5 py-4">
                <div className="flex items-center justify-center gap-2">
                  {/* Voir les détails */}
                  <button
                    type="button"
                    title="Voir les détails"
                    onClick={() => handleViewDetails(s)}
                    className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-100 text-blue-700 transition hover:bg-blue-200 dark:bg-blue-500/10 dark:text-blue-400 dark:hover:bg-blue-500/20"
                  >
                    <Eye size={17} />
                  </button>

                  {/* Modifier */}
                  {currentStatus !== "cancelled" &&
                    currentStatus !== "completed" && (
                      <button
                        type="button"
                        title="Modifier l'inscription"
                        onClick={() => handleEditRegistration(s)}
                        className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-100 text-amber-700 transition hover:bg-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:hover:bg-amber-500/20"
                      >
                        <Pencil size={17} />
                      </button>
                    )}

                  {/* Menu des actions secondaires */}
                  <details className="group relative">
                    <summary
                      title="Autres actions"
                      className="flex h-9 w-9 cursor-pointer list-none items-center justify-center rounded-lg bg-slate-100 text-slate-600 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 [&::-webkit-details-marker]:hidden"
                    >
                      <MoreHorizontal size={18} />
                    </summary>

                    <div className="absolute right-0 z-30 mt-2 w-48 overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-700 dark:bg-slate-900">
                      {/* Suspendre */}
                      {currentStatus === "active" && (
                        <button
                          type="button"
                          onClick={() => handleSuspendRegistration(s)}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm text-slate-700 transition hover:bg-amber-50 hover:text-amber-700 dark:text-slate-300 dark:hover:bg-amber-500/10 dark:hover:text-amber-400"
                        >
                          <PauseCircle size={16} />
                          Suspendre
                        </button>
                      )}

                      {/* Réactiver */}
                      {currentStatus === "suspended" && (
                        <button
                          type="button"
                          onClick={() => handleReactivateRegistration(s)}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm text-emerald-700 transition hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-500/10"
                        >
                          <RotateCcw size={16} />
                          Réactiver
                        </button>
                      )}

                      {/* Annuler */}
                      {(currentStatus === "active" ||
                        currentStatus === "suspended") && (
                        <button
                          type="button"
                          onClick={() => handleCancelRegistration(s)}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
                        >
                          <XCircle size={16} />
                          Annuler l'inscription
                        </button>
                      )}

                      {/* Inscription terminée */}
                      {currentStatus === "completed" && (
                        <div className="px-3 py-2.5 text-xs text-slate-500 dark:text-slate-400">
                          Année scolaire terminée
                        </div>
                      )}

                      {/* Inscription annulée */}
                      {currentStatus === "cancelled" && (
                        <div className="px-3 py-2.5 text-xs text-slate-500 dark:text-slate-400">
                          Inscription annulée
                        </div>
                      )}
                    </div>
                  </details>
                </div>
              </td>
            </tr>
          );
        })
      ) : (
        <tr>
          <td
            colSpan={8}
            className="py-12 text-center text-gray-500 dark:text-gray-400"
          >
            <div className="flex flex-col items-center gap-2">
              <Eye size={28} className="text-slate-300 dark:text-slate-600" />
              <p className="font-medium">Aucune inscription trouvée</p>
              <p className="text-sm">
                Essayez de modifier vos critères de recherche.
              </p>
            </div>
          </td>
        </tr>
      )}
    </tbody>
  </table>
</div>

          {/* Pagination */}

          <div className="flex flex-col md:flex-row justify-between items-center gap-4 px-5 sm:px-6 py-5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/30">
            <p className="text-sm text-gray-500">
              Page {page} sur {totalPages || 1}
            </p>

            <div className="flex items-center gap-2">
              <button
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
                className="h-10 w-10 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 disabled:opacity-40 flex items-center justify-center transition"
              >
                <ChevronLeft size={18} />
              </button>

              <div className="px-4 py-2 rounded-xl bg-blue-600 text-white font-semibold">
                {page}
              </div>

              <button
                disabled={page === totalPages}
                onClick={() => setPage(page + 1)}
                className="h-10 w-10 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 disabled:opacity-40 flex items-center justify-center transition"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ================= MODALES D'INSCRIPTION ================= */}
      {successMessage && (
        <div className="fixed bottom-5 right-5 z-[100] max-w-sm rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-xl">
          <div className="flex items-center justify-between gap-4">
            <span>{successMessage}</span>
            <button
              type="button"
              onClick={() => setSuccessMessage("")}
              className="text-white/90 hover:text-white"
              aria-label="Fermer le message"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {activeModal && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !modalLoading) {
              closeModal();
            }
          }}
        >
          <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-700">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {activeModal === "details" && "Détails de l'inscription"}
                  {activeModal === "edit" && "Modifier l'inscription"}
                  {activeModal === "suspend" && "Suspendre l'inscription"}
                  {activeModal === "cancel" && "Annuler l'inscription"}
                  {activeModal === "reactivate" && "Réactivation"}
                  {activeModal === "message" && "Information"}
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {modalStudentName}
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                disabled={modalLoading}
                className="rounded-lg px-3 py-1 text-2xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-40 dark:hover:bg-slate-800 dark:hover:text-white"
                aria-label="Fermer"
              >
                ×
              </button>
            </div>

            <div className="max-h-[75vh] overflow-y-auto p-6">
              {modalError && (
                <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
                  {modalError}
                </div>
              )}

              {activeModal === "details" && (
                <div className="space-y-5">
                  {modalLoading ? (
                    <div className="py-10 text-center text-sm text-slate-500">
                      Chargement des détails...
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
                          <p className="text-xs text-slate-500">Matricule</p>
                          <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                            {modalRegistration?.studentId?.matricule || "—"}
                          </p>
                        </div>
                        <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
                          <p className="text-xs text-slate-500">Sexe</p>
                          <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                            {modalRegistration?.studentId?.sexe || "—"}
                          </p>
                        </div>
                        <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
                          <p className="text-xs text-slate-500">Année scolaire</p>
                          <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                            {typeof modalYear === "object"
                              ? modalYear?.year || modalYear?.name || "—"
                              : allYears.find((year) => year._id === modalYear)?.year || "—"}
                          </p>
                        </div>
                        <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
                          <p className="text-xs text-slate-500">Date d'inscription</p>
                          <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                            {modalRegistration?.registerDate
                              ? new Date(modalRegistration.registerDate).toLocaleDateString("fr-FR")
                              : "—"}
                          </p>
                        </div>
                        <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
                          <p className="text-xs text-slate-500">Cycle</p>
                          <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                            {modalGroup?.cycleId?.name || "—"}
                          </p>
                        </div>
                        <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
                          <p className="text-xs text-slate-500">Groupe pédagogique</p>
                          <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                            {modalGroup?.name || "—"}
                          </p>
                        </div>
                        <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
                          <p className="text-xs text-slate-500">Section</p>
                          <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                            {modalGroup?.sectionId?.name || "—"}
                          </p>
                        </div>
                        <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
                          <p className="text-xs text-slate-500">Option</p>
                          <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                            {modalGroup?.optionId?.name || "—"}
                          </p>
                        </div>
                      </div>

                      <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
                        <h3 className="mb-3 text-sm font-bold text-slate-800 dark:text-white">
                          Statut de l'inscription
                        </h3>
                        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getRegistrationStatus(modalRegistration || {}).className}`}>
                          {getRegistrationStatus(modalRegistration || {}).label}
                        </span>
                      </div>

                      <div className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
                        <h3 className="mb-2 text-sm font-bold text-slate-800 dark:text-white">
                          Historique des changements de statut
                        </h3>
                        {Array.isArray(modalRegistration?.statusHistory) &&
                        modalRegistration.statusHistory.length > 0 ? (
                          <div className="space-y-3">
                            {modalRegistration.statusHistory.map((history, index) => (
                              <div key={history._id || index} className="border-l-2 border-indigo-300 pl-3">
                                <p className="text-sm font-semibold text-slate-800 dark:text-white">
                                  {history.oldStatus || "—"} → {history.newStatus || "—"}
                                </p>
                                <p className="text-xs text-slate-500">
                                  {history.reason || "Aucun motif indiqué"}
                                  {history.date
                                    ? ` · ${new Date(history.date).toLocaleString("fr-FR")}`
                                    : ""}
                                </p>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-slate-500">
                            Aucun changement de statut enregistré.
                          </p>
                        )}
                      </div>

                      {(() => {
                        const historyData = paymentHistory?.data || paymentHistory || {};
                        const payments = Array.isArray(historyData?.payments)
                          ? historyData.payments
                          : [];
                        const tuition = historyData?.tuition || {};
                        const registrationFee = historyData?.registration || {};
                        const totalPaid = payments.reduce(
                          (sum, payment) => sum + Number(payment?.amountPaid || 0),
                          0
                        );
                        const formatMoney = (amount) =>
                          `${Number(amount || 0).toLocaleString("fr-FR")} ` +
                          (payments.find((payment) => payment?.currency)?.currency || "");
                        const formatDate = (value) => value
                          ? new Date(value).toLocaleDateString("fr-FR")
                          : "—";
                        const feeLabel = (value) => {
                          const labels = {
                            REGISTRATION: "Frais d'inscription",
                            TUITION: "Frais scolaires",
                          };
                          return labels[value] || value || "—";
                        };
                        return (
                          <section className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
                            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <h3 className="text-sm font-bold text-slate-800 dark:text-white">
                                  Historique des paiements
                                </h3>
                                <p className="mt-1 text-xs text-slate-500">
                                  Tous les versements associés à cette inscription.
                                </p>
                              </div>
                              <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">
                                {payments.length} paiement(s)
                              </span>
                            </div>

                            <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                              <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800">
                                <p className="text-xs text-slate-500">Total encaissé</p>
                                <p className="mt-1 text-lg font-bold text-emerald-600">
                                  {formatMoney(totalPaid)}
                                </p>
                              </div>
                              <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800">
                                <p className="text-xs text-slate-500">Frais scolaires restant</p>
                                <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                                  {formatMoney(tuition?.remaining)}
                                </p>
                              </div>
                              <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800">
                                <p className="text-xs text-slate-500">Frais d'inscription</p>
                                <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                                  {registrationFee?.paid ? "Payés" : "Non payés"}
                                </p>
                              </div>
                            </div>

                            {payments.length > 0 ? (
                              <div className="overflow-x-auto">
                                <table className="w-full min-w-[760px] text-left text-xs">
                                  <thead className="bg-slate-50 text-slate-500 dark:bg-slate-800 dark:text-slate-300">
                                    <tr>
                                      <th className="px-3 py-3">N° reçu</th>
                                      <th className="px-3 py-3">Date</th>
                                      <th className="px-3 py-3">Type de frais</th>
                                      <th className="px-3 py-3">Tranche</th>
                                      <th className="px-3 py-3">Mode</th>
                                      <th className="px-3 py-3 text-right">Montant</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {payments.map((payment, index) => (
                                      <tr key={payment?._id || index} className="border-t border-slate-100 dark:border-slate-700">
                                        <td className="px-3 py-3 font-semibold text-slate-800 dark:text-white">
                                          {payment?.paymentNumber || "—"}
                                        </td>
                                        <td className="px-3 py-3 text-slate-600 dark:text-slate-300">
                                          {formatDate(payment?.date || payment?.createdAt)}
                                        </td>
                                        <td className="px-3 py-3 text-slate-600 dark:text-slate-300">
                                          {feeLabel(payment?.feeType)}
                                        </td>
                                        <td className="px-3 py-3 text-slate-600 dark:text-slate-300">
                                          {payment?.tranche || payment?.month || "—"}
                                        </td>
                                        <td className="px-3 py-3 text-slate-600 dark:text-slate-300">
                                          {payment?.paymentMode || "—"}
                                        </td>
                                        <td className="px-3 py-3 text-right font-semibold text-slate-800 dark:text-white">
                                          {formatMoney(payment?.amountPaid)}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            ) : (
                              <p className="rounded-lg bg-slate-50 px-4 py-6 text-center text-sm text-slate-500 dark:bg-slate-800">
                                Aucun paiement n'a encore été enregistré pour cette inscription.
                              </p>
                            )}
                          </section>
                        );
                      })()}
                    </>
                  )}
                </div>
              )}

              {activeModal === "edit" && (
                <form onSubmit={handleSaveEdit} className="space-y-5">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">
                      Nouveau groupe pédagogique
                    </label>
                    <select
                      value={editClassGroupId}
                      onChange={(event) => setEditClassGroupId(event.target.value)}
                      className="h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-800 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      required
                    >
                      <option value="">Sélectionner un groupe</option>
                      {filteredClassGroups
                        .filter((group) => {
                          const currentYearId = getId(modalRegistration?.yearId);
                          return !currentYearId ||
                            registers.some((registration) =>
                              getGroupId(registration) === group._id &&
                              getId(registration?.yearId) === currentYearId
                            );
                        })
                        .map((group) => (
                          <option key={group._id} value={group._id}>
                            {group.name || "Groupe sans nom"}
                          </option>
                        ))}
                    </select>
                    <p className="mt-2 text-xs text-slate-500">
                      La modification concerne uniquement le groupe pédagogique. L'année scolaire et l'élève restent inchangés.
                    </p>
                  </div>
                  <div className="flex justify-end gap-3">
                    <button type="button" onClick={closeModal} className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
                      Fermer
                    </button>
                    <button type="submit" disabled={modalLoading} className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50">
                      {modalLoading ? "Enregistrement..." : "Enregistrer"}
                    </button>
                  </div>
                </form>
              )}

              {(activeModal === "suspend" || activeModal === "cancel") && (
                <form onSubmit={handleSubmitStatusAction} className="space-y-5">
                  <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800 dark:bg-amber-950/30 dark:text-amber-300">
                    {activeModal === "suspend"
                      ? "L'inscription sera suspendue. Vous pourrez la réactiver ultérieurement."
                      : "L'annulation de cette inscription est une opération sensible. Vérifiez les informations avant de confirmer."}
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">
                      Motif {activeModal === "suspend" ? "de suspension" : "d'annulation"} *
                    </label>
                    <textarea
                      value={actionReason}
                      onChange={(event) => setActionReason(event.target.value)}
                      rows={4}
                      required
                      placeholder="Saisissez le motif..."
                      className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm text-slate-800 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                  <div className="flex justify-end gap-3">
                    <button type="button" onClick={closeModal} disabled={modalLoading} className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
                      Retour
                    </button>
                    <button type="submit" disabled={modalLoading || !actionReason.trim()} className={`rounded-xl px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50 ${activeModal === "suspend" ? "bg-amber-600 hover:bg-amber-700" : "bg-red-600 hover:bg-red-700"}`}>
                      {modalLoading ? "Traitement..." : activeModal === "suspend" ? "Confirmer la suspension" : "Confirmer l'annulation"}
                    </button>
                  </div>
                </form>
              )}

              {activeModal === "reactivate" && (
                <div className="space-y-4">
                  {modalLoading ? (
                    <p className="py-6 text-center text-sm text-slate-500">
                      Réactivation en cours...
                    </p>
                  ) : (
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      {modalError || "L'opération de réactivation est terminée."}
                    </p>
                  )}
                  <div className="flex justify-end">
                    <button type="button" onClick={closeModal} className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">
                      Fermer
                    </button>
                  </div>
                </div>
              )}

              {activeModal === "message" && (
                <div className="space-y-4">
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {modalError}
                  </p>
                  <div className="flex justify-end">
                    <button type="button" onClick={closeModal} className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">
                      Compris
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ================= SMALL COMPONENTS ================= */
const Stat = ({ label, value, color }) => (
  <div className={`${color} text-white p-6 rounded-2xl shadow-lg`}>
    <p className="text-sm opacity-80">{label}</p>
    <h2 className="text-3xl font-bold">{value}</h2>
  </div>
);

const FilterSelect = ({
  label,
  value,
  options = [],
  onChange,
  optionLabel = "name",
}) => {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full p-3 rounded-xl border bg-white dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-800"
    >
      <option value="">{label}</option>

      {options.map((item) => (
        <option key={item._id} value={item._id}>
          {item[optionLabel]}
        </option>
      ))}
    </select>
  );
};