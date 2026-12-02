import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Users,
  GraduationCap,
  CheckCircle2,
  Archive,
  Search,
  Plus,
  Filter,
  MoreHorizontal,
  Building2,
  CalendarDays,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { getAllClassGroups } from "../../features/classroom/classGroupSlice";
import { getAllYears } from "../../features/year/yearSlice";

// =================================================
// HELPERS
// =================================================

const getRelationName = (relation) => {
  if (!relation) return "—";

  if (typeof relation === "string") return relation;

  return (
    relation.name || relation.year || relation.title || relation.label || "—"
  );
};

const StatCard = ({ title, value, icon: Icon, color }) => (
  <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-500">{title}</p>
        <h3 className="text-2xl font-bold text-gray-900 mt-2">{value}</h3>
      </div>

      <div className={`p-3 rounded-xl ${color}`}>
        <Icon size={22} />
      </div>
    </div>
  </div>
);

// =================================================
// COMPONENT
// =================================================

const ClassGroup = () => {
  const dispatch = useDispatch();

  const {
    classGroups = [],
    loading,
    error,
  } = useSelector((state) => state.classGroup || {});

  const { allYears = [] } = useSelector((state) => state.year || {});

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [cycleFilter, setCycleFilter] = useState("all");
  const [yearFilter, setYearFilter] = useState("all");

  // =================================================
  // INITIAL LOAD
  // =================================================

  useEffect(() => {
    dispatch(getAllClassGroups());
    dispatch(getAllYears());
  }, [dispatch]);

  // =================================================
  // FILTER
  // =================================================

  const filteredGroups = useMemo(() => {
    return classGroups.filter((group) => {
      const cycleName = getRelationName(group.cycleId);
      const sectionName = getRelationName(group.sectionId);
      const optionName = getRelationName(group.optionId);
      const classroomName = getRelationName(group.classroomId);
      const yearName = getRelationName(group.yearId);

      const searchableContent = [
        group.name,
        group.level,
        group.subCycle,
        cycleName,
        sectionName,
        optionName,
        classroomName,
        yearName,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const searchMatch = searchableContent.includes(
        search.toLowerCase().trim(),
      );

      const statusMatch =
        statusFilter === "all" ||
        (statusFilter === "active" && group.isActive) ||
        (statusFilter === "inactive" && !group.isActive);

      const cycleMatch =
        cycleFilter === "all" ||
        cycleName.toLowerCase() === cycleFilter.toLowerCase();

      const groupYearId =
        typeof group.yearId === "object" ? group.yearId?._id : group.yearId;

      const yearMatch = yearFilter === "all" || groupYearId === yearFilter;

      return searchMatch && statusMatch && cycleMatch && yearMatch;
    });
  }, [classGroups, search, statusFilter, cycleFilter, yearFilter]);

  // =================================================
  // STATISTICS
  // =================================================

  const totalGroups = filteredGroups.length;

  const activeGroups = filteredGroups.filter((group) => group.isActive).length;

  const inactiveGroups = filteredGroups.filter(
    (group) => !group.isActive,
  ).length;

  const totalCycles = new Set(
    filteredGroups.map((group) => getRelationName(group.cycleId)),
  ).size;

  // =================================================
  // REFRESH
  // =================================================

  const handleRefresh = () => {
    dispatch(getAllClassGroups());
  };

  // =================================================
  // RENDER
  // =================================================

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* HEADER */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
              Groupes pédagogiques
            </h1>

            <p className="text-gray-500 mt-1">
              Gérez les groupes pédagogiques de votre établissement.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            className="flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-5 py-3 rounded-xl font-medium transition"
          >
            <RefreshCw size={18} />
            Actualiser
          </button>
        </div>

        {/* STATS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard
            title="Total groupes"
            value={totalGroups}
            icon={Users}
            color="bg-purple-50 text-purple-600"
          />

          <StatCard
            title="Groupes actifs"
            value={activeGroups}
            icon={CheckCircle2}
            color="bg-green-50 text-green-600"
          />

          <StatCard
            title="Groupes désactivés"
            value={inactiveGroups}
            icon={Archive}
            color="bg-orange-50 text-orange-600"
          />

          <StatCard
            title="Cycles représentés"
            value={totalCycles}
            icon={GraduationCap}
            color="bg-blue-50 text-blue-600"
          />
        </div>

      {/* FILTERS */}
<div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-4 md:p-5">
  <div className="flex flex-col lg:flex-row gap-3 w-full">

    {/* SEARCH */}
    <div className="relative w-full lg:flex-[2] min-w-0">
      <Search
        size={18}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
      />

      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Rechercher un groupe..."
        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-purple-100 focus:border-purple-500 transition"
      />
    </div>

    {/* SCHOOL YEAR */}
    <select
      value={yearFilter}
      onChange={(e) => setYearFilter(e.target.value)}
      className="w-full lg:flex-1 min-w-0 px-4 py-3 border border-gray-200 rounded-xl bg-white outline-none focus:ring-2 focus:ring-purple-100"
    >
      <option value="all">Toutes les années</option>

      {allYears.map((year) => (
        <option key={year._id} value={year._id}>
          {year.year}
        </option>
      ))}
    </select>

    {/* CYCLE */}
    <select
      value={cycleFilter}
      onChange={(e) => setCycleFilter(e.target.value)}
      className="w-full lg:flex-1 min-w-0 px-4 py-3 border border-gray-200 rounded-xl bg-white outline-none focus:ring-2 focus:ring-purple-100"
    >
      <option value="all">Tous les cycles</option>
      <option value="Maternelle">Maternelle</option>
      <option value="Primaire">Primaire</option>
      <option value="Secondaire">Secondaire</option>
    </select>

    {/* STATUS */}
    <select
      value={statusFilter}
      onChange={(e) => setStatusFilter(e.target.value)}
      className="w-full lg:flex-1 min-w-0 px-4 py-3 border border-gray-200 rounded-xl bg-white outline-none focus:ring-2 focus:ring-purple-100"
    >
      <option value="all">Tous les statuts</option>
      <option value="active">Actifs</option>
      <option value="inactive">Désactivés</option>
    </select>
  </div>

  <div className="flex items-center gap-2 text-xs text-gray-400 mt-3">
    <Filter size={14} />
    <span>Filtres appliqués localement aux groupes chargés.</span>
  </div>
</div>

        {/* TABLE */}
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
          {/* TABLE HEADER */}
          <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Liste des groupes
              </h2>

              <p className="text-sm text-gray-500 mt-1">
                {filteredGroups.length} groupe(s) trouvé(s)
              </p>
            </div>
          </div>

          {/* LOADING */}
          {loading && (
            <div className="flex justify-center items-center py-16">
              <Loader2 size={30} className="animate-spin text-purple-600" />
              <span className="ml-3 text-gray-500">
                Chargement des groupes...
              </span>
            </div>
          )}

          {/* ERROR */}
          {!loading && error && (
            <div className="m-5 p-4 rounded-xl bg-red-50 border border-red-100 text-red-700">
              {typeof error === "string"
                ? error
                : "Une erreur est survenue lors du chargement."}
            </div>
          )}

          {/* TABLE CONTENT */}
          {!loading && !error && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px]">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left px-5 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Groupe pédagogique
                    </th>

                    <th className="text-left px-5 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Année
                    </th>

                    <th className="text-left px-5 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Cycle
                    </th>

                    <th className="text-left px-5 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Niveau
                    </th>

                    <th className="text-left px-5 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Section / Option
                    </th>

                    <th className="text-left px-5 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Salle
                    </th>

                    <th className="text-left px-5 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Statut
                    </th>

                    <th className="text-right px-5 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredGroups.map((group) => (
                    <tr
                      key={group._id}
                      className="hover:bg-gray-50/70 transition"
                    >
                      {/* GROUP */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                            <GraduationCap size={20} />
                          </div>

                          <div>
                            <p className="font-medium text-gray-900">
                              {group.name}
                            </p>

                            <p className="text-xs text-gray-500 mt-1">
                              {group.subCycle || "Cycle général"}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* YEAR */}
                      <td className="px-5 py-4 text-sm text-gray-600">
                        {getRelationName(group.yearId)}
                      </td>

                      {/* CYCLE */}
                      <td className="px-5 py-4 text-sm text-gray-600">
                        {getRelationName(group.cycleId)}
                      </td>

                      {/* LEVEL */}
                      <td className="px-5 py-4">
                        <span className="px-3 py-1 rounded-lg bg-gray-100 text-gray-700 text-sm">
                          {group.level || "—"}
                        </span>
                      </td>

                      {/* SECTION / OPTION */}
                      <td className="px-5 py-4">
                        <div className="text-sm text-gray-700">
                          {getRelationName(group.sectionId)}
                        </div>

                        <div className="text-xs text-gray-500 mt-1">
                          {getRelationName(group.optionId)}
                        </div>
                      </td>

                      {/* CLASSROOM */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Building2 size={16} />
                          {getRelationName(group.classroomId)}
                        </div>
                      </td>

                      {/* STATUS */}
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium ${
                            group.isActive
                              ? "bg-green-50 text-green-700"
                              : "bg-orange-50 text-orange-700"
                          }`}
                        >
                          <span
                            className={`w-2 h-2 rounded-full ${
                              group.isActive ? "bg-green-500" : "bg-orange-500"
                            }`}
                          />

                          {group.isActive ? "Actif" : "Désactivé"}
                        </span>
                      </td>

                      {/* ACTIONS */}
                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition"
                          title="Actions"
                        >
                          <MoreHorizontal size={20} />
                        </button>
                      </td>
                    </tr>
                  ))}

                  {/* EMPTY */}
                  {filteredGroups.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-5 py-16 text-center">
                        <div className="flex flex-col items-center gap-3">
                          <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center">
                            <Search className="text-gray-400" size={25} />
                          </div>

                          <h3 className="font-semibold text-gray-900">
                            Aucun groupe trouvé
                          </h3>

                          <p className="text-sm text-gray-500">
                            Aucun groupe ne correspond aux filtres sélectionnés.
                          </p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* FOOTER */}
          {!loading && (
            <div className="p-4 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <p className="text-sm text-gray-500">
                Affichage de {filteredGroups.length} groupe(s)
              </p>

              <div className="text-sm text-gray-500">Academix ERP</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ClassGroup;
