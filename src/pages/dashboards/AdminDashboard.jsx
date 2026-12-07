
import React, { useCallback, useEffect, useState } from "react";

import {
  Users,
  GraduationCap,
  ClipboardList,
  BookOpen,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Clock,
  XCircle,
  CreditCard,
  Wallet,
} from "lucide-react";

import {
  getAllStudents,
  getSchoolUsers,
  getAllClassGroups,
  getRegistrationStats,
} from "../../features/api";

/* =====================================================
   HELPERS
===================================================== */

const extractArray = (response) => {
  const data = response?.data?.data ?? response?.data ?? [];

  if (Array.isArray(data)) return data;

  if (Array.isArray(data?.data)) return data.data;

  return [];
};

const extractObject = (response) => {
  return response?.data?.data ?? response?.data ?? {};
};

const formatNumber = (value) => {
  return new Intl.NumberFormat("fr-FR").format(Number(value) || 0);
};

/* =====================================================
   STAT CARD
===================================================== */

function StatCard({ title, value, description, icon: Icon, color }) {
  return (
    <div className="
      rounded-2xl border border-slate-200 bg-white p-5 shadow-sm
      transition-colors duration-300
      dark:border-gray-700 dark:bg-gray-800
    ">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-gray-400">
            {title}
          </p>

          <h3 className="mt-2 text-3xl font-bold text-slate-800 dark:text-white">
            {formatNumber(value)}
          </h3>
        </div>

        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={24} />
        </div>
      </div>

      <p className="mt-4 text-xs text-slate-500 dark:text-gray-400">
        {description}
      </p>
    </div>
  );
}

/* =====================================================
   STATUS BAR
===================================================== */

function StatusBar({ label, value, total, color }) {
  const percentage =
    total > 0 ? Math.min((value / total) * 100, 100) : 0;

  return (
    <div className="mb-5">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm font-medium text-slate-600 dark:text-gray-300">
          {label}
        </span>

        <span className="text-sm font-semibold text-slate-800 dark:text-white">
          {formatNumber(value)}
        </span>
      </div>

      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-gray-700">
        <div
          className={`h-full rounded-full ${color}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

/* =====================================================
   ADMIN DASHBOARD
===================================================== */

export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [students, setStudents] = useState([]);
  const [users, setUsers] = useState([]);
  const [classGroups, setClassGroups] = useState([]);
  const [registrationStats, setRegistrationStats] = useState({});

  /* =====================================================
     LOAD DASHBOARD DATA
  ===================================================== */

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const results = await Promise.allSettled([
        getAllStudents(),
        getSchoolUsers(),
        getAllClassGroups(),
        getRegistrationStats(),
      ]);

      const [
        studentsResult,
        usersResult,
        classGroupsResult,
        registrationResult,
      ] = results;

      const errors = [];

      if (studentsResult.status === "fulfilled") {
        setStudents(extractArray(studentsResult.value));
      } else {
        setStudents([]);
        errors.push("élèves");
      }

      if (usersResult.status === "fulfilled") {
        setUsers(extractArray(usersResult.value));
      } else {
        setUsers([]);
        errors.push("utilisateurs");
      }

      if (classGroupsResult.status === "fulfilled") {
        setClassGroups(extractArray(classGroupsResult.value));
      } else {
        setClassGroups([]);
        errors.push("groupes-classes");
      }

      if (registrationResult.status === "fulfilled") {
        setRegistrationStats(
          extractObject(registrationResult.value)
        );
      } else {
        setRegistrationStats({});
        errors.push("inscriptions");
      }

      if (errors.length > 0) {
        setError(
          `Certaines données n'ont pas pu être chargées : ${errors.join(", ")}.`
        );
      }
    } catch (err) {
      console.error("Erreur dashboard ADMIN :", err);
      setError("Impossible de charger les données du tableau de bord.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  /* =====================================================
     INDICATORS
  ===================================================== */

  const totalStudents = students.length;

  const totalUsers = users.length;

  const totalOpenClasses = classGroups.filter(
    (group) => group.isActive === true
  ).length;

  const totalRegistrations = Number(registrationStats.total) || 0;

  const statuses = registrationStats.registerStatus || {};

  const activeRegistrations = Number(statuses.ACTIVE) || 0;
  const suspendedRegistrations = Number(statuses.SUSPENDED) || 0;
  const cancelledRegistrations = Number(statuses.CANCELLED) || 0;
  const completedRegistrations = Number(statuses.COMPLETED) || 0;

  // Inscriptions dont les frais d'inscription ne sont pas encore payés
  const unpaidRegistrations =
    Number(registrationStats.registrationFees?.unpaid) || 0;

  // Frais scolaires non soldés :
  // Aucun paiement + paiement en cours
  const tuition = registrationStats.tuition || {};

  const unpaidSchoolFees =
    (Number(tuition.AUCUN_PAIEMENT) || 0) +
    (Number(tuition.PAIEMENT_ENCOURS) || 0);

  const dateToday = new Date().toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  /* =====================================================
     RENDER
  ===================================================== */

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
            Tableau de bord administratif
          </h1>

          <p className="mt-1 text-sm text-slate-500 dark:text-gray-400">
            Vue générale de la gestion de votre établissement.
          </p>

          <p className="mt-2 text-xs capitalize text-slate-400 dark:text-gray-500">
            {dateToday}
          </p>
        </div>

        <button
          type="button"
          onClick={loadDashboard}
          disabled={loading}
          className="
            inline-flex items-center justify-center gap-2
            rounded-xl border border-slate-200 bg-white
            px-4 py-2.5 text-sm font-medium text-slate-700
            shadow-sm transition-colors
            hover:bg-slate-50
            disabled:cursor-not-allowed disabled:opacity-60
            dark:border-gray-700 dark:bg-gray-800
            dark:text-gray-200 dark:hover:bg-gray-700
          "
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Actualiser
        </button>
      </div>

      {/* ERROR */}
      {error && (
        <div className="
          flex items-start gap-3 rounded-xl
          border border-amber-200 bg-amber-50
          p-4 text-sm text-amber-800
          dark:border-amber-900/60 dark:bg-amber-950/40
          dark:text-amber-300
        ">
          <AlertCircle size={20} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* LOADING */}
      {loading ? (
        <div className="
          rounded-2xl border border-slate-200 bg-white
          p-12 text-center
          dark:border-gray-700 dark:bg-gray-800
        ">
          <RefreshCw
            size={30}
            className="mx-auto animate-spin text-blue-600"
          />

          <p className="mt-4 text-sm text-slate-500 dark:text-gray-400">
            Chargement des données administratives...
          </p>
        </div>
      ) : (
        <>
          {/* KPI CARDS */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

            <StatCard
              title="Effectif des élèves"
              value={totalStudents}
              description="Nombre total d'élèves enregistrés"
              icon={GraduationCap}
              color="bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"
            />

            <StatCard
              title="Inscriptions"
              value={totalRegistrations}
              description="Inscriptions comptabilisées"
              icon={ClipboardList}
              color="bg-violet-50 text-violet-600 dark:bg-violet-900/30 dark:text-violet-400"
            />

            <StatCard
              title="Utilisateurs"
              value={totalUsers}
              description="Utilisateurs de l'établissement"
              icon={Users}
              color="bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400"
            />

            <StatCard
              title="Classes ouvertes"
              value={totalOpenClasses}
              description="Groupes pédagogiques actifs"
              icon={BookOpen}
              color="bg-orange-50 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400"
            />

          </div>

          {/* REGISTRATION STATISTICS */}
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">

            {/* SITUATION DES INSCRIPTIONS */}
            <div className="
              rounded-2xl border border-slate-200 bg-white
              p-6 shadow-sm transition-colors duration-300
              dark:border-gray-700 dark:bg-gray-800
              xl:col-span-2
            ">
              <div className="mb-6">
                <h2 className="text-lg font-bold text-slate-800 dark:text-white">
                  Situation des inscriptions
                </h2>

                <p className="mt-1 text-sm text-slate-500 dark:text-gray-400">
                  Répartition selon le statut administratif.
                </p>
              </div>

              <StatusBar
                label="Actives"
                value={activeRegistrations}
                total={totalRegistrations}
                color="bg-emerald-500"
              />

              <StatusBar
                label="Suspendues"
                value={suspendedRegistrations}
                total={totalRegistrations}
                color="bg-amber-500"
              />

              <StatusBar
                label="Annulées"
                value={cancelledRegistrations}
                total={totalRegistrations}
                color="bg-red-500"
              />

              <StatusBar
                label="Terminées"
                value={completedRegistrations}
                total={totalRegistrations}
                color="bg-blue-500"
              />

              {totalRegistrations === 0 && (
                <p className="text-center text-sm text-slate-400 dark:text-gray-500">
                  Aucune inscription statistique disponible.
                </p>
              )}
            </div>

            {/* ADMIN ALERTS */}
            <div className="
              rounded-2xl border border-slate-200 bg-white
              p-6 shadow-sm transition-colors duration-300
              dark:border-gray-700 dark:bg-gray-800
            ">
              <h2 className="text-lg font-bold text-slate-800 dark:text-white">
                Alertes administratives
              </h2>

              <p className="mt-1 text-sm text-slate-500 dark:text-gray-400">
                Points nécessitant une attention particulière.
              </p>

              <div className="mt-6 space-y-4">

                {/* INSCRIPTIONS SUSPENDUES */}
                <div className="
                  flex items-center gap-3 rounded-xl
                  bg-amber-50 p-4
                  dark:bg-amber-950/40
                ">
                  <Clock
                    size={21}
                    className="shrink-0 text-amber-600 dark:text-amber-400"
                  />

                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-700 dark:text-gray-200">
                      Inscriptions suspendues
                    </p>

                    <p className="mt-1 text-xs text-slate-500 dark:text-gray-400">
                      À examiner par l'administration
                    </p>
                  </div>

                  <span className="text-lg font-bold text-amber-700 dark:text-amber-400">
                    {formatNumber(suspendedRegistrations)}
                  </span>
                </div>

                {/* INSCRIPTIONS ANNULÉES */}
                <div className="
                  flex items-center gap-3 rounded-xl
                  bg-red-50 p-4
                  dark:bg-red-950/40
                ">
                  <XCircle
                    size={21}
                    className="shrink-0 text-red-600 dark:text-red-400"
                  />

                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-700 dark:text-gray-200">
                      Inscriptions annulées
                    </p>

                    <p className="mt-1 text-xs text-slate-500 dark:text-gray-400">
                      Situation des annulations
                    </p>
                  </div>

                  <span className="text-lg font-bold text-red-700 dark:text-red-400">
                    {formatNumber(cancelledRegistrations)}
                  </span>
                </div>

                {/* INSCRIPTIONS ACTIVES */}
                <div className="
                  flex items-center gap-3 rounded-xl
                  bg-emerald-50 p-4
                  dark:bg-emerald-950/40
                ">
                  <CheckCircle2
                    size={21}
                    className="shrink-0 text-emerald-600 dark:text-emerald-400"
                  />

                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-700 dark:text-gray-200">
                      Inscriptions actives
                    </p>

                    <p className="mt-1 text-xs text-slate-500 dark:text-gray-400">
                      Inscriptions actuellement actives
                    </p>
                  </div>

                  <span className="text-lg font-bold text-emerald-700 dark:text-emerald-400">
                    {formatNumber(activeRegistrations)}
                  </span>
                </div>

                {/* INSCRIPTIONS EN ATTENTE DE PAIEMENT */}
                <div className="
                  flex items-center gap-3 rounded-xl
                  bg-orange-50 p-4
                  dark:bg-orange-950/40
                ">
                  <CreditCard
                    size={21}
                    className="shrink-0 text-orange-600 dark:text-orange-400"
                  />

                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-700 dark:text-gray-200">
                      Inscriptions en attente de paiement
                    </p>

                    <p className="mt-1 text-xs text-slate-500 dark:text-gray-400">
                      Frais d'inscription non payés
                    </p>
                  </div>

                  <span className="text-lg font-bold text-orange-700 dark:text-orange-400">
                    {formatNumber(unpaidRegistrations)}
                  </span>
                </div>

                {/* FRAIS SCOLAIRES EN ATTENTE DE PAIEMENT */}
                <div className="
                  flex items-center gap-3 rounded-xl
                  bg-blue-50 p-4
                  dark:bg-blue-950/40
                ">
                  <Wallet
                    size={21}
                    className="shrink-0 text-blue-600 dark:text-blue-400"
                  />

                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-700 dark:text-gray-200">
                      Frais scolaires en attente de paiement
                    </p>

                    <p className="mt-1 text-xs text-slate-500 dark:text-gray-400">
                      Élèves n'ayant pas encore soldé leurs frais
                    </p>
                  </div>

                  <span className="text-lg font-bold text-blue-700 dark:text-blue-400">
                    {formatNumber(unpaidSchoolFees)}
                  </span>
                </div>

              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
