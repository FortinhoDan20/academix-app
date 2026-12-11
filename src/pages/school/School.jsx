import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Search, Plus, Eye, Pencil, School2, Filter, X, MapPin, Phone, Mail,
  UserRound, ShieldCheck, ShieldBan, UnlockKeyhole, BadgeCheck, AlertTriangle,
  Building2, CheckCircle2, Power, ChevronLeft, ChevronRight, Check, Globe2,
  Languages, ClipboardCheck, UserCog, Hash, RefreshCw, Loader2,
} from "lucide-react";
import {
  createSchool, fetchSchools, fetchSchoolById, updateSchool,
  activateSchool, disableSchool,
  clearSchoolError, clearSchoolMessages,
} from "../../features/school/schoolSlice";

const emptySchoolForm = {
  schoolName: "",
  address: "",
  country: "République démocratique du Congo",
  countryCode: "CD",
  province: "",
  city: "",
  commune: "",
  neighborhood: "",
  street: "",
  streetNumber: "",
  postalCode: "",
  phone: "",
  email: "",
  logo: "",
  languageModel: "MONOLINGUAL",
  instructionLanguages: ["français"],
  promoter: { name: "", email: "" },
  admin: { name: "", email: "" },
};

const cn = (...classes) => classes.filter(Boolean).join(" ");
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const getId = (school) => school?._id || school?.id;

// Adaptation des noms du backend vers les libellés utilisés par l'interface.
const normalizeSchool = (school = {}) => ({
  ...school,
  id: getId(school),
  name: school.schoolName || school.name || "Établissement sans nom",
  city: school.city || "—",
  promoter: school.promoter?.name || school.promoterName || "—",
  promoterEmail: school.promoter?.email || school.promoterEmail || "",
  admin: school.admin?.name || school.adminName || "—",
  adminEmail: school.admin?.email || school.adminEmail || "",
  students: Number(school.studentsCount ?? school.totalStudents ?? 0),
  billingStatus: school.exempt === false ? "ACTIVE" : "EXEMPT",
});

const Modal = ({ title, description, onClose, children, size = "max-w-xl" }) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-3 backdrop-blur-sm sm:p-5"
    onMouseDown={(event) => event.target === event.currentTarget && onClose()}
  >
    <section className={cn("flex max-h-[94vh] w-full flex-col overflow-hidden rounded-3xl bg-white shadow-2xl dark:bg-gray-900", size)}>
      <header className="flex shrink-0 items-start justify-between border-b border-slate-100 px-5 py-4 sm:px-7 sm:py-5 dark:border-gray-800">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h2>
          {description && <p className="mt-1 text-sm text-slate-500 dark:text-gray-400">{description}</p>}
        </div>
        <button onClick={onClose} type="button" aria-label="Fermer" className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-gray-800 dark:hover:text-white">
          <X size={19} />
        </button>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
    </section>
  </div>
);

const Field = ({ label, icon: Icon, required = false, hint, className = "", ...props }) => (
  <label className={cn("block", className)}>
    <span className="mb-1.5 flex items-center gap-1 text-sm font-semibold text-slate-700 dark:text-gray-200">
      {label}{required && <span className="text-rose-500">*</span>}
    </span>
    <div className="relative">
      {Icon && <Icon size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />}
      <input {...props} className={cn("w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:ring-4 focus:ring-sky-500/10 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:focus:bg-gray-800", Icon && "pl-10", className)} />
    </div>
    {hint && <span className="mt-1 block text-xs text-slate-400">{hint}</span>}
  </label>
);

const SelectField = ({ label, required = false, children, ...props }) => (
  <label className="block">
    <span className="mb-1.5 flex items-center gap-1 text-sm font-semibold text-slate-700 dark:text-gray-200">{label}{required && <span className="text-rose-500">*</span>}</span>
    <select {...props} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-sky-500 focus:bg-white focus:ring-4 focus:ring-sky-500/10 dark:border-gray-700 dark:bg-gray-800 dark:text-white">{children}</select>
  </label>
);

const StatusBadge = ({ status, billing = false }) => {
  if (billing) {
    const exempt = status !== "ACTIVE";
    return <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold", exempt ? "bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300" : "bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300")}>{exempt ? "Exonéré" : "Non exonéré"}</span>;
  }
  const config = {
    ACTIVE: ["Actif", "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300", "bg-emerald-500"],
    PENDING_ACTIVATION: ["En attente", "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300", "bg-amber-500"],
    INACTIVE: ["Désactivé", "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300", "bg-rose-500"],
    SUSPENDED: ["Suspendu", "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300", "bg-rose-500"],
    DRAFT: ["Brouillon", "bg-slate-100 text-slate-700 dark:bg-gray-700 dark:text-gray-200", "bg-slate-400"],
  };
  const [label, color, dot] = config[status] || [status || "Inconnu", "bg-slate-100 text-slate-700 dark:bg-gray-700 dark:text-gray-200", "bg-slate-400"];
  return <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold", color)}><span className={cn("h-1.5 w-1.5 rounded-full", dot)} />{label}</span>;
};

const StatCard = ({ label, value, hint, icon: Icon, tone }) => (
  <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
    <div className="flex items-start justify-between gap-3"><div><p className="text-sm font-medium text-slate-500 dark:text-gray-400">{label}</p><p className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">{value}</p><p className="mt-1 text-xs text-slate-400 dark:text-gray-500">{hint}</p></div><div className={cn("flex h-12 w-12 items-center justify-center rounded-2xl", tone)}><Icon size={22} /></div></div>
  </div>
);

const steps = [
  { title: "Établissement", subtitle: "Identité et localisation", icon: School2 },
  { title: "Promoteur", subtitle: "Responsable propriétaire", icon: UserRound },
  { title: "Administrateur", subtitle: "Responsable de gestion", icon: UserCog },
  { title: "Vérification", subtitle: "Aperçu avant création", icon: ClipboardCheck },
];

const School = () => {
  const dispatch = useDispatch();
  const {
    schools: rawSchools = [], meta = {}, loading, creating, updating,
    changingStatus, fetchingDetails, error, successMessage,
  } = useSelector((state) => state.school || {});

  const schools = useMemo(() => rawSchools.map(normalizeSchool), [rawSchools]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(emptySchoolForm);
  const [step, setStep] = useState(0);
  const [stepError, setStepError] = useState("");
  const [page, setPage] = useState(1);
  const limit = 20;

  useEffect(() => {
    dispatch(fetchSchools({ page, limit }));
  }, [dispatch, page]);

  useEffect(() => {
    if (error) setStepError(error);
  }, [error]);

  const filteredSchools = useMemo(() => schools.filter((school) => {
    const term = search.trim().toLowerCase();
    const searchable = [school.name, school.schoolCode, school.promoter, school.city, school.email, school.promoterEmail, school.adminEmail];
    const matchesSearch = !term || searchable.some((value) => String(value || "").toLowerCase().includes(term));
    const matchesStatus = statusFilter === "ALL" || school.status === statusFilter;
    return matchesSearch && matchesStatus;
  }), [schools, search, statusFilter]);

  const activeSchools = schools.filter((school) => school.status === "ACTIVE").length;
  const pendingSchools = schools.filter((school) => school.status === "PENDING_ACTIVATION").length;
  const inactiveSchools = schools.filter((school) => ["INACTIVE", "SUSPENDED"].includes(school.status)).length;

  const updateForm = (field, value) => setForm((current) => ({ ...current, [field]: value }));
  const updatePerson = (person, field, value) => setForm((current) => ({ ...current, [person]: { ...current[person], [field]: value } }));

  const closeModal = () => {
    setModal(null);
    setStepError("");
    dispatch(clearSchoolMessages());
  };

  const openCreate = () => {
    dispatch(clearSchoolMessages());
    setForm({ ...emptySchoolForm, instructionLanguages: ["français"] });
    setStep(0);
    setStepError("");
    setModal({ type: "create" });
  };

  const openEdit = (school) => {
    setForm({
      ...emptySchoolForm,
      schoolName: school.schoolName || school.name || "",
      address: school.address || "",
      country: school.country || "République démocratique du Congo",
      countryCode: school.countryCode || "CD",
      province: school.province || "",
      city: school.city || "",
      commune: school.commune || "",
      neighborhood: school.neighborhood || "",
      street: school.street || "",
      streetNumber: school.streetNumber || "",
      postalCode: school.postalCode || "",
      phone: school.phone || "",
      email: school.email || "",
      logo: school.logo || "",
    });
    dispatch(clearSchoolMessages());
    setModal({ type: "edit", school });
  };

  const openView = async (school) => {
    dispatch(clearSchoolMessages());
    setModal({ type: "view", school, loading: true });
    try {
      const details = await dispatch(fetchSchoolById(getId(school))).unwrap();
      setModal({ type: "view", school: normalizeSchool(details), loading: false });
    } catch (requestError) {
      setModal({ type: "view", school, loading: false, error: requestError });
    }
  };

  const validateStep = (currentStep) => {
    if (currentStep === 0) {
      const requiredFields = [
        ["schoolName", "Le nom de l'établissement"], ["address", "L'adresse"],
        ["country", "Le pays"], ["countryCode", "Le code du pays"],
        ["province", "La province"], ["city", "La ville"], ["commune", "La commune"],
      ];
      const missing = requiredFields.find(([key]) => !String(form[key] || "").trim());
      if (missing) return `${missing[1]} est obligatoire.`;
      if (!/^[A-Za-z]{2,3}$/.test(form.countryCode.trim())) return "Le code du pays doit contenir 2 ou 3 lettres.";
      if (!Array.isArray(form.instructionLanguages) || form.instructionLanguages.length === 0) return "Sélectionnez au moins une langue d'enseignement.";
      if (form.languageModel === "MONOLINGUAL" && form.instructionLanguages.length !== 1) return "Le modèle monolingue exige exactement une langue.";
      if (form.languageModel === "BILINGUAL" && form.instructionLanguages.length !== 2) return "Le modèle bilingue exige exactement deux langues.";
      if (form.languageModel === "MULTILINGUAL" && form.instructionLanguages.length < 3) return "Le modèle multilingue exige au moins trois langues.";
    }
    if (currentStep === 1 || currentStep === 2) {
      const person = currentStep === 1 ? form.promoter : form.admin;
      const role = currentStep === 1 ? "promoteur" : "administrateur";
      if (!person.name.trim()) return `Le nom complet du ${role} est obligatoire.`;
      if (!person.email.trim()) return `L'adresse e-mail du ${role} est obligatoire.`;
      if (!emailPattern.test(person.email.trim())) return `L'adresse e-mail du ${role} n'est pas valide.`;
    }
    if (currentStep === 2 && form.promoter.email.trim().toLowerCase() === form.admin.email.trim().toLowerCase()) {
      return "Le PROMOTER et l'ADMIN doivent avoir deux adresses e-mail différentes.";
    }
    return "";
  };

  const goNext = () => {
    const validationError = validateStep(step);
    if (validationError) { setStepError(validationError); return; }
    setStepError("");
    setStep((current) => Math.min(current + 1, 3));
  };

  const goBack = () => { setStepError(""); setStep((current) => Math.max(current - 1, 0)); };

  const saveSchool = async (event) => {
    event?.preventDefault?.();
    const validationError = validateStep(0) || validateStep(1) || validateStep(2);
    if (validationError) { setStepError(validationError); return; }
    setStepError("");
    dispatch(clearSchoolMessages());
    try {
      const response = await dispatch(createSchool({
        ...form,
        countryCode: form.countryCode.trim().toUpperCase(),
        promoter: { name: form.promoter.name.trim(), email: form.promoter.email.trim().toLowerCase() },
        admin: { name: form.admin.name.trim(), email: form.admin.email.trim().toLowerCase() },
        samePerson: false,
      })).unwrap();
      setModal({ type: "created", result: response.data });
      setStep(0);
      dispatch(fetchSchools({ page, limit }));
    } catch (requestError) {
      setStepError(requestError || "La création de l'établissement a échoué.");
    }
  };

  const saveEdit = async (event) => {
    event.preventDefault();
    const required = ["schoolName", "address", "country", "countryCode", "province", "city", "commune"];
    const missing = required.find((key) => !String(form[key] || "").trim());
    if (missing) { setStepError(`Le champ ${missing} est obligatoire.`); return; }
    setStepError("");
    try {
      await dispatch(updateSchool({ id: getId(modal.school), data: {
        schoolName: form.schoolName.trim(), address: form.address.trim(),
        country: form.country.trim(), countryCode: form.countryCode.trim().toUpperCase(),
        province: form.province.trim(), city: form.city.trim(), commune: form.commune.trim(),
        neighborhood: form.neighborhood, street: form.street, streetNumber: form.streetNumber,
        postalCode: form.postalCode, phone: form.phone, email: form.email, logo: form.logo,
      } })).unwrap();
      setModal(null);
      dispatch(fetchSchools({ page, limit }));
    } catch (requestError) {
      setStepError(requestError || "La modification a échoué.");
    }
  };

  const confirmStatusChange = async () => {
    const school = modal.school;
    const shouldActivate = modal.nextStatus === "ACTIVE";
    try {
      if (shouldActivate) await dispatch(activateSchool(getId(school))).unwrap();
      else await dispatch(disableSchool(getId(school))).unwrap();
      setModal(null);
      dispatch(fetchSchools({ page, limit }));
    } catch (requestError) {
      setStepError(requestError || "Le changement de statut a échoué.");
    }
  };

  const toggleLanguage = (language) => {
    setForm((current) => {
      const exists = current.instructionLanguages.includes(language);
      const instructionLanguages = exists ? current.instructionLanguages.filter((item) => item !== language) : [...current.instructionLanguages, language];
      return { ...current, instructionLanguages };
    });
  };

  const renderCreateStep = () => {
    if (step === 0) return (
      <div className="space-y-5">
        <div className="rounded-2xl border border-sky-100 bg-sky-50/80 p-4 dark:border-sky-900/50 dark:bg-sky-950/30">
          <div className="flex items-center gap-2 text-sm font-bold text-sky-900 dark:text-sky-200"><School2 size={18} /> Identité de l'établissement</div>
          <p className="mt-1 text-xs leading-5 text-sky-800/80 dark:text-sky-200/70">Les champs marqués d'un astérisque sont obligatoires pour enregistrer l'établissement.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field className="sm:col-span-2" label="Nom officiel de l'établissement" icon={School2} required value={form.schoolName} onChange={(e) => updateForm("schoolName", e.target.value)} placeholder="Ex. Complexe Scolaire Les Élites" maxLength={200} />
          <Field label="Pays" icon={Globe2} required value={form.country} onChange={(e) => updateForm("country", e.target.value)} />
          <Field label="Code du pays" icon={Hash} required value={form.countryCode} onChange={(e) => updateForm("countryCode", e.target.value.toUpperCase())} maxLength={3} />
          <Field label="Province / Région" icon={MapPin} required value={form.province} onChange={(e) => updateForm("province", e.target.value)} placeholder="Ex. Tshopo" />
          <Field label="Ville" icon={MapPin} required value={form.city} onChange={(e) => updateForm("city", e.target.value)} placeholder="Ex. Kisangani" />
          <Field label="Commune" icon={MapPin} required value={form.commune} onChange={(e) => updateForm("commune", e.target.value)} />
          <Field label="Quartier" icon={MapPin} value={form.neighborhood} onChange={(e) => updateForm("neighborhood", e.target.value)} />
          <Field label="Avenue / Rue" icon={MapPin} value={form.street} onChange={(e) => updateForm("street", e.target.value)} />
          <Field label="Numéro" icon={Hash} value={form.streetNumber} onChange={(e) => updateForm("streetNumber", e.target.value)} />
          <Field label="Code postal" icon={Hash} value={form.postalCode} onChange={(e) => updateForm("postalCode", e.target.value)} />
          <Field className="sm:col-span-2" label="Adresse complète" icon={MapPin} required value={form.address} onChange={(e) => updateForm("address", e.target.value)} />
          <Field label="Téléphone de l'établissement" icon={Phone} value={form.phone} onChange={(e) => updateForm("phone", e.target.value)} placeholder="+243 ..." />
          <Field label="E-mail de l'établissement" icon={Mail} type="email" value={form.email} onChange={(e) => updateForm("email", e.target.value)} placeholder="contact@ecole.cd" />
          <Field className="sm:col-span-2" label="URL du logo (facultatif)" value={form.logo} onChange={(e) => updateForm("logo", e.target.value)} placeholder="https://..." />
        </div>
        <div className="border-t border-slate-100 pt-5 dark:border-gray-800">
          <div className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-white"><Languages size={17} className="text-sky-700" /> Modèle linguistique et langues d'enseignement</div>
          <SelectField label="Modèle linguistique" required value={form.languageModel} onChange={(e) => updateForm("languageModel", e.target.value)}>
            <option value="MONOLINGUAL">Monolingue — 1 langue</option><option value="BILINGUAL">Bilingue — 2 langues</option><option value="MULTILINGUAL">Multilingue — 3 langues ou plus</option>
          </SelectField>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {["français", "anglais", "lingala", "swahili", "tshiluba", "kikongo"].map((language) => (
              <label key={language} className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-700 transition hover:border-sky-300 dark:border-gray-700 dark:text-gray-200">
                <input type="checkbox" checked={form.instructionLanguages.includes(language)} onChange={() => toggleLanguage(language)} className="h-4 w-4 rounded border-slate-300 text-sky-700 focus:ring-sky-500" />
                <span className="capitalize">{language}</span>
              </label>
            ))}
          </div>
          <p className="mt-2 text-xs text-slate-400">Langues sélectionnées : {form.instructionLanguages.length}</p>
        </div>
      </div>
    );

    if (step === 1 || step === 2) {
      const isPromoter = step === 1;
      const person = isPromoter ? form.promoter : form.admin;
      const roleLabel = isPromoter ? "PROMOTER" : "ADMIN";
      return (
        <div className="space-y-5">
          <div className={cn("rounded-2xl border p-4", isPromoter ? "border-violet-100 bg-violet-50/80 dark:border-violet-900/50 dark:bg-violet-950/30" : "border-emerald-100 bg-emerald-50/80 dark:border-emerald-900/50 dark:bg-emerald-950/30")}>
            <div className={cn("flex items-center gap-2 text-sm font-bold", isPromoter ? "text-violet-900 dark:text-violet-200" : "text-emerald-900 dark:text-emerald-200")}>{isPromoter ? <UserRound size={18} /> : <UserCog size={18} />} Informations du compte {roleLabel}</div>
            <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-gray-300">{isPromoter ? "Le PROMOTER est le responsable propriétaire de l'établissement. Son compte est distinct de celui de l'ADMIN." : "L'ADMIN est le responsable de la gestion de l'établissement sur Academix ERP. Il dispose de son propre compte."}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field className="sm:col-span-2" label="Nom complet" icon={UserRound} required value={person.name} onChange={(e) => updatePerson(isPromoter ? "promoter" : "admin", "name", e.target.value)} placeholder={isPromoter ? "Nom complet du promoteur" : "Nom complet de l'administrateur"} maxLength={150} />
            <Field className="sm:col-span-2" label="Adresse e-mail" icon={Mail} type="email" required value={person.email} onChange={(e) => updatePerson(isPromoter ? "promoter" : "admin", "email", e.target.value)} placeholder={isPromoter ? "promoteur@exemple.com" : "admin@exemple.com"} />
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
            <div className="flex items-center gap-2 font-bold"><AlertTriangle size={15} /> Adresse e-mail obligatoire</div>
            Cette adresse sera utilisée pour le compte utilisateur et l'envoi du lien d'activation. Elle doit être valide, unique sur toute la plateforme et différente de celle de l'autre responsable.
          </div>
          {step === 2 && form.promoter.email.trim().toLowerCase() === form.admin.email.trim().toLowerCase() && form.admin.email && <p className="text-sm font-medium text-rose-600">L'adresse e-mail de l'ADMIN doit être différente de celle du PROMOTER.</p>}
        </div>
      );
    }

    return (
      <div className="space-y-5">
        <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/30">
          <div className="flex items-center gap-2 font-bold text-emerald-900 dark:text-emerald-200"><CheckCircle2 size={18} /> Vérifiez les informations avant l'enregistrement</div>
          <p className="mt-1 text-xs leading-5 text-emerald-800/80 dark:text-emerald-200/70">La création initialisera l'établissement ainsi que les comptes PROMOTER et ADMIN. L'établissement sera en attente d'activation.</p>
        </div>
        <ReviewSection title="Établissement" icon={School2} onEdit={() => setStep(0)}>
          <ReviewItem label="Nom" value={form.schoolName} /><ReviewItem label="Adresse" value={form.address} /><ReviewItem label="Pays" value={`${form.country} (${form.countryCode})`} /><ReviewItem label="Province / Ville" value={`${form.province} · ${form.city}`} /><ReviewItem label="Commune" value={form.commune} /><ReviewItem label="Téléphone" value={form.phone || "Non renseigné"} /><ReviewItem label="E-mail établissement" value={form.email || "Non renseigné"} /><ReviewItem label="Langues" value={form.instructionLanguages.join(", ")} />
        </ReviewSection>
        <ReviewSection title="Promoteur" icon={UserRound} onEdit={() => setStep(1)}><ReviewItem label="Nom complet" value={form.promoter.name} /><ReviewItem label="E-mail" value={form.promoter.email} /></ReviewSection>
        <ReviewSection title="Administrateur" icon={UserCog} onEdit={() => setStep(2)}><ReviewItem label="Nom complet" value={form.admin.name} /><ReviewItem label="E-mail" value={form.admin.email} /></ReviewSection>
        <div className="rounded-xl border border-sky-100 bg-sky-50 p-3 text-xs leading-5 text-sky-900 dark:border-sky-900/50 dark:bg-sky-950/30 dark:text-sky-200"><strong>À savoir :</strong> l'établissement sera enregistré avec le statut « En attente d'activation » et sera exonéré de la contribution selon les règles actuelles de la plateforme.</div>
      </div>
    );
  };

  return (
    <main className="min-h-screen space-y-6 bg-slate-50/70 pb-8 dark:bg-gray-950">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-sky-950 to-blue-800 px-6 py-7 text-white shadow-lg sm:px-8">
        <div className="pointer-events-none absolute -right-12 -top-24 h-72 w-72 rounded-full border-[38px] border-white/5" />
        <div className="pointer-events-none absolute -bottom-32 right-1/3 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div><div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-sky-100"><Building2 size={14} /> ADMINISTRATION DE LA PLATEFORME</div><h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Gestion des établissements</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-sky-100/80">Centralisez les établissements inscrits sur Academix ERP et gérez leur accès ainsi que leur statut de contribution.</p></div>
          <div className="flex gap-2">
            <button onClick={() => dispatch(fetchSchools({ page, limit }))} disabled={loading} className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-bold text-white transition hover:bg-white/20 disabled:opacity-60"><RefreshCw size={17} className={loading ? "animate-spin" : ""} /> Actualiser</button>
            <button onClick={openCreate} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-sky-950 shadow-sm transition hover:bg-sky-50"><Plus size={18} /> Nouvel établissement</button>
          </div>
        </div>
      </section>

      {(error || successMessage) && <div className={cn("flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm", error ? "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-300" : "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-300")}><span>{error || successMessage}</span><button onClick={() => dispatch(clearSchoolMessages())} aria-label="Fermer"><X size={16} /></button></div>}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total établissements" value={meta.total ?? schools.length} hint="Total enregistré sur la plateforme" icon={School2} tone="bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300" />
        <StatCard label="Établissements actifs" value={activeSchools} hint="Sur la page affichée" icon={ShieldCheck} tone="bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300" />
        <StatCard label="En attente d'activation" value={pendingSchools} hint="Sur la page affichée" icon={AlertTriangle} tone="bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300" />
        <StatCard label="Désactivés / suspendus" value={inactiveSchools} hint="Sur la page affichée" icon={ShieldBan} tone="bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300" />
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 dark:border-gray-800 lg:flex-row lg:items-center lg:justify-between">
          <div><h2 className="font-bold text-slate-900 dark:text-white">Tous les établissements</h2><p className="mt-1 text-sm text-slate-500 dark:text-gray-400">{filteredSchools.length} résultat(s) sur cette page</p></div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative sm:w-80"><Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher un établissement..." className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-sky-500 focus:ring-4 focus:ring-sky-500/10 dark:border-gray-700 dark:bg-gray-800 dark:text-white" /></div>
            <div className="relative"><Filter className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} /><select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-9 text-sm font-medium text-slate-700 outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 sm:w-52"><option value="ALL">Tous les statuts</option><option value="ACTIVE">Actifs</option><option value="PENDING_ACTIVATION">En attente</option><option value="INACTIVE">Désactivés</option><option value="SUSPENDED">Suspendus</option></select></div>
          </div>
        </div>
        <div className="overflow-x-auto"><table className="w-full min-w-[1000px]">
          <thead className="bg-slate-50 text-slate-500 dark:bg-gray-800/70 dark:text-gray-400"><tr>{["Établissement", "Code", "Téléphone", "Ville", "Accès", "Contribution", "Actions"].map((heading) => <th key={heading} className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider">{heading}</th>)}</tr></thead>
          <tbody className="divide-y divide-slate-100 dark:divide-gray-800">
            {loading && schools.length === 0 && <tr><td colSpan="7" className="px-5 py-14 text-center text-sm text-slate-500"><Loader2 className="mx-auto mb-2 animate-spin" />Chargement des établissements...</td></tr>}
            {filteredSchools.map((school) => (
              <tr key={school.id} className="transition hover:bg-slate-50/80 dark:hover:bg-gray-800/40">
                <td className="px-5 py-4"><div className="flex items-center gap-3"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300"><School2 size={19} /></div><div><p className="font-semibold text-slate-800 dark:text-white">{school.name}</p><p className="mt-0.5 text-xs text-slate-400">{school.email || "E-mail non renseigné"}</p></div></div></td>
                <td className="px-5 py-4 text-sm font-semibold text-slate-600 dark:text-gray-300">{school.schoolCode || "—"}</td>
                <td className="px-5 py-4 text-sm text-slate-600 dark:text-gray-300">{school.phone || "—"}</td>
                <td className="px-5 py-4 text-sm text-slate-600 dark:text-gray-300">{school.city || "—"}</td>
                <td className="px-5 py-4"><StatusBadge status={school.status} /></td>
                <td className="px-5 py-4"><StatusBadge status={school.billingStatus} billing /></td>
                <td className="px-5 py-4"><div className="flex items-center gap-1.5">
                  <button title="Consulter" onClick={() => openView(school)} className="rounded-lg p-2 text-sky-700 transition hover:bg-sky-50 dark:text-sky-300 dark:hover:bg-sky-500/10"><Eye size={17} /></button>
                  <button title="Modifier" onClick={() => openEdit(school)} className="rounded-lg p-2 text-amber-600 transition hover:bg-amber-50 dark:text-amber-300 dark:hover:bg-amber-500/10"><Pencil size={17} /></button>
                  {school.status === "ACTIVE" ? <button title="Désactiver" onClick={() => { setStepError(""); setModal({ type: "status", school, nextStatus: "INACTIVE" }); }} className="rounded-lg p-2 text-rose-600 transition hover:bg-rose-50 dark:text-rose-300 dark:hover:bg-rose-500/10"><Power size={17} /></button> : school.status === "INACTIVE" ? <button title="Activer" onClick={() => { setStepError(""); setModal({ type: "status", school, nextStatus: "ACTIVE" }); }} className="rounded-lg p-2 text-emerald-600 transition hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-500/10"><UnlockKeyhole size={17} /></button> : null}
                </div></td>
              </tr>
            ))}
            {!loading && filteredSchools.length === 0 && <tr><td colSpan="7" className="px-5 py-14 text-center"><div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-gray-800"><Search size={21} /></div><p className="mt-3 font-semibold text-slate-700 dark:text-gray-200">Aucun établissement trouvé</p><p className="mt-1 text-sm text-slate-400">Modifiez votre recherche ou le filtre sélectionné.</p></td></tr>}
          </tbody>
        </table></div>
        <div className="flex items-center justify-between border-t border-slate-100 px-5 py-4 dark:border-gray-800">
          <p className="text-xs text-slate-500 dark:text-gray-400">Page {meta.page || page} sur {meta.totalPages || 1} · {meta.total ?? schools.length} établissement(s)</p>
          <div className="flex gap-2"><button disabled={!meta.hasPreviousPage || loading} onClick={() => setPage((current) => Math.max(1, current - 1))} className="rounded-lg border border-slate-200 p-2 text-slate-600 disabled:opacity-40 dark:border-gray-700 dark:text-gray-300"><ChevronLeft size={17} /></button><button disabled={!meta.hasNextPage || loading} onClick={() => setPage((current) => current + 1)} className="rounded-lg border border-slate-200 p-2 text-slate-600 disabled:opacity-40 dark:border-gray-700 dark:text-gray-300"><ChevronRight size={17} /></button></div>
        </div>
      </section>

      {modal?.type === "create" && (
        <Modal title="Créer un établissement" description="Suivez les quatre étapes pour enregistrer l'établissement et ses deux responsables." onClose={closeModal} size="max-w-4xl">
          <div className="border-b border-slate-100 px-5 py-5 sm:px-7 dark:border-gray-800"><div className="grid grid-cols-4 gap-2">{steps.map((item, index) => { const Icon = item.icon; const completed = index < step; const current = index === step; return <button key={item.title} type="button" onClick={() => { if (index < step) { setStep(index); setStepError(""); } }} className={cn("group min-w-0 text-left", index > step && "cursor-default")}><div className="flex items-center gap-2"><span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border text-sm font-bold transition", completed ? "border-emerald-600 bg-emerald-600 text-white" : current ? "border-sky-700 bg-sky-700 text-white shadow-lg shadow-sky-900/15" : "border-slate-200 bg-slate-50 text-slate-400 dark:border-gray-700 dark:bg-gray-800")}>{completed ? <Check size={17} /> : <Icon size={17} />}</span><span className={cn("hidden text-xs font-bold sm:block", current ? "text-sky-800 dark:text-sky-300" : completed ? "text-emerald-700 dark:text-emerald-300" : "text-slate-400")}>{item.title}</span></div><div className={cn("mt-2 h-1 rounded-full", completed || current ? "bg-sky-700" : "bg-slate-100 dark:bg-gray-800")} /><span className="mt-1 hidden text-[10px] text-slate-400 lg:block">{item.subtitle}</span></button>; })}</div></div>
          <div className="px-5 py-6 sm:px-7"><div className="mb-5"><p className="text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300">Étape {step + 1} sur 4</p><h3 className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">{steps[step].title}</h3><p className="mt-1 text-sm text-slate-500 dark:text-gray-400">{steps[step].subtitle}</p></div>{renderCreateStep()}{stepError && <div role="alert" className="mt-5 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-300"><AlertTriangle size={17} className="mt-0.5 shrink-0" />{stepError}</div>}</div>
          <footer className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7 dark:border-gray-800 dark:bg-gray-950/50"><button type="button" disabled={creating} onClick={() => step === 0 ? closeModal() : goBack()} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300">{step === 0 ? "Annuler" : <><ChevronLeft size={16} /> Précédent</>}</button>{step < 3 ? <button type="button" onClick={goNext} className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-900 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-sky-800">Continuer <ChevronRight size={16} /></button> : <button type="button" disabled={creating} onClick={saveSchool} className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60">{creating ? <Loader2 size={17} className="animate-spin" /> : <CheckCircle2 size={17} />}{creating ? "Création en cours..." : "Enregistrer l'établissement"}</button>}</footer>
        </Modal>
      )}

      {modal?.type === "created" && (
        <Modal title="Établissement créé" description="Le serveur a enregistré l'établissement et les deux comptes responsables." onClose={closeModal} size="max-w-lg">
          <div className="space-y-4 p-5 sm:p-7">
            <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/30"><div className="flex items-center gap-2 font-bold text-emerald-800 dark:text-emerald-200"><CheckCircle2 size={19} /> {modal.result?.school?.schoolName || "Établissement créé"}</div><p className="mt-2 text-sm text-emerald-800/80 dark:text-emerald-200/80">Code établissement : <strong>{modal.result?.school?.schoolCode || "Non retourné"}</strong></p><div className="mt-2"><StatusBadge status={modal.result?.school?.status || "PENDING_ACTIVATION"} /></div></div>
            {[{ label: "PROMOTER", user: modal.result?.promoter, activation: modal.result?.activation?.promoter }, { label: "ADMIN", user: modal.result?.admin, activation: modal.result?.activation?.admin }].map(({ label, user, activation }) => <div key={label} className="rounded-xl border border-slate-200 p-4 dark:border-gray-800"><p className="text-xs font-bold uppercase tracking-wide text-slate-500">Compte {label}</p><p className="mt-2 text-sm font-semibold text-slate-800 dark:text-white">{user?.name || "—"}</p><p className="text-sm text-slate-500">{user?.email || "—"}</p><p className="mt-1 text-sm text-slate-600 dark:text-gray-300">Nom d'utilisateur : <strong>{user?.username || "Non retourné"}</strong></p><p className={cn("mt-2 text-xs font-semibold", activation?.sent ? "text-emerald-700 dark:text-emerald-300" : "text-amber-700 dark:text-amber-300")}>{activation?.sent ? "Lien d'activation envoyé" : "Lien d'activation non envoyé"}</p>{activation?.message && <p className="mt-1 text-xs text-slate-500">{activation.message}</p>}</div>)}
            <div className="flex justify-end"><button onClick={closeModal} className="rounded-xl bg-sky-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-sky-800">Terminer</button></div>
          </div>
        </Modal>
      )}

      {modal?.type === "edit" && (
        <Modal title="Modifier l'établissement" description="Modifiez les informations générales et les coordonnées de l'établissement." onClose={closeModal} size="max-w-2xl">
          <form onSubmit={saveEdit} className="space-y-4 p-5 sm:p-7">
            <div className="grid gap-4 sm:grid-cols-2"><Field className="sm:col-span-2" label="Nom de l'établissement" icon={School2} required value={form.schoolName} onChange={(e) => updateForm("schoolName", e.target.value)} /><Field label="Pays" required value={form.country} onChange={(e) => updateForm("country", e.target.value)} /><Field label="Code pays" required value={form.countryCode} onChange={(e) => updateForm("countryCode", e.target.value.toUpperCase())} /><Field label="Province" required value={form.province} onChange={(e) => updateForm("province", e.target.value)} /><Field label="Ville" icon={MapPin} required value={form.city} onChange={(e) => updateForm("city", e.target.value)} /><Field label="Commune" required value={form.commune} onChange={(e) => updateForm("commune", e.target.value)} /><Field label="Téléphone" icon={Phone} value={form.phone} onChange={(e) => updateForm("phone", e.target.value)} /><Field label="E-mail établissement" icon={Mail} type="email" value={form.email} onChange={(e) => updateForm("email", e.target.value)} /><Field className="sm:col-span-2" label="Adresse complète" icon={MapPin} required value={form.address} onChange={(e) => updateForm("address", e.target.value)} /><Field label="Quartier" value={form.neighborhood} onChange={(e) => updateForm("neighborhood", e.target.value)} /><Field label="Rue / Avenue" value={form.street} onChange={(e) => updateForm("street", e.target.value)} /><Field label="Numéro" value={form.streetNumber} onChange={(e) => updateForm("streetNumber", e.target.value)} /><Field label="Code postal" value={form.postalCode} onChange={(e) => updateForm("postalCode", e.target.value)} /><Field className="sm:col-span-2" label="URL du logo" value={form.logo} onChange={(e) => updateForm("logo", e.target.value)} /></div>
            {stepError && <p role="alert" className="text-sm text-rose-600">{stepError}</p>}
            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end dark:border-gray-800"><button type="button" onClick={closeModal} className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 dark:border-gray-700 dark:text-gray-300">Annuler</button><button type="submit" disabled={updating} className="rounded-xl bg-sky-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-sky-800 disabled:opacity-60">{updating ? "Enregistrement..." : "Enregistrer les modifications"}</button></div>
          </form>
        </Modal>
      )}

      {modal?.type === "view" && (
        <Modal title="Détails de l'établissement" description="Informations générales et situation sur la plateforme." onClose={closeModal}>
          <div className="p-5 sm:p-7">
            {modal.loading || fetchingDetails ? <div className="py-10 text-center text-sm text-slate-500"><Loader2 className="mx-auto mb-2 animate-spin" />Chargement des détails...</div> : <>
              <div className="mb-5 flex items-center gap-3 rounded-2xl bg-slate-50 p-4 dark:bg-gray-800"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-100 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300"><School2 size={23} /></div><div><h3 className="font-bold text-slate-900 dark:text-white">{modal.school.name}</h3><p className="text-xs text-slate-500">Code établissement : {modal.school.schoolCode || "Non disponible"}</p></div></div>
              <div className="grid gap-3 sm:grid-cols-2">{[["Téléphone", modal.school.phone, Phone], ["E-mail établissement", modal.school.email, Mail], ["Pays", modal.school.country, Globe2], ["Province", modal.school.province, MapPin], ["Ville", modal.school.city, MapPin], ["Commune", modal.school.commune, MapPin], ["Quartier", modal.school.neighborhood, MapPin], ["Adresse", modal.school.address, MapPin], ["Rue", modal.school.street, MapPin], ["Code postal", modal.school.postalCode, Hash]].map(([label, value, Icon]) => <div key={label} className="rounded-xl border border-slate-100 p-3 dark:border-gray-800"><p className="text-xs text-slate-400">{label}</p><p className="mt-1 flex items-center gap-2 break-all text-sm font-semibold text-slate-800 dark:text-gray-200"><Icon size={15} className="shrink-0 text-slate-400" />{value || "Non renseigné"}</p></div>)}</div>
              <div className="mt-5 flex flex-wrap gap-2"><StatusBadge status={modal.school.status} /><StatusBadge status={modal.school.billingStatus} billing /></div>
            </>}
            {modal.error && <p className="mt-3 text-sm text-rose-600">{String(modal.error)}</p>}
            <div className="mt-6 flex justify-end"><button onClick={closeModal} className="rounded-xl bg-slate-100 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-200 dark:bg-gray-800 dark:text-gray-200">Fermer</button></div>
          </div>
        </Modal>
      )}

      {modal?.type === "status" && (
        <Modal title={modal.nextStatus === "INACTIVE" ? "Désactiver l'établissement" : "Activer l'établissement"} description={modal.school.name} onClose={closeModal} size="max-w-lg">
          <div className="p-5 sm:p-7">
            <div className={cn("flex gap-3 rounded-2xl p-4", modal.nextStatus === "INACTIVE" ? "bg-rose-50 text-rose-800 dark:bg-rose-950/30 dark:text-rose-200" : "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200")}>{modal.nextStatus === "INACTIVE" ? <AlertTriangle className="mt-0.5 shrink-0" size={20} /> : <UnlockKeyhole className="mt-0.5 shrink-0" size={20} />}<p className="text-sm leading-6">{modal.nextStatus === "INACTIVE" ? "La désactivation empêchera les utilisateurs de cet établissement d'accéder à la plateforme. Les sessions de l'établissement seront révoquées par le serveur." : "L'activation rétablira l'accès de l'établissement à la plateforme, sous réserve qu'il soit initialisé."}</p></div>
            {stepError && <p role="alert" className="mt-3 text-sm text-rose-600">{stepError}</p>}
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end"><button onClick={closeModal} disabled={changingStatus} className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 dark:border-gray-700 dark:text-gray-300">Annuler</button><button disabled={changingStatus} onClick={confirmStatusChange} className={cn("rounded-xl px-5 py-2.5 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50", modal.nextStatus === "INACTIVE" ? "bg-rose-600 hover:bg-rose-700" : "bg-emerald-600 hover:bg-emerald-700")}>{changingStatus ? "Traitement..." : modal.nextStatus === "INACTIVE" ? "Confirmer la désactivation" : "Confirmer l'activation"}</button></div>
          </div>
        </Modal>
      )}
    </main>
  );
};

function ReviewSection({ title, icon: Icon, onEdit, children }) {
  return <section className="rounded-2xl border border-slate-200 p-4 dark:border-gray-800"><div className="mb-3 flex items-center justify-between"><h4 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white"><Icon size={17} className="text-sky-700 dark:text-sky-300" />{title}</h4><button type="button" onClick={onEdit} className="text-xs font-bold text-sky-700 hover:underline dark:text-sky-300">Modifier</button></div><div className="grid gap-3 sm:grid-cols-2">{children}</div></section>;
}

function ReviewItem({ label, value }) {
  return <div><p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">{label}</p><p className="mt-1 break-words text-sm font-semibold text-slate-700 dark:text-gray-200">{value || "—"}</p></div>;
}

export default School;
