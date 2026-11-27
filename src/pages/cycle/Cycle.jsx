import React, { useEffect, useMemo, useState } from "react";
import {
  School,
  Search,
  Pencil,
  Power,
  RotateCcw,
  X,
  CheckCircle,
  Plus,
  ChevronsUpDown,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { Listbox } from "@headlessui/react";
import { motion } from "framer-motion";
import { useDispatch, useSelector } from "react-redux";
import {
  addNewCycle,
  getAllCycle,
  disableCycle,
  enableCycle,
  updateCycle,
} from "../../features/cycle/cycleSlice";

/* ================= CONFIG ================= */
const sortOptions = [
  { value: "createdAt", label: "Date de création" },
  { value: "name", label: "Nom du cycle" },
  { value: "slug", label: "Abréviation" },
];

const ITEMS_PER_PAGE = 5;

/* ================= COMPONENT ================= */
const Cycle = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState(sortOptions[0]);
  const [sortOrder, setSortOrder] = useState("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("all");
  const [cycleToToggle, setCycleToToggle] = useState(null);
  const [cycleActionMessage, setCycleActionMessage] = useState("");
  const [cycleToEdit, setCycleToEdit] = useState(null);
  const [editCycleName, setEditCycleName] = useState("");
  const [isAddCycleModalOpen, setIsAddCycleModalOpen] = useState(false);
  const [newCycleName, setNewCycleName] = useState("");
  const [newCycleType, setNewCycleType] = useState("");

  const { cycles, loading, error } = useSelector((state) => state.cycle);

  /* ================= LOAD ================= */
  useEffect(() => {
    dispatch(getAllCycle({ includeInactive: true }));
  }, [dispatch]);

  /* ================= FILTER + SORT ================= */
  const filteredCycles = useMemo(() => {
    if (!cycles) return [];

    let data = [...cycles];

    data = data.filter((c) => {
      const matchesSearch =
        c.name?.toLowerCase().includes(search.toLowerCase()) ||
        c.slug?.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && c.isActive) ||
        (statusFilter === "inactive" && !c.isActive);

      return matchesSearch && matchesStatus;
    });

    data.sort((a, b) => {
      const field = sortField.value;

      let first = a?.[field] ?? "";
      let second = b?.[field] ?? "";

      // sécurisation string
      first = String(first).toLowerCase();
      second = String(second).toLowerCase();

      if (sortOrder === "asc") {
        return first > second ? 1 : -1;
      } else {
        return first < second ? 1 : -1;
      }
    });

    return data;
  }, [cycles, search, sortField, sortOrder, statusFilter]);

  /* ================= PAGINATION ================= */
  const totalPages = Math.ceil(filteredCycles.length / ITEMS_PER_PAGE);

  const paginatedCycles = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredCycles.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredCycles, currentPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, sortField, sortOrder]);

  /* ================= PAGINATION SMART ================= */
  const maxVisible = 3;
  const startPage = Math.max(1, currentPage - 1);
  const endPage = Math.min(totalPages, startPage + maxVisible - 1);

  const pages = Array.from(
    { length: endPage - startPage + 1 },
    (_, i) => startPage + i,
  );

  const handleToggleCycle = async () => {
    if (!cycleToToggle) return;

    const cycleName = cycleToToggle.name;
    const wasActive = cycleToToggle.isActive;

    try {
      if (wasActive) {
        await dispatch(disableCycle(cycleToToggle._id)).unwrap();
      } else {
        await dispatch(enableCycle(cycleToToggle._id)).unwrap();
      }

      setCycleToToggle(null);

      setCycleActionMessage(
        wasActive
          ? `${cycleName} a été désactivé avec succès.`
          : `${cycleName} a été réactivé avec succès.`,
      );

      dispatch(getAllCycle({ includeInactive: true }));

      setTimeout(() => {
        setCycleActionMessage("");
      }, 4000);
    } catch (error) {
      console.error("Erreur lors du changement de statut du cycle :", error);
    }
  };

  const handleOpenEditModal = (cycle) => {
    setCycleToEdit(cycle);
    setEditCycleName(cycle.name || "");
  };

  const handleUpdateCycle = async () => {
    if (!cycleToEdit) return;

    const trimmedName = editCycleName.trim();

    if (trimmedName.length < 2) {
      return;
    }

    try {
      await dispatch(
        updateCycle({
          id: cycleToEdit._id,
          formData: { name: trimmedName },
        }),
      ).unwrap();

      setCycleToEdit(null);
      setEditCycleName("");

      setCycleActionMessage(`${trimmedName} a été modifié avec succès.`);

      dispatch(getAllCycle({ includeInactive: true }));

      setTimeout(() => {
        setCycleActionMessage("");
      }, 4000);
    } catch (error) {
      console.error("Erreur lors de la modification du cycle :", error);
    }
  };

  const handleOpenAddCycleModal = () => {
  setNewCycleName("");
  setNewCycleType("");
  setIsAddCycleModalOpen(true);
};
const handleAddCycle = async () => {
  const trimmedName = newCycleName.trim();

  if (trimmedName.length < 2 || !newCycleType) {
    return;
  }

  try {
    await dispatch(
      addNewCycle({
        name: trimmedName,
        type: newCycleType,
      })
    ).unwrap();

    setIsAddCycleModalOpen(false);
    setNewCycleName("");
    setNewCycleType("");

    setCycleActionMessage(
      `${trimmedName} a été créé avec succès.`
    );

    dispatch(getAllCycle({ includeInactive: true }));

    setTimeout(() => {
      setCycleActionMessage("");
    }, 4000);

  } catch (error) {
    console.error("Erreur lors de la création du cycle :", error);
    console.error("Erreur lors de la création du cycle :", error);
alert("Erreur lors de la création du cycle : " + error);
  }
};

  /* ================= LOADING ================= */
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="w-14 h-14 border-4 border-sky-200 border-t-sky-900 rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="w-full space-y-6 pb-6">
      {/* ================= HEADER ================= */}
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-5">
        <div className="flex items-start gap-4">
          <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/20">
            <School className="w-7 h-7" />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Gestion des cycles
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Gérez les cycles pédagogiques de votre établissement.
            </p>
          </div>
        </div>

        <button
          onClick={handleOpenAddCycleModal}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl shadow-lg shadow-blue-600/20 transition-all duration-200 hover:-translate-y-0.5"
        >
          <Plus className="w-5 h-5" />
          Nouveau cycle
        </button>
      </div>

      {/* ================= SUCCESS NOTIFICATION ================= */}
      {cycleActionMessage && (
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-green-700 dark:border-green-800 dark:bg-green-900/20 dark:text-green-400 animate-in fade-in duration-300">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900/40">
            <CheckCircle className="w-5 h-5" />
          </div>

          <div className="flex-1">
            <p className="text-sm font-semibold">Opération réussie</p>

            <p className="text-sm mt-0.5">{cycleActionMessage}</p>
          </div>

          <button
            type="button"
            onClick={() => setCycleActionMessage("")}
            className="p-1.5 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/40 transition"
            title="Fermer la notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ================= STATS ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {/* TOTAL */}
        <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Total des cycles
              </p>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                {cycles?.length || 0}
              </h2>
            </div>

            <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <School className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* ACTIVE */}
        <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Cycles actifs
              </p>
              <h2 className="text-3xl font-bold text-green-600 mt-2">
                {cycles?.filter((c) => c.isActive).length || 0}
              </h2>
            </div>

            <div className="w-12 h-12 rounded-xl bg-green-100 dark:bg-green-900/30 text-green-600 flex items-center justify-center">
              <School className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* INACTIVE */}
        <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Cycles désactivés
              </p>
              <h2 className="text-3xl font-bold text-orange-500 mt-2">
                {cycles?.filter((c) => !c.isActive).length || 0}
              </h2>
            </div>

            <div className="w-12 h-12 rounded-xl bg-orange-100 dark:bg-orange-900/30 text-orange-500 flex items-center justify-center">
              <School className="w-6 h-6" />
            </div>
          </div>
        </div>
      </div>

      {/* ================= ERROR ================= */}
      {error && (
        <div className="flex items-start gap-3 p-4 rounded-xl border border-red-200 bg-red-50 text-red-700 dark:bg-red-900/20 dark:border-red-800 dark:text-red-300">
          <div className="font-medium">{error}</div>
        </div>
      )}

      {/* ================= FILTERS ================= */}
      <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl p-5 shadow-sm space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Recherche et filtres
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Retrouvez rapidement un cycle scolaire.
            </p>
          </div>

          <div className="text-sm text-gray-500 dark:text-gray-400">
            <span className="font-semibold text-gray-900 dark:text-white">
              {filteredCycles.length}
            </span>{" "}
            résultat(s)
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-3">
          {/* SEARCH */}
          <div className="relative xl:col-span-2">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher par nom ou slug..."
              className="w-full pl-12 pr-10 py-3.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
            />

            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 dark:hover:text-white"
              >
                ✕
              </button>
            )}
          </div>

          {/* STATUS FILTER */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-4 py-3.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 transition"
            >
              <option value="all">Tous les statuts</option>
              <option value="active">Actifs</option>
              <option value="inactive">Désactivés</option>
            </select>
          </div>

          {/* SORT */}
          <div>
            <Listbox value={sortField} onChange={setSortField}>
              <div className="relative">
                <Listbox.Button className="w-full flex items-center justify-between px-4 py-3.5 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white">
                  <span className="truncate">{sortField.label}</span>
                  <ChevronsUpDown className="w-4 h-4 text-gray-400" />
                </Listbox.Button>

                <Listbox.Options className="absolute mt-2 w-full bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl shadow-xl z-50 overflow-hidden">
                  {sortOptions.map((opt) => (
                    <Listbox.Option
                      key={opt.value}
                      value={opt}
                      className={({ active }) =>
                        `px-4 py-3 cursor-pointer transition ${
                          active
                            ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                            : "text-gray-700 dark:text-gray-200"
                        }`
                      }
                    >
                      {opt.label}
                    </Listbox.Option>
                  ))}
                </Listbox.Options>
              </div>
            </Listbox>
          </div>
        </div>

        {/* SORT ORDER */}
        <div className="flex justify-end">
          <button
            onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition"
          >
            {sortOrder === "asc" ? "⬆ Croissant" : "⬇ Décroissant"}
          </button>
        </div>
      </div>

      {/* ================= TABLE ================= */}
      <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl shadow-sm overflow-hidden">
        {/* TABLE HEADER */}
        <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-gray-900 dark:text-white">
              Liste des cycles
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Gestion des cycles scolaires
            </p>
          </div>

          <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
            {filteredCycles.length} cycle(s)
          </span>
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-sm">
            {/* THEAD */}
            <thead className="bg-gray-50 dark:bg-gray-900/50">
              <tr>
                <th className="px-5 py-4 text-left font-semibold text-gray-500 dark:text-gray-400">
                  #
                </th>

                <th className="px-5 py-4 text-left font-semibold text-gray-500 dark:text-gray-400">
                  Cycle
                </th>

                <th className="px-5 py-4 text-left font-semibold text-gray-500 dark:text-gray-400">
                  Identifiant
                </th>

                <th className="px-5 py-4 text-left font-semibold text-gray-500 dark:text-gray-400">
                  Statut
                </th>

                <th className="px-5 py-4 text-center font-semibold text-gray-500 dark:text-gray-400">
                  Actions
                </th>
              </tr>
            </thead>

            {/* TBODY */}
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {paginatedCycles.length > 0 ? (
                paginatedCycles.map((c, i) => (
                  <tr
                    key={c._id}
                    className="hover:bg-blue-50/60 dark:hover:bg-gray-700/40 transition-colors duration-200"
                  >
                    {/* NUMÉRO */}
                    <td className="px-5 py-4 text-gray-500 dark:text-gray-400">
                      {(currentPage - 1) * ITEMS_PER_PAGE + i + 1}
                    </td>

                    {/* CYCLE */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 shrink-0">
                          <School className="w-5 h-5" />
                        </div>

                        <div className="min-w-0">
                          <p className="font-semibold text-gray-900 dark:text-white truncate">
                            {c.name}
                          </p>

                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            Cycle scolaire
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* IDENTIFIANT */}
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs font-medium font-mono">
                        {c.slug}
                      </span>
                    </td>

                    {/* STATUT */}
                    <td className="px-5 py-4">
                      {c.isActive ? (
                        <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                          <span className="w-2 h-2 rounded-full bg-green-500" />
                          Actif
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400">
                          <span className="w-2 h-2 rounded-full bg-orange-500" />
                          Désactivé
                        </span>
                      )}
                    </td>

                    {/* ACTIONS */}
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-2">
                        {/* MODIFIER */}
                        {c.isActive && (
                          <button
                            type="button"
                            title="Modifier le cycle"
                            aria-label={`Modifier ${c.name}`}
                            onClick={() => handleOpenEditModal(c)}
                            className="flex items-center justify-center p-2.5 rounded-xl
                        text-blue-600 bg-blue-50 border border-blue-100
                        hover:bg-blue-100 hover:border-blue-200
                        dark:text-blue-400 dark:bg-blue-900/20 dark:border-blue-900/40
                        dark:hover:bg-blue-900/40
                        transition-all duration-200 hover:scale-105 active:scale-95"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                        )}

                        {/* DÉSACTIVER */}
                        {c.isActive && (
                          <button
                            type="button"
                            title="Désactiver le cycle"
                            aria-label={`Désactiver ${c.name}`}
                            onClick={() => setCycleToToggle(c)}
                            className="flex items-center justify-center p-2.5 rounded-xl
                        text-orange-600 bg-orange-50 border border-orange-100
                        hover:bg-orange-100 hover:border-orange-200
                        dark:text-orange-400 dark:bg-orange-900/20 dark:border-orange-900/40
                        dark:hover:bg-orange-900/40
                        transition-all duration-200 hover:scale-105 active:scale-95"
                          >
                            <Power className="w-4 h-4" />
                          </button>
                        )}

                        {/* RÉACTIVER */}
                        {!c.isActive && (
                          <button
                            type="button"
                            title="Réactiver le cycle"
                            aria-label={`Réactiver ${c.name}`}
                            onClick={() => setCycleToToggle(c)}
                            className="flex items-center justify-center p-2.5 rounded-xl
                        text-green-600 bg-green-50 border border-green-100
                        hover:bg-green-100 hover:border-green-200
                        dark:text-green-400 dark:bg-green-900/20 dark:border-green-900/40
                        dark:hover:bg-green-900/40
                        transition-all duration-200 hover:scale-105 active:scale-95"
                          >
                            <RotateCcw className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                /* EMPTY STATE */
                <tr>
                  <td colSpan={5} className="px-5 py-16 text-center">
                    <div className="flex flex-col items-center gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                        <Search className="w-6 h-6 text-gray-400" />
                      </div>

                      <div>
                        <p className="font-semibold text-gray-700 dark:text-gray-300">
                          Aucun cycle trouvé
                        </p>

                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                          Essayez de modifier votre recherche ou vos filtres.
                        </p>
                      </div>

                      {(search || statusFilter !== "all") && (
                        <button
                          type="button"
                          onClick={() => {
                            setSearch("");
                            setStatusFilter("all");
                            setCurrentPage(1);
                          }}
                          className="text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 transition"
                        >
                          Réinitialiser les filtres
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ================= PAGINATION ================= */}
      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl p-4 shadow-sm">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Page{" "}
            <span className="font-semibold text-gray-900 dark:text-white">
              {currentPage}
            </span>{" "}
            sur{" "}
            <span className="font-semibold text-gray-900 dark:text-white">
              {totalPages}
            </span>
          </p>

          <div className="flex items-center justify-center gap-2">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}
              className="px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-gray-700 transition"
            >
              Précédent
            </button>

            <div className="flex gap-1.5">
              {pages.map((p) => (
                <button
                  key={p}
                  onClick={() => setCurrentPage(p)}
                  className={`w-10 h-10 rounded-xl font-medium transition ${
                    currentPage === p
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                      : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>

            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
              className="px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-gray-700 transition"
            >
              Suivant
            </button>
          </div>
        </div>
      )}

      {/* ================= CONFIRMATION MODAL ================= */}
      {cycleToToggle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
            {/* HEADER */}
            <div
              className={`px-6 py-5 ${
                cycleToToggle.isActive
                  ? "bg-orange-50 dark:bg-orange-900/20"
                  : "bg-green-50 dark:bg-green-900/20"
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    cycleToToggle.isActive
                      ? "bg-orange-100 text-orange-600 dark:bg-orange-900/40 dark:text-orange-400"
                      : "bg-green-100 text-green-600 dark:bg-green-900/40 dark:text-green-400"
                  }`}
                >
                  {cycleToToggle.isActive ? (
                    <Power className="w-6 h-6" />
                  ) : (
                    <RotateCcw className="w-6 h-6" />
                  )}
                </div>

                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                    {cycleToToggle.isActive
                      ? "Désactiver le cycle"
                      : "Réactiver le cycle"}
                  </h3>

                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    Confirmation requise
                  </p>
                </div>
              </div>
            </div>

            {/* BODY */}
            <div className="px-6 py-6">
              <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                {cycleToToggle.isActive
                  ? "Voulez-vous vraiment désactiver ce cycle scolaire ? Il ne sera plus disponible parmi les cycles actifs."
                  : "Voulez-vous réactiver ce cycle scolaire ? Il sera de nouveau disponible parmi les cycles actifs."}
              </p>

              <div className="mt-4 p-4 rounded-xl bg-gray-50 dark:bg-gray-700/50 border border-gray-100 dark:border-gray-700">
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                  Cycle concerné
                </p>

                <p className="font-semibold text-gray-900 dark:text-white">
                  {cycleToToggle.name}
                </p>
              </div>
            </div>

            {/* FOOTER */}
            <div className="px-6 py-4 bg-gray-50 dark:bg-gray-700/30 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setCycleToToggle(null)}
                className="px-4 py-2.5 rounded-xl text-sm font-medium text-gray-600 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-600 transition"
              >
                Annuler
              </button>

              <button
                type="button"
                onClick={handleToggleCycle}
                className={`px-4 py-2.5 rounded-xl text-sm font-semibold text-white transition ${
                  cycleToToggle.isActive
                    ? "bg-orange-600 hover:bg-orange-700"
                    : "bg-green-600 hover:bg-green-700"
                }`}
              >
                {cycleToToggle.isActive ? "Désactiver" : "Réactiver"}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* ================= EDIT CYCLE MODAL ================= */}
      {cycleToEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
            {/* HEADER */}
            <div className="px-6 py-5 bg-blue-50 dark:bg-blue-900/20">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400">
                  <Pencil className="w-6 h-6" />
                </div>

                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                    Modifier le cycle
                  </h3>

                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    Mise à jour des informations
                  </p>
                </div>
              </div>
            </div>

            {/* BODY */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleUpdateCycle();
              }}
            >
              <div className="px-6 py-6">
                <label
                  htmlFor="editCycleName"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                >
                  Nom du cycle
                </label>

                <input
                  id="editCycleName"
                  type="text"
                  value={editCycleName}
                  onChange={(e) => setEditCycleName(e.target.value)}
                  placeholder="Ex. Cycle primaire"
                  maxLength={100}
                  autoFocus
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                />

                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                  Le nom doit comporter au moins 2 caractères et au maximum 100
                  caractères.
                </p>

                <div className="mt-4 p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50 border border-gray-100 dark:border-gray-700">
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Type de cycle
                  </p>

                  <p className="text-sm font-medium text-gray-900 dark:text-white mt-1">
                    {cycleToEdit.type}
                  </p>

                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Le type de cycle ne peut pas être modifié.
                  </p>
                </div>
              </div>

              {/* FOOTER */}
              <div className="px-6 py-4 bg-gray-50 dark:bg-gray-700/30 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setCycleToEdit(null);
                    setEditCycleName("");
                  }}
                  className="px-4 py-2.5 rounded-xl text-sm font-medium text-gray-600 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-600 transition"
                >
                  Annuler
                </button>

                <button
                  type="submit"
                  disabled={
                    editCycleName.trim().length < 2 ||
                    editCycleName.trim() === cycleToEdit.name
                  }
                  className="px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DE CRÉATION D'UN CYCLE */}
{isAddCycleModalOpen && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
    <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl dark:bg-gray-800">

      {/* HEADER */}
      <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-700">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-100 p-2 dark:bg-blue-900/30">
            <School className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Ajouter un cycle
            </h2>

            <p className="text-sm text-gray-500 dark:text-gray-400">
              Créer un nouveau cycle scolaire
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setIsAddCycleModalOpen(false);
            setNewCycleName("");
            setNewCycleType("");
          }}
          className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 dark:hover:bg-gray-700"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* FORMULAIRE */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleAddCycle();
        }}
        className="space-y-5 p-6"
      >
        {/* NOM DU CYCLE */}
        <div>
          <label
            htmlFor="newCycleName"
            className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
          >
            Nom du cycle
          </label>

          <input
            id="newCycleName"
            type="text"
            value={newCycleName}
            onChange={(e) => setNewCycleName(e.target.value)}
            placeholder="Ex : Primaire"
            maxLength={100}
            required
            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
          />

          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            2 à 100 caractères.
          </p>
        </div>

        {/* TYPE DU CYCLE */}
        <div>
          <label
            htmlFor="newCycleType"
            className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
          >
            Type de cycle
          </label>

          <select
            id="newCycleType"
            value={newCycleType}
            onChange={(e) => setNewCycleType(e.target.value)}
            required
            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
          >
            <option value="">Sélectionner un type</option>
            <option value="MATERNELLE">Maternelle</option>
            <option value="PRIMAIRE">Primaire</option>
            <option value="SECONDAIRE">Secondaire</option>
          </select>

          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            Le type est standardisé et ne pourra pas être modifié après la création.
          </p>
        </div>

        {/* ACTIONS */}
        <div className="flex justify-end gap-3 pt-2">

          {/* ANNULER */}
          <button
            type="button"
            onClick={() => {
              setIsAddCycleModalOpen(false);
              setNewCycleName("");
              setNewCycleType("");
            }}
            className="rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
          >
            Annuler
          </button>

          {/* CRÉER */}
          <button
            type="submit"
            disabled={
              newCycleName.trim().length < 2 ||
              newCycleName.trim().length > 100 ||
              !newCycleType
            }
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Créer le cycle
          </button>

        </div>
      </form>
    </div>
  </div>
)}
    </div>
  );
};

export default Cycle;
