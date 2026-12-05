import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  GraduationCap,
  CalendarDays,
  UserRound,
  Wallet,
  FolderOpen,
  ChevronRight,
  BookOpen,
  FolderUp,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { RefreshCcw, X, FilePlus2, UploadCloud, LoaderCircle, CheckCircle2, ExternalLink } from "lucide-react";
import { getAllYears } from "../../features/year/yearSlice";
import { getAllCycle } from "../../features/cycle/cycleSlice";
import { getAllClassGroups } from "../../features/classroom/classGroupSlice";
import { getAllSection } from "../../features/section/sectionSlice";
import { getAllOptionsBySection } from "../../features/option/optionSlice";
import { uploadFile } from "../../features/upload/UploadFileSlice";
import { createRegistration } from "../../features/register/registerSlice";

import StudentInfo from "./StudentInfo";
import PaidStudentInfo from "./PaidStudentInfo";
import FolderStudent from "./FolderStudent";
import { detailsStudent, updateStudentProfile } from "../../features/student/studentSlice";

const getName = (value) => {
  if (!value) return "";
  if (typeof value === "string") return value;
  return value.name || value.label || value.title || "";
};

const formatDate = (value) => {
  if (!value) return "Non renseignée";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Non renseignée";
  return date.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
};

const normalizeRegistration = (registration) => {
  const group = registration.classGroupId || {};
  const year =
    getName(registration.yearId) ||
    registration.yearId?.year ||
    "Non renseignée";
  const cycle = getName(registration.cycleId) || getName(group.cycleId);
  const section = getName(registration.sectionId) || getName(group.sectionId);
  const option = getName(registration.optionId) || getName(group.optionId);
  const classroom =
    getName(registration.classroomId) || getName(group.classroomId);
  const className = getName(group) || classroom || "Non renseignée";

  return {
    ...registration,
    year,
    cycle: cycle || "Non renseigné",
    section: section || "Non renseignée",
    option: option || "Non renseignée",
    class: className,
    status:
      registration.registerStatus === "ACTIVE"
        ? "Active"
        : registration.yearStatus === "ONGOING"
          ? "En cours"
          : "Terminée",
  };
};

const normalizePayment = (payment) => {
  const date =
    payment.date ||
    payment.paymentDate ||
    payment.createdAt ||
    payment.datePaiement;
  const amount =
    payment.amount ??
    payment.montant ??
    payment.amountPaid ??
    payment.montantPaye ??
    payment.paymentAmount ??
    0;

  return {
    ...payment,
    date,
    type:
      payment.type ||
      payment.paymentType ||
      payment.motif ||
      payment.description ||
      "Paiement scolaire",
    amount,
    status:
      payment.status || payment.paymentStatus || payment.statut || "Enregistré",
  };
};

const normalizeDocument = (label, value) => {
  if (!value) return null;
  if (typeof value === "string") {
    return { name: label, type: "Document", url: value };
  }
  return {
    ...value,
    name: value.name || value.nom || value.fileName || label,
    type: value.type || value.mimeType || "Document",
    url: value.url || value.path || value.fileUrl || value.location,
  };
};


const getId = (value) => !value ? "" : typeof value === "object" ? value._id || "" : value;
const inputClass = "w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-3 text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20";
const labelClass = "mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300";

function Modal({ open, title, subtitle, icon: Icon, onClose, children, size = "lg" }) {
  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event) => event.key === "Escape" && onClose?.();
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open, onClose]);
  if (!open) return null;
  const width = size === "xl" ? "max-w-5xl" : size === "md" ? "max-w-xl" : "max-w-3xl";
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:p-5" onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
      <div className={`flex max-h-[95vh] w-full ${width} flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900`}>
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-100 p-5 dark:border-slate-800 sm:p-6">
          <div className="flex items-center gap-3">{Icon && <div className="rounded-xl bg-indigo-600 p-3 text-white"><Icon size={21}/></div>}<div><h2 className="font-bold text-slate-900 dark:text-white">{title}</h2>{subtitle && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>}</div></div>
          <button type="button" onClick={onClose} className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"><X size={20}/></button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">{children}</div>
      </div>
    </div>
  );
}

function StudentReEnrollmentModal({ student, onClose, onSuccess }) {
  const dispatch = useDispatch();
  const years = useSelector((s) => s.year?.allYears || []);
  const cycles = useSelector((s) => s.cycle?.cycles || []);
  const groups = useSelector((s) => s.classGroup?.classGroups || []);
  const sections = useSelector((s) => s.section?.sections || []);
  const options = useSelector((s) => s.option?.options || []);
  const loading = useSelector((s) => s.register?.actionLoading ?? false);
  const [form, setForm] = useState({ schoolYearId: "", cycleId: "", subCycle: "", sectionId: "", optionId: "", classGroupId: "" });

  useEffect(() => { dispatch(getAllYears()); dispatch(getAllCycle()); }, [dispatch]);
  useEffect(() => {
    if (form.schoolYearId && form.cycleId) dispatch(getAllClassGroups({ yearId: form.schoolYearId, cycleId: form.cycleId }));
  }, [dispatch, form.schoolYearId, form.cycleId]);
  useEffect(() => { if (form.cycleId) dispatch(getAllSection({ cycleId: form.cycleId })); }, [dispatch, form.cycleId]);
  useEffect(() => { if (form.sectionId) dispatch(getAllOptionsBySection(form.sectionId)); }, [dispatch, form.sectionId]);

  const cycle = cycles.find((c) => getId(c) === form.cycleId);
  const secondary = cycle?.name?.toLowerCase().includes("secondaire") || cycle?.name?.toLowerCase().includes("secondary");
  const filteredGroups = useMemo(() => groups.filter((g) => {
    if (getId(g.yearId) !== form.schoolYearId || getId(g.cycleId) !== form.cycleId) return false;
    if (form.subCycle === "ORIENTATION") return g.subCycle === "ORIENTATION";
    if (form.subCycle === "HUMANITE") return g.subCycle === "HUMANITE" && getId(g.sectionId) === form.sectionId && getId(g.optionId) === form.optionId;
    return !form.subCycle && !g.subCycle;
  }), [groups, form]);

  const change = (field, value) => setForm((old) => {
    const next = { ...old, [field]: value };
    if (["schoolYearId", "cycleId"].includes(field)) Object.assign(next, { subCycle: "", sectionId: "", optionId: "", classGroupId: "" });
    if (field === "subCycle") Object.assign(next, { sectionId: "", optionId: "", classGroupId: "" });
    if (field === "sectionId") Object.assign(next, { optionId: "", classGroupId: "" });
    if (field === "optionId") next.classGroupId = "";
    return next;
  });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.schoolYearId) return toast.error("Veuillez sélectionner l'année scolaire.");
    if (!form.cycleId) return toast.error("Veuillez sélectionner le cycle.");
    if (secondary && !form.subCycle) return toast.error("Veuillez sélectionner le sous-cycle.");
    if (form.subCycle === "HUMANITE" && !form.sectionId) return toast.error("Veuillez sélectionner la section.");
    if (form.subCycle === "HUMANITE" && !form.optionId) return toast.error("Veuillez sélectionner l'option.");
    if (!form.classGroupId) return toast.error("Veuillez sélectionner le groupe de classe.");
    try {
      await dispatch(createRegistration({
        studentId: student._id, yearId: form.schoolYearId, cycleId: form.cycleId,
        subCycle: form.subCycle || null, sectionId: form.sectionId || null,
        optionId: form.optionId || null, classGroupId: form.classGroupId,
      })).unwrap();
      toast.success("Réinscription effectuée avec succès.");
      onSuccess?.();
      onClose();
    } catch (error) {
      toast.error(typeof error === "string" ? error : error?.message || "Échec de la réinscription.");
    }
  };

  return <Modal open={!!student} onClose={onClose} title="Réinscription" subtitle="Inscrire un élève existant pour une nouvelle année scolaire" icon={RefreshCcw}>
    {student && <form onSubmit={submit} className="space-y-6">
      <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4 dark:bg-slate-800">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-700 font-bold text-white">{(student.nom || "E").charAt(0)}</div>
        <div><p className="font-semibold text-slate-900 dark:text-white">{student.nom} {student.postnom} {student.prenom || ""}</p><p className="font-mono text-xs text-slate-500">Matricule : {student.matricule || "—"}</p><p className="mt-1 text-xs text-emerald-600">Le dossier et le matricule existants seront conservés.</p></div>
      </div>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div><label className={labelClass}>Année scolaire *</label><select className={inputClass} value={form.schoolYearId} onChange={(e) => change("schoolYearId", e.target.value)}><option value="">Sélectionner</option>{years.map((x) => <option key={getId(x)} value={getId(x)}>{x.name || x.year || x.label}</option>)}</select></div>
        <div><label className={labelClass}>Cycle *</label><select className={inputClass} value={form.cycleId} onChange={(e) => change("cycleId", e.target.value)}><option value="">Sélectionner</option>{cycles.map((x) => <option key={getId(x)} value={getId(x)}>{x.name || x.label}</option>)}</select></div>
        {secondary && <div><label className={labelClass}>Sous-cycle *</label><select className={inputClass} value={form.subCycle} onChange={(e) => change("subCycle", e.target.value)}><option value="">Sélectionner</option><option value="ORIENTATION">Orientation</option><option value="HUMANITE">Humanités</option></select></div>}
        {form.subCycle === "HUMANITE" && <><div><label className={labelClass}>Section *</label><select className={inputClass} value={form.sectionId} onChange={(e) => change("sectionId", e.target.value)}><option value="">Sélectionner</option>{sections.map((x) => <option key={getId(x)} value={getId(x)}>{x.name || x.label}</option>)}</select></div><div><label className={labelClass}>Option *</label><select className={inputClass} value={form.optionId} onChange={(e) => change("optionId", e.target.value)} disabled={!form.sectionId}><option value="">Sélectionner</option>{options.map((x) => <option key={getId(x)} value={getId(x)}>{x.name || x.label}</option>)}</select></div></>}
        <div className={form.subCycle === "HUMANITE" ? "md:col-span-2" : ""}><label className={labelClass}>Groupe de classe *</label><select className={inputClass} value={form.classGroupId} onChange={(e) => change("classGroupId", e.target.value)} disabled={!form.schoolYearId || !form.cycleId}><option value="">Sélectionner</option>{filteredGroups.map((x) => <option key={getId(x)} value={getId(x)}>{x.name || x.label}</option>)}</select></div>
      </div>
      <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 dark:border-slate-800 sm:flex-row sm:justify-end"><button type="button" onClick={onClose} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold dark:border-slate-700">Annuler</button><button disabled={loading} className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white disabled:opacity-60">{loading ? <><LoaderCircle size={17} className="animate-spin"/>Enregistrement...</> : <><RefreshCcw size={17}/>Confirmer la réinscription</>}</button></div>
    </form>}
  </Modal>;
}

function DocumentUploadModal({ student, onClose, onUploaded }) {
  const dispatch = useDispatch();
  const [files, setFiles] = useState({ attestation: null, bulletin: null });
  const [busy, setBusy] = useState({});
  const upload = async (key, file) => {
    if (!file) return;
    if (file.size > 1024 * 1024) return toast.error("Le fichier ne doit pas dépasser 1 Mo.");
    if (!["application/pdf", "image/jpeg", "image/png"].includes(file.type)) return toast.error("Formats acceptés : PDF, JPG, JPEG et PNG.");
    setBusy((p) => ({ ...p, [key]: true }));
    try {
      const result = await dispatch(uploadFile({ file, category: "document", key: `student-${student._id}-${key}` })).unwrap();
      const metadata = { name: file.name, size: file.size, url: result?.data?.url, public_id: result?.data?.public_id };
      if (!metadata.url) throw new Error("URL du fichier absente dans la réponse du serveur.");
      setFiles((p) => ({ ...p, [key]: metadata }));
      onUploaded?.(key, metadata);
      toast.success("Fichier téléversé.");
    } catch (err) {
      toast.error(typeof err === "string" ? err : err?.message || "Échec du téléversement.");
    } finally { setBusy((p) => ({ ...p, [key]: false })); }
  };
  const field = (key, title, desc) => <div className="rounded-2xl border border-slate-200 p-5 dark:border-slate-700">
    <h3 className="font-semibold text-slate-900 dark:text-white">{title}</h3><p className="mt-1 text-sm text-slate-500">{desc}</p>
    <label className="mt-4 flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed border-slate-200 px-4 py-6 text-center hover:border-indigo-400 dark:border-slate-700">
      {busy[key] ? <LoaderCircle size={24} className="animate-spin text-indigo-600"/> : <UploadCloud size={24} className="text-indigo-600"/>}
      <span className="mt-2 text-sm font-semibold">{busy[key] ? "Téléversement..." : "Choisir un fichier"}</span><span className="mt-1 text-xs text-slate-400">PDF, JPG, JPEG ou PNG · 1 Mo maximum</span>
      <input type="file" className="hidden" accept=".pdf,.jpg,.jpeg,.png" disabled={busy[key]} onChange={(e) => { upload(key, e.target.files?.[0]); e.target.value = ""; }}/>
    </label>
    {files[key] && <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300"><span className="flex min-w-0 items-center gap-2 truncate"><CheckCircle2 size={16}/>{files[key].name}</span><a href={files[key].url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold">Voir <ExternalLink size={13}/></a></div>}
  </div>;
  return <Modal open={!!student} onClose={onClose} title="Joindre un dossier" subtitle={`Ajouter des pièces au dossier de ${student?.nom || "l'élève"}`} icon={FolderUp}>
    <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200">Le téléversement utilise le mécanisme Cloudinary de Student.jsx. L'enregistrement permanent dans StudentFolder nécessite l'endpoint backend de gestion du dossier.</div>
    <div className="space-y-4">{field("attestation", "Attestation de naissance", "Attestation ou certificat de naissance de l'élève.")}{field("bulletin", "Bulletin scolaire précédent", "Dernier bulletin ou document scolaire précédent.")}</div>
    <div className="mt-6 flex justify-end"><button type="button" onClick={onClose} className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white">Terminer</button></div>
  </Modal>;
}



function EditStudentModal({ student, onClose, onSuccess }) {
  const dispatch = useDispatch();
  const saving = useSelector((state) => state.student?.updateLoading || false);

  const [form, setForm] = useState({
    nom: student?.nom || "",
    postnom: student?.postnom || "",
    prenom: student?.prenom || "",
    sexe: student?.sexe || "",
    nationalite: student?.nationalite || "",
    adresse: student?.adresse || "",
    dateNaissance: student?.dateNaissance
      ? new Date(student.dateNaissance).toISOString().slice(0, 10)
      : "",
    nomPere: student?.nomPere || "",
    nomMere: student?.nomMere || "",
    telephonePere: student?.telephonePere || "",
    telephoneMere: student?.telephoneMere || "",
  });

  const change = (field, value) =>
    setForm((previous) => ({ ...previous, [field]: value }));

  const submit = async (event) => {
    event.preventDefault();

    if (!form.nom.trim() || !form.postnom.trim()) {
      toast.error("Le nom et le postnom sont obligatoires.");
      return;
    }

    try {
      await dispatch(
        updateStudentProfile({
          id: student._id,
          data: {
            ...form,
            nom: form.nom.trim(),
            postnom: form.postnom.trim(),
            prenom: form.prenom.trim(),
            nationalite: form.nationalite.trim(),
            adresse: form.adresse.trim(),
            nomPere: form.nomPere.trim(),
            nomMere: form.nomMere.trim(),
            telephonePere: form.telephonePere.trim(),
            telephoneMere: form.telephoneMere.trim(),
          },
          toast,
        })
      ).unwrap();

      onSuccess?.();
      onClose();
    } catch (error) {
      // Le thunk affiche déjà le message d'erreur avec toast.
      console.error("Modification de l'élève :", error);
    }
  };

  const field = (label, name, options = {}) => (
    <div>
      <label className={labelClass}>{label}</label>
      {options.select ? (
        <select
          className={inputClass}
          value={form[name]}
          onChange={(event) => change(name, event.target.value)}
        >
          <option value="">Sélectionner</option>
          {options.select.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          className={inputClass}
          type={options.type || "text"}
          value={form[name]}
          onChange={(event) => change(name, event.target.value)}
          placeholder={options.placeholder || ""}
        />
      )}
    </div>
  );

  return (
    <Modal
      open={!!student}
      onClose={onClose}
      title="Modifier le dossier de l'élève"
      subtitle="Actualisez les informations personnelles et familiales"
      icon={UserRound}
      size="xl"
    >
      <form onSubmit={submit} className="space-y-6">
        <div className="rounded-xl border border-indigo-100 bg-indigo-50 p-4 text-sm text-indigo-800 dark:border-indigo-900 dark:bg-indigo-950/30 dark:text-indigo-200">
          Le matricule de l'élève est conservé et ne peut pas être modifié ici.
        </div>

        <section>
          <h3 className="mb-4 text-sm font-bold uppercase tracking-wide text-slate-500">
            Identité de l'élève
          </h3>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {field("Nom *", "nom")}
            {field("Postnom *", "postnom")}
            {field("Prénom", "prenom")}
            {field("Sexe", "sexe", {
              select: [
                { value: "M", label: "Masculin" },
                { value: "F", label: "Féminin" },
              ],
            })}
            {field("Date de naissance", "dateNaissance", { type: "date" })}
            {field("Nationalité", "nationalite")}
            {field("Adresse", "adresse")}
          </div>
        </section>

        <section className="border-t border-slate-100 pt-5 dark:border-slate-800">
          <h3 className="mb-4 text-sm font-bold uppercase tracking-wide text-slate-500">
            Informations des parents
          </h3>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {field("Nom du père", "nomPere")}
            {field("Téléphone du père", "telephonePere")}
            {field("Nom de la mère", "nomMere")}
            {field("Téléphone de la mère", "telephoneMere")}
          </div>
        </section>

        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 dark:border-slate-800 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <>
                <LoaderCircle size={17} className="animate-spin" />
                Enregistrement...
              </>
            ) : (
              <>
                <CheckCircle2 size={17} />
                Enregistrer les modifications
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default function StudentDetails() {
  const [showDocumentModal, setShowDocumentModal] = useState(false);
  const [showReEnrollmentModal, setShowReEnrollmentModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [uploadedDocuments, setUploadedDocuments] = useState({});
  const navigate = useNavigate();
  const { id } = useParams();
  const dispatch = useDispatch();

  const { studentDetails, detailsLoading, detailsError } = useSelector(
    (state) => state.student,
  );

  const reloadStudent = () => { if (id) dispatch(detailsStudent(id)); };

  useEffect(() => {
    if (id) dispatch(detailsStudent(id));
  }, [dispatch, id]);

  const dossier = studentDetails?.data;
  const student = dossier?.student;
  const rawRegistrations = dossier?.registers || [];
  const studentFolder = dossier?.studentFolder;

  const inscriptions = useMemo(
    () => rawRegistrations.map(normalizeRegistration),
    [rawRegistrations],
  );

  const payments = useMemo(
    () =>
      rawRegistrations.flatMap((registration) =>
        (registration.payments || []).map(normalizePayment),
      ),
    [rawRegistrations],
  );

  const documents = useMemo(() => {
    const folder = studentFolder || {};
    return [
      normalizeDocument("Attestation", folder.attestation),
      normalizeDocument("Bulletin", folder.bulletin),
      normalizeDocument(
        "Certificat de naissance",
        folder.birthCertificate || folder.certificatNaissance,
      ),
      normalizeDocument(
        "Fiche d’inscription",
        folder.registrationForm || folder.ficheInscription,
      ),
      ...Object.entries(uploadedDocuments).map(([key, value]) => normalizeDocument(key === "attestation" ? "Attestation" : "Bulletin", value)),
    ].filter(Boolean);
  }, [studentFolder, uploadedDocuments]);

  const fullName = [student?.nom, student?.postnom, student?.prenom]
    .filter(Boolean)
    .join(" ");

  const initials = fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const currentRegistration =
    inscriptions.find(
      (registration) =>
        registration.yearStatus === "ONGOING" &&
        registration.registerStatus === "ACTIVE",
    ) ||
    inscriptions.find(
      (registration) => registration.registerStatus === "ACTIVE",
    ) ||
    inscriptions[0];

  const schoolYear = currentRegistration?.year || "Non renseignée";
  const classGroup = currentRegistration?.classGroupId || {};
  const cycleName =
    currentRegistration?.cycle ||
    getName(classGroup.cycleId) ||
    "Non renseigné";
  const className =
    currentRegistration?.class || getName(classGroup) || "Non renseignée";
  const sectionName =
    currentRegistration?.section ||
    getName(classGroup.sectionId) ||
    "Non renseignée";
  const optionName =
    currentRegistration?.option ||
    getName(classGroup.optionId) ||
    "Non renseignée";
  const activeRegistration = Boolean(
    currentRegistration?.registerStatus === "ACTIVE",
  );

  if (detailsLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f4f6fb] dark:bg-[#080d19]">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
          <p className="text-sm text-slate-500">
            Chargement du dossier de l’élève...
          </p>
        </div>
      </div>
    );
  }

  if (detailsError && !student) {
    const errorMessage =
      typeof detailsError === "string"
        ? detailsError
        : detailsError?.message ||
          "Impossible de charger le dossier de l’élève.";

    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f4f6fb] p-6 dark:bg-[#080d19]">
        <div className="rounded-2xl border border-red-200 bg-white p-8 text-center dark:border-red-900 dark:bg-slate-900">
          <h2 className="font-semibold text-red-600">Erreur de chargement</h2>
          <p className="mt-2 text-sm text-slate-500">{errorMessage}</p>
          <button
            onClick={() => dispatch(detailsStudent(id))}
            className="mt-5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Réessayer
          </button>
          <button
            onClick={() => navigate(-1)}
            className="ml-2 mt-5 rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300"
          >
            Retour
          </button>
        </div>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f4f6fb] dark:bg-[#080d19]">
        <p className="text-slate-500">Aucun dossier trouvé pour cet élève.</p>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-[#f4f6fb] p-4 dark:bg-[#080d19] sm:p-6 lg:p-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="mx-auto max-w-[1500px] space-y-6"
      >
        {/* TOP BAR */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              aria-label="Retour"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-indigo-300 hover:text-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <span>Administration</span>
                <ChevronRight size={13} />
                <span>Élèves</span>
                <ChevronRight size={13} />
                <span className="font-medium text-indigo-600 dark:text-indigo-400">
                  Dossier élève
                </span>
              </div>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                Dossier scolaire
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900">
            <CalendarDays size={16} className="text-indigo-500" />
            <span className="text-sm text-slate-500 dark:text-slate-400">
              Année scolaire
            </span>
            <span className="text-sm font-bold text-slate-800 dark:text-white">
              {schoolYear}
            </span>
          </div>
        </div>

        {/* STUDENT HERO */}
        <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#172554] via-[#312e81] to-[#4338ca] shadow-xl shadow-indigo-950/10">
          {/* Décoration */}
          <div className="pointer-events-none absolute -right-20 -top-32 h-96 w-96 rounded-full border-[45px] border-white/[0.04]" />
          <div className="pointer-events-none absolute -right-5 bottom-[-170px] h-96 w-96 rounded-full border-[45px] border-white/[0.04]" />

          <div className="relative p-6 sm:p-8 lg:p-9">
            {/* IDENTITÉ + ACTIONS */}
            <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
              {/* Identité de l'élève */}
              <div className="flex min-w-0 flex-1 flex-col gap-5 sm:flex-row sm:items-start">
                {/* Initiales */}
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-[24px] border border-white/20 bg-white/10 text-2xl font-bold text-white shadow-lg backdrop-blur-sm sm:h-24 sm:w-24 sm:text-3xl">
                  {initials || "ÉL"}
                </div>

                {/* Informations principales */}
                <div className="min-w-0 flex-1">
                  {/* Badges */}
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-wide ${
                        activeRegistration
                          ? "border-emerald-300/20 bg-emerald-400/15 text-emerald-200"
                          : "border-amber-300/20 bg-amber-400/15 text-amber-200"
                      }`}
                    >
                      <span
                        className={`mr-1.5 inline-block h-1.5 w-1.5 rounded-full ${
                          activeRegistration ? "bg-emerald-400" : "bg-amber-400"
                        }`}
                      />

                      {activeRegistration
                        ? "Inscription active"
                        : "Inscription non active"}
                    </span>

                    <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-[11px] font-medium text-indigo-100">
                      {schoolYear}
                    </span>

                    {student.matricule && (
                      <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-[11px] font-medium text-indigo-100">
                        {student.matricule}
                      </span>
                    )}
                  </div>

                  {/* Nom complet */}
                  <h2 className="break-words text-2xl font-bold tracking-tight text-white sm:text-3xl">
                    {fullName || "Nom non renseigné"}
                  </h2>

                  {/* Informations académiques */}
                  <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-indigo-100/85">
                    <span className="flex items-center gap-2">
                      <GraduationCap size={16} />
                      {cycleName}
                    </span>

                    <span className="flex items-center gap-2">
                      <BookOpen size={15} />
                      {className}
                    </span>

                    <span className="flex items-center gap-2">
                      <UserRound size={15} />
                      {student.sexe === "M"
                        ? "Masculin"
                        : student.sexe === "F"
                          ? "Féminin"
                          : "Non renseigné"}
                    </span>
                  </div>
                </div>
              </div>

              {/* ACTIONS À DROITE */}
              <div className="flex shrink-0 flex-col gap-3 sm:flex-row xl:w-56 xl:flex-col">
                {/* Modifier le dossier */}
                <button
                  type="button"
                  onClick={() => setShowEditModal(true)}
                  className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-semibold text-white shadow-sm backdrop-blur-sm transition hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-white/50"
                >
                  <UserRound size={18} />
                  <span>Modifier</span>
                </button>

                {/* Joindre un dossier */}
                <button
                  type="button"
                  onClick={() => setShowDocumentModal(true)}
                  className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-semibold text-white shadow-sm backdrop-blur-sm transition hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-white/50"
                >
                  <FolderUp size={18} />
                  <span>Joindre un dossier</span>
                </button>

                {/* Réinscrire */}
                <button
                  type="button"
                  onClick={() => setShowReEnrollmentModal(true)}
                  className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-indigo-700 shadow-md transition hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-white/50"
                >
                  <GraduationCap size={18} />
                  <span>Réinscrire</span>
                </button>
              </div>
            </div>

            {/* Séparation */}
            <div className="my-7 border-t border-white/10" />

            {/* PREMIÈRE LIGNE D'INFORMATIONS */}
            <div className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <p className="text-xs font-medium text-indigo-200/65">
                  Date de naissance
                </p>
                <p className="mt-2 text-sm font-semibold text-white">
                  {formatDate(student.dateNaissance)}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-indigo-200/65">
                  Téléphone du père
                </p>
                <p className="mt-2 text-sm font-semibold text-white">
                  {student.telephonePere || "Non renseigné"}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-indigo-200/65">
                  Section
                </p>
                <p className="mt-2 text-sm font-semibold text-white">
                  {sectionName}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-indigo-200/65">Option</p>
                <p className="mt-2 text-sm font-semibold text-white">
                  {optionName}
                </p>
              </div>
            </div>

            {/* DEUXIÈME LIGNE D'INFORMATIONS */}
            <div className="mt-6 grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <p className="text-xs font-medium text-indigo-200/65">
                  Lieu de naissance
                </p>
                <p className="mt-2 text-sm font-semibold text-white">
                  {student.lieuNaissance || "Non renseigné"}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-indigo-200/65">
                  Téléphone de la mère
                </p>
                <p className="mt-2 text-sm font-semibold text-white">
                  {student.telephoneMere || "Non renseigné"}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-indigo-200/65">
                  Nationalité
                </p>
                <p className="mt-2 text-sm font-semibold text-white">
                  {student.nationalite || "Non renseignée"}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-indigo-200/65">
                  Adresse
                </p>
                <p className="mt-2 break-words text-sm font-semibold text-white">
                  {student.adresse || "Non renseignée"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* OVERVIEW */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="group flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-slate-200/50 dark:border-slate-800 dark:bg-slate-900 dark:hover:shadow-black/20">
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                Parcours scolaire
              </p>
              <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                {inscriptions.length}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Inscription(s) enregistrée(s)
              </p>
            </div>
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 transition group-hover:bg-indigo-600 group-hover:text-white dark:bg-indigo-500/10 dark:text-indigo-400">
              <GraduationCap size={25} />
            </div>
          </div>

          <div className="group flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-slate-200/50 dark:border-slate-800 dark:bg-slate-900 dark:hover:shadow-black/20">
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                Paiements enregistrés
              </p>
              <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                {payments.length}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Opération(s) financière(s)
              </p>
            </div>
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 transition group-hover:bg-emerald-600 group-hover:text-white dark:bg-emerald-500/10 dark:text-emerald-400">
              <Wallet size={24} />
            </div>
          </div>

          <div className="group flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-slate-200/50 dark:border-slate-800 dark:bg-slate-900 dark:hover:shadow-black/20">
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                Dossier documentaire
              </p>
              <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                {documents.length}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Document(s) disponible(s)
              </p>
            </div>
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-600 transition group-hover:bg-violet-600 group-hover:text-white dark:bg-violet-500/10 dark:text-violet-400">
              <FolderOpen size={24} />
            </div>
          </div>
        </div>

        {/* ================= SCHOOL AND FINANCE HISTORY ================= */}

        <div className="space-y-6">
          {/* ================= ACADEMIC HISTORY ================= */}

          <section className="min-w-0 overflow-hidden rounded-[24px] border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 px-5 py-5 sm:px-7 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                  <GraduationCap size={21} />
                </div>

                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white">
                    Historique scolaire
                  </h3>

                  <p className="mt-1 text-xs text-slate-400">
                    Années scolaires et inscriptions précédentes
                  </p>
                </div>
              </div>

              <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                {inscriptions.length} inscription(s)
              </span>
            </div>

            {/* Content */}
            <div className="min-w-0 p-4 sm:p-7">
              <StudentInfo inscriptions={inscriptions} />
            </div>
          </section>

          {/* ================= FINANCIAL HISTORY ================= */}

          <section className="min-w-0 overflow-hidden rounded-[24px] border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 px-5 py-5 sm:px-7 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                  <Wallet size={21} />
                </div>

                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white">
                    Historique financier
                  </h3>

                  <p className="mt-1 text-xs text-slate-400">
                    Paiements et opérations financières enregistrées
                  </p>
                </div>
              </div>

              <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                {payments.length} paiement(s)
              </span>
            </div>

            {/* Content */}
            <div className="min-w-0 p-4 sm:p-7">
              <PaidStudentInfo payments={payments} />
            </div>
          </section>
        </div>

        {/* DOCUMENTS */}
        <div className="overflow-hidden rounded-[24px] border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-5 dark:border-slate-800">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400">
              <FolderOpen size={20} />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 dark:text-white">
                Documents de l’élève
              </h3>
              <p className="mt-0.5 text-xs text-slate-400">
                Pièces justificatives et documents scolaires
              </p>
            </div>
          </div>
          <div className="p-5 sm:p-6">
            <FolderStudent documents={documents} />
          </div>
        </div>
      </motion.div>
    </div>

    {showEditModal && (
      <EditStudentModal
        student={student}
        onClose={() => setShowEditModal(false)}
        onSuccess={reloadStudent}
      />
    )}

    {showDocumentModal && (
      <DocumentUploadModal
        student={student}
        onClose={() => setShowDocumentModal(false)}
        onUploaded={(key, metadata) => setUploadedDocuments((prev) => ({ ...prev, [key]: metadata }))}
      />
    )}

    {showReEnrollmentModal && (
      <StudentReEnrollmentModal
        student={student}
        onClose={() => setShowReEnrollmentModal(false)}
        onSuccess={reloadStudent}
      />
    )}
    </>
  );
}