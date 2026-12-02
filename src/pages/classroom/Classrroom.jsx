import React, { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import {
  School,
  Plus,
  Pencil,
  Eye,
  ChevronLeft,
  ChevronRight,
  Search,
  Users,
  CheckCircle,
  Ban,
  Filter,
  RotateCcw,
  Power,
  School2,
  X,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import {
  addNewClassroom,
  getAllClassrooms,
  editClassroom,
  deactivateClassroom,
  reactivateClassroom,
} from "../../features/classroom/classroomSlice";
import { getAllYears } from "../../features/year/yearSlice";
import { getAllCycle } from "../../features/cycle/cycleSlice";
import { getAllSection } from "../../features/section/sectionSlice";
import { getAllOptionsBySection } from "../../features/option/optionSlice";

import { motion } from "framer-motion";
import { addNewClassGroup } from "../../features/classroom/classGroupSlice";

const ITEMS_PER_PAGE = 6;

const Classrroom = () => {
  const dispatch = useDispatch();

  const { classrooms, loading, creating } = useSelector(
    (state) => state.classroom,
  );

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(ITEMS_PER_PAGE);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [occupationFilter, setOccupationFilter] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedClassroom, setSelectedClassroom] = useState(null);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedStatusClassroom, setSelectedStatusClassroom] = useState(null);
  // CLASS GROUP MODAL
  const [showClassGroupModal, setShowClassGroupModal] = useState(false);
  const [selectedClassGroupClassroom, setSelectedClassGroupClassroom] =useState(null);
  const [editFormData, setEditFormData] = useState({
    name: "",
    capacity: "",
  });

  const [formData, setFormData] = useState({
    name: "",
    capacity: "",
  });
const [classGroupFormData, setClassGroupFormData] = useState({
  yearId: "",
  cycleId: "",
  subCycle: "",
  level: "",
  sectionId: "",
  optionId: "",
  name: "",
});
const { loading: classGroupLoading } = useSelector(
  (state) => state.classGroup,
);

  const { allYears } = useSelector((state) => state.year);
  const { cycles } = useSelector((state) => state.cycle);
  const { sections } = useSelector((state) => state.section);
  const { options } = useSelector((state) => state.option);



  // =================================================
  // OPEN EDIT MODAL
  // =================================================

  const handleOpenEditModal = (classroom) => {
    setSelectedClassroom(classroom);

    setEditFormData({
      name: classroom.name,
      capacity: classroom.capacity,
    });

    setShowEditModal(true);
  };

  // =================================================
  // UPDATE CLASSROOM
  // =================================================

  const handleUpdateClassroom = async (e) => {
    e.preventDefault();

    if (!selectedClassroom) return;

    const finalData = {
      name: editFormData.name.trim(),
      capacity: Number(editFormData.capacity),
    };

    try {
      await dispatch(
        editClassroom({
          id: selectedClassroom._id,
          finalData,
          toast,
        }),
      ).unwrap();

      setShowEditModal(false);
      setSelectedClassroom(null);
    } catch (error) {
      // L'erreur est déjà affichée par le thunk.
    }
  };

  // OPEN STATUS CONFIRMATION MODAL
  const handleOpenStatusModal = (classroom) => {
    setSelectedStatusClassroom(classroom);
    setShowStatusModal(true);
  };

  // CONFIRM CLASSROOM STATUS CHANGE
  const handleConfirmStatusChange = async () => {
    if (!selectedStatusClassroom) return;

    const isActive = selectedStatusClassroom.isActive !== false;

    try {
      if (isActive) {
        await dispatch(
          deactivateClassroom({
            id: selectedStatusClassroom._id,
            toast,
          }),
        ).unwrap();
      } else {
        await dispatch(
          reactivateClassroom({
            id: selectedStatusClassroom._id,
            toast,
          }),
        ).unwrap();
      }

      setShowStatusModal(false);
      setSelectedStatusClassroom(null);
    } catch (error) {
      // Le thunk gère déjà les notifications d'erreur
    }
  };

  // CLOSE STATUS MODAL
  const handleCloseStatusModal = () => {
    setShowStatusModal(false);
    setSelectedStatusClassroom(null);
  };

  // =================================================
  // OPEN CLASS GROUP MODAL
  // =================================================

const handleOpenClassGroupModal = (classroom) => {
  if (classroom.isActive === false) {
    toast.warning("Cette salle est désactivée.");
    return;
  }

  if (classroom.isOccupied === true) {
    toast.warning("Cette salle est déjà occupée.");
    return;
  }

  setSelectedClassGroupClassroom(classroom);

  setClassGroupFormData({
    yearId: "",
    cycleId: "",
    subCycle: "",
    level: "",
    sectionId: "",
    optionId: "",
    name: "",
  });

  dispatch(getAllYears()).then((result) => {
  console.log("RESULTAT CHARGEMENT ANNEES :", result);
});
  dispatch(getAllCycle());
  dispatch(getAllSection());

  setShowClassGroupModal(true);
};

  // =================================================
  // CLOSE CLASS GROUP MODAL
  // =================================================

const handleCloseClassGroupModal = () => {
  setShowClassGroupModal(false);
  setSelectedClassGroupClassroom(null);

  setClassGroupFormData({
    yearId: "",
    cycleId: "",
    subCycle: "",
    level: "",
    sectionId: "",
    optionId: "",
    name: "",
  });
};

// =================================================
// CREATE CLASS GROUP
// =================================================

const handleCreateClassGroup = async (e) => {
  e.preventDefault();

  if (!selectedClassGroupClassroom) {
    toast.error("Aucune salle n'a été sélectionnée.");
    return;
  }

  if (
    !classGroupFormData.yearId ||
    !classGroupFormData.cycleId ||
    !classGroupFormData.level.trim() ||
    !classGroupFormData.name.trim()
  ) {
    toast.warning("Veuillez remplir les champs obligatoires.");
    return;
  }

  const selectedCycle = cycles?.find(
    (cycle) => cycle._id === classGroupFormData.cycleId,
  );

  const isSecondaryCycle = selectedCycle?.name
    ?.toLowerCase()
    .includes("second");

  if (
    isSecondaryCycle &&
    (!classGroupFormData.subCycle || !classGroupFormData.sectionId)
  ) {
    toast.warning("Veuillez sélectionner le sous-cycle et la section.");
    return;
  }

  const finalData = {
    yearId: classGroupFormData.yearId,
    cycleId: classGroupFormData.cycleId,
    subCycle: isSecondaryCycle ? classGroupFormData.subCycle : null,
    level: classGroupFormData.level.trim(),
    sectionId: isSecondaryCycle
      ? classGroupFormData.sectionId
      : null,
    optionId: isSecondaryCycle
      ? classGroupFormData.optionId || null
      : null,
    classroomId: selectedClassGroupClassroom._id,
    name: classGroupFormData.name.trim(),
  };

  try {
    await dispatch(
      addNewClassGroup({
        finalData,
        toast,
      }),
    ).unwrap();

    // Actualiser les salles après création
    await dispatch(getAllClassrooms());

    handleCloseClassGroupModal();
  } catch (error) {
    // L'erreur est déjà affichée par le thunk
  }
};

  const handleCreateClassroom = async (e) => {
    e.preventDefault();

    const finalData = {
      name: formData.name.trim(),
      capacity: Number(formData.capacity),
    };

    try {
      await dispatch(
        addNewClassroom({
          finalData,
          toast,
        }),
      ).unwrap();

      await dispatch(getAllClassrooms());

      setFormData({
        name: "",
        capacity: "",
      });

      setShowCreateModal(false);
    } catch (error) {
      // L'erreur est déjà affichée par le thunk via toast.
    }
  };

  useEffect(() => {
    dispatch(getAllClassrooms());
  }, [dispatch]);

  const safeClassrooms = classrooms || [];

  /* =========================
      STATISTICS
  ========================= */

  const stats = useMemo(() => {
    const total = safeClassrooms.length;

    const occupied = safeClassrooms.filter(
      (c) => c.isOccupied === true && c.isActive !== false,
    ).length;

    const available = safeClassrooms.filter(
      (c) => c.isOccupied !== true && c.isActive !== false,
    ).length;

    const inactive = safeClassrooms.filter((c) => c.isActive === false).length;

    return {
      total,
      occupied,
      available,
      inactive,
    };
  }, [safeClassrooms]);

  /* =========================
      FILTERING
========================= */

  const filteredClassrooms = useMemo(() => {
    return safeClassrooms.filter((c) => {
      const searchValue = search.toLowerCase().trim();

      // SEARCH
      const matchesSearch = c.name?.toLowerCase().includes(searchValue);

      // OCCUPATION
      const matchesOccupation =
        !occupationFilter ||
        (occupationFilter === "occupied" && c.isOccupied === true) ||
        (occupationFilter === "available" && c.isOccupied === false);

      // STATUS
      const matchesStatus =
        !statusFilter ||
        (statusFilter === "active" && c.isActive !== false) ||
        (statusFilter === "inactive" && c.isActive === false);

      return matchesSearch && matchesOccupation && matchesStatus;
    });
  }, [safeClassrooms, search, occupationFilter, statusFilter]);

  /* =========================
      PAGINATION
  ========================= */

  const totalPages = Math.max(
    1,
    Math.ceil(filteredClassrooms.length / itemsPerPage),
  );

  // Sécuriser la pagination
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const data = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;

    return filteredClassrooms.slice(start, start + itemsPerPage);
  }, [filteredClassrooms, currentPage, itemsPerPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, occupationFilter, statusFilter, itemsPerPage]);

  /* =========================
      RESET FILTERS
  ========================= */

  const resetFilters = () => {
    setSearch("");
    setOccupationFilter("");
    setStatusFilter("");
  };

  const hasFilters =
    search.trim() !== "" || occupationFilter !== "" || statusFilter !== "";

  /* =========================
      LOADING
  ========================= */

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{
            repeat: Infinity,
            duration: 1,
            ease: "linear",
          }}
          className="w-12 h-12 border-4 border-blue-200 border-t-blue-700 rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="w-full p-4 md:p-6 space-y-6">
      {/* ================= HEADER ================= */}

      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-100 dark:bg-blue-950 rounded-xl">
              <School className="text-blue-700 dark:text-blue-400" size={26} />
            </div>

            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
                Gestion des classes
              </h1>

              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Gestion des groupes pédagogiques de l'établissement
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-sm transition"
        >
          <Plus size={18} />
          Ajouter une salle
        </button>
      </div>

      {/* ================= STATISTICS ================= */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* TOTAL */}

        <div className="bg-white dark:bg-gray-900 border dark:border-gray-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Total des salles
              </p>

              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                {stats.total}
              </h2>
            </div>

            <div className="p-3 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
              <School size={24} />
            </div>
          </div>

          <p className="text-xs text-gray-400 mt-3">Salles enregistrées</p>
        </div>

        {/* OCCUPIED */}

        <div className="bg-white dark:bg-gray-900 border dark:border-gray-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Salles occupées
              </p>

              <h2 className="text-3xl font-bold text-purple-600 mt-2">
                {stats.occupied}
              </h2>
            </div>

            <div className="p-3 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400">
              <Users size={24} />
            </div>
          </div>

          <p className="text-xs text-gray-400 mt-3">
            Salles actuellement attribuées
          </p>
        </div>

        {/* AVAILABLE */}

        <div className="bg-white dark:bg-gray-900 border dark:border-gray-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Salles disponibles
              </p>

              <h2 className="text-3xl font-bold text-green-600 mt-2">
                {stats.available}
              </h2>
            </div>

            <div className="p-3 rounded-xl bg-green-100 dark:bg-green-950 text-green-600 dark:text-green-400">
              <CheckCircle size={24} />
            </div>
          </div>

          <p className="text-xs text-gray-400 mt-3">Salles libres et actives</p>
        </div>

        {/* INACTIVE */}

        <div className="bg-white dark:bg-gray-900 border dark:border-gray-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Salles inactives
              </p>

              <h2 className="text-3xl font-bold text-orange-600 mt-2">
                {stats.inactive}
              </h2>
            </div>

            <div className="p-3 rounded-xl bg-orange-100 dark:bg-orange-950 text-orange-600 dark:text-orange-400">
              <Ban size={24} />
            </div>
          </div>

          <p className="text-xs text-gray-400 mt-3">Salles désactivées</p>
        </div>
      </div>

      {/* ================= FILTERS ================= */}

      <div className="bg-white dark:bg-gray-900 border dark:border-gray-800 rounded-2xl shadow-sm p-4 md:p-5">
        {/* HEADER */}

        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-950">
              <Filter size={18} className="text-blue-600 dark:text-blue-400" />
            </div>

            <div>
              <h2 className="font-semibold text-gray-900 dark:text-white">
                Recherche et filtres
              </h2>

              <p className="text-xs text-gray-400 mt-0.5">
                Recherchez et filtrez les salles
              </p>
            </div>
          </div>
        </div>

        {/* FILTERS */}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* SEARCH */}

          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher une salle..."
              className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl bg-gray-50 dark:bg-gray-800 dark:border-gray-700 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 transition"
            />
          </div>

          {/* OCCUPATION */}

          <select
            value={occupationFilter}
            onChange={(e) => setOccupationFilter(e.target.value)}
            className="w-full px-3 py-2.5 border border-gray-200 rounded-xl bg-gray-50 dark:bg-gray-800 dark:border-gray-700 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 transition"
          >
            <option value="">Toutes les occupations</option>
            <option value="occupied">Occupées</option>
            <option value="available">Libres</option>
          </select>

          {/* STATUS */}

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2.5 border border-gray-200 rounded-xl bg-gray-50 dark:bg-gray-800 dark:border-gray-700 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 transition"
          >
            <option value="">Tous les statuts</option>
            <option value="active">Actives</option>
            <option value="inactive">Inactives</option>
          </select>
        </div>

        {/* FOOTER */}

        <div className="flex flex-col sm:flex-row justify-between items-center gap-3 mt-4 pt-4 border-t dark:border-gray-800">
          <p className="text-xs text-gray-400">
            Filtrez les salles selon leur disponibilité et leur statut.
          </p>

          <button
            onClick={resetFilters}
            disabled={!hasFilters}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 text-gray-600 dark:text-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            <RotateCcw size={16} />
            Réinitialiser
          </button>
        </div>
      </div>

      {/* ================= TABLE HEADER ================= */}

      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 p-5 border-b dark:border-gray-800">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-semibold text-gray-900 dark:text-white">
              Liste des salles
            </h2>

            <span className="px-2.5 py-1 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300 text-xs font-semibold">
              {filteredClassrooms.length}
            </span>
          </div>

          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Gestion des salles physiques de l'établissement
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="text-sm text-gray-500 dark:text-gray-400">
            <span className="font-medium text-gray-700 dark:text-gray-200">
              {filteredClassrooms.length}
            </span>{" "}
            résultat(s)
            {hasFilters && (
              <span className="text-blue-600 dark:text-blue-400 ml-1">
                filtré(s)
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            <span>Afficher</span>

            <select
              value={itemsPerPage}
              onChange={(e) => setItemsPerPage(Number(e.target.value))}
              className="border rounded-lg px-3 py-2 bg-white dark:bg-gray-800 dark:border-gray-700 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 transition"
            >
              <option value={5}>5</option>
              <option value={6}>6</option>
              <option value={10}>10</option>
              <option value={15}>15</option>
              <option value={20}>20</option>
            </select>

            <span>par page</span>
          </div>
        </div>
      </div>
      {/* ================= TABLE ================= */}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[1000px] text-sm">
          <thead>
            <tr className="bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-300 uppercase text-xs tracking-wider">
              <th className="px-5 py-4 text-left font-semibold">#</th>

              <th className="px-5 py-4 text-left font-semibold">
                Nom de la salle
              </th>

              <th className="px-5 py-4 text-center font-semibold">Capacité</th>

              <th className="px-5 py-4 text-center font-semibold">
                Occupation
              </th>

              <th className="px-5 py-4 text-center font-semibold">Statut</th>

              <th className="px-5 py-4 text-left font-semibold">Création</th>

              <th className="px-5 py-4 text-center font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {data.length > 0 ? (
              data.map((c, i) => (
                <tr
                  key={c._id}
                  className="border-b border-gray-100 dark:border-gray-800 hover:bg-blue-50/70 dark:hover:bg-gray-800/60 transition-colors duration-200"
                >
                  {/* INDEX */}
                  <td className="px-5 py-4 text-gray-500 dark:text-gray-400">
                    {(currentPage - 1) * itemsPerPage + i + 1}
                  </td>

                  {/* NAME */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-blue-100 dark:bg-blue-950 shrink-0">
                        <School
                          size={17}
                          className="text-blue-600 dark:text-blue-400"
                        />
                      </div>

                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">
                          {c.name}
                        </p>

                        <p className="text-xs text-gray-400 mt-0.5">
                          Salle physique
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* CAPACITY */}
                  <td className="px-5 py-4 text-center">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-medium">
                      <Users size={14} />
                      {c.capacity}
                      <span className="text-xs text-gray-400">places</span>
                    </span>
                  </td>

                  {/* OCCUPATION */}
                  <td className="px-5 py-4 text-center">
                    {c.isActive === false ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400 text-xs font-medium">
                        <Ban size={14} />
                        Indisponible
                      </span>
                    ) : c.isOccupied === true ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300 text-xs font-medium">
                        <Ban size={14} />
                        Occupée
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300 text-xs font-medium">
                        <CheckCircle size={14} />
                        Disponible
                      </span>
                    )}
                  </td>

                  {/* STATUS */}
                  <td className="px-5 py-4 text-center">
                    {c.isActive !== false ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300 text-xs font-medium">
                        <CheckCircle size={14} />
                        Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300 text-xs font-medium">
                        <Ban size={14} />
                        Inactive
                      </span>
                    )}
                  </td>

                  {/* CREATED AT */}
                  <td className="px-5 py-4 text-gray-500 dark:text-gray-400 whitespace-nowrap">
                    {c.createdAt
                      ? new Date(c.createdAt).toLocaleDateString("fr-FR", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })
                      : "—"}
                  </td>

                  {/* ACTIONS */}
                  <td className="px-5 py-4">
                    <div className="flex justify-center items-center gap-1.5">
                      <button
                        type="button"
                        title="Modifier la salle"
                        aria-label={`Modifier ${c.name}`}
                        onClick={() => handleOpenEditModal(c)}
                        className="p-2 rounded-lg text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-950 transition"
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        type="button"
                        title="Attribuer une classe"
                        aria-label={`Attribuer une classe à ${c.name}`}
                        onClick={() => handleOpenClassGroupModal(c)}
                        disabled={c.isActive === false || c.isOccupied === true}
                        className="p-2 rounded-lg text-purple-600 hover:bg-purple-100 dark:hover:bg-purple-950 transition disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <School2 size={17} />
                      </button>

                      <button
                        type="button"
                        title={
                          c.isActive !== false
                            ? "Désactiver la salle"
                            : "Réactiver la salle"
                        }
                        aria-label={
                          c.isActive !== false
                            ? `Désactiver ${c.name}`
                            : `Réactiver ${c.name}`
                        }
                        onClick={() => handleOpenStatusModal(c)}
                        className={`p-2 rounded-lg transition ${
                          c.isActive !== false
                            ? "text-red-600 hover:bg-red-100 dark:hover:bg-red-950"
                            : "text-green-600 hover:bg-green-100 dark:hover:bg-green-950"
                        }`}
                      >
                        <Power size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="py-16 text-center">
                  <div className="flex flex-col items-center gap-4">
                    <div className="p-4 bg-gray-100 dark:bg-gray-800 rounded-full">
                      <School size={28} className="text-gray-400" />
                    </div>

                    {safeClassrooms.length === 0 ? (
                      <>
                        <div>
                          <p className="font-semibold text-gray-800 dark:text-gray-200">
                            Aucune salle enregistrée
                          </p>

                          <p className="text-sm text-gray-400 mt-2">
                            Commencez par ajouter la première salle de votre
                            établissement.
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => setShowCreateModal(true)}
                          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition"
                        >
                          <Plus size={18} />
                          Ajouter une salle
                        </button>
                      </>
                    ) : (
                      <>
                        <div>
                          <p className="font-semibold text-gray-700 dark:text-gray-300">
                            Aucun résultat trouvé
                          </p>

                          <p className="text-sm text-gray-400 mt-2">
                            Aucune salle ne correspond aux critères de
                            recherche.
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={resetFilters}
                          className="flex items-center gap-2 px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
                        >
                          <RotateCcw size={16} />
                          Réinitialiser les filtres
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ================= PAGINATION ================= */}

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-4 border-t dark:border-gray-800">
        {/* RESULTS */}

        <p className="text-sm text-gray-500 dark:text-gray-400">
          {filteredClassrooms.length === 0
            ? "0 résultat"
            : `${(currentPage - 1) * itemsPerPage + 1}–${Math.min(
                currentPage * itemsPerPage,
                filteredClassrooms.length,
              )} sur ${filteredClassrooms.length}`}
        </p>

        {/* BUTTONS */}

        <div className="flex items-center justify-center gap-2">
          <button
            disabled={currentPage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            className="flex items-center gap-1 px-3 py-2 border rounded-lg dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-40 transition"
          >
            <ChevronLeft size={16} />
            <span className="hidden sm:inline">Précédent</span>
          </button>

          {Array.from({ length: totalPages }).map((_, i) => {
            const page = i + 1;

            return (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`w-9 h-9 rounded-lg text-sm font-medium transition ${
                  currentPage === page
                    ? "bg-blue-600 text-white shadow-sm"
                    : "border dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300"
                }`}
              >
                {page}
              </button>
            );
          })}

          <button
            disabled={currentPage >= totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            className="flex items-center gap-1 px-3 py-2 border rounded-lg dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-40 transition"
          >
            <span className="hidden sm:inline">Suivant</span>
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* ================= CREATE CLASSROOM MODAL ================= */}

      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg bg-white dark:bg-gray-900 rounded-2xl shadow-xl border dark:border-gray-800">
            {/* MODAL HEADER */}
            <div className="flex items-center justify-between p-5 border-b dark:border-gray-800">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  Ajouter une salle
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Enregistrer une nouvelle salle physique
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 transition"
              >
                <X size={20} />
              </button>
            </div>

            {/* MODAL BODY */}
            <form onSubmit={handleCreateClassroom} className="p-5 space-y-5">
              {/* NAME */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Nom de la salle
                </label>

                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      name: e.target.value,
                    }))
                  }
                  placeholder="Ex. Salle 101"
                  required
                  maxLength={100}
                  className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 transition"
                />
              </div>

              {/* CAPACITY */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Capacité maximale
                </label>

                <input
                  type="number"
                  value={formData.capacity}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      capacity: e.target.value,
                    }))
                  }
                  placeholder="Ex. 40"
                  min="1"
                  required
                  className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 transition"
                />
              </div>

              {/* FOOTER */}
              <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-4 border-t dark:border-gray-800">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  disabled={creating}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition disabled:opacity-50"
                >
                  Annuler
                </button>

                <button
                  type="submit"
                  disabled={creating}
                  className="flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {creating ? (
                    "Enregistrement..."
                  ) : (
                    <>
                      <Plus size={18} />
                      Enregistrer
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= EDIT CLASSROOM MODAL ================= */}

      {showEditModal && selectedClassroom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg bg-white dark:bg-gray-900 rounded-2xl shadow-xl border dark:border-gray-800">
            {/* MODAL HEADER */}
            <div className="flex items-center justify-between p-5 border-b dark:border-gray-800">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  Modifier la salle
                </h2>

                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Modifier les informations de la salle physique
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 transition"
              >
                <X size={20} />
              </button>
            </div>

            {/* MODAL BODY */}
            <form onSubmit={handleUpdateClassroom} className="p-5 space-y-5">
              {/* NAME */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Nom de la salle
                </label>

                <input
                  type="text"
                  value={editFormData.name}
                  onChange={(e) =>
                    setEditFormData((prev) => ({
                      ...prev,
                      name: e.target.value,
                    }))
                  }
                  required
                  maxLength={100}
                  className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 transition"
                />
              </div>

              {/* CAPACITY */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Capacité maximale
                </label>

                <input
                  type="number"
                  value={editFormData.capacity}
                  onChange={(e) =>
                    setEditFormData((prev) => ({
                      ...prev,
                      capacity: e.target.value,
                    }))
                  }
                  min="1"
                  required
                  className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-800 dark:text-white outline-none focus:ring-2 focus:ring-blue-500 transition"
                />
              </div>

              {/* FOOTER */}
              <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 pt-4 border-t dark:border-gray-800">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
                >
                  Annuler
                </button>

                <button
                  type="submit"
                  className="flex items-center justify-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition"
                >
                  <Pencil size={18} />
                  Enregistrer les modifications
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= STATUS CONFIRMATION MODAL ================= */}

      {showStatusModal && selectedStatusClassroom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-800 overflow-hidden">
            {(() => {
              const isActive = selectedStatusClassroom.isActive !== false;

              return (
                <>
                  {/* HEADER */}
                  <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-800">
                    <div className="flex items-center gap-3">
                      <div
                        className={`p-3 rounded-xl ${
                          isActive
                            ? "bg-red-100 dark:bg-red-950"
                            : "bg-green-100 dark:bg-green-950"
                        }`}
                      >
                        <Power
                          size={22}
                          className={
                            isActive ? "text-red-600" : "text-green-600"
                          }
                        />
                      </div>

                      <div>
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                          {isActive
                            ? "Désactiver la salle"
                            : "Réactiver la salle"}
                        </h2>

                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          Confirmation de l'action
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleCloseStatusModal}
                      className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 transition"
                    >
                      <X size={20} />
                    </button>
                  </div>

                  {/* BODY */}
                  <div className="p-5 space-y-4">
                    <p className="text-gray-600 dark:text-gray-300 text-sm leading-6">
                      {isActive
                        ? "Êtes-vous sûr de vouloir désactiver cette salle ? Elle ne pourra plus être utilisée pour de nouvelles affectations tant qu'elle ne sera pas réactivée."
                        : "Voulez-vous réactiver cette salle ? Elle pourra de nouveau être disponible pour les affectations."}
                    </p>

                    {/* CLASSROOM INFORMATION */}
                    <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 space-y-3">
                      <div className="flex items-center gap-3">
                        <School2 size={18} className="text-blue-500" />

                        <div>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            Nom de la salle
                          </p>

                          <p className="font-semibold text-gray-900 dark:text-white">
                            {selectedStatusClassroom.name}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <Users size={18} className="text-gray-500" />

                        <div>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            Capacité
                          </p>

                          <p className="font-medium text-gray-900 dark:text-white">
                            {selectedStatusClassroom.capacity} élèves
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <Power
                          size={18}
                          className={
                            isActive ? "text-green-500" : "text-red-500"
                          }
                        />

                        <div>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            Statut actuel
                          </p>

                          <span
                            className={`inline-flex px-2 py-1 mt-1 rounded-full text-xs font-medium ${
                              isActive
                                ? "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-400"
                                : "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400"
                            }`}
                          >
                            {isActive ? "Active" : "Inactive"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* FOOTER */}
                  <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 p-5 border-t border-gray-100 dark:border-gray-800">
                    <button
                      type="button"
                      onClick={handleCloseStatusModal}
                      className="px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
                    >
                      Annuler
                    </button>

                    <button
                      type="button"
                      onClick={handleConfirmStatusChange}
                      className={`px-5 py-2.5 rounded-xl text-white font-medium transition ${
                        isActive
                          ? "bg-red-600 hover:bg-red-700"
                          : "bg-green-600 hover:bg-green-700"
                      }`}
                    >
                      {isActive
                        ? "Confirmer la désactivation"
                        : "Confirmer la réactivation"}
                    </button>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* ================================================= */}
      {/* CLASS GROUP MODAL */}
      {/* ================================================= */}

      {showClassGroupModal && selectedClassGroupClassroom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-800">
            {/* HEADER */}
            <div className="flex items-center justify-between p-5 border-b border-gray-200 dark:border-gray-800">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-600">
                  <School2 size={22} />
                </div>

                <div>
                  <h2 className="text-xl font-bold text-gray-800 dark:text-white">
                    Attribuer une classe
                  </h2>

                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Création d'un groupe scolaire
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCloseClassGroupModal}
                className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
              >
                <X size={20} />
              </button>
            </div>

            {/* BODY */}
            <div className="p-5 space-y-6">
              {/* CLASSROOM INFO */}
              <div className="p-4 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-900">
                <div className="flex items-center gap-3">
                  <School2 size={20} className="text-purple-600" />

                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Salle sélectionnée
                    </p>

                    <p className="font-semibold text-gray-800 dark:text-white">
                      {selectedClassGroupClassroom.name}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 mt-3">
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Capacité
                    </p>

                    <p className="font-medium text-gray-800 dark:text-white">
                      {selectedClassGroupClassroom.capacity} élèves
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Statut
                    </p>

                    <p className="font-medium text-green-600">Disponible</p>
                  </div>
                </div>
              </div>

              {/* FORM */}
              <div className="space-y-5">
                {/* YEAR */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Année scolaire
                  </label>

                  <select
                    value={classGroupFormData.yearId}
                    onChange={(e) =>
                      setClassGroupFormData((prev) => ({
                        ...prev,
                        yearId: e.target.value,
                      }))
                    }
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-white outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="">Sélectionner une année scolaire</option>

                    {allYears?.map((year) => (
                      <option key={year._id} value={year._id}>
                        {year.year}
                      </option>
                    ))}
                  </select>
                </div>

                {/* CYCLE RADIO */}
                <div className="space-y-3">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Cycle scolaire
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {cycles?.map((cycle) => {
                      const isSelected =
                        classGroupFormData.cycleId === cycle._id;

                      return (
                        <label
                          key={cycle._id}
                          className={`flex items-center gap-3 p-4 border rounded-xl cursor-pointer transition ${
                            isSelected
                              ? "border-purple-500 bg-purple-50 dark:bg-purple-950/30"
                              : "border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"
                          }`}
                        >
                          <input
                            type="radio"
                            name="cycleId"
                            value={cycle._id}
                            checked={isSelected}
                            onChange={() =>
                              setClassGroupFormData((prev) => ({
                                ...prev,
                                cycleId: cycle._id,
                                subCycle: "",
                                sectionId: "",
                                optionId: "",
                                level: "",
                              }))
                            }
                            className="accent-purple-600"
                          />

                          <span className="font-medium text-gray-800 dark:text-white">
                            {cycle.name}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* DETECT SECONDARY CYCLE */}
                {(() => {
                  const selectedCycle = cycles?.find(
                    (cycle) => cycle._id === classGroupFormData.cycleId,
                  );

                  const isSecondaryCycle = selectedCycle?.name
                    ?.toLowerCase()
                    .includes("second");

                  return (
                    <>
                      {/* SUB-CYCLE */}
                      {isSecondaryCycle && (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Sous-cycle
                          </label>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {[
                              {
                                value: "ORIENTATION",
                                label: "Orientation",
                              },
                              {
                                value: "HUMANITIES",
                                label: "Humanités",
                              },
                            ].map((subCycle) => (
                              <label
                                key={subCycle.value}
                                className={`flex items-center gap-3 p-4 border rounded-xl cursor-pointer transition ${
                                  classGroupFormData.subCycle === subCycle.value
                                    ? "border-purple-500 bg-purple-50 dark:bg-purple-950/30"
                                    : "border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"
                                }`}
                              >
                                <input
                                  type="radio"
                                  name="subCycle"
                                  value={subCycle.value}
                                  checked={
                                    classGroupFormData.subCycle ===
                                    subCycle.value
                                  }
                                  onChange={(e) =>
                                    setClassGroupFormData((prev) => ({
                                      ...prev,
                                      subCycle: e.target.value,
                                      level: "",
                                    }))
                                  }
                                  className="accent-purple-600"
                                />

                                <span className="font-medium text-gray-800 dark:text-white">
                                  {subCycle.label}
                                </span>
                              </label>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* LEVEL */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Niveau
                        </label>

                        <input
                          type="text"
                          value={classGroupFormData.level}
                          onChange={(e) =>
                            setClassGroupFormData((prev) => ({
                              ...prev,
                              level: e.target.value,
                            }))
                          }
                          placeholder="Ex. 1, 2, 3..."
                          className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-white outline-none focus:ring-2 focus:ring-purple-500"
                        />
                      </div>
                        {/* SECTION */}
                        {isSecondaryCycle && (
                          <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              Section
                            </label>

                            <select
                              value={classGroupFormData.sectionId}
                              onChange={(e) => {
                                const sectionId = e.target.value;

                                setClassGroupFormData((prev) => ({
                                  ...prev,
                                  sectionId,
                                  optionId: "",
                                }));

                                if (sectionId) {
                                  dispatch(getAllOptionsBySection(sectionId));
                                }
                              }}
                              className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-white outline-none focus:ring-2 focus:ring-purple-500"
                            >
                              <option value="">Sélectionner une section</option>

                              {sections?.map((section) => (
                                <option key={section._id} value={section._id}>
                                  {section.name}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}

                      {/* OPTION */}
                      {isSecondaryCycle && (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Option
                          </label>

                          <select
                            value={classGroupFormData.optionId}
                            onChange={(e) =>
                              setClassGroupFormData((prev) => ({
                                ...prev,
                                optionId: e.target.value,
                              }))
                            }
                            disabled={!classGroupFormData.sectionId}
                            className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-white outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50"
                          >
                            <option value="">Sélectionner une option</option>

                            {options?.map((option) => (
                              <option key={option._id} value={option._id}>
                                {option.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </>
                  );
                })()}

                {/* CLASS NAME */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Nom de la classe
                  </label>

                  <input
                    type="text"
                    value={classGroupFormData.name}
                    onChange={(e) =>
                      setClassGroupFormData((prev) => ({
                        ...prev,
                        name: e.target.value,
                      }))
                    }
                    placeholder="Ex. 1ère année A"
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-white outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>
            </div>

            {/* FOOTER */}
            <div className="flex justify-end gap-3 p-5 border-t border-gray-200 dark:border-gray-800">
              <button
                type="button"
                onClick={handleCloseClassGroupModal}
                className="px-5 py-3 rounded-xl border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
              >
                Annuler
              </button>

              <button
                type="button"
                onClick={handleCreateClassGroup}
                disabled={classGroupLoading}
                className="px-5 py-3 rounded-xl bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                <span className="flex items-center gap-2">
                  <School2 size={18} />

                  {classGroupLoading ? "Enregistrement..." : "Créer la classe"}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Classrroom;
