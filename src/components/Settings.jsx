
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import {
  fetchMyProfile,
  updateUserPreferredLanguage,
  fetchLoginHistory,
} from "../features/auth/authSlice";

/* ================================================= */
/* SETTINGS */
/* ================================================= */

const Settings = () => {
  const dispatch = useDispatch();

  const {
    user,
    profileLoading,
    profileError,
    updatingLanguage,
    languageError,
    loginHistory,
    loginHistoryLoading,
    loginHistoryError,
  } = useSelector((state) => state.auth);

  const [activeTab, setActiveTab] = useState("profile");
  const [successMessage, setSuccessMessage] = useState("");

  /* ================================================= */
  /* CHARGER LE PROFIL */
  /* ================================================= */

  useEffect(() => {
    dispatch(fetchMyProfile());
  }, [dispatch]);

  /* ================================================= */
  /* UTILISATEUR CONNECTÉ */
  /* ================================================= */

  const currentUser = user?.user || user;

  const permissions = currentUser?.permissions || [];

  const canReadLoginHistory =
    Array.isArray(permissions) &&
    permissions.includes("auth.login_history.read");

  /* ================================================= */
  /* MODIFIER LA LANGUE */
  /* ================================================= */

  const handleLanguageChange = async (language) => {
    if (language === currentUser?.preferredLanguage) return;

    setSuccessMessage("");

    try {
      await dispatch(
        updateUserPreferredLanguage({
          preferredLanguage: language,
        })
      ).unwrap();

      setSuccessMessage("Langue préférée mise à jour.");
    } catch (error) {
      console.error("Erreur de modification de langue :", error);
    }
  };

  /* ================================================= */
  /* CHARGER L'HISTORIQUE */
  /* ================================================= */

  const handleHistoryClick = () => {
    setActiveTab("security");

    if (canReadLoginHistory && !loginHistory) {
      dispatch(
        fetchLoginHistory({
          page: 1,
          limit: 10,
        })
      );
    }
  };

  /* ================================================= */
  /* EXTRACTION DES CONNEXIONS */
  /* ================================================= */

  const historyItems = Array.isArray(loginHistory)
    ? loginHistory
    : loginHistory?.logs ||
      loginHistory?.items ||
      loginHistory?.history ||
      loginHistory?.data ||
      [];

  /* ================================================= */
  /* FORMATAGE DES DATES */
  /* ================================================= */

  const formatDate = (date) => {
    if (!date) return "Non disponible";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Non disponible";
    }

    return parsedDate.toLocaleString("fr-FR");
  };

  /* ================================================= */
  /* RENDER */
  /* ================================================= */

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8 w-full max-w-7xl mx-auto">

      {/* EN-TÊTE */}
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl text-gray-800 dark:text-gray-100 font-bold">
          Paramètres du compte
        </h1>

        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
          Gérez vos informations personnelles et vos préférences.
        </p>
      </div>

      {/* NAVIGATION */}
      <div className="border-b border-gray-200 dark:border-gray-700 mb-6">
        <nav className="flex flex-wrap gap-6">

          <button
            type="button"
            onClick={() => setActiveTab("profile")}
            className={`pb-3 text-sm font-medium border-b-2 ${
              activeTab === "profile"
                ? "border-violet-500 text-violet-600"
                : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400"
            }`}
          >
            Mon profil
          </button>

          <button
            type="button"
            onClick={handleHistoryClick}
            className={`pb-3 text-sm font-medium border-b-2 ${
              activeTab === "security"
                ? "border-violet-500 text-violet-600"
                : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400"
            }`}
          >
            Sécurité
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("preferences")}
            className={`pb-3 text-sm font-medium border-b-2 ${
              activeTab === "preferences"
                ? "border-violet-500 text-violet-600"
                : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400"
            }`}
          >
            Préférences
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("notifications")}
            className={`pb-3 text-sm font-medium border-b-2 ${
              activeTab === "notifications"
                ? "border-violet-500 text-violet-600"
                : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400"
            }`}
          >
            Notifications
          </button>

        </nav>
      </div>

      {/* CHARGEMENT DU PROFIL */}
      {profileLoading && (
        <div className="text-sm text-gray-500 dark:text-gray-400 mb-4">
          Chargement des informations du compte...
        </div>
      )}

      {/* ERREUR PROFIL */}
      {profileError && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-600 dark:bg-red-900/20">
          {profileError}
        </div>
      )}

      {/* MESSAGE DE SUCCÈS */}
      {successMessage && (
        <div className="mb-4 p-3 rounded-lg bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400">
          {successMessage}
        </div>
      )}

      {/* ================================================= */}
      {/* MON PROFIL */}
      {/* ================================================= */}

      {activeTab === "profile" && (
        <div className="bg-white dark:bg-gray-800 shadow-sm rounded-xl border border-gray-200 dark:border-gray-700 p-6">

          <div className="mb-6">
            <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
              Informations personnelles
            </h2>

            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Informations associées à votre compte Academix.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            <div>
              <label className="text-xs font-medium text-gray-500 uppercase">
                Nom complet
              </label>

              <p className="mt-2 text-sm text-gray-800 dark:text-gray-100">
                {currentUser?.name || "Non renseigné"}
              </p>
            </div>

            <div>
              <label className="text-xs font-medium text-gray-500 uppercase">
                Nom d'utilisateur
              </label>

              <p className="mt-2 text-sm text-gray-800 dark:text-gray-100">
                {currentUser?.nomUtilisateur || "Non renseigné"}
              </p>
            </div>

            <div>
              <label className="text-xs font-medium text-gray-500 uppercase">
                Adresse e-mail
              </label>

              <p className="mt-2 text-sm text-gray-800 dark:text-gray-100">
                {currentUser?.email || "Non renseignée"}
              </p>
            </div>

            <div>
              <label className="text-xs font-medium text-gray-500 uppercase">
                Rôle
              </label>

              <p className="mt-2 text-sm text-gray-800 dark:text-gray-100">
                {currentUser?.role || currentUser?.roleCode || "Non renseigné"}
              </p>
            </div>

            <div>
              <label className="text-xs font-medium text-gray-500 uppercase">
                Établissement
              </label>

              <p className="mt-2 text-sm text-gray-800 dark:text-gray-100">
                {currentUser?.school?.name ||
                  currentUser?.schoolName ||
                  (currentUser?.schoolId ? "Établissement associé" : "Plateforme")}
              </p>
            </div>

            <div>
              <label className="text-xs font-medium text-gray-500 uppercase">
                Statut du compte
              </label>

              <p className={`mt-2 text-sm font-medium ${
                currentUser?.isActive
                  ? "text-green-600"
                  : "text-red-500"
              }`}>
                {currentUser?.isActive ? "Actif" : "Inactif"}
              </p>
            </div>

            <div>
              <label className="text-xs font-medium text-gray-500 uppercase">
                Dernière connexion
              </label>

              <p className="mt-2 text-sm text-gray-800 dark:text-gray-100">
                {formatDate(currentUser?.lastLogin)}
              </p>
            </div>

          </div>

          <div className="mt-8 pt-5 border-t border-gray-200 dark:border-gray-700">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              La modification des informations personnelles sera disponible
              lorsqu'une API dédiée sera mise en place.
            </p>
          </div>

        </div>
      )}

      {/* ================================================= */}
      {/* SÉCURITÉ */}
      {/* ================================================= */}

      {activeTab === "security" && (
        <div className="space-y-6">

          {/* MOT DE PASSE */}
          <div className="bg-white dark:bg-gray-800 shadow-sm rounded-xl border border-gray-200 dark:border-gray-700 p-6">

            <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
              Sécurité du compte
            </h2>

            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              Protégez votre compte en modifiant régulièrement votre mot de passe.
            </p>

            <div className="mt-5">
              <Link
                to="/change-password"
                className="inline-flex items-center px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium"
              >
                Changer mon mot de passe
              </Link>
            </div>

          </div>

          {/* HISTORIQUE DES CONNEXIONS */}
          <div className="bg-white dark:bg-gray-800 shadow-sm rounded-xl border border-gray-200 dark:border-gray-700 p-6">

            <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
              Historique des connexions
            </h2>

            {!canReadLoginHistory && (
              <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
                Vous ne disposez pas de la permission nécessaire pour consulter cet historique.
              </p>
            )}

            {canReadLoginHistory && (
              <>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 mb-4">
                  Les connexions visibles dépendent du périmètre autorisé par votre rôle.
                </p>

                {loginHistoryLoading && (
                  <p className="text-sm text-gray-500">
                    Chargement de l'historique...
                  </p>
                )}

                {loginHistoryError && (
                  <p className="text-sm text-red-500">
                    {loginHistoryError}
                  </p>
                )}

                {!loginHistoryLoading && !loginHistoryError && (
                  historyItems.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="text-left text-xs uppercase text-gray-500 border-b border-gray-200 dark:border-gray-700">
                            <th className="py-3 pr-4">Utilisateur</th>
                            <th className="py-3 pr-4">Date</th>
                            <th className="py-3 pr-4">Statut</th>
                          </tr>
                        </thead>

                        <tbody>
                          {historyItems.map((item, index) => (
                            <tr
                              key={item._id || item.id || index}
                              className="border-b border-gray-100 dark:border-gray-700"
                            >
                              <td className="py-3 pr-4 text-gray-800 dark:text-gray-200">
                                {item.userId?.name ||
                                  item.user?.name ||
                                  item.userId?.nomUtilisateur ||
                                  "Utilisateur"}
                              </td>

                              <td className="py-3 pr-4 text-gray-600 dark:text-gray-400">
                                {formatDate(
                                  item.createdAt ||
                                  item.loginAt ||
                                  item.date
                                )}
                              </td>

                              <td className="py-3 pr-4">
                                <span className="text-green-600">
                                  {item.status || "Connexion"}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Aucun historique disponible.
                    </p>
                  )
                )}
              </>
            )}

          </div>

        </div>
      )}

      {/* ================================================= */}
      {/* PRÉFÉRENCES */}
      {/* ================================================= */}

      {activeTab === "preferences" && (
        <div className="bg-white dark:bg-gray-800 shadow-sm rounded-xl border border-gray-200 dark:border-gray-700 p-6">

          <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
            Préférences du compte
          </h2>

          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 mb-6">
            Personnalisez votre expérience sur Academix ERP.
          </p>

          {/* LANGUE */}
          <div className="max-w-xl">

            <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-3">
              Langue préférée
            </label>

            <select
              value={currentUser?.preferredLanguage || "fr"}
              onChange={(event) =>
                handleLanguageChange(event.target.value)
              }
              disabled={updatingLanguage}
              className="w-full sm:w-72 form-select rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100 disabled:opacity-50"
            >
              <option value="fr">Français</option>
              <option value="en">English</option>
            </select>

            {updatingLanguage && (
              <p className="text-xs text-gray-500 mt-2">
                Mise à jour de la langue...
              </p>
            )}

            {languageError && (
              <p className="text-sm text-red-500 mt-2">
                {languageError}
              </p>
            )}

          </div>

          {/* THÈME */}
          <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">

            <h3 className="text-sm font-medium text-gray-800 dark:text-gray-100">
              Apparence
            </h3>

            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              Le changement de thème est actuellement géré par le contrôle
              d'apparence disponible dans l'en-tête de l'application.
            </p>

          </div>

        </div>
      )}

      {/* ================================================= */}
      {/* NOTIFICATIONS */}
      {/* ================================================= */}

      {activeTab === "notifications" && (
        <div className="bg-white dark:bg-gray-800 shadow-sm rounded-xl border border-gray-200 dark:border-gray-700 p-6">

          <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
            Notifications
          </h2>

          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
            La configuration des notifications personnelles sera intégrée
            dans une prochaine version d'Academix ERP.
          </p>

          <div className="mt-6 p-4 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
              Fonctionnalité en préparation
            </p>

            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Aucun paramètre de notification n'est encore enregistré dans le backend.
            </p>
          </div>

        </div>
      )}

    </div>
  );
};

export default Settings;
