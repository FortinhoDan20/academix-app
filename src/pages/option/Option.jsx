import React, { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  Plus,
  Pencil,
  Trash2,
  School,
  Search,
  ChevronsUpDown,
  ChevronLeft,
  ChevronRight,
  Layers3,
  BookOpen,
  RotateCcw,
  Power,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { Listbox } from "@headlessui/react";
import { motion } from "framer-motion";
import { useDispatch, useSelector } from "react-redux";

import {
  getAllOptions,
  addNewOption,
  updateOption,
  disableOption,
  enableOption,
} from "../../features/option/optionSlice";
import { getAllSection } from "../../features/section/sectionSlice";

const sortOptions = [
  { value: "createdAt", label: "Date de création" },
  { value: "name", label: "Nom de l’option" },
];

const ITEMS_PER_PAGE = 5;

const Option = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState(sortOptions[0]);
  const [sortOrder, setSortOrder] = useState("desc");
  const [currentPage, setCurrentPage] = useState(1);
  // MODAL CREATION
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createOptionName, setCreateOptionName] = useState("");
  const [createSectionId, setCreateSectionId] = useState("");
  const [createLoading, setCreateLoading] = useState(false);

  // MODAL MODIFICATION
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);
  const [editOptionName, setEditOptionName] = useState("");
  const [editSectionId, setEditSectionId] = useState("");
  const [editLoading, setEditLoading] = useState(false);

  // MODAL STATUT
  const [statusLoading, setStatusLoading] = useState(null);

  // MODAL STATUT (DESACTIVER / ACTIVER)
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [statusOption, setStatusOption] = useState(null);
  const [statusAction, setStatusAction] = useState(null);

  const [sectionFilter, setSectionFilter] = useState("");

  const { options, loading, error } = useSelector((state) => state.option);
  const { sections } = useSelector((state) => state.section);

  useEffect(() => {
    dispatch(getAllSection());
    dispatch(getAllOptions());
  }, [dispatch]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, sectionFilter]);
  /*
|--------------------------------------------------------------------------
| FILTER + SORT
|--------------------------------------------------------------------------
*/

  const filteredOptions = useMemo(() => {
    if (!options) return [];

    let data = [...options];

    // SEARCH
    data = data.filter(
      (opt) =>
        opt.name?.toLowerCase().includes(search.toLowerCase()) ||
        opt.section?.name?.toLowerCase().includes(search.toLowerCase()),
    );

    // FILTER BY SECTION
    if (sectionFilter) {
      data = data.filter(
        (opt) =>
          opt.section?._id === sectionFilter ||
          opt.sectionId?._id === sectionFilter ||
          opt.sectionId === sectionFilter,
      );
    }

    // SORT
    data.sort((a, b) => {
      const field = sortField.value;

      let first = a[field] ?? "";
      let second = b[field] ?? "";

      if (typeof first === "string") {
        first = first.toLowerCase();
        second = second.toLowerCase();
      }

      if (sortOrder === "asc") {
        return first > second ? 1 : first < second ? -1 : 0;
      }

      return first < second ? 1 : first > second ? -1 : 0;
    });

    return data;
  }, [options, search, sectionFilter, sortField, sortOrder]);
  /*
  |--------------------------------------------------------------------------
  | PAGINATION
  |--------------------------------------------------------------------------
  */

  const totalPages = Math.ceil(filteredOptions.length / ITEMS_PER_PAGE);

  const paginatedOptions = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;

    return filteredOptions.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredOptions, currentPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  const openStatusModal = (option, action) => {
    setStatusOption(option);
    setStatusAction(action);
    setStatusModalOpen(true);
  };

  const closeStatusModal = () => {
    setStatusModalOpen(false);
    setStatusOption(null);
    setStatusAction(null);
  };

  // OUVRIR MODAL MODIFICATION
  const handleEditOption = (opt) => {
    setSelectedOption(opt);
    setEditOptionName(opt.name || "");
    setEditSectionId(
      typeof opt.sectionId === "object"
        ? opt.sectionId?._id || ""
        : opt.sectionId || "",
    );
    setEditModalOpen(true);
  };
  // =================================================
  // MODIFICATION OPTION
  // =================================================
  const handleUpdateOption = async () => {
    if (!selectedOption) return;

    if (!editSectionId) {
      toast.error("Veuillez sélectionner une section.");
      return;
    }

    if (!editOptionName.trim()) {
      toast.error("Veuillez saisir le nom de l'option.");
      return;
    }

    if (editLoading) return;

    setEditLoading(true);

    try {
      await dispatch(
        updateOption({
          id: selectedOption._id,
          formData: {
            name: editOptionName.trim(),
          },
          toast,
        }),
      ).unwrap();

      await dispatch(getAllOptions()).unwrap();

      setEditModalOpen(false);
      setSelectedOption(null);
      setEditOptionName("");
      setEditSectionId("");
    } catch (error) {
      console.error("Erreur lors de la modification :", error);
    } finally {
      setEditLoading(false);
    }
  };

  // =================================================
  // FERMER MODAL MODIFICATION
  // =================================================
  const closeEditModal = () => {
    if (editLoading) return;

    setEditModalOpen(false);
    setSelectedOption(null);
    setEditOptionName("");
    setEditSectionId("");
  };

  const handleStatusConfirmation = async () => {
    if (!statusOption || !statusAction) return;

    setStatusLoading(statusOption._id);

    try {
      if (statusAction === "disable") {
        await dispatch(
          disableOption({
            id: statusOption._id,
            toast,
          }),
        ).unwrap();
      } else if (statusAction === "enable") {
        await dispatch(
          enableOption({
            id: statusOption._id,
            toast,
          }),
        ).unwrap();
      }

      await dispatch(getAllOptions()).unwrap();
      closeStatusModal();
    } catch (error) {
      console.error("Erreur lors du changement de statut :", error);
    } finally {
      setStatusLoading(null);
    }
  };

  // =================================================
  // CREATION OPTION
  // =================================================

  const handleCreateOption = async () => {
    if (!createSectionId) {
      toast.error("Veuillez sélectionner une section.");
      return;
    }

    if (!createOptionName.trim()) {
      toast.error("Veuillez saisir le nom de l'option.");
      return;
    }

    if (createLoading) return;

    setCreateLoading(true);

    try {
      await dispatch(
        addNewOption({
          finalData: {
            name: createOptionName.trim(),
            sectionId: createSectionId,
          },
          toast,
        }),
      ).unwrap();

      setCreateOptionName("");
      setCreateSectionId("");
      setCreateModalOpen(false);

      dispatch(getAllOptions());
    } catch (error) {
      console.error("Erreur lors de la création de l'option :", error);
    } finally {
      setCreateLoading(false);
    }
  };
  /*
    |--------------------------------------------------------------------------
    | RESET FILTERS
    |--------------------------------------------------------------------------
    */

  const resetFilters = () => {
    setSearch("");
    setSectionFilter("");
    setSortField(sortOptions[0]);
    setSortOrder("desc");
    setCurrentPage(1);
  };

  /*
|--------------------------------------------------------------------------
| ACTIVE FILTERS
|--------------------------------------------------------------------------
*/

  const selectedSection = sections?.find(
    (section) => section._id === sectionFilter,
  );

  const hasActiveFilters = search.trim() !== "" || sectionFilter !== "";

  /*
  |--------------------------------------------------------------------------
  | LOADING
  |--------------------------------------------------------------------------
  */

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-950">
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{
              repeat: Infinity,
              duration: 1,
              ease: "linear",
            }}
            className="
              w-16
              h-16
              border-4
              border-sky-200
              border-t-sky-900
              rounded-full
              mx-auto
            "
          />

          <h2 className="mt-5 text-xl font-bold text-gray-700 dark:text-white">
            Chargement des options...
          </h2>

          <p className="text-sm text-gray-500 mt-2">Veuillez patienter</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-5">
      {/* ================================================= */}
      {/* HEADER */}
      {/* ================================================= */}

      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-5">
        {/* TITLE */}
        <div className="flex items-start gap-4">
          <div className="relative flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-sky-800 to-blue-600 text-white shadow-lg shadow-sky-900/20 shrink-0">
            <School className="w-7 h-7" />
            <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white dark:border-gray-900" />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                Gestion des options
              </h1>

              <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-400">
                Académique
              </span>
            </div>

            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              Gérez les options et leur organisation au sein des sections
              scolaires.
            </p>
          </div>
        </div>

        {/* BUTTON */}
        <button
          onClick={() => setCreateModalOpen(true)}
          className="
          group
          flex items-center justify-center gap-2.5
          px-5 py-3.5
          rounded-2xl
          bg-gradient-to-r from-sky-900 to-blue-800
          hover:from-sky-800 hover:to-blue-700
          text-white
          font-semibold
          shadow-lg shadow-sky-900/20
          hover:shadow-xl hover:shadow-sky-900/30
          hover:-translate-y-0.5
          transition-all duration-200
        "
        >
          <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-white/15">
            <Plus className="w-5 h-5 transition-transform group-hover:rotate-90" />
          </div>
          Nouvelle option
        </button>
      </div>

      {/* ================================================= */}
      {/* STATS */}
      {/* ================================================= */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {/* TOTAL */}
        <div className="group relative overflow-hidden bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-all duration-300">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-blue-500" />

          <div className="p-5 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Total des options
              </p>

              <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white mt-3">
                {options?.length || 0}
              </h2>

              <p className="text-xs text-gray-400 mt-2">Toutes les options</p>
            </div>

            <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-600 dark:text-blue-400 group-hover:scale-105 transition-transform">
              <Layers3 className="w-7 h-7" />
            </div>
          </div>
        </div>

        {/* ACTIVE */}
        <div className="group relative overflow-hidden bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-all duration-300">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-emerald-500" />

          <div className="p-5 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Options activées
              </p>

              <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white mt-3">
                {options?.filter((opt) => opt.isActive).length || 0}
              </h2>

              <p className="text-xs text-emerald-500 mt-2">
                Options opérationnelles
              </p>
            </div>

            <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 group-hover:scale-105 transition-transform">
              <BookOpen className="w-7 h-7" />
            </div>
          </div>
        </div>

        {/* INACTIVE */}
        <div className="group relative overflow-hidden bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-all duration-300">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-red-500" />

          <div className="p-5 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Options désactivées
              </p>

              <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white mt-3">
                {options?.filter((opt) => !opt.isActive).length || 0}
              </h2>

              <p className="text-xs text-red-500 mt-2">Options inactives</p>
            </div>

            <div className="w-14 h-14 rounded-2xl bg-red-50 dark:bg-red-900/20 flex items-center justify-center text-red-600 dark:text-red-400 group-hover:scale-105 transition-transform">
              <Trash2 className="w-7 h-7" />
            </div>
          </div>
        </div>

        {/* FILTERED */}
        <div className="group relative overflow-hidden bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-all duration-300">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-indigo-500" />

          <div className="p-5 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Résultats filtrés
              </p>

              <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white mt-3">
                {filteredOptions.length}
              </h2>

              <p className="text-xs text-indigo-500 mt-2">Correspondances</p>
            </div>

            <div className="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400 group-hover:scale-105 transition-transform">
              <Search className="w-7 h-7" />
            </div>
          </div>
        </div>
      </div>

      {/* ================================================= */}
      {/* ERROR */}
      {/* ================================================= */}

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-start gap-3 p-4 rounded-2xl border border-red-200 bg-red-50 dark:bg-red-900/20 dark:border-red-800"
        >
          <div className="p-2 rounded-xl bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400">
            <School className="w-5 h-5" />
          </div>

          <div>
            <p className="font-semibold text-red-700 dark:text-red-400">
              Une erreur est survenue
            </p>

            <p className="text-sm text-red-600 dark:text-red-300 mt-1">
              {error}
            </p>
          </div>
        </motion.div>
      )}

      {/* ================================================= */}
      {/* FILTER BAR */}
      {/* ================================================= */}

      <div className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm p-5 md:p-6">
        {/* FILTER HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
          <div>
            <h3 className="text-base font-semibold text-gray-800 dark:text-white">
              Recherche et organisation
            </h3>

            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Recherchez, filtrez et organisez les options scolaires
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400 text-xs font-medium">
            <Search className="w-4 h-4" />
            Filtres
          </div>
        </div>

        {/* ================================================= */}
        {/* FILTER CONTROLS */}
        {/* ================================================= */}

        <div className="flex flex-col gap-4">
          {/* CONTROLS */}
          <div className="flex flex-col xl:flex-row gap-3">
            {/* SEARCH */}
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="w-5 h-5 text-gray-400" />
              </div>

              <input
                type="text"
                placeholder="Rechercher une option ou une section..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="
          w-full
          pl-12 pr-4 py-3.5
          rounded-2xl
          border border-gray-200 dark:border-gray-600
          bg-gray-50 dark:bg-gray-700/50
          text-gray-800 dark:text-white
          placeholder:text-gray-400
          outline-none
          focus:border-sky-500
          focus:ring-4 focus:ring-sky-500/10
          transition-all duration-200
        "
              />
            </div>

            {/* FILTER BY SECTION */}
            <div className="w-full xl:w-64">
              <Listbox value={sectionFilter} onChange={setSectionFilter}>
                <div className="relative">
                  <Listbox.Button
                    className="
              w-full
              flex items-center justify-between gap-3
              px-4 py-3.5
              rounded-2xl
              border border-gray-200 dark:border-gray-600
              bg-gray-50 dark:bg-gray-700/50
              text-gray-700 dark:text-white
              hover:border-sky-400
              focus:ring-4 focus:ring-sky-500/10
              transition-all
            "
                  >
                    <span className="flex items-center gap-3 truncate">
                      <Layers3 className="w-4 h-4 text-gray-400 shrink-0" />

                      <span className="text-sm font-medium truncate">
                        {sectionFilter
                          ? selectedSection?.name || "Section sélectionnée"
                          : "Toutes les sections"}
                      </span>
                    </span>

                    <ChevronRight className="w-4 h-4 text-gray-400 rotate-90 shrink-0" />
                  </Listbox.Button>

                  <Listbox.Options
                    className="
              absolute
              mt-2
              w-full
              rounded-2xl
              border border-gray-100 dark:border-gray-600
              bg-white dark:bg-gray-800
              shadow-xl
              z-50
              py-1
              max-h-60
              overflow-y-auto
            "
                  >
                    {/* ALL SECTIONS */}
                    <Listbox.Option
                      value=""
                      className={({ active, selected }) =>
                        `
                px-4 py-3
                cursor-pointer
                text-sm
                transition-colors
                ${active ? "bg-sky-50 dark:bg-gray-700" : ""}
                ${
                  selected
                    ? "font-semibold text-sky-700 dark:text-sky-400"
                    : "text-gray-700 dark:text-gray-300"
                }
                `
                      }
                    >
                      Toutes les sections
                    </Listbox.Option>

                    {/* SECTION LIST */}
                    {sections?.map((section) => (
                      <Listbox.Option
                        key={section._id}
                        value={section._id}
                        className={({ active, selected }) =>
                          `
                  px-4 py-3
                  cursor-pointer
                  text-sm
                  transition-colors
                  ${active ? "bg-sky-50 dark:bg-gray-700" : ""}
                  ${
                    selected
                      ? "font-semibold text-sky-700 dark:text-sky-400"
                      : "text-gray-700 dark:text-gray-300"
                  }
                  `
                        }
                      >
                        {section.name}
                      </Listbox.Option>
                    ))}
                  </Listbox.Options>
                </div>
              </Listbox>
            </div>

            {/* SORT */}
            <div className="w-full xl:w-64">
              <Listbox value={sortField} onChange={setSortField}>
                <div className="relative">
                  <Listbox.Button
                    className="
              w-full
              flex items-center justify-between gap-3
              px-4 py-3.5
              rounded-2xl
              border border-gray-200 dark:border-gray-600
              bg-gray-50 dark:bg-gray-700/50
              text-gray-700 dark:text-white
              hover:border-sky-400
              focus:ring-4 focus:ring-sky-500/10
              transition-all
            "
                  >
                    <span className="flex items-center gap-3 truncate">
                      <ChevronsUpDown className="w-4 h-4 text-gray-400" />

                      <span className="text-sm font-medium truncate">
                        {sortField.label}
                      </span>
                    </span>

                    <ChevronRight className="w-4 h-4 text-gray-400 rotate-90" />
                  </Listbox.Button>

                  <Listbox.Options
                    className="
              absolute
              mt-2
              w-full
              rounded-2xl
              border border-gray-100 dark:border-gray-600
              bg-white dark:bg-gray-800
              shadow-xl
              z-50
              py-1
            "
                  >
                    {sortOptions.map((opt) => (
                      <Listbox.Option
                        key={opt.value}
                        value={opt}
                        className={({ active, selected }) =>
                          `
                  px-4 py-3
                  cursor-pointer
                  text-sm
                  transition-colors
                  ${active ? "bg-sky-50 dark:bg-gray-700" : ""}
                  ${
                    selected
                      ? "font-semibold text-sky-700 dark:text-sky-400"
                      : "text-gray-700 dark:text-gray-300"
                  }
                  `
                        }
                      >
                        {opt.label}
                      </Listbox.Option>
                    ))}
                  </Listbox.Options>
                </div>
              </Listbox>
            </div>

            {/* ORDER */}
            <button
              onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
              className="
        flex items-center justify-center gap-2
        px-5 py-3.5
        rounded-2xl
        border border-gray-200 dark:border-gray-600
        bg-gray-50 dark:bg-gray-700/50
        text-gray-700 dark:text-white
        font-medium
        hover:bg-gray-100 dark:hover:bg-gray-700
        hover:border-sky-400
        active:scale-95
        transition-all duration-200
        whitespace-nowrap
      "
            >
              {sortOrder === "asc" ? (
                <>
                  <ChevronLeft className="w-4 h-4 rotate-90" />
                  Croissant
                </>
              ) : (
                <>
                  <ChevronRight className="w-4 h-4 rotate-90" />
                  Décroissant
                </>
              )}
            </button>

            {/* RESET FILTERS */}
            <button
              onClick={resetFilters}
              className="
        flex items-center justify-center gap-2
        px-5 py-3.5
        rounded-2xl
        border border-gray-200 dark:border-gray-600
        bg-white dark:bg-gray-800
        text-gray-600 dark:text-gray-300
        font-medium
        hover:bg-gray-50 dark:hover:bg-gray-700
        hover:border-sky-400
        hover:text-sky-600 dark:hover:text-sky-400
        active:scale-95
        transition-all duration-200
        whitespace-nowrap
      "
            >
              <RotateCcw className="w-4 h-4" />
              Réinitialiser
            </button>
          </div>

          {/* ================================================= */}
          {/* FILTER STATUS */}
          {/* ================================================= */}

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-4 border-t border-gray-100 dark:border-gray-700">
            {/* ACTIVE FILTERS */}
            <div className="flex flex-wrap items-center gap-2">
              {hasActiveFilters ? (
                <>
                  <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                    Filtres actifs :
                  </span>

                  {/* SEARCH BADGE */}
                  {search.trim() !== "" && (
                    <button
                      onClick={() => setSearch("")}
                      className="
                inline-flex items-center gap-2
                px-3 py-1.5
                rounded-xl
                bg-sky-50 dark:bg-sky-500/10
                border border-sky-100 dark:border-sky-500/20
                text-sky-700 dark:text-sky-400
                text-xs font-medium
                hover:bg-sky-100 dark:hover:bg-sky-500/20
                transition-all
              "
                    >
                      <Search className="w-3.5 h-3.5" />

                      <span className="max-w-[180px] truncate">{search}</span>

                      <span className="text-sm font-bold">×</span>
                    </button>
                  )}

                  {/* SECTION BADGE */}
                  {sectionFilter && selectedSection && (
                    <button
                      onClick={() => setSectionFilter("")}
                      className="
                inline-flex items-center gap-2
                px-3 py-1.5
                rounded-xl
                bg-violet-50 dark:bg-violet-500/10
                border border-violet-100 dark:border-violet-500/20
                text-violet-700 dark:text-violet-400
                text-xs font-medium
                hover:bg-violet-100 dark:hover:bg-violet-500/20
                transition-all
              "
                    >
                      <Layers3 className="w-3.5 h-3.5" />

                      <span>{selectedSection.name}</span>

                      <span className="text-sm font-bold">×</span>
                    </button>
                  )}
                </>
              ) : (
                <span className="text-xs text-gray-400 dark:text-gray-500">
                  Aucun filtre actif
                </span>
              )}
            </div>

            {/* RESULTS COUNTER */}
            <div className="inline-flex items-center gap-2 shrink-0">
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-700/50">
                <BookOpen className="w-4 h-4 text-sky-500" />

                <span className="text-xs text-gray-500 dark:text-gray-400">
                  Résultats
                </span>

                <span className="text-sm font-bold text-gray-800 dark:text-white">
                  {filteredOptions.length}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* ================================================= */}
      {/* TABLE */}
      {/* ================================================= */}

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-sm">
            {/* HEADER */}
            <thead className="bg-sky-900 dark:bg-gray-900 text-white uppercase text-xs tracking-wider">
              <tr>
                <th className="px-6 py-4 text-left font-semibold">#</th>
                <th className="px-6 py-4 text-left font-semibold">Section</th>
                <th className="px-6 py-4 text-left font-semibold">Option</th>
                <th className="px-6 py-4 text-center font-semibold">Statut</th>
                <th className="px-6 py-4 text-center font-semibold">Actions</th>
              </tr>
            </thead>

            {/* BODY */}
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {paginatedOptions.length > 0 ? (
                paginatedOptions.map((opt, index) => (
                  <motion.tr
                    key={opt._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className="
            group
            bg-white dark:bg-gray-800
            hover:bg-sky-50/70 dark:hover:bg-gray-700/40
            transition-colors duration-200
          "
                  >
                    {/* NUMERO */}
                    <td className="px-6 py-4">
                      <span className="flex items-center justify-center w-9 h-9 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 font-semibold">
                        {(currentPage - 1) * ITEMS_PER_PAGE + index + 1}
                      </span>
                    </td>

                    {/* SECTION */}
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800/50 text-blue-700 dark:text-blue-300 font-medium">
                        <Layers3 className="w-4 h-4" />
                        {opt.sectionId?.name || "Section inconnue"}
                      </span>
                    </td>

                    {/* OPTION */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-sky-100 dark:bg-sky-900/30 text-sky-700 dark:text-sky-400 flex items-center justify-center">
                          <BookOpen className="w-5 h-5" />
                        </div>

                        <div>
                          <p className="font-semibold text-gray-800 dark:text-white">
                            {opt.name}
                          </p>
                          <p className="text-xs text-gray-400 mt-1">
                            Option scolaire
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* STATUT */}
                    <td className="px-6 py-4 text-center">
                      <span
                        className={`inline-flex items-center gap-2 px-3 py-2 rounded-full text-xs font-semibold border ${
                          opt.isActive
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800"
                            : "bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800"
                        }`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full ${
                            opt.isActive ? "bg-emerald-500" : "bg-red-500"
                          }`}
                        />
                        {opt.isActive ? "Active" : "Désactivée"}
                      </span>
                    </td>

                    {/* ACTIONS */}
                    <td className="px-6 py-4">
                      <div className="flex justify-center items-center gap-2">
                        {/* MODIFIER */}
                        <button
                          title={
                            opt.isActive
                              ? "Modifier l'option"
                              : "Impossible de modifier une option désactivée"
                          }
                          onClick={() => handleEditOption(opt)}
                          disabled={!opt.isActive}
                          className={`p-2.5 rounded-xl transition-all ${
                            opt.isActive
                              ? "text-blue-600 hover:bg-blue-100 dark:text-blue-400 dark:hover:bg-blue-900/30 hover:scale-105"
                              : "text-gray-400 bg-gray-100 dark:text-gray-600 dark:bg-gray-800 cursor-not-allowed opacity-50"
                          }`}
                        >
                          <Pencil className="w-4 h-4" />
                        </button>

                        {/* ACTIVER / DESACTIVER */}
                        <button
                          onClick={() =>
                            openStatusModal(
                              opt,
                              opt.isActive ? "disable" : "enable",
                            )
                          }
                          title={opt.isActive ? "Désactiver" : "Réactiver"}
                          className={`p-2.5 rounded-xl transition-all hover:scale-105 ${
                            opt.isActive
                              ? "text-red-600 hover:bg-red-100 dark:text-red-400 dark:hover:bg-red-900/30"
                              : "text-emerald-600 hover:bg-emerald-100 dark:text-emerald-400 dark:hover:bg-emerald-900/30"
                          }`}
                        >
                          <Power className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              ) : (
                /* EMPTY STATE */
                <tr>
                  <td colSpan="5" className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center justify-center">
                      <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-gray-400">
                        <School className="w-8 h-8" />
                      </div>

                      <h3 className="mt-4 text-lg font-semibold text-gray-700 dark:text-gray-200">
                        Aucune option trouvée
                      </h3>

                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 max-w-sm">
                        Aucune option ne correspond à votre recherche. Essayez
                        un autre mot-clé.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

    {/* ================================================= */}
{/* PAGINATION */}
{/* ================================================= */}

{filteredOptions.length > 0 && (
  <div className="flex flex-col gap-4 px-4 sm:px-6 py-5 border-t border-gray-100 dark:border-gray-700">

    {/* INFORMATIONS + PAGINATION */}
    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">

      {/* INFORMATIONS */}
      <div className="text-sm text-gray-500 dark:text-gray-400">
        Affichage de{" "}
        <span className="font-semibold text-gray-800 dark:text-white">
          {Math.min(
            (currentPage - 1) * ITEMS_PER_PAGE + 1,
            filteredOptions.length,
          )}
        </span>
        {" à "}
        <span className="font-semibold text-gray-800 dark:text-white">
          {Math.min(
            currentPage * ITEMS_PER_PAGE,
            filteredOptions.length,
          )}
        </span>
        {" sur "}
        <span className="font-semibold text-gray-800 dark:text-white">
          {filteredOptions.length}
        </span>
        {" élément(s)"}
      </div>

      {/* COMMANDES PAGINATION */}
      <div className="flex items-center justify-center gap-1.5 sm:gap-2 flex-wrap">

        {/* PREVIOUS */}
        <button
          onClick={() =>
            setCurrentPage((prev) => Math.max(1, prev - 1))
          }
          disabled={currentPage === 1}
          className="
            flex items-center justify-center gap-2
            px-3 sm:px-4 h-10
            rounded-xl
            border border-gray-200 dark:border-gray-700
            bg-white dark:bg-gray-800
            text-gray-600 dark:text-gray-300
            hover:bg-gray-50 dark:hover:bg-gray-700
            transition-all
            disabled:opacity-40
            disabled:cursor-not-allowed
          "
        >
          <ChevronLeft className="w-4 h-4" />
          <span className="hidden sm:inline">Précédent</span>
        </button>

        {/* NUMBERS */}
        {(() => {
          const pages = [];
          const maxVisible = 5;

          if (totalPages <= maxVisible) {
            for (let i = 1; i <= totalPages; i++) {
              pages.push(i);
            }
          } else {
            pages.push(1);

            if (currentPage > 3) {
              pages.push("left-ellipsis");
            }

            const start = Math.max(2, currentPage - 1);
            const end = Math.min(totalPages - 1, currentPage + 1);

            for (let i = start; i <= end; i++) {
              pages.push(i);
            }

            if (currentPage < totalPages - 2) {
              pages.push("right-ellipsis");
            }

            pages.push(totalPages);
          }

          return pages.map((page, index) => {
            if (page === "left-ellipsis" || page === "right-ellipsis") {
              return (
                <span
                  key={page}
                  className="w-8 text-center text-gray-400"
                >
                  …
                </span>
              );
            }

            return (
              <button
                key={`${page}-${index}`}
                onClick={() => setCurrentPage(page)}
                aria-current={currentPage === page ? "page" : undefined}
                className={`
                  w-10 h-10 rounded-xl
                  font-semibold text-sm
                  transition-all duration-200
                  ${
                    currentPage === page
                      ? "bg-sky-900 text-white shadow-md shadow-sky-900/20 scale-105"
                      : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600"
                  }
                `}
              >
                {page}
              </button>
            );
          });
        })()}

        {/* NEXT */}
        <button
          onClick={() =>
            setCurrentPage((prev) =>
              Math.min(totalPages, prev + 1),
            )
          }
          disabled={currentPage === totalPages}
          className="
            flex items-center justify-center gap-2
            px-3 sm:px-4 h-10
            rounded-xl
            border border-gray-200 dark:border-gray-700
            bg-white dark:bg-gray-800
            text-gray-600 dark:text-gray-300
            hover:bg-gray-50 dark:hover:bg-gray-700
            transition-all
            disabled:opacity-40
            disabled:cursor-not-allowed
          "
        >
          <span className="hidden sm:inline">Suivant</span>
          <ChevronRight className="w-4 h-4" />
        </button>

      </div>
    </div>

  </div>
)}
      </div>

      {/* ================================================= */}
      {/* MODAL CREATION OPTION */}
      {/* ================================================= */}

      {createModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          {/* BACKDROP */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setCreateModalOpen(false)}
          />

          {/* MODAL */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white dark:bg-gray-800 shadow-2xl border border-gray-100 dark:border-gray-700"
          >
            {/* HEADER */}
            <div className="p-6 bg-indigo-50 dark:bg-indigo-900/20">
              <h2 className="text-xl font-bold text-gray-800 dark:text-white">
                Nouvelle option
              </h2>

              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Ajouter une option à une section scolaire
              </p>
            </div>

            {/* BODY */}
            <div className="p-6 space-y-5">
              {/* SECTION */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Section scolaire
                </label>

                <select
                  value={createSectionId}
                  onChange={(e) => setCreateSectionId(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">Sélectionner une section</option>

                  {sections?.map((section) => (
                    <option key={section._id} value={section._id}>
                      {section.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* OPTION NAME */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Nom de l'option
                </label>

                <input
                  type="text"
                  value={createOptionName}
                  onChange={(e) => setCreateOptionName(e.target.value)}
                  placeholder="Ex: Commerciale et Gestion"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            {/* FOOTER */}
            <div className="flex justify-end gap-3 p-6 border-t border-gray-100 dark:border-gray-700">
              <button
                type="button"
                onClick={() => setCreateModalOpen(false)}
                className="px-5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition"
              >
                Annuler
              </button>

              <button
                type="button"
                onClick={handleCreateOption}
                disabled={createLoading}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {createLoading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Enregistrement...
                  </>
                ) : (
                  "Enregistrer"
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* ================================================= */}
      {/* MODAL MODIFICATION OPTION */}
      {/* ================================================= */}

      {editModalOpen && selectedOption && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          {/* BACKDROP */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={closeEditModal}
          />

          {/* MODAL */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white dark:bg-gray-800 shadow-2xl border border-gray-100 dark:border-gray-700"
          >
            {/* HEADER */}
            <div className="p-6 bg-blue-50 dark:bg-blue-900/20">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center text-blue-600 dark:text-blue-400">
                  <Pencil className="w-6 h-6" />
                </div>

                <div>
                  <h2 className="text-xl font-bold text-gray-800 dark:text-white">
                    Modifier l'option
                  </h2>

                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    Modifiez les informations de l'option
                  </p>
                </div>
              </div>
            </div>

            {/* BODY */}
            <div className="p-6 space-y-5">
              {/* SECTION */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Section scolaire
                </label>

                <select
                  value={editSectionId}
                  onChange={(e) => setEditSectionId(e.target.value)}
                  disabled={editLoading}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                >
                  <option value="">Sélectionner une section</option>

                  {sections?.map((section) => (
                    <option key={section._id} value={section._id}>
                      {section.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* NOM */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Nom de l'option
                </label>

                <input
                  type="text"
                  value={editOptionName}
                  onChange={(e) => setEditOptionName(e.target.value)}
                  disabled={editLoading}
                  placeholder="Ex: Commerciale et Gestion"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                />
              </div>
            </div>

            {/* FOOTER */}
            <div className="flex justify-end gap-3 p-6 border-t border-gray-100 dark:border-gray-700">
              <button
                type="button"
                onClick={closeEditModal}
                disabled={editLoading}
                className="px-5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition disabled:opacity-50"
              >
                Annuler
              </button>

              <button
                type="button"
                onClick={handleUpdateOption}
                disabled={editLoading}
                className="px-5 py-2.5 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {editLoading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Modification...
                  </>
                ) : (
                  "Enregistrer les modifications"
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* ================================================= */}
      {/* MODAL CONFIRMATION STATUT */}
      {/* ================================================= */}

      {statusModalOpen && statusOption && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          {/* BACKDROP */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={closeStatusModal}
          />

          {/* MODAL */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white dark:bg-gray-800 shadow-2xl border border-gray-100 dark:border-gray-700"
          >
            {/* HEADER */}
            <div
              className={`p-6 ${
                statusAction === "disable"
                  ? "bg-red-50 dark:bg-red-900/20"
                  : "bg-emerald-50 dark:bg-emerald-900/20"
              }`}
            >
              <div className="flex items-center gap-4">
                <div
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                    statusAction === "disable"
                      ? "bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400"
                      : "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400"
                  }`}
                >
                  {statusAction === "disable" ? (
                    <Trash2 className="w-7 h-7" />
                  ) : (
                    <BookOpen className="w-7 h-7" />
                  )}
                </div>

                <div>
                  <h2 className="text-xl font-bold text-gray-800 dark:text-white">
                    {statusAction === "disable"
                      ? "Désactiver l'option"
                      : "Réactiver l'option"}
                  </h2>

                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    Confirmation de l'action
                  </p>
                </div>
              </div>
            </div>

            {/* BODY */}
            <div className="p-6">
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                {statusAction === "disable"
                  ? "Vous êtes sur le point de désactiver cette option scolaire. Elle ne sera plus considérée comme active dans le système."
                  : "Vous êtes sur le point de réactiver cette option scolaire. Elle pourra de nouveau être utilisée dans le système."}
              </p>

              {/* OPTION */}
              <div className="mt-5 p-4 rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/40">
                <p className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-2">
                  Option concernée
                </p>

                <p className="font-bold text-gray-800 dark:text-white text-lg">
                  {statusOption.name}
                </p>

                {statusOption.sectionId?.name && (
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    Section : {statusOption.sectionId.name}
                  </p>
                )}
              </div>

              {/* WARNING */}
              <div
                className={`mt-4 rounded-xl p-3 text-sm ${
                  statusAction === "disable"
                    ? "bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-300"
                    : "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-300"
                }`}
              >
                {statusAction === "disable"
                  ? "Cette opération modifiera le statut de cette option."
                  : "Cette opération rétablira le statut actif de cette option."}
              </div>
            </div>

            {/* FOOTER */}
            <div className="px-6 pb-6 flex flex-col sm:flex-row justify-end gap-3">
              <button
                type="button"
                onClick={closeStatusModal}
                disabled={statusLoading !== null}
                className="px-5 py-3 rounded-xl border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold hover:bg-gray-100 dark:hover:bg-gray-700 transition disabled:opacity-50"
              >
                Annuler
              </button>

              <button
                type="button"
                onClick={handleStatusConfirmation}
                disabled={statusLoading !== null}
                className={`px-5 py-3 rounded-xl text-white font-semibold shadow-md transition flex items-center justify-center gap-2 disabled:opacity-60 ${
                  statusAction === "disable"
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-emerald-600 hover:bg-emerald-700"
                }`}
              >
                {statusLoading !== null ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Traitement...
                  </>
                ) : statusAction === "disable" ? (
                  "Confirmer la désactivation"
                ) : (
                  "Confirmer la réactivation"
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};
export default Option;
