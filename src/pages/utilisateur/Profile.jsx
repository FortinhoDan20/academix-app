
import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  UserRound,
  Mail,
  AtSign,
  ShieldCheck,
  Building2,
  CalendarDays,
  Clock,
  Languages,
  CheckCircle2,
  XCircle,
  RefreshCw,
  LockKeyhole,
  BadgeCheck,
  GraduationCap,
  Fingerprint,
  ChevronRight,
  Info,
  UserCheck,
  KeyRound,
} from "lucide-react";

import { fetchMyProfile } from "../../features/user/userSlice";

/* =====================================================
   CONFIGURATION DES RÔLES
===================================================== */

const ROLE_LABELS = {
  super_admin: "Super administrateur",
  promoter: "Promoteur",
  admin: "Administrateur",
  manager: "Gestionnaire",
  caissier: "Caissier",
  secretaire: "Secrétaire",
};

const ROLE_COLORS = {
  super_admin: "bg-purple-50 text-purple-700 ring-purple-200",
  promoter: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  admin: "bg-blue-50 text-blue-700 ring-blue-200",
  manager: "bg-cyan-50 text-cyan-700 ring-cyan-200",
  caissier: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  secretaire: "bg-amber-50 text-amber-700 ring-amber-200",
};

/* =====================================================
   FONCTIONS UTILITAIRES
===================================================== */

const getRoleKey = (role) => {
  if (typeof role === "object" && role !== null) {
    return String(
      role.name || role.roleName || role.code || ""
    )
      .trim()
      .toLowerCase();
  }

  return String(role || "").trim().toLowerCase();
};

const formatRole = (role) => {
  const key = getRoleKey(role);

  return (
    ROLE_LABELS[key] ||
    key.replaceAll("_", " ") ||
    "Rôle non défini"
  );
};

const formatDate = (date, withTime = false) => {
  if (!date) return "Non renseigné";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Non renseigné";
  }

  return parsedDate.toLocaleString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    ...(withTime
      ? {
          hour: "2-digit",
          minute: "2-digit",
        }
      : {}),
  });
};

const getInitials = (name) => {
  if (!name) return "U";

  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
};

const getValue = (value) => {
  if (value === undefined || value === null || value === "") {
    return "Non renseigné";
  }

  return value;
};

/* =====================================================
   COMPOSANTS RÉUTILISABLES
===================================================== */

const SectionHeader = ({ icon: Icon, title, description }) => (
  <div className="mb-6 flex items-center gap-3">
    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
      <Icon size={21} />
    </div>

    <div>
      <h3 className="text-base font-bold text-gray-900">
        {title}
      </h3>

      <p className="mt-0.5 text-xs text-gray-500">
        {description}
      </p>
    </div>
  </div>
);

const InfoItem = ({ icon: Icon, label, value }) => (
  <div className="group flex min-w-0 items-start gap-3 rounded-xl border border-gray-100 bg-gray-50/70 p-4 transition-all duration-200 hover:border-blue-100 hover:bg-blue-50/40">
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gray-100 bg-white text-gray-500 shadow-sm transition-colors group-hover:text-blue-600">
      <Icon size={18} />
    </div>

    <div className="min-w-0 flex-1">
      <p className="text-xs font-medium text-gray-500">
        {label}
      </p>

      <p className="mt-1 break-words text-sm font-semibold text-gray-800">
        {getValue(value)}
      </p>
    </div>
  </div>
);

const RoleBadge = ({ role }) => {
  const key = getRoleKey(role);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ${
        ROLE_COLORS[key] ||
        "bg-gray-50 text-gray-700 ring-gray-200"
      }`}
    >
      <ShieldCheck size={14} />
      {formatRole(role)}
    </span>
  );
};

const StatusBadge = ({ active }) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ${
      active
        ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
        : "bg-red-50 text-red-700 ring-red-200"
    }`}
  >
    {active ? (
      <CheckCircle2 size={14} />
    ) : (
      <XCircle size={14} />
    )}

    {active ? "Compte actif" : "Compte inactif"}
  </span>
);

const VerificationItem = ({
  verified,
  label,
  pendingLabel,
}) => (
  <div className="flex items-start gap-3 rounded-xl border border-gray-100 bg-gray-50 p-4">
    <div
      className={`mt-0.5 ${
        verified ? "text-emerald-600" : "text-amber-600"
      }`}
    >
      {verified ? (
        <CheckCircle2 size={20} />
      ) : (
        <Info size={20} />
      )}
    </div>

    <div>
      <p className="text-sm font-semibold text-gray-800">
        {verified ? label : pendingLabel}
      </p>

      <p className="mt-1 text-xs leading-5 text-gray-500">
        {verified
          ? "Cette vérification est effectuée."
          : "Une action peut être nécessaire."}
      </p>
    </div>
  </div>
);

/* =====================================================
   SQUELETTE DE CHARGEMENT
===================================================== */

const LoadingProfile = () => (
  <div className="space-y-6 p-4 md:p-6 lg:p-8">
    <div className="h-8 w-48 animate-pulse rounded-lg bg-gray-200" />

    <div className="h-64 animate-pulse rounded-2xl bg-gray-100" />

    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
      {[1, 2, 3, 4].map((item) => (
        <div
          key={item}
          className="h-24 animate-pulse rounded-xl bg-gray-100"
        />
      ))}
    </div>
  </div>
);

/* =====================================================
   PAGE PROFILE
===================================================== */

const Profile = () => {
  const dispatch = useDispatch();

  const {
    myProfile,
    loadingMyProfile,
    myProfileError,
  } = useSelector((state) => state.user);

  /* =====================================================
     CHARGEMENT DU PROFIL
  ===================================================== */

  useEffect(() => {
    if (!myProfile) {
      dispatch(fetchMyProfile());
    }
  }, [dispatch, myProfile]);

  /* =====================================================
     ACTUALISATION
  ===================================================== */

  const handleRefresh = () => {
    dispatch(fetchMyProfile());
  };

  /* =====================================================
     CHARGEMENT INITIAL
  ===================================================== */

  if (loadingMyProfile && !myProfile) {
    return <LoadingProfile />;
  }

  /* =====================================================
     ERREUR SANS PROFIL
  ===================================================== */

  if (myProfileError && !myProfile) {
    return (
      <div className="flex min-h-[450px] items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-600">
            <XCircle size={30} />
          </div>

          <h2 className="mt-5 text-lg font-bold text-gray-900">
            Impossible de charger le profil
          </h2>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            {myProfileError}
          </p>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={loadingMyProfile}
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={loadingMyProfile ? "animate-spin" : ""}
            />
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  /* =====================================================
     AUCUNE DONNÉE
  ===================================================== */

  if (!myProfile) {
    return (
      <div className="p-6">
        <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center">
          <UserRound
            size={42}
            className="mx-auto text-gray-300"
          />

          <h2 className="mt-4 font-semibold text-gray-800">
            Aucun profil disponible
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Les informations de votre compte ne sont pas disponibles.
          </p>

          <button
            type="button"
            onClick={handleRefresh}
            className="mt-5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Actualiser
          </button>
        </div>
      </div>
    );
  }

  /* =====================================================
     DONNÉES UTILISATEUR
  ===================================================== */

  const user = myProfile;
  const school = user.school;

  const initials = getInitials(user.name);

  /* =====================================================
     AFFICHAGE
  ===================================================== */

  return (
    <div className="min-h-screen space-y-6 bg-gray-50/70 p-4 md:p-6 lg:p-8">

      {/* =================================================
          EN-TÊTE DE PAGE
      ================================================= */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-gray-400">
            <span>Paramètres</span>
            <ChevronRight size={13} />
            <span className="text-blue-600">Mon profil</span>
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-gray-900 md:text-3xl">
            Mon profil
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Gérez et consultez les informations de votre compte Academix.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={loadingMyProfile}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:border-blue-200 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={loadingMyProfile ? "animate-spin" : ""}
          />
          Actualiser
        </button>
      </div>

      {/* ERREUR LORS D'UNE ACTUALISATION */}
      {myProfileError && myProfile && (
        <div className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <Info size={19} />
          <span>
            Actualisation impossible. Les dernières informations chargées restent affichées.
          </span>
        </div>
      )}

      {/* =================================================
          CARTE IDENTITÉ
      ================================================= */}

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

        {/* BANNIÈRE */}

        <div className="relative z-0 h-36 overflow-hidden bg-gradient-to-r from-slate-950 via-blue-900 to-indigo-800 md:h-40">

          <div className="absolute -right-10 -top-24 h-64 w-64 rounded-full border-[30px] border-white/5" />

          <div className="absolute right-36 -bottom-32 h-64 w-64 rounded-full border-[25px] border-white/5" />

          <div className="absolute bottom-5 left-6 flex items-center gap-2 text-white/80">
            <GraduationCap size={21} />

            <span className="text-xs font-bold tracking-widest">
              ACADEMIX ERP
            </span>
          </div>
        </div>

        {/* IDENTITÉ UTILISATEUR */}

        <div className="relative z-10 px-5 pb-6 md:px-8">

          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">

            {/* AVATAR ET IDENTITÉ */}

            <div className="flex flex-col items-center gap-4 md:flex-row md:items-end">

              <div className="-mt-12 flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border-4 border-white bg-blue-100 text-3xl font-bold text-blue-700 shadow-lg">
                {initials}
              </div>

              <div className="pb-1 text-center md:text-left">

                <h2 className="text-xl font-bold text-gray-900 md:text-2xl">
                  {getValue(user.name)}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  {getValue(user.email)}
                </p>

                <div className="mt-3 flex flex-wrap justify-center gap-2 md:justify-start">
                  <RoleBadge role={user.role} />
                  <StatusBadge active={Boolean(user.isActive)} />
                </div>

              </div>
            </div>

            {/* IDENTIFIANT */}

            <div className="rounded-xl border border-gray-100 bg-gray-50 px-4 py-3 text-center md:text-right">

              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                Identifiant utilisateur
              </p>

              <div className="mt-1 flex items-center justify-center gap-2 text-sm font-semibold text-gray-700 md:justify-end">
                <Fingerprint size={17} className="shrink-0 text-blue-600" />

                <span className="max-w-[220px] break-all">
                  {user._id || user.id || "Non disponible"}
                </span>
              </div>

            </div>

          </div>
        </div>
      </div>

      {/* =================================================
          INFORMATIONS PERSONNELLES
      ================================================= */}

      <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-7">

        <SectionHeader
          icon={UserRound}
          title="Informations personnelles"
          description="Vos informations d'identification."
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">

          <InfoItem
            icon={UserRound}
            label="Nom complet"
            value={user.name}
          />

          <InfoItem
            icon={AtSign}
            label="Nom d'utilisateur"
            value={user.nomUtilisateur}
          />

          <InfoItem
            icon={Mail}
            label="Adresse email"
            value={user.email}
          />

          <InfoItem
            icon={Languages}
            label="Langue préférée"
            value={user.preferredLanguage}
          />

        </div>
      </section>

      {/* =================================================
          SÉCURITÉ ET COMPTE
      ================================================= */}

      <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-7">

        <SectionHeader
          icon={ShieldCheck}
          title="Sécurité et compte"
          description="Informations relatives à votre accès à Academix ERP."
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">

          <InfoItem
            icon={ShieldCheck}
            label="Rôle attribué"
            value={formatRole(user.role)}
          />

          <InfoItem
            icon={LockKeyhole}
            label="Statut du compte"
            value={user.accountStatus}
          />

          <InfoItem
            icon={CalendarDays}
            label="Date de création"
            value={formatDate(user.createdAt)}
          />

          <InfoItem
            icon={Clock}
            label="Dernière connexion"
            value={formatDate(user.lastLogin, true)}
          />

          <InfoItem
            icon={UserCheck}
            label="Administrateur principal"
            value={user.isPrimaryAdmin ? "Oui" : "Non"}
          />

          <InfoItem
            icon={BadgeCheck}
            label="Promoteur principal"
            value={user.isPrimaryPromoter ? "Oui" : "Non"}
          />

        </div>

        {/* VÉRIFICATION DU COMPTE */}

        <div className="mt-7 border-t border-gray-100 pt-6">

          <h4 className="mb-4 text-sm font-bold text-gray-800">
            Vérification du compte
          </h4>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

            <VerificationItem
              verified={Boolean(user.emailVerifiedAt)}
              label="Adresse email vérifiée"
              pendingLabel="Adresse email non vérifiée"
            />

            <VerificationItem
              verified={!user.mustChangePassword}
              label="Mot de passe configuré"
              pendingLabel="Changement de mot de passe requis"
            />

          </div>
        </div>
      </section>

      {/* =================================================
          INFORMATIONS ÉTABLISSEMENT
      ================================================= */}

      {school && (
        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-7">

          <SectionHeader
            icon={Building2}
            title="Établissement de rattachement"
            description="Informations sur votre établissement scolaire."
          />

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">

            <InfoItem
              icon={Building2}
              label="Nom de l'établissement"
              value={school.name}
            />

            <InfoItem
              icon={Building2}
              label="Adresse"
              value={school.address}
            />

          </div>
        </section>
      )}

      {/* =================================================
          MESSAGE DE SÉCURITÉ
      ================================================= */}

      <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/70 p-4">

        <div className="mt-0.5 text-blue-600">
          <ShieldCheck size={21} />
        </div>

        <div>
          <p className="text-sm font-bold text-blue-900">
            Protection de votre compte
          </p>

          <p className="mt-1 text-xs leading-5 text-blue-800/80">
            Les informations relatives aux rôles, aux permissions
            et aux paramètres de sécurité sont protégées.
            Leur modification est réservée aux opérations
            d'administration autorisées.
          </p>
        </div>
      </div>

    </div>
  );
};

export default Profile;
