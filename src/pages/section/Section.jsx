import React, { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Pencil,
  Power,
  School,
  Search,
  Filter,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Layers3,
  ChevronsUpDown,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  X,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { Listbox } from "@headlessui/react";
import { useDispatch, useSelector } from "react-redux";
import { motion } from "framer-motion";

import {
  getAllSection,
  disableSection,
  enableSection,
  updateSection,
  addNewSection,
} from "../../features/section/sectionSlice";
import { getAllCycle } from "../../features/cycle/cycleSlice";
import { toast } from "react-toastify";

const sortOptions = [
  { value: "createdAt", label: "Date de création" },
  { value: "name", label: "Nom de la section" },
];

const ITEMS_PER_PAGE = 5;

const Section = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  /* ================================================= */
  /* STATE */
  /* ================================================= */

  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState(sortOptions[0]);
  const [sortOrder, setSortOrder] = useState("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCycle, setSelectedCycle] = useState("");
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [selectedSection, setSelectedSection] = useState(null);
  const [toast, setToast] = useState(null);
  const [statusActionLoading, setStatusActionLoading] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingSection, setEditingSection] = useState(null);
  const [editSectionName, setEditSectionName] = useState("");
  const [editSectionCycle, setEditSectionCycle] = useState("");
  const [editLoading, setEditLoading] = useState(false);
  // CREATE SECTION MODAL
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createSectionName, setCreateSectionName] = useState("");
  const [createSectionCycle, setCreateSectionCycle] = useState("");
  const [createLoading, setCreateLoading] = useState(false);

  /* ================================================= */
  /* REDUX */
  /* ================================================= */

  const { sections, loading, error } = useSelector((state) => state.section);

  const { cycles } = useSelector((state) => state.cycle);

  /* ================================================= */
  /* STATISTICS */
  /* ================================================= */

  const totalSections = sections?.length || 0;

  const activeSections =
    sections?.filter((section) => section.isActive).length || 0;

  const inactiveSections =
    sections?.filter((section) => !section.isActive).length || 0;

  /* ================================================= */
  /* DATA FETCHING */
  /* ================================================= */

  useEffect(() => {
    dispatch(getAllSection({ includeInactive: true }));
    dispatch(getAllCycle({ includeInactive: true }));
  }, [dispatch]);

  /* ================================================= */
  /* FILTER + SORT */
  /* ================================================= */

  const filteredSections = useMemo(() => {
    if (!sections) return [];

    let data = [...sections];

    /* FILTER BY CYCLE */

    if (selectedCycle) {
      data = data.filter(
        (section) =>
          (section.cycleId?._id || section.cycleId) === selectedCycle,
      );
    }

    /* SEARCH */

    const searchValue = search.trim().toLowerCase();

    if (searchValue) {
      data = data.filter(
        (section) =>
          section.name?.toLowerCase().includes(searchValue) ||
          section.cycleId?.name?.toLowerCase().includes(searchValue),
      );
    }

    /* SORT */

    data.sort((a, b) => {
      const field = sortField.value;

      let first = a[field];
      let second = b[field];

      if (field === "createdAt") {
        first = first ? new Date(first).getTime() : 0;
        second = second ? new Date(second).getTime() : 0;
      } else {
        first = first?.toString().toLowerCase() || "";
        second = second?.toString().toLowerCase() || "";
      }

      if (sortOrder === "asc") {
        return first > second ? 1 : first < second ? -1 : 0;
      }

      return first < second ? 1 : first > second ? -1 : 0;
    });

    return data;
  }, [sections, search, selectedCycle, sortField, sortOrder]);

  /* ================================================= */
  /* SECTION STATUS MANAGEMENT */
  /* ================================================= */

  const handleEditSection = (section) => {
    setEditingSection(section);
    setEditSectionName(section.name || "");
    setEditSectionCycle(section.cycleId?._id || section.cycleId || "");
    setEditModalOpen(true);
  };
  /* ================================================= */
  /* ENREGISTREMENT DE LA MODIFICATION DE SECTION */
  /* ================================================= */

  const handleSaveEditSection = async () => {
    if (!editingSection || editLoading) return;

    if (!editSectionName.trim() || !editSectionCycle) {
      setToast({
        type: "error",
        message: "Veuillez remplir tous les champs.",
      });
      return;
    }

    setEditLoading(true);

    try {
      await dispatch(
        updateSection({
          id: editingSection._id,
          formData: {
            name: editSectionName.trim(),
            cycleId: editSectionCycle,
          },
        }),
      ).unwrap();

      setToast({
        type: "success",
        message: "Section modifiée avec succès.",
      });

      setEditModalOpen(false);
      setEditingSection(null);
    } catch (error) {
      setToast({
        type: "error",
        message:
          typeof error === "string"
            ? error
            : error?.message || "Erreur lors de la modification de la section.",
      });
    } finally {
      setEditLoading(false);
    }
  };

  /* ================================================= */
  /* CREATION D'UNE SECTION */
  /* ================================================= */

  const handleCreateSection = async () => {
    if (createLoading) return;

    if (!createSectionName.trim() || !createSectionCycle) {
      setToast({
        type: "error",
        message: "Veuillez remplir tous les champs.",
      });
      return;
    }

    setCreateLoading(true);

    try {
      await dispatch(
        addNewSection({
          name: createSectionName.trim(),
          cycleId: createSectionCycle,
        }),
      ).unwrap();

      setToast({
        type: "success",
        message: "Section créée avec succès.",
      });

      setCreateModalOpen(false);
      setCreateSectionName("");
      setCreateSectionCycle("");
    } catch (error) {
      setToast({
        type: "error",
        message:
          typeof error === "string"
            ? error
            : error?.message || "Erreur lors de la création de la section.",
      });
    } finally {
      setCreateLoading(false);
    }
  };

  const handleStatusAction = (section) => {
    setSelectedSection(section);
    setStatusModalOpen(true);
  };

  const handleConfirmStatusAction = async () => {
    if (!selectedSection || statusActionLoading) return;

    const isCurrentlyActive = selectedSection.isActive;

    setStatusActionLoading(true);

    try {
      if (isCurrentlyActive) {
        await dispatch(disableSection(selectedSection._id)).unwrap();
      } else {
        await dispatch(enableSection(selectedSection._id)).unwrap();
      }

      setToast({
        type: "success",
        message: isCurrentlyActive
          ? "Section désactivée avec succès."
          : "Section réactivée avec succès.",
      });

      setStatusModalOpen(false);
      setSelectedSection(null);
    } catch (error) {
      setToast({
        type: "error",
        message:
          error?.message ||
          (typeof error === "string" ? error : null) ||
          "Une erreur est survenue lors de l'opération.",
      });
    } finally {
      setStatusActionLoading(false);
    }
  };

  /* ================================================= */
  /* PAGINATION */
  /* ================================================= */

  const totalPages = Math.ceil(filteredSections.length / ITEMS_PER_PAGE);

  const paginatedSections = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;

    return filteredSections.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredSections, currentPage]);

  /* ================================================= */
  /* RESET PAGE WHEN FILTERS CHANGE */
  /* ================================================= */

  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedCycle]);

  /* ================================================= */
  /* TOAST AUTO DISMISS */
  /* ================================================= */

  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => {
      setToast(null);
    }, 4000);

    return () => clearTimeout(timer);
  }, [toast]);

  /* ================================================= */
  /* LOADING */
  /* ================================================= */

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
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

          <motion.h2
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{
              repeat: Infinity,
              duration: 1.5,
            }}
            className="
              mt-5
              text-xl
              font-bold
              text-gray-700
              dark:text-white
            "
          >
            Chargement des sections...
          </motion.h2>

          <p className="text-sm text-gray-500 mt-2">Veuillez patienter</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-5">
      {/* ========================================================= */}
      {/* HEADER */}
      {/* ========================================================= */}

      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div
              className="
                w-14
                h-14
                rounded-2xl
                bg-gradient-to-br
                from-sky-500
                to-sky-800
                text-white
                flex
                items-center
                justify-center
                shadow-lg
              "
            >
              <Layers3 className="w-7 h-7" />
            </div>

            <div>
              <h1 className="text-3xl font-black text-gray-800 dark:text-white">
                Gestion des sections
              </h1>

              <p className="text-sm text-gray-500 mt-1">
                Gérez toutes les sections scolaires
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={() => {
            setCreateSectionName("");
            setCreateSectionCycle("");
            setCreateModalOpen(true);
          }}
          className="
            flex
            items-center
            justify-center
            gap-2
            bg-sky-900
            hover:bg-sky-800
            text-white
            px-5
            py-3
            rounded-2xl
            shadow-lg
            transition-all
            hover:scale-[1.02]
            active:scale-[0.98]
          "
        >
          <Plus className="w-5 h-5" />
          Nouvelle section
        </button>
      </div>

      {/* ========================================================= */}
      {/* STATS */}
      {/* ========================================================= */}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* TOTAL SECTIONS */}

        <div
          className="
      bg-white
      dark:bg-gray-900
      border
      border-gray-100
      dark:border-gray-800
      rounded-3xl
      p-5
      shadow-sm
    "
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total sections</p>

              <h2 className="text-3xl font-black text-gray-800 dark:text-white mt-2">
                {totalSections}
              </h2>
            </div>

            <div
              className="
          w-14
          h-14
          rounded-2xl
          bg-blue-100
          text-blue-700
          flex
          items-center
          justify-center
        "
            >
              <School className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* ACTIVE SECTIONS */}

        <div
          className="
      bg-white
      dark:bg-gray-900
      border
      border-gray-100
      dark:border-gray-800
      rounded-3xl
      p-5
      shadow-sm
    "
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Sections actives</p>

              <h2 className="text-3xl font-black text-emerald-600 mt-2">
                {activeSections}
              </h2>
            </div>

            <div
              className="
          w-14
          h-14
          rounded-2xl
          bg-emerald-100
          text-emerald-700
          flex
          items-center
          justify-center
        "
            >
              <School className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* INACTIVE SECTIONS */}

        <div
          className="
      bg-white
      dark:bg-gray-900
      border
      border-gray-100
      dark:border-gray-800
      rounded-3xl
      p-5
      shadow-sm
    "
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Sections inactives</p>

              <h2 className="text-3xl font-black text-amber-600 mt-2">
                {inactiveSections}
              </h2>
            </div>

            <div
              className="
          w-14
          h-14
          rounded-2xl
          bg-amber-100
          text-amber-700
          flex
          items-center
          justify-center
        "
            >
              <School className="w-6 h-6" />
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* ERROR */}
      {/* ========================================================= */}

      {error && (
        <div
          className="
            bg-red-50
            border
            border-red-200
            text-red-700
            px-5
            py-4
            rounded-2xl
            font-medium
          "
        >
          {error}
        </div>
      )}

      {/* ========================================================= */}
      {/* FILTER BAR */}
      {/* ========================================================= */}

      <div
        className="
          bg-white
          dark:bg-gray-900
          border
          border-gray-100
          dark:border-gray-800
          rounded-3xl
          p-5
          shadow-sm
        "
      >
        <div className="flex flex-col xl:flex-row gap-4 xl:items-center">
          {/* SEARCH */}

          <div className="relative flex-1">
            <Search
              className="
                absolute
                left-4
                top-1/2
                -translate-y-1/2
                w-5
                h-5
                text-gray-400
              "
            />

            <input
              type="text"
              placeholder="Rechercher une section..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="
                w-full
                h-12
                pl-12
                pr-4
                rounded-2xl
                border
                border-gray-200
                dark:border-gray-700
                bg-gray-50
                dark:bg-gray-800
                dark:text-white
                focus:ring-2
                focus:ring-sky-500
                outline-none
                transition
              "
            />
          </div>

          {/* FILTER BY CYCLE */}
          <div className="w-full xl:w-64">
            <select
              value={selectedCycle}
              onChange={(e) => setSelectedCycle(e.target.value)}
              className="
      w-full
      px-4
      py-3
      rounded-xl
      border
      border-gray-200
      dark:border-gray-700
      bg-white
      dark:bg-gray-900
      text-gray-700
      dark:text-gray-200
      outline-none
      focus:ring-2
      focus:ring-sky-500
      transition
    "
            >
              <option value="">Tous les cycles</option>

              {cycles?.map((cycle) => (
                <option key={cycle._id} value={cycle._id}>
                  {cycle.name}
                </option>
              ))}
            </select>
          </div>

          {/* SORT FIELD */}

          <div className="w-full xl:w-64">
            <Listbox value={sortField} onChange={setSortField}>
              <div className="relative">
                <Listbox.Button
                  className="
                    w-full
                    h-12
                    flex
                    items-center
                    justify-between
                    px-4
                    rounded-2xl
                    border
                    border-gray-200
                    dark:border-gray-700
                    bg-gray-50
                    dark:bg-gray-800
                    dark:text-white
                  "
                >
                  {sortField.label}

                  <ChevronsUpDown className="w-4 h-4" />
                </Listbox.Button>

                <Listbox.Options
                  className="
                    absolute
                    z-50
                    mt-2
                    w-full
                    overflow-hidden
                    rounded-2xl
                    bg-white
                    dark:bg-gray-800
                    border
                    border-gray-100
                    dark:border-gray-700
                    shadow-xl
                  "
                >
                  {sortOptions.map((opt) => (
                    <Listbox.Option
                      key={opt.value}
                      value={opt}
                      className="
                        px-4
                        py-3
                        cursor-pointer
                        hover:bg-sky-50
                        dark:hover:bg-gray-700
                      "
                    >
                      {opt.label}
                    </Listbox.Option>
                  ))}
                </Listbox.Options>
              </div>
            </Listbox>
          </div>

          {/* SORT ORDER */}

          <button
            onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
            className="
              h-12
              px-5
              rounded-2xl
              border
              border-gray-200
              dark:border-gray-700
              bg-gray-50
              dark:bg-gray-800
              dark:text-white
              font-medium
              hover:bg-sky-50
              dark:hover:bg-gray-700
              transition
            "
          >
            {sortOrder === "asc" ? "⬆ Croissant" : "⬇ Décroissant"}
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* TABLE */}
      {/* ========================================================= */}
      {/* ========================================================= */}
      {/* TABLE */}
      {/* ========================================================= */}

      <div
        className="
    bg-white
    dark:bg-gray-900
    border
    border-gray-100
    dark:border-gray-800
    rounded-3xl
    shadow-sm
    overflow-hidden
  "
      >
        {/* TABLE HEADER */}

        <div
          className="
      flex flex-col
      sm:flex-row
      sm:items-center
      sm:justify-between
      gap-4
      px-6
      py-5
      border-b
      border-gray-100
      dark:border-gray-800
    "
        >
          <div>
            <h2 className="text-lg font-bold text-gray-800 dark:text-white">
              Liste des sections
            </h2>

            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Consultez et gérez les sections de votre établissement.
            </p>
          </div>

          <div
            className="
        inline-flex items-center gap-2
        px-4 py-2
        rounded-xl
        bg-sky-50
        dark:bg-sky-900/30
        border
        border-sky-100
        dark:border-sky-900/50
      "
          >
            <Layers3 className="w-4 h-4 text-sky-600 dark:text-sky-400" />

            <span className="text-sm font-semibold text-sky-700 dark:text-sky-300">
              {filteredSections.length} section(s)
            </span>
          </div>
        </div>

        {/* TABLE CONTENT */}

        {/* TABLE CONTENT */}

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            {/* TABLE HEAD */}
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-800/60 text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400">
                <th className="px-6 py-4 font-semibold">#</th>
                <th className="px-6 py-4 font-semibold">Section</th>
                <th className="px-6 py-4 font-semibold">Cycle</th>
                <th className="px-6 py-4 font-semibold">Statut</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>

            {/* TABLE BODY */}
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {paginatedSections.length > 0 ? (
                paginatedSections.map((section, index) => (
                  <tr
                    key={section._id}
                    className={`transition hover:bg-gray-50 dark:hover:bg-gray-800/50 ${
                      !section.isActive ? "opacity-75" : ""
                    }`}
                  >
                    {/* NUMBER */}
                    <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                      {(currentPage - 1) * ITEMS_PER_PAGE + index + 1}
                    </td>

                    {/* SECTION NAME */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-sky-100 dark:bg-sky-900/30 text-sky-700 dark:text-sky-400 flex items-center justify-center">
                          <Layers3 className="w-5 h-5" />
                        </div>

                        <div>
                          <p className="font-semibold text-gray-800 dark:text-white">
                            {section.name}
                          </p>

                          <p className="text-xs text-gray-400 mt-1">
                            Section scolaire
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* CYCLE */}
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-700 dark:text-gray-300">
                        {section.cycleId?.name || "Cycle non renseigné"}
                      </span>
                    </td>

                    {/* STATUS */}
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold ${
                          section.isActive
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
                            : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                        }`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full ${
                            section.isActive ? "bg-emerald-500" : "bg-amber-500"
                          }`}
                        />

                        {section.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    {/* ACTIONS */}
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {/* EDIT */}
                        {section.isActive && (
                          <button
                            onClick={() => handleEditSection(section)}
                            title="Modifier la section"
                            className="
                          p-2
                          rounded-xl
                          text-sky-600
                          hover:bg-sky-100
                          dark:hover:bg-sky-900/30
                          transition
                        "
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                        )}

                        {/* ACTIVATE / DEACTIVATE */}
                        <button
                          onClick={() => handleStatusAction(section)}
                          title={
                            section.isActive
                              ? "Désactiver la section"
                              : "Réactiver la section"
                          }
                          className={`p-2 rounded-xl transition ${
                            section.isActive
                              ? "text-red-600 hover:bg-red-100 dark:hover:bg-red-900/30"
                              : "text-emerald-600 hover:bg-emerald-100 dark:hover:bg-emerald-900/30"
                          }`}
                        >
                          <Power className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                /* EMPTY STATE */
                <tr>
                  <td colSpan="5" className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center">
                      <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-4">
                        <Layers3 className="w-8 h-8 text-gray-400" />
                      </div>

                      <h3 className="text-lg font-bold text-gray-700 dark:text-white">
                        Aucune section trouvée
                      </h3>

                      <p className="text-sm text-gray-500 mt-2">
                        Aucune section ne correspond à votre recherche.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}

        {filteredSections.length > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-6 py-5 border-t border-gray-100 dark:border-gray-800">
            {/* INFO */}
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Affichage de{" "}
              <span className="font-semibold text-gray-800 dark:text-white">
                {(currentPage - 1) * ITEMS_PER_PAGE + 1}
              </span>{" "}
              à{" "}
              <span className="font-semibold text-gray-800 dark:text-white">
                {Math.min(
                  currentPage * ITEMS_PER_PAGE,
                  filteredSections.length,
                )}
              </span>{" "}
              sur{" "}
              <span className="font-semibold text-gray-800 dark:text-white">
                {filteredSections.length}
              </span>{" "}
              sections
            </p>

            {/* BUTTONS */}
            <div className="flex items-center gap-2">
              {/* PREVIOUS */}
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((prev) => prev - 1)}
                className="
          flex items-center gap-2
          px-3 py-2
          rounded-xl
          border border-gray-200 dark:border-gray-700
          text-gray-600 dark:text-gray-300
          disabled:opacity-40 disabled:cursor-not-allowed
          hover:bg-gray-100 dark:hover:bg-gray-800
          transition
        "
              >
                <ChevronLeft className="w-4 h-4" />
                <span className="hidden sm:inline">Précédent</span>
              </button>

              {/* PAGE NUMBERS */}
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`w-10 h-10 rounded-xl font-semibold transition ${
                      currentPage === page
                        ? "bg-sky-900 text-white shadow-md"
                        : "border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                    }`}
                  >
                    {page}
                  </button>
                ),
              )}

              {/* NEXT */}
              <button
                disabled={currentPage === totalPages || totalPages === 0}
                onClick={() => setCurrentPage((prev) => prev + 1)}
                className="
          flex items-center gap-2
          px-3 py-2
          rounded-xl
          border border-gray-200 dark:border-gray-700
          text-gray-600 dark:text-gray-300
          disabled:opacity-40 disabled:cursor-not-allowed
          hover:bg-gray-100 dark:hover:bg-gray-800
          transition
        "
              >
                <span className="hidden sm:inline">Suivant</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ================================================= */}
      {/* EDIT SECTION MODAL */}
      {/* ================================================= */}

      {/* ================================================= */}
      {/* CREATE SECTION MODAL */}
      {/* ================================================= */}

      {createModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-lg rounded-2xl bg-white dark:bg-gray-900 shadow-2xl border border-gray-200 dark:border-gray-800"
          >
            {/* HEADER */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-800">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  Nouvelle section
                </h2>

                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Enregistrez une nouvelle section scolaire.
                </p>
              </div>

              <button
                disabled={createLoading}
                onClick={() => setCreateModalOpen(false)}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition disabled:opacity-50"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* FORM */}
            <div className="p-6 space-y-5">
              {/* NOM */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Nom de la section
                </label>

                <input
                  type="text"
                  value={createSectionName}
                  onChange={(e) => setCreateSectionName(e.target.value)}
                  placeholder="Ex. 1ère année"
                  disabled={createLoading}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-sky-500 transition disabled:opacity-50"
                />
              </div>

              {/* CYCLE */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Cycle scolaire
                </label>

                <select
                  value={createSectionCycle}
                  onChange={(e) => setCreateSectionCycle(e.target.value)}
                  disabled={createLoading}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-sky-500 transition disabled:opacity-50"
                >
                  <option value="">Sélectionner un cycle</option>

                  {cycles.map((cycle) => (
                    <option key={cycle._id} value={cycle._id}>
                      {cycle.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* FOOTER */}
            <div className="flex justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-800">
              <button
                disabled={createLoading}
                onClick={() => setCreateModalOpen(false)}
                className="px-5 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition disabled:opacity-50"
              >
                Annuler
              </button>

              <button
                onClick={handleCreateSection}
                disabled={createLoading}
                className={`px-5 py-2.5 rounded-xl bg-sky-600 text-white transition font-medium flex items-center justify-center gap-2 ${
                  createLoading
                    ? "opacity-70 cursor-not-allowed"
                    : "hover:bg-sky-700"
                }`}
              >
                {createLoading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                    Création...
                  </>
                ) : (
                  "Créer la section"
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {editModalOpen && editingSection && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-lg rounded-2xl bg-white dark:bg-gray-900 shadow-2xl border border-gray-200 dark:border-gray-800"
          >
            {/* HEADER */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-800">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  Modifier la section
                </h2>

                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Modifiez les informations de cette section.
                </p>
              </div>

              <button
                onClick={() => {
                  setEditModalOpen(false);
                  setEditingSection(null);
                }}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* FORM */}
            <div className="p-6 space-y-5">
              {/* NOM */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Nom de la section
                </label>

                <input
                  type="text"
                  value={editSectionName}
                  onChange={(e) => setEditSectionName(e.target.value)}
                  placeholder="Ex. 1ère année"
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-sky-500 transition"
                />
              </div>

              {/* CYCLE */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Cycle scolaire
                </label>

                <select
                  value={editSectionCycle}
                  onChange={(e) => setEditSectionCycle(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-sky-500 transition"
                >
                  <option value="">Sélectionner un cycle</option>

                  {cycles.map((cycle) => (
                    <option key={cycle._id} value={cycle._id}>
                      {cycle.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* FOOTER */}
            <div className="flex justify-end gap-3 p-6 border-t border-gray-200 dark:border-gray-800">
              <button
                onClick={() => {
                  setEditModalOpen(false);
                  setEditingSection(null);
                }}
                className="px-5 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
              >
                Annuler
              </button>

              <button
                onClick={handleSaveEditSection}
                disabled={editLoading}
                className={`px-5 py-2.5 rounded-xl bg-sky-600 text-white transition font-medium flex items-center justify-center gap-2 ${
                  editLoading
                    ? "opacity-70 cursor-not-allowed"
                    : "hover:bg-sky-700"
                }`}
              >
                {editLoading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                    Modification...
                  </>
                ) : (
                  "Enregistrer"
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* STATUS CONFIRMATION MODAL */}
      {statusModalOpen && selectedSection && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="
        w-full
        max-w-md
        bg-white
        dark:bg-gray-900
        rounded-2xl
        shadow-2xl
        border
        border-gray-200
        dark:border-gray-800
        p-6
      "
          >
            {/* ICON */}
            <div className="flex justify-center mb-4">
              <div
                className={`p-4 rounded-full ${
                  selectedSection.isActive
                    ? "bg-red-100 dark:bg-red-900/30"
                    : "bg-green-100 dark:bg-green-900/30"
                }`}
              >
                <AlertTriangle
                  className={`w-8 h-8 ${
                    selectedSection.isActive ? "text-red-600" : "text-green-600"
                  }`}
                />
              </div>
            </div>

            {/* TITLE */}
            <h2 className="text-xl font-bold text-center text-gray-900 dark:text-white">
              {selectedSection.isActive
                ? "Désactiver la section"
                : "Réactiver la section"}
            </h2>

            {/* MESSAGE */}
            <p className="mt-3 text-center text-gray-600 dark:text-gray-400">
              {selectedSection.isActive
                ? `Voulez-vous vraiment désactiver la section "${selectedSection.name}" ?`
                : `Voulez-vous vraiment réactiver la section "${selectedSection.name}" ?`}
            </p>

            {/* BUTTONS */}
            <div className="flex justify-end gap-3 mt-6">
              {/* CANCEL BUTTON */}
              <button
                onClick={() => {
                  setStatusModalOpen(false);
                  setSelectedSection(null);
                }}
                disabled={statusActionLoading}
                className="
      px-4
      py-2.5
      rounded-xl
      border
      border-gray-300
      dark:border-gray-700
      text-gray-700
      dark:text-gray-300
      hover:bg-gray-100
      dark:hover:bg-gray-800
      transition
      disabled:opacity-50
      disabled:cursor-not-allowed
    "
              >
                Annuler
              </button>

              {/* CONFIRM BUTTON */}
              <button
                onClick={handleConfirmStatusAction}
                disabled={statusActionLoading}
                className={`px-5 py-2.5 rounded-xl text-white font-semibold transition flex items-center justify-center gap-2 min-w-[150px] disabled:opacity-70 disabled:cursor-not-allowed ${
                  selectedSection.isActive
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-green-600 hover:bg-green-700"
                }`}
              >
                {statusActionLoading ? (
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{
                        repeat: Infinity,
                        duration: 1,
                        ease: "linear",
                      }}
                      className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                    />

                    <span>
                      {selectedSection.isActive
                        ? "Désactivation..."
                        : "Réactivation..."}
                    </span>
                  </>
                ) : (
                  <span>
                    {selectedSection.isActive ? "Désactiver" : "Réactiver"}
                  </span>
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}
      {/* ================================================= */}
      {/* TOAST NOTIFICATION */}
      {/* ================================================= */}

      {toast && (
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          className="fixed top-5 right-5 z-[100] w-full max-w-sm"
        >
          <div
            className={`flex items-start gap-3 p-4 rounded-2xl shadow-2xl border ${
              toast.type === "success"
                ? "bg-white dark:bg-gray-900 border-emerald-200 dark:border-emerald-800"
                : "bg-white dark:bg-gray-900 border-red-200 dark:border-red-800"
            }`}
          >
            {/* ICON */}
            <div className="flex-shrink-0 mt-0.5">
              {toast.type === "success" ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-500" />
              ) : (
                <XCircle className="w-6 h-6 text-red-500" />
              )}
            </div>

            {/* MESSAGE */}
            <div className="flex-1">
              <h3
                className={`font-bold ${
                  toast.type === "success"
                    ? "text-emerald-700 dark:text-emerald-400"
                    : "text-red-700 dark:text-red-400"
                }`}
              >
                {toast.type === "success" ? "Succès" : "Erreur"}
              </h3>

              <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                {typeof toast.message === "string"
                  ? toast.message
                  : "Une erreur est survenue."}
              </p>
            </div>

            {/* CLOSE BUTTON */}
            <button
              onClick={() => setToast(null)}
              className="text-gray-400 hover:text-gray-700 dark:hover:text-white transition"
              aria-label="Fermer la notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
};
export default Section;
