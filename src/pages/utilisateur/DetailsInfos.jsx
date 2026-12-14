
import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  UserRound,
  Mail,
  Phone,
  ShieldCheck,
  School,
  CalendarDays,
  MapPin,
  BadgeCheck,
  CircleUserRound,
  Pencil,
  Lock,
  LockOpen,
  RefreshCw,
  X,
  AlertTriangle,
  CheckCircle2,
  Languages,
  Save,
} from "lucide-react";

import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";

import {
  detailsUser,
  updateUser,
  toggleUserStatus,
  clearSelectedUser,
} from "../../features/user/userSlice";

/* =====================================================
   HELPERS
===================================================== */

const getRole = (role) => {
  if (typeof role === "object" && role !== null) {
    return String(role.code || role.name || "").toUpperCase();
  }

  return String(role || "").toUpperCase();
};

const ROLE_LABELS = {
  SUPER_ADMIN: "Super administrateur",
  ADMIN: "Administrateur",
  PROMOTER: "Promoteur",
  MANAGER: "Gestionnaire",
  CAISSIER: "Caissier",
  SECRETAIRE: "Secrétaire",
};

const formatRole = (role) => {
  const key = getRole(role);
  return ROLE_LABELS[key] || key || "Non défini";
};

const formatDate = (date) => {
  if (!date) return "Non renseigné";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Non renseigné";

  return parsed.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const getValue = (value) => {
  if (value === undefined || value === null || value === "") {
    return "Non renseigné";
  }

  return value;
};

const getId = (user) => String(user?._id || user?.id || "");

const getPermissions = (user) => {
  if (!Array.isArray(user?.permissions)) return [];

  return user.permissions.map((permission) =>
    typeof permission === "string"
      ? permission
      : permission?.code || permission?.name || ""
  );
};

/* =====================================================
   REUSABLE COMPONENTS
===================================================== */

const SectionHeader = ({ icon: Icon, title, description }) => (
  <div className="mb-6 flex items-center gap-3">
    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
      <Icon size={21} />
    </div>

    <div>
      <h2 className="font-bold text-gray-900">{title}</h2>
      <p className="mt-0.5 text-xs text-gray-500">{description}</p>
    </div>
  </div>
);

const InfoItem = ({ icon: Icon, label, value }) => (
  <div className="flex min-w-0 items-start gap-3 rounded-xl border border-gray-100 bg-gray-50 p-4">
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-gray-500 shadow-sm">
      <Icon size={18} />
    </div>

    <div className="min-w-0 flex-1">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="mt-1 break-words text-sm font-semibold text-gray-800">
        {getValue(value)}
      </p>
    </div>
  </div>
);

const StatusBadge = ({ active, accountStatus }) => {
  if (accountStatus === "PENDING_ACTIVATION") {
    return (
      <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
        En attente d'activation
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
        active
          ? "bg-green-50 text-green-700"
          : "bg-red-50 text-red-700"
      }`}
    >
      <span
        className={`h-2 w-2 rounded-full ${
          active ? "bg-green-500" : "bg-red-500"
        }`}
      />
      {active ? "Compte actif" : "Compte désactivé"}
    </span>
  );
};

const LoadingScreen = () => (
  <div className="flex min-h-[400px] items-center justify-center">
    <div className="text-center">
      <RefreshCw
        size={35}
        className="mx-auto animate-spin text-blue-600"
      />
      <p className="mt-4 text-sm text-gray-500">
        Chargement des informations...
      </p>
    </div>
  </div>
);

/* =====================================================
   MODAL MODIFICATION
===================================================== */

const EditUserModal = ({
  user,
  onClose,
  onSave,
  saving,
}) => {
  const [name, setName] = useState(user?.name || "");

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!name.trim()) {
      toast.error("Le nom est obligatoire.");
      return;
    }

    onSave(name.trim());
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">

        <div className="flex items-center justify-between border-b border-gray-100 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Pencil size={20} />
            </div>

            <div>
              <h2 className="font-bold text-gray-900">
                Modifier l'utilisateur
              </h2>
              <p className="text-xs text-gray-500">
                Modifier les informations personnelles
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-5 p-6">

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Nom complet
              </label>

              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Nom complet de l'utilisateur"
                disabled={saving}
                autoFocus
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="rounded-xl bg-blue-50 p-4 text-xs leading-5 text-blue-800">
              Pour des raisons de sécurité, le rôle, l'adresse e-mail et le nom d'utilisateur ne sont pas modifiables depuis cette opération.
            </div>

          </div>

          <div className="flex justify-end gap-3 border-t border-gray-100 bg-gray-50 p-5">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-100"
            >
              Annuler
            </button>

            <button
              type="submit"
              disabled={saving || !name.trim()}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? (
                <RefreshCw size={16} className="animate-spin" />
              ) : (
                <Save size={16} />
              )}

              {saving ? "Enregistrement..." : "Enregistrer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* =====================================================
   MODAL ACTIVATION / DESACTIVATION
===================================================== */

const StatusUserModal = ({
  user,
  onClose,
  onConfirm,
  processing,
}) => {
  const isActive = Boolean(user?.isActive);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">

        <div className="flex items-center justify-between border-b border-gray-100 p-5">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                isActive
                  ? "bg-red-50 text-red-600"
                  : "bg-green-50 text-green-600"
              }`}
            >
              {isActive ? <Lock size={21} /> : <LockOpen size={21} />}
            </div>

            <div>
              <h2 className="font-bold text-gray-900">
                {isActive ? "Désactiver le compte" : "Activer le compte"}
              </h2>

              <p className="text-xs text-gray-500">
                Confirmation de l'opération
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={processing}
            className="rounded-lg p-2 text-gray-400 hover:bg-gray-100"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-5 p-6">

          <div className="text-center">
            <div
              className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${
                isActive
                  ? "bg-red-50 text-red-600"
                  : "bg-green-50 text-green-600"
              }`}
            >
              {isActive ? (
                <AlertTriangle size={30} />
              ) : (
                <CheckCircle2 size={30} />
              )}
            </div>

            <h3 className="mt-4 text-lg font-bold text-gray-900">
              {user?.name}
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              @{user?.nomUtilisateur}
            </p>
          </div>

          <div
            className={`rounded-xl p-4 text-sm leading-6 ${
              isActive
                ? "bg-red-50 text-red-800"
                : "bg-green-50 text-green-800"
            }`}
          >
            {isActive
              ? "Attention : cet utilisateur ne pourra plus accéder à Academix ERP après la désactivation de son compte."
              : "Le compte de cet utilisateur sera réactivé. Il pourra de nouveau accéder à Academix ERP."}
          </div>

          <p className="text-center text-sm font-semibold text-gray-700">
            {isActive
              ? "Voulez-vous vraiment continuer ?"
              : "Confirmez-vous cette activation ?"}
          </p>
        </div>

        <div className="flex justify-end gap-3 border-t border-gray-100 bg-gray-50 p-5">
          <button
            type="button"
            onClick={onClose}
            disabled={processing}
            className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-100"
          >
            Annuler
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={processing}
            className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50 ${
              isActive
                ? "bg-red-600 hover:bg-red-700"
                : "bg-green-600 hover:bg-green-700"
            }`}
          >
            {processing ? (
              <RefreshCw size={16} className="animate-spin" />
            ) : isActive ? (
              <Lock size={16} />
            ) : (
              <LockOpen size={16} />
            )}

            {processing
              ? "Traitement..."
              : isActive
                ? "Oui, désactiver"
                : "Oui, activer"}
          </button>
        </div>
      </div>
    </div>
  );
};

/* =====================================================
   DETAILS INFOS
===================================================== */

const DetailsInfos = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { id } = useParams();

  const [showEditModal, setShowEditModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);

  const {
    user,
    loadingDetails,
    detailsError,
    updating,
    togglingStatus,
  } = useSelector((state) => state.user);

  const authData = useSelector((state) => state.auth?.user);
  const currentUser = authData?.user || authData || {};

  /* ================= ROLE & PERMISSIONS ================= */

  const currentRole = getRole(
    currentUser.roleCode || currentUser.role
  );

  const targetRole = getRole(user?.role);

  const isSelf = getId(currentUser) === String(id);

  const isProtectedAccount =
    targetRole === "SUPER_ADMIN" ||
    Boolean(user?.isPrimaryAdmin) ||
    Boolean(user?.isPrimaryPromoter);

  const isPendingActivation =
    user?.accountStatus === "PENDING_ACTIVATION";

  const permissions = useMemo(
    () => getPermissions(currentUser),
    [currentUser]
  );

  const canEdit =
    currentRole === "ADMIN" &&
    !isSelf &&
    !isProtectedAccount &&
    permissions.includes("users.update");

  const requiredTogglePermission = user?.isActive
    ? currentRole === "SUPER_ADMIN"
      ? "platform.users.disable"
      : "users.disable"
    : currentRole === "SUPER_ADMIN"
      ? "platform.users.activate"
      : "users.activate";

  const canToggleStatus =
    !isSelf &&
    !isProtectedAccount &&
    !isPendingActivation &&
    (currentRole === "SUPER_ADMIN" || currentRole === "ADMIN") &&
    permissions.includes(requiredTogglePermission);

  /* ================= FETCH ================= */

  useEffect(() => {
    if (!id) return;

    dispatch(clearSelectedUser());
    dispatch(detailsUser(id));

  }, [dispatch, id]);

  /* ================= REFRESH ================= */

  const handleRefresh = async () => {
    try {
      await dispatch(detailsUser(id)).unwrap();
      toast.success("Informations actualisées.");
    } catch (error) {
      toast.error(
        typeof error === "string"
          ? error
          : "Impossible d'actualiser les informations."
      );
    }
  };

  /* ================= UPDATE USER ================= */

  const handleUpdateUser = async (name) => {
    try {
      await dispatch(
        updateUser({
          id,
          data: { name },
        })
      ).unwrap();

      await dispatch(detailsUser(id)).unwrap();

      setShowEditModal(false);
      toast.success("Utilisateur modifié avec succès.");

    } catch (error) {
      toast.error(
        typeof error === "string"
          ? error
          : "Impossible de modifier cet utilisateur."
      );
    }
  };

  /* ================= TOGGLE USER STATUS ================= */

  const handleToggleStatus = async () => {
    if (!canToggleStatus) {
      toast.error("Vous ne possédez pas la permission nécessaire.");
      return;
    }

    try {
      await dispatch(toggleUserStatus(id)).unwrap();

      await dispatch(detailsUser(id)).unwrap();

      setShowStatusModal(false);

      toast.success(
        user.isActive
          ? "Utilisateur désactivé avec succès."
          : "Utilisateur activé avec succès."
      );

    } catch (error) {
      toast.error(
        typeof error === "string"
          ? error
          : "Impossible de modifier le statut du compte."
      );
    }
  };

  /* ================= LOADING ================= */

  if (loadingDetails && (!user || getId(user) !== String(id))) {
    return <LoadingScreen />;
  }

  /* ================= ERROR ================= */

  if (detailsError && (!user || getId(user) !== String(id))) {
    return (
      <div className="flex min-h-[400px] items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <AlertTriangle
            size={35}
            className="mx-auto text-red-500"
          />

          <h2 className="mt-4 font-bold text-gray-900">
            Impossible de charger cet utilisateur
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            {detailsError}
          </p>

          <button
            onClick={handleRefresh}
            className="mt-5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white"
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  if (!user || getId(user) !== String(id)) {
    return (
      <div className="p-6 text-center text-gray-500">
        Utilisateur introuvable.
      </div>
    );
  }

  /* ================= DATA ================= */

  const initials = user.name
    ? user.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part.charAt(0))
        .join("")
        .toUpperCase()
    : "U";

  const school = user.school;

  /* =====================================================
     RENDER
  ===================================================== */

  return (
    <div className="space-y-6 p-4 md:p-6">

      {/* HEADER */}

      <div className="rounded-2xl bg-gradient-to-r from-slate-950 via-blue-900 to-indigo-800 p-6 text-white shadow-sm">

        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">

          <div className="flex items-center gap-4">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-2xl font-bold">
              {initials}
            </div>

            <div>
              <h1 className="text-2xl font-bold md:text-3xl">
                {getValue(user.name)}
              </h1>

              <p className="mt-1 text-sm text-blue-100">
                @{getValue(user.nomUtilisateur)}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold">
                  {formatRole(user.role)}
                </span>

                <StatusBadge
                  active={Boolean(user.isActive)}
                  accountStatus={user.accountStatus}
                />
              </div>
            </div>
          </div>

          {/* ACTIONS */}

          <div className="flex flex-wrap gap-3">

            <button
              type="button"
              onClick={() => navigate("/users")}
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-semibold hover:bg-white/20"
            >
              <ArrowLeft size={17} />
              Retour
            </button>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={loadingDetails}
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-semibold hover:bg-white/20 disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={loadingDetails ? "animate-spin" : ""}
              />
              Actualiser
            </button>

            {canEdit && (
              <button
                type="button"
                onClick={() => setShowEditModal(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-blue-900 hover:bg-blue-50"
              >
                <Pencil size={17} />
                Modifier
              </button>
            )}

            {canToggleStatus && (
              <button
                type="button"
                onClick={() => setShowStatusModal(true)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold ${
                  user.isActive
                    ? "bg-red-100 text-red-700 hover:bg-red-200"
                    : "bg-green-100 text-green-700 hover:bg-green-200"
                }`}
              >
                {user.isActive ? (
                  <Lock size={17} />
                ) : (
                  <LockOpen size={17} />
                )}

                {user.isActive ? "Désactiver" : "Activer"}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* NOTICES */}

      {isProtectedAccount && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <ShieldCheck className="shrink-0 text-amber-600" />
          <p className="text-sm text-amber-800">
            Ce compte principal ou SUPER_ADMIN est protégé. Les actions de modification et de désactivation ne sont pas disponibles.
          </p>
        </div>
      )}

      {isPendingActivation && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <AlertTriangle className="shrink-0 text-amber-600" />
          <p className="text-sm text-amber-800">
            Ce compte est en attente d'activation par e-mail. Il ne peut pas être activé ou désactivé administrativement.
          </p>
        </div>
      )}

      {isSelf && (
        <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4">
          <ShieldCheck className="shrink-0 text-blue-600" />
          <p className="text-sm text-blue-800">
            Vous consultez votre propre compte. Les actions de modification et de désactivation ne sont pas disponibles ici.
          </p>
        </div>
      )}

      {/* CONTENT */}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

        {/* PERSONAL INFORMATION */}

        <section className="space-y-6 lg:col-span-1">
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

            <SectionHeader
              icon={CircleUserRound}
              title="Profil utilisateur"
              description="Informations personnelles"
            />

            <div className="space-y-4">
              <InfoItem
                icon={UserRound}
                label="Nom complet"
                value={user.name}
              />

              <InfoItem
                icon={Mail}
                label="Adresse email"
                value={user.email}
              />

              <InfoItem
                icon={Phone}
                label="Téléphone"
                value={user.phone}
              />

              <InfoItem
                icon={UserRound}
                label="Sexe"
                value={user.sexe}
              />

              <InfoItem
                icon={MapPin}
                label="Ville"
                value={user.ville}
              />

              <InfoItem
                icon={Languages}
                label="Langue préférée"
                value={user.preferredLanguage}
              />
            </div>
          </div>
        </section>

        {/* ACCOUNT INFORMATION */}

        <section className="space-y-6 lg:col-span-2">

          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

            <SectionHeader
              icon={ShieldCheck}
              title="Informations du compte"
              description="Accès et permissions utilisateur"
            />

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

              <InfoItem
                icon={UserRound}
                label="Nom d'utilisateur"
                value={user.nomUtilisateur}
              />

              <InfoItem
                icon={ShieldCheck}
                label="Rôle"
                value={formatRole(user.role)}
              />

              <InfoItem
                icon={BadgeCheck}
                label="Statut du compte"
                value={user.accountStatus}
              />

              <InfoItem
                icon={CalendarDays}
                label="Date de création"
                value={formatDate(user.createdAt)}
              />

              <InfoItem
                icon={CalendarDays}
                label="Dernière mise à jour"
                value={formatDate(user.updatedAt)}
              />

            </div>

            <div className="mt-6 border-t border-gray-100 pt-5">
              <h3 className="mb-4 text-sm font-bold text-gray-800">
                Vérification du compte
              </h3>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

                <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-4">
                  <CheckCircle2 className={
                    user.emailVerifiedAt
                      ? "text-green-600"
                      : "text-amber-500"
                  } />

                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      {user.emailVerifiedAt
                        ? "Email vérifié"
                        : "Email non vérifié"}
                    </p>

                    <p className="text-xs text-gray-500">
                      {formatDate(user.emailVerifiedAt)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-4">
                  <CheckCircle2 className={
                    user.mustChangePassword
                      ? "text-amber-500"
                      : "text-green-600"
                  } />

                  <div>
                    <p className="text-sm font-semibold text-gray-800">
                      Mot de passe
                    </p>

                    <p className="text-xs text-gray-500">
                      {user.mustChangePassword
                        ? "Changement requis"
                        : "Configuré"}
                    </p>
                  </div>
                </div>

              </div>
            </div>
          </div>

          {/* SCHOOL */}

          {school && (
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

              <SectionHeader
                icon={School}
                title="École associée"
                description="Établissement de rattachement"
              />

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <InfoItem
                  icon={School}
                  label="Nom de l'établissement"
                  value={school.name || school.schoolName}
                />

                <InfoItem
                  icon={MapPin}
                  label="Adresse de l'établissement"
                  value={school.address}
                />
              </div>
            </div>
          )}

          {/* ACCOUNT STATUS */}

          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

            <SectionHeader
              icon={ShieldCheck}
              title="Gestion du compte"
              description="État actuel du compte utilisateur"
            />

            <div className="flex flex-col justify-between gap-4 rounded-xl bg-gray-50 p-5 sm:flex-row sm:items-center">

              <div>
                <p className="text-sm font-semibold text-gray-800">
                  Accès à Academix ERP
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  {user.isActive
                    ? "Cet utilisateur peut accéder à la plateforme."
                    : "Cet utilisateur ne peut pas accéder à la plateforme."}
                </p>
              </div>

              <StatusBadge
                active={Boolean(user.isActive)}
                accountStatus={user.accountStatus}
              />
            </div>

          </div>
        </section>
      </div>

      {/* MODAL EDIT */}

      {showEditModal && (
        <EditUserModal
          user={user}
          onClose={() => setShowEditModal(false)}
          onSave={handleUpdateUser}
          saving={updating}
        />
      )}

      {/* MODAL STATUS */}

      {showStatusModal && (
        <StatusUserModal
          user={user}
          onClose={() => setShowStatusModal(false)}
          onConfirm={handleToggleStatus}
          processing={togglingStatus}
        />
      )}

    </div>
  );
};

export default DetailsInfos;
