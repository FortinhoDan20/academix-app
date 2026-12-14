
import React, { useEffect, useMemo, useState } from "react";

import {
  ChevronsUpDown,
  DollarSign,
  Search,
  ChevronLeft,
  ChevronRight,
  BadgeDollarSign,
  CalendarDays,
  GraduationCap,
  AlertCircle,
  RefreshCw,
  Plus,
  Pencil,
  X,
  Save,
  Loader2,
} from "lucide-react";

import { Listbox } from "@headlessui/react";
import { useDispatch, useSelector } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";

import { getAllFees } from "../../features/fees/feesSlice";
import * as api from "../../features/api";

const sortFieldOptions = [
  { value: "year", label: "Année scolaire" },
  { value: "amount", label: "Montant total" },
  { value: "cycle", label: "Cycle" },
];

const ITEMS_PER_PAGE = 5;

const emptyForm = {
  cycleId: "",
  yearId: "",
  registerFee: "",
  tuitionFee: "",
};

const formatAmount = (amount) => {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));
};

const getTotalAmount = (fee) => {
  return (
    Number(fee.registerTotal || 0) +
    Number(fee.tuitionFee || 0)
  );
};

const getStatusLabel = (status) => {
  switch (status) {
    case "ONGOING":
      return "En cours";
    case "ANTERIOR":
      return "Antérieur";
    default:
      return status || "Non défini";
  }
};

// Normaliser les réponses API
const extractList = (response) => {
  const payload = response?.data;

  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.data)) {
    return payload.data.data;
  }

  return [];
};

const getErrorMessage = (error) => {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    "Une erreur est survenue."
  );
};

const Fees = () => {
  const dispatch = useDispatch();

  // --------------------------------------------------
  // LISTE ET FILTRES
  // --------------------------------------------------

  const [search, setSearch] = useState("");
  const [selectedYear, setSelectedYear] = useState("ALL");

  const [sortField, setSortField] = useState(
    sortFieldOptions[0]
  );

  const [sortOrder, setSortOrder] = useState("desc");
  const [currentPage, setCurrentPage] = useState(1);

  // --------------------------------------------------
  // MODAL
  // --------------------------------------------------

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFee, setEditingFee] = useState(null);

  const [form, setForm] = useState(emptyForm);

  const [cycles, setCycles] = useState([]);
  const [years, setYears] = useState([]);

  const [loadingOptions, setLoadingOptions] = useState(false);
  const [saving, setSaving] = useState(false);

  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");

  // --------------------------------------------------
  // REDUX
  // --------------------------------------------------

  const {
    allFees = [],
    loading = false,
    error = null,
  } = useSelector((state) => state.fees || {});

  const feesList = Array.isArray(allFees) ? allFees : [];

  // --------------------------------------------------
  // CHARGEMENT DES FRAIS
  // --------------------------------------------------

  const refreshFees = () => {
    dispatch(getAllFees());
  };

  useEffect(() => {
    refreshFees();
  }, [dispatch]);

  // --------------------------------------------------
  // CHARGEMENT CYCLES ET ANNÉES
  // --------------------------------------------------

  const loadFormOptions = async () => {
    setLoadingOptions(true);
    setFormError("");

    try {
      const [cycleResponse, yearResponse] = await Promise.all([
        api.getAllCycle(),
        api.getAllYears(),
      ]);

      setCycles(extractList(cycleResponse));
      setYears(extractList(yearResponse));
    } catch (err) {
      setFormError(
        "Impossible de charger les cycles et les années scolaires. " +
        getErrorMessage(err)
      );
    } finally {
      setLoadingOptions(false);
    }
  };

  // --------------------------------------------------
  // OUVRIR MODAL AJOUT
  // --------------------------------------------------

  const openCreateModal = async () => {
    setEditingFee(null);
    setForm(emptyForm);
    setFormError("");
    setFormSuccess("");

    setIsModalOpen(true);

    await loadFormOptions();
  };

  // --------------------------------------------------
  // OUVRIR MODAL MODIFICATION
  // --------------------------------------------------

  const openEditModal = async (fee) => {
    setEditingFee(fee);

    setForm({
      cycleId:
        typeof fee.cycleId === "object"
          ? fee.cycleId?._id || ""
          : fee.cycleId || "",

      yearId:
        typeof fee.yearId === "object"
          ? fee.yearId?._id || ""
          : fee.yearId || "",

      registerFee: String(fee.registerFee ?? ""),
      tuitionFee: String(fee.tuitionFee ?? ""),
    });

    setFormError("");
    setFormSuccess("");

    setIsModalOpen(true);

    await loadFormOptions();
  };

  // --------------------------------------------------
  // FERMER MODAL
  // --------------------------------------------------

  const closeModal = () => {
    if (saving) return;

    setIsModalOpen(false);
    setEditingFee(null);
    setForm(emptyForm);
    setFormError("");
    setFormSuccess("");
  };

  // --------------------------------------------------
  // FORM INPUT
  // --------------------------------------------------

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setFormError("");
  };

  // --------------------------------------------------
  // CALCUL PREVISIONNEL
  // --------------------------------------------------

  const estimatedTotal =
    Number(form.registerFee || 0) +
    Number(form.tuitionFee || 0);

  // --------------------------------------------------
  // ENREGISTRER / MODIFIER
  // --------------------------------------------------

  const handleSubmit = async (e) => {
    e.preventDefault();

    setFormError("");
    setFormSuccess("");

    if (!form.cycleId) {
      setFormError("Veuillez sélectionner un cycle.");
      return;
    }

    if (!form.yearId) {
      setFormError("Veuillez sélectionner une année scolaire.");
      return;
    }

    if (
      form.registerFee === "" ||
      form.tuitionFee === ""
    ) {
      setFormError("Veuillez renseigner tous les montants.");
      return;
    }

    const registerFee = Number(form.registerFee);
    const tuitionFee = Number(form.tuitionFee);

    if (
      !Number.isFinite(registerFee) ||
      !Number.isFinite(tuitionFee) ||
      registerFee < 0 ||
      tuitionFee < 0
    ) {
      setFormError("Les montants doivent être des nombres positifs ou nuls.");
      return;
    }

    const payload = {
      cycleId: form.cycleId,
      yearId: form.yearId,
      registerFee,
      tuitionFee,
    };

    setSaving(true);

    try {
      if (editingFee) {
        await api.updateFees(editingFee._id, payload);

        setFormSuccess("Les frais ont été modifiés avec succès.");
      } else {
        await api.addNewFees(payload);

        setFormSuccess("Les frais ont été créés avec succès.");
      }

      await dispatch(getAllFees()).unwrap();

      setTimeout(() => {
        setIsModalOpen(false);
        setEditingFee(null);
        setForm(emptyForm);
        setFormSuccess("");
      }, 600);

    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  // --------------------------------------------------
  // ANNÉES DISPONIBLES DANS LA LISTE
  // --------------------------------------------------

  const schoolYears = useMemo(() => {
    const values = feesList
      .map((fee) => fee.yearId?.year)
      .filter((year) => year !== undefined && year !== null)
      .map(String);

    return [...new Set(values)].sort((a, b) =>
      b.localeCompare(a, undefined, {
        numeric: true,
      })
    );
  }, [feesList]);

  // --------------------------------------------------
  // FILTRE ET TRI
  // --------------------------------------------------

  const filteredFees = useMemo(() => {
    let data = [...feesList];

    const keyword = search.trim().toLowerCase();

    if (keyword) {
      data = data.filter((fee) => {
        const cycleName = String(
          fee.cycleId?.name || ""
        ).toLowerCase();

        const year = String(
          fee.yearId?.year || ""
        ).toLowerCase();

        const status = getStatusLabel(
          fee.status
        ).toLowerCase();

        return (
          cycleName.includes(keyword) ||
          year.includes(keyword) ||
          status.includes(keyword)
        );
      });
    }

    if (selectedYear !== "ALL") {
      data = data.filter(
        (fee) =>
          String(fee.yearId?.year || "") === selectedYear
      );
    }

    data.sort((a, b) => {
      let first;
      let second;

      switch (sortField.value) {
        case "cycle":
          first = String(a.cycleId?.name || "").toLowerCase();
          second = String(b.cycleId?.name || "").toLowerCase();
          break;

        case "amount":
          first = getTotalAmount(a);
          second = getTotalAmount(b);
          break;

        case "year":
          first = String(a.yearId?.year || "");
          second = String(b.yearId?.year || "");
          break;

        default:
          first = new Date(a.createdAt || 0).getTime();
          second = new Date(b.createdAt || 0).getTime();
      }

      if (first < second) {
        return sortOrder === "asc" ? -1 : 1;
      }

      if (first > second) {
        return sortOrder === "asc" ? 1 : -1;
      }

      return 0;
    });

    return data;
  }, [
    feesList,
    search,
    selectedYear,
    sortField,
    sortOrder,
  ]);

  // --------------------------------------------------
  // PAGINATION
  // --------------------------------------------------

  const totalPages = Math.ceil(
    filteredFees.length / ITEMS_PER_PAGE
  );

  const paginatedFees = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;

    return filteredFees.slice(
      start,
      start + ITEMS_PER_PAGE
    );
  }, [filteredFees, currentPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedYear, sortField, sortOrder]);

  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <div className="w-full space-y-5">

      {/* HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">

        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-white flex items-center gap-3">
            <div className="p-2 rounded-xl bg-sky-100 text-sky-700">
              <DollarSign className="w-6 h-6" />
            </div>

            Gestion des frais scolaires
          </h1>

          <p className="text-sm text-gray-500 mt-1">
            Gestion complète des frais académiques
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={refreshFees}
            className="flex items-center gap-2 px-4 py-3 rounded-xl border bg-white dark:bg-gray-800 dark:text-white"
          >
            <RefreshCw className="w-4 h-4" />
            Actualiser
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-sky-900 hover:bg-sky-800 text-white shadow-md transition"
          >
            <Plus className="w-5 h-5" />
            Nouveau frais
          </button>
        </div>
      </div>

      {/* STATISTIQUES */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

        <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm border dark:border-gray-700">
          <p className="text-sm text-gray-500">
            Total des frais configurés
          </p>

          <h2 className="text-3xl font-bold text-gray-800 dark:text-white mt-2">
            {feesList.length}
          </h2>

          <BadgeDollarSign className="w-6 h-6 text-blue-700 mt-2" />
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm border dark:border-gray-700">
          <p className="text-sm text-gray-500">
            Frais affichés
          </p>

          <h2 className="text-3xl font-bold text-gray-800 dark:text-white mt-2">
            {filteredFees.length}
          </h2>

          <GraduationCap className="w-6 h-6 text-green-700 mt-2" />
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm border dark:border-gray-700">
          <p className="text-sm text-gray-500">
            Pagination
          </p>

          <h2 className="text-3xl font-bold text-gray-800 dark:text-white mt-2">
            {currentPage}/{totalPages || 1}
          </h2>

          <CalendarDays className="w-6 h-6 text-purple-700 mt-2" />
        </div>

      </div>

      {/* FILTRES */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border dark:border-gray-700 p-5">

        <div className="flex flex-col xl:flex-row gap-4">

          <div className="relative flex-1">
            <Search className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />

            <input
              type="text"
              placeholder="Rechercher par cycle, année ou statut..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border rounded-xl bg-gray-50 dark:bg-gray-700 dark:text-white outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          {/* FILTRE ANNÉE */}
          <div className="w-full xl:w-56">
            <Listbox
              value={selectedYear}
              onChange={setSelectedYear}
            >
              <div className="relative">
                <Listbox.Button className="w-full flex justify-between items-center px-4 py-3 border rounded-xl bg-gray-50 dark:bg-gray-700 dark:text-white">
                  {selectedYear === "ALL"
                    ? "Toutes les années"
                    : selectedYear}

                  <ChevronsUpDown className="w-4 h-4" />
                </Listbox.Button>

                <Listbox.Options className="absolute z-50 mt-2 w-full bg-white dark:bg-gray-700 rounded-xl shadow-xl max-h-60 overflow-y-auto">
                  <Listbox.Option
                    value="ALL"
                    className="px-4 py-3 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600"
                  >
                    Toutes les années
                  </Listbox.Option>

                  {schoolYears.map((year) => (
                    <Listbox.Option
                      key={year}
                      value={year}
                      className="px-4 py-3 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600"
                    >
                      {year}
                    </Listbox.Option>
                  ))}
                </Listbox.Options>
              </div>
            </Listbox>
          </div>

          {/* TRI */}
          <div className="w-full xl:w-56">
            <Listbox
              value={sortField}
              onChange={setSortField}
            >
              <div className="relative">
                <Listbox.Button className="w-full flex justify-between items-center px-4 py-3 border rounded-xl bg-gray-50 dark:bg-gray-700 dark:text-white">
                  {sortField.label}
                  <ChevronsUpDown className="w-4 h-4" />
                </Listbox.Button>

                <Listbox.Options className="absolute z-50 mt-2 w-full bg-white dark:bg-gray-700 rounded-xl shadow-xl">
                  {sortFieldOptions.map((option) => (
                    <Listbox.Option
                      key={option.value}
                      value={option}
                      className="px-4 py-3 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600"
                    >
                      {option.label}
                    </Listbox.Option>
                  ))}
                </Listbox.Options>
              </div>
            </Listbox>
          </div>

          <button
            type="button"
            onClick={() =>
              setSortOrder((previous) =>
                previous === "asc" ? "desc" : "asc"
              )
            }
            className="px-5 py-3 border rounded-xl bg-gray-100 dark:bg-gray-700 dark:text-white"
          >
            {sortOrder === "asc" ? "⬆️ Croissant" : "⬇️ Décroissant"}
          </button>

          <button
            type="button"
            onClick={() => {
              setSearch("");
              setSelectedYear("ALL");
              setSortField(sortFieldOptions[0]);
              setSortOrder("desc");
            }}
            className="px-4 py-3 border rounded-xl dark:text-white"
          >
            Réinitialiser
          </button>

        </div>
      </div>

      {/* TABLEAU */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border dark:border-gray-700 overflow-hidden">

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1150px] text-sm">

            <thead className="bg-sky-900 text-white uppercase text-xs">
              <tr>
                <th className="px-6 py-4 text-left">#</th>
                <th className="px-6 py-4 text-left">Cycle</th>
                <th className="px-6 py-4 text-left">Année scolaire</th>
                <th className="px-6 py-4 text-right">Frais inscription</th>
                <th className="px-6 py-4 text-right">Contribution système</th>
                <th className="px-6 py-4 text-right">Frais scolaire</th>
                <th className="px-6 py-4 text-right">Total</th>
                <th className="px-6 py-4 text-center">Statut</th>
                <th className="px-6 py-4 text-center">Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading && feesList.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center">
                    Chargement des frais...
                  </td>
                </tr>
              ) : paginatedFees.length > 0 ? (
                paginatedFees.map((fee, index) => {
                  const registerFee = Number(fee.registerFee || 0);
                  const systemFee = Number(fee.systemFee || 0);
                  const tuitionFee = Number(fee.tuitionFee || 0);

                  const total =
                    Number(fee.registerTotal ?? registerFee + systemFee) +
                    tuitionFee;

                  return (
                    <motion.tr
                      key={fee._id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="border-b dark:border-gray-700 hover:bg-sky-50 dark:hover:bg-gray-700/40"
                    >
                      <td className="px-6 py-4">
                        {(currentPage - 1) * ITEMS_PER_PAGE + index + 1}
                      </td>

                      <td className="px-6 py-4 font-semibold dark:text-white">
                        {fee.cycleId?.name || "—"}
                      </td>

                      <td className="px-6 py-4 dark:text-gray-300">
                        {fee.yearId?.year || "—"}
                      </td>

                      <td className="px-6 py-4 text-right text-blue-700">
                        ${formatAmount(registerFee)}
                      </td>

                      <td className="px-6 py-4 text-right text-orange-600">
                        ${formatAmount(systemFee)}
                      </td>

                      <td className="px-6 py-4 text-right text-green-600">
                        ${formatAmount(tuitionFee)}
                      </td>

                      <td className="px-6 py-4 text-right font-bold dark:text-white">
                        ${formatAmount(total)}
                      </td>

                      <td className="px-6 py-4 text-center">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          fee.status === "ONGOING"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-gray-100 text-gray-700"
                        }`}>
                          {getStatusLabel(fee.status)}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex justify-center">
                          <button
                            type="button"
                            onClick={() => openEditModal(fee)}
                            title="Modifier"
                            className="p-2 rounded-lg text-blue-600 hover:bg-blue-100 transition"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={9} className="px-6 py-16 text-center">
                    <AlertCircle className="w-8 h-8 mx-auto text-red-500" />

                    <h3 className="mt-4 font-semibold text-gray-700 dark:text-white">
                      Aucun frais trouvé
                    </h3>

                    <p className="text-sm text-gray-500 mt-1">
                      Aucun frais ne correspond aux critères sélectionnés.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        {totalPages > 1 && (
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 px-6 py-5 border-t dark:border-gray-700">

            <p className="text-sm text-gray-500">
              Affichage de {(currentPage - 1) * ITEMS_PER_PAGE + 1}
              {" "}à{" "}
              {Math.min(currentPage * ITEMS_PER_PAGE, filteredFees.length)}
              {" "}sur {filteredFees.length} frais
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => p - 1)}
                className="w-10 h-10 border rounded-xl disabled:opacity-40 dark:text-white"
              >
                <ChevronLeft className="w-4 h-4 mx-auto" />
              </button>

              {[...Array(totalPages)].map((_, index) => (
                <button
                  type="button"
                  key={index}
                  onClick={() => setCurrentPage(index + 1)}
                  className={`w-10 h-10 rounded-xl font-semibold ${
                    currentPage === index + 1
                      ? "bg-sky-900 text-white"
                      : "border dark:text-white"
                  }`}
                >
                  {index + 1}
                </button>
              ))}

              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => p + 1)}
                className="w-10 h-10 border rounded-xl disabled:opacity-40 dark:text-white"
              >
                <ChevronRight className="w-4 h-4 mx-auto" />
              </button>
            </div>
          </div>
        )}

      </div>

      {/* =================================================
          MODAL AJOUT / MODIFICATION
      ================================================= */}

      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeModal}
            className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 30, scale: 0.97 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl bg-white dark:bg-gray-900 rounded-2xl shadow-2xl overflow-hidden"
            >

              {/* MODAL HEADER */}
              <div className="flex items-center justify-between px-6 py-5 bg-sky-900 text-white">

                <div>
                  <h2 className="text-xl font-bold">
                    {editingFee
                      ? "Modifier les frais scolaires"
                      : "Ajouter de nouveaux frais"}
                  </h2>

                  <p className="text-sm text-sky-100 mt-1">
                    Configuration des frais pour un cycle et une année scolaire
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="p-2 rounded-lg hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* MODAL BODY */}
              <form onSubmit={handleSubmit}>

                <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">

                  {/* ERREUR */}
                  {formError && (
                    <div className="flex items-start gap-2 p-3 rounded-xl bg-red-50 text-red-700 border border-red-200 text-sm">
                      <AlertCircle className="w-5 h-5 shrink-0" />
                      {formError}
                    </div>
                  )}

                  {/* SUCCÈS */}
                  {formSuccess && (
                    <div className="p-3 rounded-xl bg-green-50 text-green-700 border border-green-200 text-sm">
                      {formSuccess}
                    </div>
                  )}

                  {loadingOptions ? (
                    <div className="py-10 flex flex-col items-center gap-3 text-gray-500">
                      <Loader2 className="w-7 h-7 animate-spin" />
                      Chargement des cycles et années scolaires...
                    </div>
                  ) : (
                    <>
                      {/* CYCLE */}
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
                          Cycle scolaire *
                        </label>

                        <select
                          name="cycleId"
                          value={form.cycleId}
                          onChange={handleChange}
                          required
                          disabled={saving}
                          className="w-full px-4 py-3 border rounded-xl bg-gray-50 dark:bg-gray-800 dark:text-white outline-none focus:ring-2 focus:ring-sky-500"
                        >
                          <option value="">
                            Sélectionner un cycle
                          </option>

                          {cycles.map((cycle) => (
                            <option
                              key={cycle._id}
                              value={cycle._id}
                            >
                              {cycle.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* ANNÉE SCOLAIRE */}
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
                          Année scolaire *
                        </label>

                        <select
                          name="yearId"
                          value={form.yearId}
                          onChange={handleChange}
                          required
                          disabled={saving}
                          className="w-full px-4 py-3 border rounded-xl bg-gray-50 dark:bg-gray-800 dark:text-white outline-none focus:ring-2 focus:ring-sky-500"
                        >
                          <option value="">
                            Sélectionner une année scolaire
                          </option>

                          {years.map((year) => (
                            <option
                              key={year._id}
                              value={year._id}
                            >
                              {year.year}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* FRAIS D'INSCRIPTION */}
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
                          Frais d'inscription ($) *
                        </label>

                        <input
                          type="number"
                          name="registerFee"
                          min="0"
                          step="0.01"
                          value={form.registerFee}
                          onChange={handleChange}
                          required
                          disabled={saving}
                          placeholder="Ex : 10"
                          className="w-full px-4 py-3 border rounded-xl bg-gray-50 dark:bg-gray-800 dark:text-white outline-none focus:ring-2 focus:ring-sky-500"
                        />
                      </div>

                      {/* FRAIS SCOLAIRES */}
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
                          Frais scolaires ($) *
                        </label>

                        <input
                          type="number"
                          name="tuitionFee"
                          min="0"
                          step="0.01"
                          value={form.tuitionFee}
                          onChange={handleChange}
                          required
                          disabled={saving}
                          placeholder="Ex : 150"
                          className="w-full px-4 py-3 border rounded-xl bg-gray-50 dark:bg-gray-800 dark:text-white outline-none focus:ring-2 focus:ring-sky-500"
                        />
                      </div>

                      {/* TOTAL INDICATIF */}
                      <div className="rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-900 p-4">

                        <p className="text-sm text-gray-600 dark:text-gray-300">
                          Total indicatif hors contribution système
                        </p>

                        <h3 className="text-2xl font-bold text-sky-900 dark:text-sky-300 mt-1">
                          ${formatAmount(estimatedTotal)}
                        </h3>

                        <p className="text-xs text-gray-500 mt-2">
                          La contribution système et le total d'inscription seront calculés par le serveur.
                        </p>

                      </div>
                    </>
                  )}

                </div>

                {/* MODAL FOOTER */}
                <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 px-6 py-5 border-t dark:border-gray-700 bg-gray-50 dark:bg-gray-800">

                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={saving}
                    className="px-5 py-3 border rounded-xl text-gray-700 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    Annuler
                  </button>

                  <button
                    type="submit"
                    disabled={saving || loadingOptions}
                    className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-sky-900 hover:bg-sky-800 text-white disabled:opacity-50"
                  >
                    {saving ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Enregistrement...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        {editingFee
                          ? "Enregistrer les modifications"
                          : "Créer les frais"}
                      </>
                    )}
                  </button>

                </div>

              </form>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default Fees;
