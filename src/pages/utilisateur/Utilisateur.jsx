
import React, { useEffect, useMemo, useState } from "react";
import {
  Eye,
  Pencil,
  UserX,
  UserCheck,
  Search,
  Plus,
  Users,
  ShieldCheck,
  Ban,
  X,
  Loader2,
  Mail,
  User,
  AtSign,
  AlertCircle,
  Clock3,
  RefreshCw,
  CheckCircle2,
  Filter,
  ChevronDown,
  LockKeyhole,
  UnlockKeyhole,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import {
  schoolAllUsers,
  createUser,
  updateUser,
  toggleUserStatus,
} from "../../features/user/userSlice";

import { motion, AnimatePresence } from "framer-motion";

// ==================================================
// CONFIGURATION
// ==================================================

const ROLE_LABELS = {
  admin: "Administrateur",
  promoter: "Promoteur",
  manager: "Manager",
  caissier: "Caissier",
  secretaire: "Secrétaire",
  super_admin: "Super administrateur",
};

const ROLE_COLORS = {
  admin: "bg-violet-50 text-violet-700 ring-violet-200",
  promoter: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  manager: "bg-blue-50 text-blue-700 ring-blue-200",
  caissier: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  secretaire: "bg-amber-50 text-amber-700 ring-amber-200",
  super_admin: "bg-red-50 text-red-700 ring-red-200",
};

const STATUS_CONFIG = {
  ACTIVE: {
    label: "Actif",
    color: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    icon: CheckCircle2,
  },

  PENDING_ACTIVATION: {
    label: "En attente d'activation",
    color: "bg-amber-50 text-amber-700 ring-amber-200",
    icon: Clock3,
  },

  DISABLED: {
    label: "Bloqué",
    color: "bg-red-50 text-red-700 ring-red-200",
    icon: Ban,
  },
};

// ==================================================
// FONCTIONS UTILITAIRES
// ==================================================

const getUserId = (user) => user?._id || user?.id;

const getUserRole = (user) => {
  const role = user?.roleId || user?.role;

  if (typeof role === "string") {
    return role.toLowerCase();
  }

  return (
    role?.code?.toLowerCase() ||
    role?.name?.toLowerCase() ||
    ""
  );
};

const getUserStatus = (user) => {
  if (user?.accountStatus) {
    return user.accountStatus;
  }

  return user?.isActive ? "ACTIVE" : "DISABLED";
};

const getErrorMessage = (error) => {
  if (typeof error === "string") return error;

  return (
    error?.message ||
    error?.response?.data?.message ||
    "Une erreur est survenue. Veuillez réessayer."
  );
};

const formatDate = (date) => {
  if (!date) return "Jamais connecté";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date indisponible";
  }

  return parsedDate.toLocaleString("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

// ==================================================
// COMPOSANT MODALE
// ==================================================

const Modal = ({
  title,
  subtitle,
  onClose,
  children,
  maxWidth = "max-w-lg",
}) => {
  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.97 }}
        transition={{ duration: 0.2 }}
        className={`w-full ${maxWidth} overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-gray-800`}
      >
        <div className="flex items-start justify-between border-b border-gray-100 px-6 py-5 dark:border-gray-700">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              {title}
            </h2>

            {subtitle && (
              <p className="mt-1 text-sm text-gray-500">
                {subtitle}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-700"
            aria-label="Fermer"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6">{children}</div>
      </motion.div>
    </motion.div>
  );
};

// ==================================================
// CARTE STATISTIQUE
// ==================================================

const StatCard = ({
  title,
  value,
  icon: Icon,
  color,
  description,
}) => {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md dark:border-gray-700 dark:bg-gray-800">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
            {title}
          </p>

          <h3 className="mt-2 text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
            {value}
          </h3>

          <p className="mt-1 text-xs text-gray-400">
            {description}
          </p>
        </div>

        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={24} />
        </div>
      </div>
    </div>
  );
};

// ==================================================
// CHAMP DE FORMULAIRE
// ==================================================

const Field = ({ label, icon: Icon, ...props }) => {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-200">
        {label}
      </label>

      <div className="relative">
        {Icon && (
          <Icon
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
        )}

        <input
          {...props}
          className={`w-full rounded-xl border border-gray-200 bg-white py-3 pr-4 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white ${
            Icon ? "pl-10" : "pl-4"
          }`}
        />
      </div>
    </div>
  );
};

// ==================================================
// BADGE STATUT
// ==================================================

const StatusBadge = ({ status }) => {
  const config =
    STATUS_CONFIG[status] || STATUS_CONFIG.DISABLED;

  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${config.color}`}
    >
      <Icon size={13} />
      {config.label}
    </span>
  );
};

// ==================================================
// PAGE PRINCIPALE
// ==================================================

const Utilisateur = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { users = [], loading } = useSelector(
    (state) => state.user
  );

  // Filtres
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  // Modales
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  // Utilisateurs sélectionnés
  const [selectedUser, setSelectedUser] = useState(null);
  const [userToToggle, setUserToToggle] = useState(null);

  // États des opérations
  const [submitting, setSubmitting] = useState(false);
  const [togglingId, setTogglingId] = useState(null);
  const [actionError, setActionError] = useState("");

  // Formulaire d'ajout
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    nomUtilisateur: "",
    role: "manager",
  });

  // Formulaire de modification
  const [editName, setEditName] = useState("");

  // ==================================================
  // CHARGEMENT DES UTILISATEURS
  // ==================================================

  useEffect(() => {
    dispatch(schoolAllUsers());
  }, [dispatch]);

  // ==================================================
  // RECHERCHE ET FILTRES
  // ==================================================

  const filteredUsers = useMemo(() => {
    let result = [...users];

    const query = search.trim().toLowerCase();

    if (query) {
      result = result.filter((user) =>
        [
          user.name,
          user.email,
          user.nomUtilisateur,
        ].some((value) =>
          value?.toLowerCase().includes(query)
        )
      );
    }

    if (roleFilter) {
      result = result.filter(
        (user) => getUserRole(user) === roleFilter
      );
    }

    if (statusFilter) {
      result = result.filter(
        (user) => getUserStatus(user) === statusFilter
      );
    }

    return result;
  }, [users, search, roleFilter, statusFilter]);

  const hasFilters = Boolean(
    search || roleFilter || statusFilter
  );

  const resetFilters = () => {
    setSearch("");
    setRoleFilter("");
    setStatusFilter("");
  };

  // ==================================================
  // STATISTIQUES
  // ==================================================

  const statistics = useMemo(
    () => ({
      total: users.length,

      active: users.filter(
        (user) => getUserStatus(user) === "ACTIVE"
      ).length,

      pending: users.filter(
        (user) =>
          getUserStatus(user) === "PENDING_ACTIVATION"
      ).length,

      blocked: users.filter(
        (user) => getUserStatus(user) === "DISABLED"
      ).length,
    }),
    [users]
  );

  // ==================================================
  // OUVERTURE MODALE AJOUT
  // ==================================================

  const openAddModal = () => {
    setFormData({
      name: "",
      email: "",
      nomUtilisateur: "",
      role: "manager",
    });

    setActionError("");
    setShowAddModal(true);
  };

  // ==================================================
  // CRÉATION UTILISATEUR
  // ==================================================

  const handleCreateUser = async (event) => {
    event.preventDefault();

    setActionError("");

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.nomUtilisateur.trim()
    ) {
      setActionError("Veuillez remplir tous les champs.");
      return;
    }

    try {
      setSubmitting(true);

      await dispatch(
        createUser({
          name: formData.name.trim(),
          email: formData.email.trim().toLowerCase(),
          nomUtilisateur: formData.nomUtilisateur
            .trim()
            .toLowerCase(),
          role: formData.role.toUpperCase(),
        })
      ).unwrap();

      setShowAddModal(false);

      dispatch(schoolAllUsers());
    } catch (error) {
      setActionError(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  // ==================================================
  // OUVERTURE MODALE MODIFICATION
  // ==================================================

  const openEditModal = (user) => {
    setSelectedUser(user);
    setEditName(user.name || "");
    setActionError("");
    setShowEditModal(true);
  };

  // ==================================================
  // MODIFICATION UTILISATEUR
  // ==================================================

  const handleUpdateUser = async (event) => {
    event.preventDefault();

    if (!selectedUser) return;

    if (!editName.trim()) {
      setActionError("Le nom est obligatoire.");
      return;
    }

    try {
      setSubmitting(true);
      setActionError("");

      await dispatch(
        updateUser({
          id: getUserId(selectedUser),
          data: {
            name: editName.trim(),
          },
        })
      ).unwrap();

      setShowEditModal(false);
      setSelectedUser(null);

      dispatch(schoolAllUsers());
    } catch (error) {
      setActionError(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  // ==================================================
  // OUVERTURE MODALE BLOCAGE / DÉBLOCAGE
  // ==================================================

  const openToggleConfirmation = (user) => {
    const status = getUserStatus(user);

    // Un compte en attente ne peut pas être bloqué.
    if (status === "PENDING_ACTIVATION") {
      setActionError(
        "Ce compte est en attente d'activation. L'utilisateur doit d'abord activer son compte à partir du lien reçu par e-mail."
      );
      return;
    }

    setUserToToggle(user);
    setActionError("");
    setShowConfirmModal(true);
  };

  // ==================================================
  // BLOCAGE / DÉBLOCAGE UTILISATEUR
  // ==================================================

  const handleToggleStatus = async () => {
    if (!userToToggle) return;

    const userId = getUserId(userToToggle);

    if (!userId) {
      setActionError("Identifiant utilisateur introuvable.");
      return;
    }

    try {
      setTogglingId(userId);
      setActionError("");

      // Le backend effectue le blocage ou le déblocage.
      await dispatch(toggleUserStatus(userId)).unwrap();

      setShowConfirmModal(false);
      setUserToToggle(null);

      // Actualiser la liste après l'opération.
      dispatch(schoolAllUsers());
    } catch (error) {
      setActionError(getErrorMessage(error));
      setShowConfirmModal(false);
    } finally {
      setTogglingId(null);
    }
  };

  // ==================================================
  // FERMETURE DES MODALES
  // ==================================================

  const closeAddModal = () => {
    if (submitting) return;

    setShowAddModal(false);
    setActionError("");
  };

  const closeEditModal = () => {
    if (submitting) return;

    setShowEditModal(false);
    setSelectedUser(null);
    setActionError("");
  };

  const closeConfirmModal = () => {
    if (togglingId) return;

    setShowConfirmModal(false);
    setUserToToggle(null);
  };

  // ==================================================
  // CHARGEMENT INITIAL
  // ==================================================

  if (loading && users.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="text-center">
          <Loader2
            size={42}
            className="mx-auto animate-spin text-blue-600"
          />

          <p className="mt-4 text-sm text-gray-500">
            Chargement des utilisateurs...
          </p>
        </div>
      </div>
    );
  }

  // ==================================================
  // AFFICHAGE
  // ==================================================

  return (
    <div className="min-h-screen bg-slate-50 p-4 dark:bg-gray-900 md:p-6">

      {/* EN-TÊTE */}
      <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-blue-600">
            <Users size={16} />
            <span>Administration</span>
            <span className="text-gray-400">/</span>
            <span>Utilisateurs</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white md:text-3xl">
            Gestion des utilisateurs
          </h1>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Gérez les comptes, les rôles et les accès des utilisateurs de votre établissement.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => dispatch(schoolAllUsers())}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-600 shadow-sm transition hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
            Actualiser
          </button>

          <button
            type="button"
            onClick={openAddModal}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
          >
            <Plus size={18} />
            Nouvel utilisateur
          </button>
        </div>
      </div>

      {/* MESSAGE D'ERREUR */}
      <AnimatePresence>
        {actionError &&
          !showAddModal &&
          !showEditModal && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mb-6 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >
              <AlertCircle size={20} className="shrink-0" />

              <span>{actionError}</span>

              <button
                type="button"
                onClick={() => setActionError("")}
                className="ml-auto"
              >
                <X size={18} />
              </button>
            </motion.div>
          )}
      </AnimatePresence>

      {/* STATISTIQUES */}
      <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total utilisateurs"
          value={statistics.total}
          icon={Users}
          color="bg-blue-50 text-blue-600"
          description="Comptes enregistrés"
        />

        <StatCard
          title="Comptes actifs"
          value={statistics.active}
          icon={ShieldCheck}
          color="bg-emerald-50 text-emerald-600"
          description="Accès autorisé"
        />

        <StatCard
          title="En attente"
          value={statistics.pending}
          icon={Clock3}
          color="bg-amber-50 text-amber-600"
          description="Activation par e-mail requise"
        />

        <StatCard
          title="Comptes bloqués"
          value={statistics.blocked}
          icon={LockKeyhole}
          color="bg-red-50 text-red-600"
          description="Accès suspendu"
        />
      </div>

      {/* RECHERCHE ET FILTRES */}
      <div className="mb-6 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Filter size={17} className="text-blue-600" />

            <h2 className="font-semibold text-gray-800 dark:text-white">
              Recherche et filtres
            </h2>
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-sm font-medium text-blue-600 hover:text-blue-800"
            >
              Réinitialiser
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              placeholder="Nom, e-mail ou identifiant..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="relative">
            <select
              value={roleFilter}
              onChange={(event) =>
                setRoleFilter(event.target.value)
              }
              className="w-full appearance-none rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
            >
              <option value="">Tous les rôles</option>
              <option value="manager">Manager</option>
              <option value="caissier">Caissier</option>
              <option value="secretaire">Secrétaire</option>
            </select>

            <ChevronDown
              size={17}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
          </div>

          <div className="relative">
            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
              className="w-full appearance-none rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
            >
              <option value="">Tous les statuts</option>
              <option value="ACTIVE">Actif</option>
              <option value="PENDING_ACTIVATION">
                En attente d'activation
              </option>
              <option value="DISABLED">Bloqué</option>
            </select>

            <ChevronDown
              size={17}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
          </div>
        </div>
      </div>

      {/* TABLEAU UTILISATEURS */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <div className="flex flex-col justify-between gap-2 border-b border-gray-100 px-5 py-4 dark:border-gray-700 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold text-gray-900 dark:text-white">
              Liste des utilisateurs
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              {filteredUsers.length} résultat(s) affiché(s)
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px]">
            <thead className="bg-slate-50 dark:bg-gray-700/70">
              <tr>
                <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Utilisateur
                </th>

                <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Rôle
                </th>

                <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Statut
                </th>

                <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Dernière connexion
                </th>

                <th className="px-5 py-4 text-center text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-16 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 text-gray-400 dark:bg-gray-700">
                      <Users size={30} />
                    </div>

                    <h3 className="mt-4 font-semibold text-gray-800 dark:text-white">
                      Aucun utilisateur trouvé
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      {hasFilters
                        ? "Essayez de modifier vos critères de recherche."
                        : "Aucun utilisateur n'est encore enregistré."}
                    </p>

                    {hasFilters ? (
                      <button
                        type="button"
                        onClick={resetFilters}
                        className="mt-4 text-sm font-semibold text-blue-600 hover:underline"
                      >
                        Effacer les filtres
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={openAddModal}
                        className="mt-4 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                      >
                        Ajouter un utilisateur
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => {
                  const userId = getUserId(user);
                  const role = getUserRole(user);
                  const status = getUserStatus(user);

                  const isPending =
                    status === "PENDING_ACTIVATION";

                  const isActive = status === "ACTIVE";

                  const isToggling = togglingId === userId;

                  return (
                    <tr
                      key={userId}
                      className="transition hover:bg-slate-50/80 dark:hover:bg-gray-700/40"
                    >
                      {/* UTILISATEUR */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-lg font-bold text-white shadow-sm">
                            {user.name?.charAt(0)?.toUpperCase() || "U"}
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-gray-900 dark:text-white">
                              {user.name || "Nom indisponible"}
                            </p>

                            <p className="mt-0.5 truncate text-xs text-gray-500">
                              {user.email || "E-mail indisponible"}
                            </p>

                            <p className="mt-0.5 text-xs text-gray-400">
                              @{user.nomUtilisateur || "-"}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* RÔLE */}
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-lg px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${
                            ROLE_COLORS[role] ||
                            "bg-gray-100 text-gray-600 ring-gray-200"
                          }`}
                        >
                          {ROLE_LABELS[role] || role || "Non défini"}
                        </span>
                      </td>

                      {/* STATUT */}
                      <td className="px-5 py-4">
                        <StatusBadge status={status} />
                      </td>

                      {/* DERNIÈRE CONNEXION */}
                      <td className="px-5 py-4 text-sm text-gray-500">
                        {formatDate(user.lastLogin)}
                      </td>

                      {/* ACTIONS */}
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-center gap-2">

                          {/* VOIR */}
                          <button
                            type="button"
                            onClick={() =>
                              navigate(`/users/view/${userId}`)
                            }
                            className="rounded-lg border border-gray-200 p-2 text-gray-500 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 dark:border-gray-600"
                            title="Voir les détails"
                          >
                            <Eye size={17} />
                          </button>

                          {/* MODIFIER */}
                          <button
                            type="button"
                            onClick={() => openEditModal(user)}
                            className="rounded-lg border border-gray-200 p-2 text-gray-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 dark:border-gray-600"
                            title="Modifier l'utilisateur"
                          >
                            <Pencil size={17} />
                          </button>

                          {/* BLOQUER / DÉBLOQUER */}
                          <button
                            type="button"
                            disabled={isPending || isToggling}
                            onClick={() =>
                              openToggleConfirmation(user)
                            }
                            className={`rounded-lg border p-2 transition disabled:cursor-not-allowed disabled:opacity-40 ${
                              isActive
                                ? "border-red-100 text-red-600 hover:bg-red-50"
                                : "border-emerald-100 text-emerald-600 hover:bg-emerald-50"
                            }`}
                            title={
                              isPending
                                ? "Activation par e-mail obligatoire"
                                : isActive
                                ? "Bloquer cet utilisateur"
                                : "Débloquer cet utilisateur"
                            }
                          >
                            {isToggling ? (
                              <Loader2
                                size={17}
                                className="animate-spin"
                              />
                            ) : isActive ? (
                              <LockKeyhole size={17} />
                            ) : (
                              <UnlockKeyhole size={17} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ==================================================
          MODALE AJOUT UTILISATEUR
      ================================================== */}

      <AnimatePresence>
        {showAddModal && (
          <Modal
            title="Nouvel utilisateur"
            subtitle="Créer un compte pour un membre de votre établissement."
            onClose={closeAddModal}
          >
            <form
              onSubmit={handleCreateUser}
              className="space-y-4"
            >
              {actionError && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  <AlertCircle
                    size={18}
                    className="mt-0.5 shrink-0"
                  />
                  {actionError}
                </div>
              )}

              <Field
                label="Nom complet"
                icon={User}
                type="text"
                required
                value={formData.name}
                onChange={(event) =>
                  setFormData({
                    ...formData,
                    name: event.target.value,
                  })
                }
                placeholder="Ex. Jean Dupont"
              />

              <Field
                label="Adresse e-mail"
                icon={Mail}
                type="email"
                required
                value={formData.email}
                onChange={(event) =>
                  setFormData({
                    ...formData,
                    email: event.target.value,
                  })
                }
                placeholder="exemple@email.com"
              />

              <Field
                label="Nom d'utilisateur"
                icon={AtSign}
                type="text"
                required
                value={formData.nomUtilisateur}
                onChange={(event) =>
                  setFormData({
                    ...formData,
                    nomUtilisateur: event.target.value,
                  })
                }
                placeholder="jeandupont"
              />

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-200">
                  Rôle
                </label>

                <select
                  required
                  value={formData.role}
                  onChange={(event) =>
                    setFormData({
                      ...formData,
                      role: event.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                >
                  <option value="manager">Manager</option>
                  <option value="secretaire">Secrétaire</option>
                  <option value="caissier">Caissier</option>
                </select>
              </div>

              <div className="flex gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-800 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-200">
                <Mail size={20} className="shrink-0" />

                <p>
                  Un lien d'activation sera envoyé à l'adresse e-mail renseignée. Le compte restera en attente jusqu'à son activation.
                </p>
              </div>

              <div className="flex justify-end gap-3 border-t border-gray-100 pt-5 dark:border-gray-700">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={closeAddModal}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 dark:border-gray-600 dark:text-gray-200"
                >
                  Annuler
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
                >
                  {submitting && (
                    <Loader2
                      size={17}
                      className="animate-spin"
                    />
                  )}

                  Créer le compte
                </button>
              </div>
            </form>
          </Modal>
        )}
      </AnimatePresence>

      {/* ==================================================
          MODALE MODIFICATION UTILISATEUR
      ================================================== */}

      <AnimatePresence>
        {showEditModal && (
          <Modal
            title="Modifier l'utilisateur"
            subtitle="Mettre à jour les informations autorisées."
            onClose={closeEditModal}
          >
            <form
              onSubmit={handleUpdateUser}
              className="space-y-4"
            >
              {actionError && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  <AlertCircle
                    size={18}
                    className="mt-0.5 shrink-0"
                  />
                  {actionError}
                </div>
              )}

              <Field
                label="Nom complet"
                icon={User}
                type="text"
                required
                value={editName}
                onChange={(event) =>
                  setEditName(event.target.value)
                }
                placeholder="Nom complet"
              />

              <div className="rounded-xl border border-amber-100 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200">
                Le backend actuel autorise uniquement la modification du nom pour cette opération.
              </div>

              <div className="flex justify-end gap-3 border-t border-gray-100 pt-5 dark:border-gray-700">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={closeEditModal}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-200"
                >
                  Annuler
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {submitting && (
                    <Loader2
                      size={17}
                      className="animate-spin"
                    />
                  )}

                  Enregistrer
                </button>
              </div>
            </form>
          </Modal>
        )}
      </AnimatePresence>

      {/* ==================================================
          MODALE CONFIRMATION BLOCAGE / DÉBLOCAGE
      ================================================== */}

      <AnimatePresence>
        {showConfirmModal && userToToggle && (
          <Modal
            title={
              getUserStatus(userToToggle) === "ACTIVE"
                ? "Bloquer cet utilisateur ?"
                : "Débloquer cet utilisateur ?"
            }
            subtitle="Confirmation de l'opération de sécurité."
            onClose={closeConfirmModal}
            maxWidth="max-w-md"
          >
            <div className="text-center">
              <div
                className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ${
                  getUserStatus(userToToggle) === "ACTIVE"
                    ? "bg-red-50 text-red-600"
                    : "bg-emerald-50 text-emerald-600"
                }`}
              >
                {getUserStatus(userToToggle) === "ACTIVE" ? (
                  <LockKeyhole size={30} />
                ) : (
                  <UnlockKeyhole size={30} />
                )}
              </div>

              <h3 className="mt-4 text-lg font-bold text-gray-900 dark:text-white">
                {userToToggle.name}
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                {getUserStatus(userToToggle) === "ACTIVE"
                  ? "Cet utilisateur ne pourra plus se connecter à Academix ERP après le blocage de son compte."
                  : "Cet utilisateur pourra de nouveau se connecter à Academix ERP après le déblocage de son compte."}
              </p>

              <div className="mt-4">
                <StatusBadge
                  status={getUserStatus(userToToggle)}
                />
              </div>
            </div>

            <div className="mt-7 flex justify-center gap-3">
              <button
                type="button"
                disabled={Boolean(togglingId)}
                onClick={closeConfirmModal}
                className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-200"
              >
                Annuler
              </button>

              <button
                type="button"
                disabled={Boolean(togglingId)}
                onClick={handleToggleStatus}
                className={`flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white disabled:opacity-60 ${
                  getUserStatus(userToToggle) === "ACTIVE"
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-emerald-600 hover:bg-emerald-700"
                }`}
              >
                {togglingId && (
                  <Loader2
                    size={17}
                    className="animate-spin"
                  />
                )}

                {getUserStatus(userToToggle) === "ACTIVE"
                  ? "Confirmer le blocage"
                  : "Confirmer le déblocage"}
              </button>
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Utilisateur;
