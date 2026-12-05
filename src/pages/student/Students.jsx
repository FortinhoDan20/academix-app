import React, { useEffect, useMemo, useState } from "react";
import {
  Users,
  UserRound,
  Search,
  ChevronLeft,
  ChevronRight,
  User,
  Eye,
  RefreshCcw,
  Plus,
  X,
  GraduationCap,
  Mars,
  Venus,
  SlidersHorizontal,
  RotateCcw,
  ArrowUpRight,
  FilePlus2,
  LoaderCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { toast } from "react-toastify";
import {
  addNewStudent,
  getAllStudents,
} from "../../features/student/studentSlice";
import { getAllYears } from "../../features/year/yearSlice";
import { getAllCycle } from "../../features/cycle/cycleSlice";
import { getAllClassGroups } from "../../features/classroom/classGroupSlice";
import { getAllSection } from "../../features/section/sectionSlice";
import { getAllOptionsBySection } from "../../features/option/optionSlice";
import { uploadFile } from "../../features/upload/UploadFileSlice";
import { createRegistration } from "../../features/register/registerSlice";

// =============================
// CONFIGURATION
// =============================
const perPage = 8;
const ADMISSION_STEPS = 5;

// =============================
// CARTE STATISTIQUE
// =============================
function StatCard({ title, value, icon: Icon, accent, description }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
      <div
        className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${accent}`}
      />

      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
            {title}
          </p>

          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {value}
          </p>

          <p className="mt-1 text-xs text-slate-400">{description}</p>
        </div>

        <div
          className={`rounded-xl p-3 bg-gradient-to-br ${accent} text-white shadow-sm`}
        >
          {Icon && <Icon size={22} />}
        </div>
      </div>
    </div>
  );
}

// =============================
// MODAL GENERIQUE
// =============================
function Modal({
  open,
  title,
  subtitle,
  icon: Icon,
  onClose,
  children,
  size = "md",
}) {
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose?.();
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const modalSizes = {
    sm: "max-w-md",
    md: "max-w-xl",
    lg: "max-w-3xl",
    xl: "max-w-5xl",
    full: "max-w-7xl",
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-3 sm:p-5 backdrop-blur-sm"
      onMouseDown={(event) =>
        event.target === event.currentTarget && onClose?.()
      }
    >
      <div
        className={`w-full ${
          modalSizes[size] || modalSizes.md
        } max-h-[95vh] overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xl flex flex-col`}
      >
        {/* HEADER */}
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 p-5 sm:p-6">
          <div className="flex items-center gap-3">
            {Icon && (
              <div className="rounded-2xl bg-blue-600 p-3 text-white">
                <Icon size={22} />
              </div>
            )}

            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {title}
              </h2>

              {subtitle && (
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-white transition"
            aria-label="Fermer"
          >
            <X size={20} />
          </button>
        </div>

        {/* BODY */}
        <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">
          {children}
        </div>
      </div>
    </div>
  );
}

// =============================
// GESTION DES ELEVES
// =============================
export default function StudentsERPUX() {
  // =============================
  // FILTRES ET PAGINATION
  // =============================
  const [search, setSearch] = useState("");
  const [gender, setGender] = useState("");
  const [page, setPage] = useState(1);

  // =============================
  // MODALS
  // =============================
  const [newStudentOpen, setNewStudentOpen] = useState(false);
  const [reRegisterStudent, setReRegisterStudent] = useState(null); 
  const [admissionFiles, setAdmissionFiles] = useState({
    attestation: null,
    bulletin: null,
  });

const registerActionLoading = useSelector(
  (state) => state.register?.actionLoading ?? false,
);


  // =============================
  // REDUX
  // =============================
  const { students = [], loading } = useSelector((state) => state.student);
  const allYears = useSelector((state) => state.year?.allYears || []);
  const cycles = useSelector((state) => state.cycle?.cycles || []);
  const classGroups = useSelector(
    (state) => state.classGroup?.classGroups || [],
  );
  const sections = useSelector((state) => state.section?.sections || []);
  const options = useSelector((state) => state.option?.options || []);
  const uploadStates = useSelector((state) => state.uploadFile.uploads);

  const navigate = useNavigate();
  const dispatch = useDispatch();

  // =============================
  // ADMISSION : ETAT DU FORMULAIRE
  // =============================
  const [admissionStep, setAdmissionStep] = useState(0);

  const initialStudentForm = {
    // STEP 1 : IDENTITE
    nom: "",
    postnom: "",
    prenom: "",
    sexe: "",
    nationalite: "",
    dateNaissance: "",
    lieuNaissance: "",
    adresse: "",

    // STEP 2 : PARENTS
    nomPere: "",
    telephonePere: "",
    nomMere: "",
    telephoneMere: "",

    // STEP 3 : INSCRIPTION
    schoolYearId: "",
    cycleId: "",
    subCycle: "",
    sectionId: "",
    optionId: "",
    classGroupId: "",
    classroomId: "",

    // STEP 4 : DOSSIER
    documents: [],

    // STEP 5 : VALIDATION
    confirmed: false,
  };

  const [studentForm, setStudentForm] = useState(initialStudentForm);
  // =============================
  // REINSCRIPTION : ETAT DU FORMULAIRE
  // =============================
  const initialReRegisterForm = {
    schoolYearId: "",
    cycleId: "",
    subCycle: "",
    sectionId: "",
    optionId: "",
    classGroupId: "",
  };

  const [reRegisterForm, setReRegisterForm] = useState(initialReRegisterForm);

  // =============================
  // CHARGEMENT DES ELEVES
  // =============================
  useEffect(() => {
    dispatch(getAllStudents());
  }, [dispatch]);

  // =============================
  // REINITIALISATION PAGINATION
  // =============================
  useEffect(() => {
    setPage(1);
  }, [search, gender]);

  // =============================
  // RECHERCHE ET FILTRAGE
  // =============================
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    return (Array.isArray(students) ? students : []).filter((student) => {
      const searchableText = [
        student?.nom,
        student?.postnom,
        student?.prenom,
        student?.matricule,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = !query || searchableText.includes(query);

      const matchesGender = !gender || student?.sexe === gender;

      return matchesSearch && matchesGender;
    });
  }, [students, search, gender]);

  // =============================
  // STATISTIQUES
  // =============================
  const stats = useMemo(
    () => ({
      total: students.length,
      boys: students.filter((student) => student?.sexe === "M").length,
      girls: students.filter((student) => student?.sexe === "F").length,
    }),
    [students],
  );

  // =============================
  // PAGINATION
  // =============================
  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));

  const currentPage = Math.min(page, totalPages);

  const paginated = filtered.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage,
  );

  // =============================
  // OUVERTURE REINSCRIPTION
  // =============================
  const openReRegister = (student) => {
    setReRegisterStudent(student);

    setReRegisterForm({
      ...initialReRegisterForm,
    });
  };

  // =============================
  // FERMETURE REINSCRIPTION
  // =============================
  const closeReRegister = () => {
    setReRegisterStudent(null);

    setReRegisterForm({
      ...initialReRegisterForm,
    });
  };

  // =============================
  // MODIFICATION DES CHAMPS
  // REINSCRIPTION
  // =============================
  const handleReRegisterFormChange = (field, value) => {
    setReRegisterForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // =============================
  // VALIDATION REINSCRIPTION
  // =============================
  const validateReRegisterForm = () => {
    const {
      schoolYearId,
      cycleId,
      subCycle,
      sectionId,
      optionId,
      classGroupId,
    } = reRegisterForm;

    if (!reRegisterStudent) {
      toast.error("Aucun élève sélectionné.");
      return false;
    }

    if (!schoolYearId) {
      toast.error("Veuillez sélectionner l'année scolaire.");
      return false;
    }

    if (!cycleId) {
      toast.error("Veuillez sélectionner le cycle.");
      return false;
    }

    const selectedCycle = cycles.find((cycle) => cycle._id === cycleId);

    const isSecondary =
      selectedCycle?.name?.toLowerCase().includes("secondaire") ||
      selectedCycle?.name?.toLowerCase().includes("secondary");

    if (isSecondary && !subCycle) {
      toast.error("Veuillez sélectionner le sous-cycle.");
      return false;
    }

    if (subCycle === "HUMANITE") {
      if (!sectionId) {
        toast.error("Veuillez sélectionner la section.");
        return false;
      }

      if (!optionId) {
        toast.error("Veuillez sélectionner l'option.");
        return false;
      }
    }

    if (!classGroupId) {
      toast.error("Veuillez sélectionner le groupe de classe.");
      return false;
    }

    return true;
  };

  // =============================
  // VALIDATION AVANT ENREGISTREMENT
  // =============================

  const handleReRegisterSubmit = async () => {
    if (registerActionLoading) return;

    if (!validateReRegisterForm()) {
      return;
    }

    const reRegisterData = {
      studentId: reRegisterStudent._id,
      yearId: reRegisterForm.schoolYearId,
      cycleId: reRegisterForm.cycleId,
      subCycle: reRegisterForm.subCycle || null,
      sectionId: reRegisterForm.sectionId || null,
      optionId: reRegisterForm.optionId || null,
      classGroupId: reRegisterForm.classGroupId,
    };

    try {
      await dispatch(createRegistration(reRegisterData)).unwrap();

      toast.success("Réinscription effectuée avec succès.");

      closeReRegister();

      // Actualiser le répertoire des élèves
      dispatch(getAllStudents());
    } catch (error) {
      toast.error(
        typeof error === "string"
          ? error
          : error?.message || "Échec de la réinscription.",
      );
    }
  };

  // =============================
  // MODIFICATION DES CHAMPS
  // =============================
  const handleStudentFormChange = (field, value) => {
    setStudentForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // =============================
  // VALIDATION IDENTITE
  // =============================
  const validateIdentity = () => {
    const requiredFields = {
      nom: "Nom",
      postnom: "Postnom",
      sexe: "Sexe",
      dateNaissance: "Date de naissance",
    };

    const missingFields = Object.entries(requiredFields)
      .filter(([field]) => !String(studentForm[field] ?? "").trim())
      .map(([, label]) => label);

    if (missingFields.length > 0) {
      alert(
        `Veuillez renseigner les champs obligatoires : ${missingFields.join(", ")}`,
      );

      return false;
    }

    return true;
  };

  // =============================
  // NAVIGATION ADMISSION
  // =============================
  const nextStep = () => {
    if (admissionStep === 0 && !validateIdentity()) {
      return;
    }

    setAdmissionStep((prev) => Math.min(prev + 1, ADMISSION_STEPS - 1));
  };

  const prevStep = () => {
    setAdmissionStep((prev) => Math.max(prev - 1, 0));
  };

  // =============================
  // REINITIALISATION ADMISSION
  // =============================
  const resetAdmissionForm = () => {
    setStudentForm({ ...initialStudentForm });
    setAdmissionStep(0);
  };

  // =============================
  // FERMETURE ADMISSION
  // =============================
  const closeAdmission = () => {
    setNewStudentOpen(false);
    resetAdmissionForm();
  };

  // Chargement initial des référentiels
  useEffect(() => {
    dispatch(getAllYears());
    dispatch(getAllCycle());
  }, [dispatch]);

  useEffect(() => {
    if (studentForm.schoolYearId && studentForm.cycleId) {
      dispatch(
        getAllClassGroups({
          yearId: studentForm.schoolYearId,
          cycleId: studentForm.cycleId,
        }),
      );
    }
  }, [dispatch, studentForm.schoolYearId, studentForm.cycleId]);

  useEffect(() => {
    if (studentForm.cycleId) {
      dispatch(getAllSection({ cycleId: studentForm.cycleId }));
    }
  }, [dispatch, studentForm.cycleId]);

  useEffect(() => {
    if (studentForm.sectionId) {
      dispatch(getAllOptionsBySection(studentForm.sectionId));
    }
  }, [dispatch, studentForm.sectionId]);

  // =============================
  // REINSCRIPTION : GROUPES
  // =============================
  useEffect(() => {
    if (reRegisterForm.schoolYearId && reRegisterForm.cycleId) {
      dispatch(
        getAllClassGroups({
          yearId: reRegisterForm.schoolYearId,
          cycleId: reRegisterForm.cycleId,
        }),
      );
    }
  }, [dispatch, reRegisterForm.schoolYearId, reRegisterForm.cycleId]);

  // =============================
  // REINSCRIPTION : SECTIONS
  // =============================
  useEffect(() => {
    if (reRegisterForm.cycleId) {
      dispatch(
        getAllSection({
          cycleId: reRegisterForm.cycleId,
        }),
      );
    }
  }, [dispatch, reRegisterForm.cycleId]);

  // =============================
  // REINSCRIPTION : OPTIONS
  // =============================
  useEffect(() => {
    if (reRegisterForm.sectionId) {
      dispatch(getAllOptionsBySection(reRegisterForm.sectionId));
    }
  }, [dispatch, reRegisterForm.sectionId]);

  const getId = (value) => {
    if (!value) return "";
    return typeof value === "object" ? value._id : value;
  };

  const filteredClassGroups = useMemo(() => {
    if (!studentForm.schoolYearId || !studentForm.cycleId) {
      return [];
    }

    return classGroups.filter((group) => {
      const groupYearId = getId(group.yearId);
      const groupCycleId = getId(group.cycleId);

      if (
        groupYearId !== studentForm.schoolYearId ||
        groupCycleId !== studentForm.cycleId
      ) {
        return false;
      }

      // SECONDARY: ORIENTATION
      if (studentForm.subCycle === "ORIENTATION") {
        return group.subCycle === "ORIENTATION";
      }

      // SECONDARY: HUMANITIES
      if (studentForm.subCycle === "HUMANITIES") {
        return (
          group.subCycle === "HUMANITIE" &&
          getId(group.sectionId) === studentForm.sectionId &&
          getId(group.optionId) === studentForm.optionId
        );
      }

      // OTHER CYCLES
      if (!studentForm.subCycle) {
        return !group.subCycle;
      }

      return false;
    });
  }, [
    classGroups,
    studentForm.schoolYearId,
    studentForm.cycleId,
    studentForm.subCycle,
    studentForm.sectionId,
    studentForm.optionId,
  ]);

  // =============================
  // GROUPES DISPONIBLES
  // REINSCRIPTION
  // =============================
  const filteredReRegisterClassGroups = useMemo(() => {
    if (!reRegisterForm.schoolYearId || !reRegisterForm.cycleId) {
      return [];
    }

    return classGroups.filter((group) => {
      const groupYearId = getId(group.yearId);
      const groupCycleId = getId(group.cycleId);

      if (
        groupYearId !== reRegisterForm.schoolYearId ||
        groupCycleId !== reRegisterForm.cycleId
      ) {
        return false;
      }

      // SOUS-CYCLE : ORIENTATION
      if (reRegisterForm.subCycle === "ORIENTATION") {
        return group.subCycle === "ORIENTATION";
      }

      // SOUS-CYCLE : HUMANITE
      if (reRegisterForm.subCycle === "HUMANITE") {
        return (
          group.subCycle === "HUMANITE" &&
          getId(group.sectionId) === reRegisterForm.sectionId &&
          getId(group.optionId) === reRegisterForm.optionId
        );
      }

      // AUTRES CYCLES
      if (!reRegisterForm.subCycle) {
        return !group.subCycle;
      }

      return false;
    });
  }, [
    classGroups,
    reRegisterForm.schoolYearId,
    reRegisterForm.cycleId,
    reRegisterForm.subCycle,
    reRegisterForm.sectionId,
    reRegisterForm.optionId,
  ]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-4 sm:p-6 lg:p-8">
      {/* Page header */}
      <div className="relative mb-6 overflow-hidden rounded-3xl bg-gradient-to-br from-slate-700 via-blue-800 to-indigo-800 p-6 sm:p-8 text-white shadow-lg">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/5 blur-2xl" />
        <div className="pointer-events-none absolute bottom-0 right-1/3 h-40 w-40 rounded-full bg-blue-300/5 blur-3xl" />

        <div className="relative flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex items-start gap-4">
            <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
              <Users size={30} />
            </div>

            <div>
              <span className="inline-flex rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs font-semibold tracking-wide text-blue-100">
                ACADEMIX ERP · RÉPERTOIRE
              </span>

              <h1 className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight">
                Liste globale des élèves
              </h1>

              <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-300">
                Répertoire permanent des élèves de l'établissement. Consultez
                les dossiers et préparez les réinscriptions.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setNewStudentOpen(true)}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-slate-700 shadow-md transition hover:bg-slate-50 active:scale-[.98]"
          >
            <Plus size={19} />
            Nouvel élève
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Effectif global"
          value={stats.total.toLocaleString()}
          icon={Users}
          accent="from-blue-500 to-indigo-600"
          description="Tous les dossiers élèves"
        />
        <StatCard
          title="Garçons"
          value={stats.boys.toLocaleString()}
          icon={Mars}
          accent="from-sky-500 to-cyan-600"
          description="Élèves de sexe masculin"
        />
        <StatCard
          title="Filles"
          value={stats.girls.toLocaleString()}
          icon={Venus}
          accent="from-pink-500 to-rose-600"
          description="Élèves de sexe féminin"
        />
      </div>

      {/* Search and filters */}
      <div className="mb-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-slate-100 dark:bg-slate-800 p-2.5 text-slate-600 dark:text-slate-300">
              <SlidersHorizontal size={20} />
            </div>
            <div>
              <h2 className="font-semibold text-slate-900 dark:text-white">
                Recherche et filtres
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Rechercher dans le répertoire des élèves
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap lg:justify-end">
            <div className="relative min-w-0 sm:w-[min(100%,380px)]">
              <Search
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                size={18}
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Nom, prénom ou matricule..."
                className="h-11 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 pl-10 pr-4 text-sm text-slate-800 dark:text-white outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
              />
            </div>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="h-11 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-4 text-sm text-slate-700 dark:text-white outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
            >
              <option value="">Tous les sexes</option>
              <option value="M">Garçons</option>
              <option value="F">Filles</option>
            </select>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setGender("");
              }}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-4 text-sm font-medium text-slate-600 dark:text-slate-300 transition hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <RotateCcw size={16} /> Réinitialiser
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
        <div className="flex flex-col gap-2 border-b border-slate-100 dark:border-slate-800 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-slate-900 dark:text-white">
              Répertoire des élèves
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {filtered.length} résultat(s)
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-blue-50 dark:bg-blue-950/40 px-3 py-1.5 text-xs font-medium text-blue-700 dark:text-blue-300">
            <GraduationCap size={15} /> Dossiers permanents
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/70 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-5 py-4 text-left font-semibold">Élève</th>
                <th className="px-5 py-4 text-left font-semibold">Matricule</th>
                <th className="px-5 py-4 text-center font-semibold">Sexe</th>
                <th className="px-5 py-4 text-left font-semibold">
                  Nationalité
                </th>
                <th className="px-5 py-4 text-left font-semibold">Adresse</th>
                <th className="px-5 py-4 text-center font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-slate-500">
                    Chargement des élèves...
                  </td>
                </tr>
              ) : paginated.length ? (
                paginated.map((s) => (
                  <tr
                    key={s._id}
                    className="transition hover:bg-blue-50/60 dark:hover:bg-slate-800/50"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 font-bold text-white">
                          {(s?.nom || "E").charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">
                            {s.nom} {s.postnom} {s.prenom || ""}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Dossier élève
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {s.matricule || "—"}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-center">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${s.sexe === "M" ? "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300" : "bg-pink-100 text-pink-700 dark:bg-pink-950 dark:text-pink-300"}`}
                      >
                        {s.sexe === "M"
                          ? "Garçon"
                          : s.sexe === "F"
                            ? "Fille"
                            : "—"}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-slate-600 dark:text-slate-300">
                      {s.nationalite || "—"}
                    </td>
                    <td
                      className="px-5 py-4 max-w-[220px] truncate text-slate-600 dark:text-slate-300"
                      title={s.adresse}
                    >
                      {s.adresse || "—"}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => navigate(`/details-student/${s._id}`)}
                          title="Voir le dossier"
                          aria-label="Voir le dossier"
                          className="rounded-xl border border-blue-100 dark:border-blue-900 bg-blue-50 dark:bg-blue-950/40 p-2.5 text-blue-700 dark:text-blue-300 transition hover:bg-blue-100 dark:hover:bg-blue-900"
                        >
                          <Eye size={17} />
                        </button>
                        <button
                          type="button"
                          onClick={() => openReRegister(s)}
                          title="Réinscription"
                          aria-label="Réinscription"
                          className="rounded-xl border border-emerald-100 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 p-2.5 text-emerald-700 dark:text-emerald-300 transition hover:bg-emerald-100 dark:hover:bg-emerald-900"
                        >
                          <RefreshCcw size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-16 text-center">
                    <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400">
                      <UserRound size={24} />
                    </div>
                    <p className="font-medium text-slate-700 dark:text-slate-300">
                      Aucun élève trouvé
                    </p>
                    <p className="mt-1 text-sm text-slate-400">
                      Essayez de modifier vos critères de recherche.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {/* Pagination */}
        <div className="flex flex-col gap-3 border-t border-slate-100 dark:border-slate-800 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {filtered.length === 0
              ? "0 résultat"
              : `Affichage ${(currentPage - 1) * perPage + 1}–${Math.min(currentPage * perPage, filtered.length)} sur ${filtered.length}`}
          </p>
          <div className="flex items-center gap-2">
            <button
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-xl border border-slate-200 dark:border-slate-700 p-2.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40"
            >
              <ChevronLeft size={18} />
            </button>
            <span className="min-w-20 rounded-xl bg-blue-600 px-3 py-2 text-center text-sm font-semibold text-white">
              {currentPage} / {totalPages}
            </span>
            <button
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-xl border border-slate-200 dark:border-slate-700 p-2.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* ===================================================== */}
      {/* MODAL : NOUVEL ELEVE - ADMISSION MULTI-ETAPES */}
      {/* ===================================================== */}

      <Modal
        open={newStudentOpen}
        onClose={closeAdmission}
        title="Nouvel élève"
        subtitle="Création du dossier d'admission"
        icon={FilePlus2}
        size="xl"
      >
        {(() => {
          const steps = [
            "Identité",
            "Parents",
            "Inscription",
            "Dossier",
            "Validation",
          ];

          const inputClass =
            "w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-white outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";

          const labelClass =
            "mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300";

          const sectionClass =
            "rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/40 p-5";

          const currentFile = (key) => admissionFiles[key];

          const handleFile = async (key, file) => {
            if (!file) return;

            // Vérifier la taille : maximum 1 Mo
            if (file.size > 1 * 1024 * 1024) {
              alert("Le fichier ne doit pas dépasser 1 Mo.");
              return;
            }

            try {
              // Téléverser automatiquement le document
              const result = await dispatch(
                uploadFile({
                  file,
                  category: "document",
                  key,
                }),
              ).unwrap();

              // Conserver les informations du document
              // et son URL Cloudinary
              setAdmissionFiles((prev) => ({
                ...prev,
                [key]: {
                  name: file.name,
                  size: file.size,
                  url: result.data.url,
                  public_id: result.data.public_id,
                },
              }));
            } catch (error) {
              alert(
                typeof error === "string"
                  ? error
                  : error?.message || "Échec du téléversement du document.",
              );
            }
          };

          const fileBox = (key, title, description) => {
            const uploadState = uploadStates?.[key];
            const isUploading = uploadState?.status === "uploading";
            const isSuccess = uploadState?.status === "success";
            const isError = uploadState?.status === "error";
            const progress = uploadState?.progress || 0;

            return (
              <div className={sectionClass}>
                <div className="flex items-start gap-3">
                  <div className="rounded-xl bg-blue-50 dark:bg-blue-950/40 p-3">
                    <FilePlus2
                      className="text-blue-600 dark:text-blue-400"
                      size={22}
                    />
                  </div>

                  <div className="flex-1">
                    <h4 className="font-semibold text-slate-900 dark:text-white">
                      {title}
                    </h4>

                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      {description}
                    </p>
                  </div>
                </div>

                {/* Zone de sélection du fichier */}
                <div className="mt-4">
                  <label
                    className={`flex flex-col items-center justify-center
          rounded-xl border-2 border-dashed border-slate-300
          dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50
          p-6 text-center transition
          ${
            isUploading
              ? "cursor-not-allowed opacity-60"
              : "cursor-pointer hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-950/20"
          }`}
                  >
                    <FilePlus2 size={30} className="mb-2 text-slate-400" />

                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      {isUploading
                        ? "Téléversement en cours..."
                        : "Cliquez pour sélectionner un document"}
                    </span>

                    <span className="mt-1 text-xs text-slate-400">
                      PDF, JPG ou PNG — maximum 1 Mo
                    </span>

                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      className="hidden"
                      disabled={isUploading}
                      onChange={(e) => {
                        handleFile(key, e.target.files?.[0]);
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>

                {/* Barre de progression */}
                {isUploading && (
                  <div
                    className="mt-3 rounded-xl border border-blue-200
        dark:border-blue-900 bg-blue-50 dark:bg-blue-950/20 p-3"
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <p className="text-sm font-medium text-blue-700 dark:text-blue-400">
                        Téléversement du document
                      </p>

                      <span className="text-sm font-semibold text-blue-700 dark:text-blue-400">
                        {progress}%
                      </span>
                    </div>

                    <div className="h-2 w-full overflow-hidden rounded-full bg-blue-100 dark:bg-blue-900/50">
                      <div
                        className="h-full rounded-full bg-blue-600 transition-all duration-200"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Fichier téléversé */}
                {currentFile(key) && (
                  <div
                    className="mt-3 flex items-center justify-between gap-3
          rounded-xl border border-green-200 dark:border-green-900
          bg-green-50 dark:bg-green-950/20 p-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-green-700 dark:text-green-400">
                        {currentFile(key).name}
                      </p>

                      <p className="text-xs text-green-600 dark:text-green-500">
                        {(currentFile(key).size / 1024 / 1024).toFixed(2)} Mo
                      </p>

                      {isSuccess && (
                        <p className="mt-1 text-xs font-medium text-green-700 dark:text-green-400">
                          Document téléversé avec succès
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={isUploading}
                      onClick={() =>
                        setAdmissionFiles((prev) => ({
                          ...prev,
                          [key]: null,
                        }))
                      }
                      className="rounded-lg p-2 text-red-500
            hover:bg-red-100 dark:hover:bg-red-950/40
            disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <X size={18} />
                    </button>
                  </div>
                )}

                {/* Erreur de téléversement */}
                {isError && (
                  <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                    {uploadState.error ||
                      "Échec du téléversement. Veuillez réessayer."}
                  </p>
                )}
              </div>
            );
          };

          return (
            <div className="mx-auto w-full max-w-5xl space-y-6">
              {/* PROGRESSION */}

              <div
                className="rounded-2xl border border-slate-200 dark:border-slate-800
          bg-white dark:bg-slate-900 p-5"
              >
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      Étape {admissionStep + 1} sur 5
                    </p>

                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {steps[admissionStep]}
                    </p>
                  </div>

                  <span
                    className="rounded-full bg-blue-50 dark:bg-blue-950/40
              px-3 py-1 text-xs font-semibold text-blue-600 dark:text-blue-400"
                  >
                    {Math.round(((admissionStep + 1) / 5) * 100)}%
                  </span>
                </div>

                <div className="mb-5 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-blue-600 transition-all duration-300"
                    style={{
                      width: `${((admissionStep + 1) / 5) * 100}%`,
                    }}
                  />
                </div>

                <div className="grid grid-cols-5 gap-2">
                  {steps.map((step, index) => (
                    <button
                      type="button"
                      key={step}
                      onClick={() => {
                        if (index < admissionStep) {
                          setAdmissionStep(index);
                        }
                      }}
                      className="flex flex-col items-center gap-2"
                    >
                      <div
                        className={`flex h-9 w-9 items-center justify-center rounded-full
                    text-sm font-semibold transition
                    ${
                      index === admissionStep
                        ? "bg-blue-600 text-white ring-4 ring-blue-100 dark:ring-blue-900/40"
                        : index < admissionStep
                          ? "bg-green-600 text-white"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-400"
                    }`}
                      >
                        {index < admissionStep ? "✓" : index + 1}
                      </div>

                      <span
                        className={`hidden text-xs font-medium sm:block
                    ${
                      index === admissionStep
                        ? "text-blue-600 dark:text-blue-400"
                        : index < admissionStep
                          ? "text-green-600 dark:text-green-400"
                          : "text-slate-400"
                    }`}
                      >
                        {step}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* CONTENU */}

              <div
                className="min-h-[380px] rounded-2xl border border-slate-200
          dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-5 sm:p-6"
              >
                {/* ================================================= */}
                {/* STEP 1 : IDENTITE */}
                {/* ================================================= */}

                {admissionStep === 0 && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                        Identité de l'élève
                      </h3>

                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Renseignez les informations personnelles de l'élève.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                      <div>
                        <label className={labelClass}>
                          Nom <span className="text-red-500">*</span>
                        </label>

                        <input
                          value={studentForm.nom}
                          onChange={(e) =>
                            handleStudentFormChange("nom", e.target.value)
                          }
                          placeholder="Nom de l'élève"
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>
                          Postnom <span className="text-red-500">*</span>
                        </label>

                        <input
                          value={studentForm.postnom}
                          onChange={(e) =>
                            handleStudentFormChange("postnom", e.target.value)
                          }
                          placeholder="Postnom de l'élève"
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>Prénom</label>

                        <input
                          value={studentForm.prenom}
                          onChange={(e) =>
                            handleStudentFormChange("prenom", e.target.value)
                          }
                          placeholder="Prénom de l'élève"
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>
                          Sexe <span className="text-red-500">*</span>
                        </label>

                        <select
                          value={studentForm.sexe}
                          onChange={(e) =>
                            handleStudentFormChange("sexe", e.target.value)
                          }
                          className={inputClass}
                        >
                          <option value="">Sélectionner</option>
                          <option value="M">Masculin</option>
                          <option value="F">Féminin</option>
                        </select>
                      </div>

                      <div>
                        <label className={labelClass}>
                          Nationalité <span className="text-red-500">*</span>
                        </label>

                        <input
                          value={studentForm.nationalite}
                          onChange={(e) =>
                            handleStudentFormChange(
                              "nationalite",
                              e.target.value,
                            )
                          }
                          placeholder="Nationalité"
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>
                          Date de naissance{" "}
                          <span className="text-red-500">*</span>
                        </label>

                        <input
                          type="date"
                          value={studentForm.dateNaissance}
                          max={new Date().toISOString().split("T")[0]}
                          onChange={(e) =>
                            handleStudentFormChange(
                              "dateNaissance",
                              e.target.value,
                            )
                          }
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>Lieu de naissance</label>

                        <input
                          value={studentForm.lieuNaissance}
                          onChange={(e) =>
                            handleStudentFormChange(
                              "lieuNaissance",
                              e.target.value,
                            )
                          }
                          placeholder="Ville ou territoire"
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>
                          Adresse de résidence{" "}
                          <span className="text-red-500">*</span>
                        </label>

                        <input
                          value={studentForm.adresse}
                          onChange={(e) =>
                            handleStudentFormChange("adresse", e.target.value)
                          }
                          placeholder="Adresse de l'élève"
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div
                      className="rounded-xl border border-blue-200 dark:border-blue-900
                bg-blue-50 dark:bg-blue-950/20 p-4"
                    >
                      <p className="text-sm text-blue-700 dark:text-blue-300">
                        Les champs marqués d'un astérisque sont obligatoires.
                      </p>
                    </div>
                  </div>
                )}

                {/* ================================================= */}
                {/* STEP 2 : PARENTS */}
                {/* ================================================= */}

                {admissionStep === 1 && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                        Parents et responsables
                      </h3>

                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Renseignez les coordonnées des parents de l'élève.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
                        <div className="mb-5 flex items-center gap-3">
                          <div className="rounded-xl bg-blue-100 dark:bg-blue-950/40 p-3">
                            <UserRound
                              className="text-blue-600 dark:text-blue-400"
                              size={22}
                            />
                          </div>

                          <div>
                            <h4 className="font-semibold text-slate-900 dark:text-white">
                              Père
                            </h4>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <div>
                            <label className={labelClass}>
                              Nom complet{" "}
                              <span className="text-red-500">*</span>
                            </label>

                            <input
                              value={studentForm.nomPere}
                              onChange={(e) =>
                                handleStudentFormChange(
                                  "nomPere",
                                  e.target.value,
                                )
                              }
                              placeholder="Nom du père"
                              className={inputClass}
                            />
                          </div>

                          <div>
                            <label className={labelClass}>Téléphone</label>

                            <input
                              type="tel"
                              value={studentForm.telephonePere}
                              onChange={(e) =>
                                handleStudentFormChange(
                                  "telephonePere",
                                  e.target.value,
                                )
                              }
                              placeholder="+243..."
                              className={inputClass}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
                        <div className="mb-5 flex items-center gap-3">
                          <div className="rounded-xl bg-pink-100 dark:bg-pink-950/40 p-3">
                            <UserRound
                              className="text-pink-600 dark:text-pink-400"
                              size={22}
                            />
                          </div>

                          <div>
                            <h4 className="font-semibold text-slate-900 dark:text-white">
                              Mère
                            </h4>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <div>
                            <label className={labelClass}>
                              Nom complet{" "}
                              <span className="text-red-500">*</span>
                            </label>

                            <input
                              value={studentForm.nomMere}
                              onChange={(e) =>
                                handleStudentFormChange(
                                  "nomMere",
                                  e.target.value,
                                )
                              }
                              placeholder="Nom de la mère"
                              className={inputClass}
                            />
                          </div>

                          <div>
                            <label className={labelClass}>Téléphone</label>

                            <input
                              type="tel"
                              value={studentForm.telephoneMere}
                              onChange={(e) =>
                                handleStudentFormChange(
                                  "telephoneMere",
                                  e.target.value,
                                )
                              }
                              placeholder="+243..."
                              className={inputClass}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div
                      className="rounded-xl border border-amber-200 dark:border-amber-900
                bg-amber-50 dark:bg-amber-950/20 p-4"
                    >
                      <p className="text-sm text-amber-700 dark:text-amber-300">
                        Les noms des deux parents sont obligatoires dans le
                        système.
                      </p>
                    </div>
                  </div>
                )}

                {/* ================================================= */}
                {/* STEP 3 : INSCRIPTION */}
                {/* ================================================= */}

                {admissionStep === 2 && (
                  <div className="space-y-6">
                    {/* HEADER */}
                    <div>
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                        Inscription scolaire
                      </h3>

                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Sélectionnez l'année scolaire, le cycle et les
                        informations pédagogiques correspondant à l'inscription.
                      </p>
                    </div>

                    {/* INFORMATIONS */}
                    <div className="rounded-2xl border border-blue-200 dark:border-blue-900 bg-blue-50 dark:bg-blue-950/20 p-4">
                      <div className="flex gap-3">
                        <GraduationCap
                          className="shrink-0 text-blue-600 dark:text-blue-400"
                          size={24}
                        />

                        <div>
                          <p className="font-semibold text-blue-800 dark:text-blue-300">
                            Affectation scolaire
                          </p>

                          <p className="mt-1 text-sm text-blue-700 dark:text-blue-400">
                            L'affectation scolaire permet de déterminer le
                            groupe pédagogique, la salle de classe et les
                            informations financières associées.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* ANNÉE SCOLAIRE ET CYCLE */}
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                      {/* ANNÉE SCOLAIRE */}
                      <div>
                        <label className={labelClass}>
                          Année scolaire <span className="text-red-500">*</span>
                        </label>

                        <select
                          value={studentForm.schoolYearId || ""}
                          onChange={(e) => {
                            const value = e.target.value;

                            handleStudentFormChange("schoolYearId", value);
                            handleStudentFormChange("cycleId", "");
                            handleStudentFormChange("subCycle", "");
                            handleStudentFormChange("sectionId", "");
                            handleStudentFormChange("optionId", "");
                            handleStudentFormChange("classGroupId", "");
                          }}
                          className={inputClass}
                        >
                          <option value="">
                            Sélectionner l'année scolaire
                          </option>

                          {allYears?.map((year) => (
                            <option key={year._id} value={year._id}>
                              {year.name || year.year || year.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* CYCLE */}
                      <div>
                        <label className={labelClass}>
                          Cycle <span className="text-red-500">*</span>
                        </label>

                        <select
                          value={studentForm.cycleId || ""}
                          disabled={!studentForm.schoolYearId}
                          onChange={(e) => {
                            const value = e.target.value;

                            handleStudentFormChange("cycleId", value);
                            handleStudentFormChange("subCycle", "");
                            handleStudentFormChange("sectionId", "");
                            handleStudentFormChange("optionId", "");
                            handleStudentFormChange("classGroupId", "");
                          }}
                          className={inputClass}
                        >
                          <option value="">Sélectionner le cycle</option>

                          {cycles?.map((cycle) => (
                            <option key={cycle._id} value={cycle._id}>
                              {cycle.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* ================================================= */}
                    {/* SOUS-CYCLE : SECONDAIRE */}
                    {/* ================================================= */}

                    {(() => {
                      const selectedCycle = cycles?.find(
                        (cycle) => cycle._id === studentForm.cycleId,
                      );

                      const isSecondary =
                        selectedCycle?.name
                          ?.toLowerCase()
                          .includes("secondaire") ||
                        selectedCycle?.name
                          ?.toLowerCase()
                          .includes("secondary");

                      if (!isSecondary) return null;

                      return (
                        <div className="space-y-5 rounded-2xl border border-violet-200 dark:border-violet-900 bg-violet-50 dark:bg-violet-950/20 p-5">
                          <div>
                            <label className={labelClass}>
                              Sous-cycle <span className="text-red-500">*</span>
                            </label>

                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                              Sélectionnez le sous-cycle correspondant à
                              l'inscription.
                            </p>
                          </div>

                          {/* CHOIX DU SOUS-CYCLE */}
                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            {/* ORIENTATION */}
                            <label
                              className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition-all ${
                                studentForm.subCycle === "ORIENTATION"
                                  ? "border-violet-500 bg-violet-100 dark:bg-violet-950/40 ring-2 ring-violet-500/20"
                                  : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                              }`}
                            >
                              <input
                                type="radio"
                                name="subCycle"
                                value="ORIENTATION"
                                checked={studentForm.subCycle === "ORIENTATION"}
                                onChange={() => {
                                  handleStudentFormChange(
                                    "subCycle",
                                    "ORIENTATION",
                                  );
                                  handleStudentFormChange("sectionId", "");
                                  handleStudentFormChange("optionId", "");
                                  handleStudentFormChange("classGroupId", "");
                                }}
                                className="h-5 w-5 accent-violet-600"
                              />

                              <div>
                                <p className="font-semibold text-slate-900 dark:text-white">
                                  ORIENTATION
                                </p>

                                <p className="text-sm text-slate-500 dark:text-slate-400">
                                  Cycle d'orientation
                                </p>
                              </div>
                            </label>

                            {/* HUMANITÉS */}
                            <label
                              className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition-all ${
                                studentForm.subCycle === "HUMANITE"
                                  ? "border-violet-500 bg-violet-100 dark:bg-violet-950/40 ring-2 ring-violet-500/20"
                                  : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                              }`}
                            >
                              <input
                                type="radio"
                                name="subCycle"
                                value="HUMANITE"
                                checked={studentForm.subCycle === "HUMANITE"}
                                onChange={() => {
                                  handleStudentFormChange(
                                    "subCycle",
                                    "HUMANITE",
                                  );
                                  handleStudentFormChange("sectionId", "");
                                  handleStudentFormChange("optionId", "");
                                  handleStudentFormChange("classGroupId", "");
                                }}
                                className="h-5 w-5 accent-violet-600"
                              />

                              <div>
                                <p className="font-semibold text-slate-900 dark:text-white">
                                  HUMANITÉS
                                </p>

                                <p className="text-sm text-slate-500 dark:text-slate-400">
                                  Sections et options
                                </p>
                              </div>
                            </label>
                          </div>
                        </div>
                      );
                    })()}

                    {/* ================================================= */}
                    {/* SECTION ET OPTION : HUMANITÉS */}
                    {/* ================================================= */}

                    {studentForm.subCycle === "HUMANITE" && (
                      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                        {/* SECTION */}
                        <div>
                          <label className={labelClass}>
                            Section <span className="text-red-500">*</span>
                          </label>

                          <select
                            value={studentForm.sectionId || ""}
                            disabled={!studentForm.cycleId}
                            onChange={(e) => {
                              const value = e.target.value;

                              handleStudentFormChange("sectionId", value);
                              handleStudentFormChange("optionId", "");
                              handleStudentFormChange("classGroupId", "");
                            }}
                            className={inputClass}
                          >
                            <option value="">Sélectionner une section</option>

                            {sections
                              ?.filter((section) => section.isActive !== false)
                              .map((section) => (
                                <option key={section._id} value={section._id}>
                                  {section.name || section.label}
                                </option>
                              ))}
                          </select>
                        </div>

                        {/* OPTION */}
                        <div>
                          <label className={labelClass}>
                            Option <span className="text-red-500">*</span>
                          </label>

                          <select
                            value={studentForm.optionId || ""}
                            disabled={!studentForm.sectionId}
                            onChange={(e) => {
                              handleStudentFormChange(
                                "optionId",
                                e.target.value,
                              );
                              handleStudentFormChange("classGroupId", "");
                            }}
                            className={inputClass}
                          >
                            <option value="">Sélectionner une option</option>

                            {options
                              ?.filter((option) => option.isActive !== false)
                              .map((option) => (
                                <option key={option._id} value={option._id}>
                                  {option.name || option.label}
                                </option>
                              ))}
                          </select>
                        </div>
                      </div>
                    )}

                    {/* ================================================= */}
                    {/* GROUPE DE CLASSE */}
                    {/* ================================================= */}

                    <div>
                      <label className={labelClass}>
                        Groupe de classe <span className="text-red-500">*</span>
                      </label>

                      <select
                        value={studentForm.classGroupId || ""}
                        disabled={
                          !studentForm.schoolYearId ||
                          !studentForm.cycleId ||
                          (studentForm.subCycle === "HUMANITIE" &&
                            (!studentForm.sectionId ||
                              !studentForm.optionId)) ||
                          (() => {
                            const selectedCycle = cycles?.find(
                              (cycle) => cycle._id === studentForm.cycleId,
                            );

                            const isSecondary =
                              selectedCycle?.name
                                ?.toLowerCase()
                                .includes("secondaire") ||
                              selectedCycle?.name
                                ?.toLowerCase()
                                .includes("secondary");

                            return isSecondary && !studentForm.subCycle;
                          })()
                        }
                        onChange={(e) =>
                          handleStudentFormChange(
                            "classGroupId",
                            e.target.value,
                          )
                        }
                        className={inputClass}
                      >
                        <option value="">
                          Sélectionner le groupe de classe
                        </option>

                        {filteredClassGroups?.map((group) => (
                          <option key={group._id} value={group._id}>
                            {group.name ||
                              group.className ||
                              group.classroom?.name ||
                              "Groupe"}
                          </option>
                        ))}
                      </select>

                      {/* MESSAGE HUMANITÉS */}
                      {studentForm.subCycle === "HUMANITIE" &&
                        (!studentForm.sectionId || !studentForm.optionId) && (
                          <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">
                            Veuillez sélectionner la section et l'option avant
                            de choisir le groupe de classe.
                          </p>
                        )}

                      {/* MESSAGE SOUS-CYCLE */}
                      {(() => {
                        const selectedCycle = cycles?.find(
                          (cycle) => cycle._id === studentForm.cycleId,
                        );

                        const isSecondary =
                          selectedCycle?.name
                            ?.toLowerCase()
                            .includes("secondaire") ||
                          selectedCycle?.name
                            ?.toLowerCase()
                            .includes("secondary");

                        if (isSecondary && !studentForm.subCycle) {
                          return (
                            <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">
                              Veuillez choisir le sous-cycle avant de
                              sélectionner le groupe.
                            </p>
                          );
                        }

                        return null;
                      })()}

                      {/* MESSAGE AUCUN GROUPE */}
                      {studentForm.schoolYearId &&
                        studentForm.cycleId &&
                        filteredClassGroups.length === 0 &&
                        !(
                          studentForm.subCycle === "HUMANITIE" &&
                          (!studentForm.sectionId || !studentForm.optionId)
                        ) &&
                        !(
                          studentForm.subCycle === "" &&
                          (() => {
                            const selectedCycle = cycles?.find(
                              (cycle) => cycle._id === studentForm.cycleId,
                            );

                            return (
                              selectedCycle?.name
                                ?.toLowerCase()
                                .includes("secondaire") ||
                              selectedCycle?.name
                                ?.toLowerCase()
                                .includes("secondary")
                            );
                          })()
                        ) && (
                          <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">
                            Aucun groupe de classe disponible pour les critères
                            sélectionnés.
                          </p>
                        )}
                    </div>

                    {/* NOTE FINANCIÈRE */}
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/50 p-4">
                      <p className="text-sm text-slate-600 dark:text-slate-300">
                        <strong>Note :</strong> les frais d'inscription et les
                        frais scolaires seront récupérés automatiquement à
                        partir de la configuration financière de
                        l'établissement.
                      </p>
                    </div>
                  </div>
                )}

                {/* ================================================= */}
                {/* STEP 4 : DOSSIER */}
                {/* ================================================= */}

                {admissionStep === 3 && (
                  <div className="space-y-6">
                    {/* En-tête */}
                    <div>
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                        Dossier scolaire
                      </h3>

                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Ajoutez les documents nécessaires à l'admission de
                        l'élève.
                      </p>
                    </div>

                    {/* Documents */}
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                      {fileBox(
                        "attestation",
                        "Attestation de naissance",
                        "Document attestant la naissance de l'élève.",
                      )}

                      {fileBox(
                        "bulletin",
                        "Bulletin scolaire précédent",
                        "Bulletin de l'établissement scolaire précédent.",
                      )}
                    </div>

                    {/* Information sur le téléversement */}
                    <div
                      className="rounded-xl border border-blue-200 dark:border-blue-900
      bg-blue-50 dark:bg-blue-950/20 p-4"
                    >
                      <div className="flex items-start gap-3">
                        <div className="mt-0.5 text-blue-600 dark:text-blue-400">
                          <FilePlus2 size={20} />
                        </div>

                        <div className="flex-1">
                          <p className="text-sm font-semibold text-blue-800 dark:text-blue-300">
                            Téléversement automatique
                          </p>

                          <p className="mt-1 text-sm text-blue-700 dark:text-blue-400">
                            Dès que vous sélectionnez un document, celui-ci est
                            automatiquement envoyé et sécurisé sur notre serveur
                            de stockage. Son lien sera associé au dossier de
                            l'élève lors de la validation de l'inscription.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* ================================================= */}
                {/* STEP 5 : VALIDATION */}
                {/* ================================================= */}

                {admissionStep === 4 && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                        Vérification de l'admission
                      </h3>

                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        Vérifiez les informations avant de procéder à
                        l'enregistrement.
                      </p>
                    </div>

                    {/* IDENTITE */}

                    <div className={sectionClass}>
                      <div className="mb-4 flex items-center justify-between">
                        <h4 className="font-semibold text-slate-900 dark:text-white">
                          Identité
                        </h4>

                        <button
                          type="button"
                          onClick={() => setAdmissionStep(0)}
                          className="text-sm font-medium text-blue-600 hover:text-blue-700"
                        >
                          Modifier
                        </button>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {[
                          ["Nom", studentForm.nom],
                          ["Postnom", studentForm.postnom],
                          ["Prénom", studentForm.prenom],
                          [
                            "Sexe",
                            studentForm.sexe === "M"
                              ? "Masculin"
                              : studentForm.sexe === "F"
                                ? "Féminin"
                                : "",
                          ],
                          ["Nationalité", studentForm.nationalite],
                          ["Date de naissance", studentForm.dateNaissance],
                          ["Lieu de naissance", studentForm.lieuNaissance],
                          ["Adresse", studentForm.adresse],
                        ].map(([label, value]) => (
                          <div key={label}>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {label}
                            </p>

                            <p className="mt-1 text-sm font-medium text-slate-900 dark:text-white">
                              {value || "—"}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* PARENTS */}

                    <div className={sectionClass}>
                      <div className="mb-4 flex items-center justify-between">
                        <h4 className="font-semibold text-slate-900 dark:text-white">
                          Parents
                        </h4>

                        <button
                          type="button"
                          onClick={() => setAdmissionStep(1)}
                          className="text-sm font-medium text-blue-600 hover:text-blue-700"
                        >
                          Modifier
                        </button>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Père
                          </p>

                          <p className="mt-1 text-sm font-medium text-slate-900 dark:text-white">
                            {studentForm.nomPere || "—"}
                          </p>

                          <p className="text-sm text-slate-500">
                            {studentForm.telephonePere || "—"}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Mère
                          </p>

                          <p className="mt-1 text-sm font-medium text-slate-900 dark:text-white">
                            {studentForm.nomMere || "—"}
                          </p>

                          <p className="text-sm text-slate-500">
                            {studentForm.telephoneMere || "—"}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* INSCRIPTION */}

                    <div className={sectionClass}>
                      <div className="mb-4 flex items-center justify-between">
                        <h4 className="font-semibold text-slate-900 dark:text-white">
                          Inscription
                        </h4>

                        <button
                          type="button"
                          onClick={() => setAdmissionStep(2)}
                          className="text-sm font-medium text-blue-600 hover:text-blue-700"
                        >
                          Modifier
                        </button>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Année scolaire
                          </p>

                          <p className="mt-1 text-sm font-medium text-slate-900 dark:text-white">
                            {allYears?.find(
                              (year) => year._id === studentForm.schoolYearId,
                            )?.name ||
                              allYears?.find(
                                (year) => year._id === studentForm.schoolYearId,
                              )?.year ||
                              "—"}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Cycle
                          </p>

                          <p className="mt-1 text-sm font-medium text-slate-900 dark:text-white">
                            {cycles?.find(
                              (cycle) => cycle._id === studentForm.cycleId,
                            )?.name || "—"}
                          </p>
                        </div>

                        <div className="sm:col-span-2">
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Groupe de classe
                          </p>

                          <p className="mt-1 text-sm font-medium text-slate-900 dark:text-white">
                            {classGroups?.find(
                              (group) => group._id === studentForm.classGroupId,
                            )?.name ||
                              classGroups?.find(
                                (group) =>
                                  group._id === studentForm.classGroupId,
                              )?.className ||
                              "—"}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* DOSSIER */}

                    <div className={sectionClass}>
                      <div className="mb-4 flex items-center justify-between">
                        <h4 className="font-semibold text-slate-900 dark:text-white">
                          Documents
                        </h4>

                        <button
                          type="button"
                          onClick={() => setAdmissionStep(3)}
                          className="text-sm font-medium text-blue-600 hover:text-blue-700"
                        >
                          Modifier
                        </button>
                      </div>

                      <div className="space-y-3">
                        {[
                          [
                            "Attestation de naissance",
                            admissionFiles.attestation,
                          ],
                          ["Bulletin précédent", admissionFiles.bulletin],
                        ].map(([label, file]) => (
                          <div
                            key={label}
                            className="flex items-center justify-between gap-3"
                          >
                            <span className="text-sm text-slate-600 dark:text-slate-300">
                              {label}
                            </span>

                            <span
                              className={`text-sm font-medium ${
                                file
                                  ? "text-green-600 dark:text-green-400"
                                  : "text-slate-400"
                              }`}
                            >
                              {file ? file.name : "Non fourni"}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div
                      className="rounded-2xl border border-green-200 dark:border-green-900
                bg-green-50 dark:bg-green-950/20 p-5"
                    >
                      <div className="flex items-start gap-3">
                        <div className="rounded-full bg-green-100 dark:bg-green-900/40 p-2">
                          <GraduationCap
                            className="text-green-600 dark:text-green-400"
                            size={22}
                          />
                        </div>

                        <div>
                          <h4 className="font-semibold text-green-800 dark:text-green-300">
                            Prêt pour l'admission
                          </h4>

                          <p className="mt-1 text-sm text-green-700 dark:text-green-400">
                            Après validation, le système devra créer l'élève,
                            l'inscription, le dossier scolaire et le QR Code.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* NAVIGATION */}

              <div
                className="flex flex-col-reverse gap-3 border-t border-slate-200
    dark:border-slate-800 pt-4 sm:flex-row sm:items-center
    sm:justify-between"
              >
                <button
                  type="button"
                  onClick={closeAdmission}
                  className="rounded-xl border border-slate-200 dark:border-slate-700
      px-4 py-3 text-sm font-medium text-slate-600
      dark:text-slate-300 transition hover:bg-slate-100
      dark:hover:bg-slate-800"
                >
                  Annuler
                </button>

                <div className="flex items-center gap-3">
                  {admissionStep > 0 && (
                    <button
                      type="button"
                      onClick={prevStep}
                      className="inline-flex items-center gap-2 rounded-xl
          border border-slate-200 dark:border-slate-700
          px-4 py-3 text-sm font-medium text-slate-600
          dark:text-slate-300 transition hover:bg-slate-100
          dark:hover:bg-slate-800"
                    >
                      <ChevronLeft size={16} />
                      Précédent
                    </button>
                  )}

                  {admissionStep < 4 ? (
                    <button
                      type="button"
                      onClick={nextStep}
                      className="inline-flex items-center gap-2 rounded-xl
          bg-blue-600 px-5 py-3 text-sm font-semibold
          text-white transition hover:bg-blue-700"
                    >
                      Suivant
                      <ChevronRight size={16} />
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={loading}
                      onClick={async () => {
                        if (loading) return;

                        const finalData = {
                          ...studentForm,
                          yearId: studentForm.schoolYearId,
                          admissionFiles: {
                            attestation: admissionFiles.attestation,
                            bulletin: admissionFiles.bulletin,
                          },
                        };

                        try {
                          await dispatch(
                            addNewStudent({
                              finalData,
                              formValue: studentForm,
                              navigate,
                              toast,
                            }),
                          ).unwrap();
                        } catch (error) {
                          // Le message utilisateur est déjà affiché
                          // par le thunk addNewStudent avec toast.error().
                          // On évite d'afficher une erreur technique dans la console.
                        }
                      }}
                      className="inline-flex items-center justify-center gap-2 rounded-xl
    bg-green-600 px-5 py-3 text-sm font-semibold text-white
    transition hover:bg-green-700 disabled:cursor-not-allowed
    disabled:opacity-60"
                    >
                      {loading ? (
                        <>
                          <LoaderCircle size={18} className="animate-spin" />
                          Enregistrement...
                        </>
                      ) : (
                        <>
                          <GraduationCap size={18} />
                          Confirmer l'admission
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })()}
      </Modal>

      {/* ============================= */}
      {/* MODAL DE REINSCRIPTION */}
      {/* ============================= */}

      <Modal
        open={!!reRegisterStudent}
        onClose={closeReRegister}
        title="Réinscription"
        subtitle="Inscrire un élève existant pour une nouvelle année scolaire"
        icon={RefreshCcw}
        size="lg"
      >
        {reRegisterStudent && (
          <div className="space-y-6">
            {/* ============================= */}
            {/* IDENTITE DE L'ELEVE */}
            {/* ============================= */}

            <div className="flex items-center gap-3 rounded-2xl bg-slate-50 dark:bg-slate-800 p-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 font-bold text-white">
                {(reRegisterStudent.nom || "E").charAt(0)}
              </div>

              <div className="min-w-0">
                <p className="font-semibold text-slate-900 dark:text-white">
                  {reRegisterStudent.nom} {reRegisterStudent.postnom}{" "}
                  {reRegisterStudent.prenom || ""}
                </p>

                <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                  Matricule : {reRegisterStudent.matricule}
                </p>

                <p className="mt-1 text-xs text-emerald-600 dark:text-emerald-400">
                  Élève existant — son dossier sera conservé.
                </p>
              </div>
            </div>

            {/* ============================= */}
            {/* FORMULAIRE */}
            {/* ============================= */}

            <div className="space-y-5">
              {/* ANNEE SCOLAIRE ET CYCLE */}

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {/* ANNEE SCOLAIRE */}

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                    Année scolaire <span className="text-red-500">*</span>
                  </label>

                  <select
                    value={reRegisterForm.schoolYearId}
                    onChange={(e) => {
                      const value = e.target.value;

                      handleReRegisterFormChange("schoolYearId", value);

                      handleReRegisterFormChange("cycleId", "");
                      handleReRegisterFormChange("subCycle", "");
                      handleReRegisterFormChange("sectionId", "");
                      handleReRegisterFormChange("optionId", "");
                      handleReRegisterFormChange("classGroupId", "");
                    }}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option value="">Sélectionner l'année scolaire</option>

                    {allYears?.map((year) => (
                      <option key={year._id} value={year._id}>
                        {year.name || year.year || year.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* CYCLE */}

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                    Cycle <span className="text-red-500">*</span>
                  </label>

                  <select
                    value={reRegisterForm.cycleId}
                    disabled={!reRegisterForm.schoolYearId}
                    onChange={(e) => {
                      const value = e.target.value;

                      handleReRegisterFormChange("cycleId", value);
                      handleReRegisterFormChange("subCycle", "");
                      handleReRegisterFormChange("sectionId", "");
                      handleReRegisterFormChange("optionId", "");
                      handleReRegisterFormChange("classGroupId", "");
                    }}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:opacity-50"
                  >
                    <option value="">Sélectionner le cycle</option>

                    {cycles?.map((cycle) => (
                      <option key={cycle._id} value={cycle._id}>
                        {cycle.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* SOUS-CYCLE */}

              {(() => {
                const selectedCycle = cycles.find(
                  (cycle) => cycle._id === reRegisterForm.cycleId,
                );

                const isSecondary =
                  selectedCycle?.name?.toLowerCase().includes("secondaire") ||
                  selectedCycle?.name?.toLowerCase().includes("secondary");

                if (!isSecondary) return null;

                return (
                  <div className="space-y-4 rounded-2xl border border-violet-200 dark:border-violet-900 bg-violet-50 dark:bg-violet-950/20 p-5">
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                      Sous-cycle <span className="text-red-500">*</span>
                    </label>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {/* ORIENTATION */}

                      <label
                        className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 ${
                          reRegisterForm.subCycle === "ORIENTATION"
                            ? "border-violet-500 bg-violet-100 dark:bg-violet-950/40"
                            : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                        }`}
                      >
                        <input
                          type="radio"
                          name="reRegisterSubCycle"
                          value="ORIENTATION"
                          checked={reRegisterForm.subCycle === "ORIENTATION"}
                          onChange={() => {
                            handleReRegisterFormChange(
                              "subCycle",
                              "ORIENTATION",
                            );

                            handleReRegisterFormChange("sectionId", "");
                            handleReRegisterFormChange("optionId", "");
                            handleReRegisterFormChange("classGroupId", "");
                          }}
                          className="h-5 w-5 accent-violet-600"
                        />

                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">
                            ORIENTATION
                          </p>
                          <p className="text-sm text-slate-500 dark:text-slate-400">
                            Cycle d'orientation
                          </p>
                        </div>
                      </label>

                      {/* HUMANITE */}

                      <label
                        className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 ${
                          reRegisterForm.subCycle === "HUMANITE"
                            ? "border-violet-500 bg-violet-100 dark:bg-violet-950/40"
                            : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                        }`}
                      >
                        <input
                          type="radio"
                          name="reRegisterSubCycle"
                          value="HUMANITE"
                          checked={reRegisterForm.subCycle === "HUMANITE"}
                          onChange={() => {
                            handleReRegisterFormChange("subCycle", "HUMANITE");

                            handleReRegisterFormChange("sectionId", "");
                            handleReRegisterFormChange("optionId", "");
                            handleReRegisterFormChange("classGroupId", "");
                          }}
                          className="h-5 w-5 accent-violet-600"
                        />

                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">
                            HUMANITÉS
                          </p>
                          <p className="text-sm text-slate-500 dark:text-slate-400">
                            Sections et options
                          </p>
                        </div>
                      </label>
                    </div>
                  </div>
                );
              })()}

              {/* SECTION ET OPTION */}

              {reRegisterForm.subCycle === "HUMANITE" && (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  {/* SECTION */}

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                      Section <span className="text-red-500">*</span>
                    </label>

                    <select
                      value={reRegisterForm.sectionId}
                      disabled={!reRegisterForm.cycleId}
                      onChange={(e) => {
                        const value = e.target.value;

                        handleReRegisterFormChange("sectionId", value);
                        handleReRegisterFormChange("optionId", "");
                        handleReRegisterFormChange("classGroupId", "");
                      }}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:opacity-50"
                    >
                      <option value="">Sélectionner une section</option>

                      {sections
                        ?.filter((section) => section.isActive !== false)
                        .map((section) => (
                          <option key={section._id} value={section._id}>
                            {section.name || section.label}
                          </option>
                        ))}
                    </select>
                  </div>

                  {/* OPTION */}

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                      Option <span className="text-red-500">*</span>
                    </label>

                    <select
                      value={reRegisterForm.optionId}
                      disabled={!reRegisterForm.sectionId}
                      onChange={(e) => {
                        handleReRegisterFormChange("optionId", e.target.value);

                        handleReRegisterFormChange("classGroupId", "");
                      }}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:opacity-50"
                    >
                      <option value="">Sélectionner une option</option>

                      {options
                        ?.filter((option) => option.isActive !== false)
                        .map((option) => (
                          <option key={option._id} value={option._id}>
                            {option.name || option.label}
                          </option>
                        ))}
                    </select>
                  </div>
                </div>
              )}

              {/* GROUPE DE CLASSE */}

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Groupe de classe <span className="text-red-500">*</span>
                </label>

                <select
                  value={reRegisterForm.classGroupId}
                  disabled={
                    !reRegisterForm.schoolYearId ||
                    !reRegisterForm.cycleId ||
                    (reRegisterForm.subCycle === "HUMANITE" &&
                      (!reRegisterForm.sectionId || !reRegisterForm.optionId))
                  }
                  onChange={(e) =>
                    handleReRegisterFormChange("classGroupId", e.target.value)
                  }
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-white outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 disabled:opacity-50"
                >
                  <option value="">Sélectionner le groupe de classe</option>

                  {filteredReRegisterClassGroups?.map((group) => (
                    <option key={group._id} value={group._id}>
                      {group.name ||
                        group.className ||
                        group.classroom?.name ||
                        "Groupe"}
                    </option>
                  ))}
                </select>

                {reRegisterForm.schoolYearId &&
                  reRegisterForm.cycleId &&
                  filteredReRegisterClassGroups.length === 0 && (
                    <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">
                      Aucun groupe de classe disponible pour les critères
                      sélectionnés.
                    </p>
                  )}
              </div>

              {/* NOTE */}

              <div className="rounded-xl border border-emerald-100 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/30 p-4">
                <p className="text-sm text-emerald-800 dark:text-emerald-200">
                  <strong>Important :</strong> cette opération doit créer une
                  nouvelle inscription scolaire pour l'élève sélectionné. Son
                  matricule et son dossier permanent doivent rester inchangés.
                </p>
              </div>
            </div>

            {/* ============================= */}
            {/* BOUTONS */}
            {/* ============================= */}

            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 dark:border-slate-800 pt-5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeReRegister}
                className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Annuler
              </button>

              <button
                type="button"
                disabled={registerActionLoading}
                onClick={handleReRegisterSubmit}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-emerald-700 hover:to-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {registerActionLoading ? (
                  <>
                    <LoaderCircle size={17} className="animate-spin" />
                    Réinscription en cours...
                  </>
                ) : (
                  <>
                    <RefreshCcw size={17} />
                    Confirmer la réinscription
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
