import axios from "axios";
import { setLogout } from "../auth/authSlice";

let store; // injection du store

export const injectStore = (_store) => {
  store = _store;
};

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "",
});

/* ================================================= */
/* REQUEST INTERCEPTOR */
/* ================================================= */

API.interceptors.request.use(
  (req) => {
    const profile = localStorage.getItem("profile");

    if (profile && profile !== "undefined") {
      try {
        const parsed = JSON.parse(profile);

        if (parsed?.token) {
          req.headers.Authorization = `Bearer ${parsed.token}`;
        }
      } catch (e) {
        localStorage.removeItem("profile");
      }
    }

    return req;
  },
  (error) => Promise.reject(error),
);

/* ================================================= */
/* RESPONSE INTERCEPTOR */
/* ================================================= */

API.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;

    if (status === 401 && store) {
      console.log("Session expirée");

      localStorage.removeItem("profile");

      store.dispatch(setLogout());

      window.location.replace("/login");
    }

    return Promise.reject(error);
  },
);

/* ================================================= */
/* AUTH */
/* ================================================= */

export const login = (formData) => API.post("/api/auth/login", formData);

/* ================================================= */
/* CYCLE */
/* ================================================= */

export const addCycle = (data) => API.post("/api/cycle/add", data);

export const getAllCycle = (params = {}) =>
  API.get("/api/cycle/all", { params });

export const getCycleById = (id) => API.get(`/api/cycle/${id}`);

export const updateCycle = (id, data) => API.patch(`/api/cycle/${id}`, data);

export const disableCycle = (id) => API.patch(`/api/cycle/${id}/disable`);

export const enableCycle = (id) => API.patch(`/api/cycle/${id}/enable`);

export const deleteCycle = (id) => API.delete(`/api/cycle/${id}`);

/* ================================================= */
/* SECTION */
/* ================================================= */

export const addSection = (data) => API.post("/api/section/add", data);

export const getAllSections = (params = {}) =>
  API.get("/api/section/all", { params });

export const getSectionById = (id) => API.get(`/api/section/${id}`);

export const updateSection = (id, data) =>
  API.patch(`/api/section/${id}`, data);

export const disableSection = (id) => API.patch(`/api/section/${id}/disable`);

export const enableSection = (id) => API.patch(`/api/section/${id}/enable`);

export const deleteSection = (id) => API.delete(`/api/section/${id}`);

/* ================================================= */
/* OPTION */
/* ================================================= */

export const addNewOption = (data) => API.post("/api/option/add", data);

export const getAllOptions = () =>
  API.get("/api/option/all", {
    params: {
      includeInactive: true,
    },
  });

// Récupérer les options d'une section
export const getOptionById = (id) => API.get(`/api/option/all/${id}`);

// Récupérer une option précise
export const getOption = (id) => API.get(`/api/option/${id}`);

// Modifier une option
export const updateOption = (id, data) => API.patch(`/api/option/${id}`, data);

// Désactiver une option
export const disableOption = (id) => API.patch(`/api/option/${id}/disable`);

// Réactiver une option
export const enableOption = (id) => API.patch(`/api/option/${id}/enable`);

/* ================================================= */
/* CLASSROOM */
/* ================================================= */

export const addNewClassroom = (data) => API.post("/api/classroom/add", data);

export const getAllClassrooms = () => API.get("/api/classroom/all");

export const updateClassroom = (id, data) =>
  API.patch(`/api/classroom/${id}`, data);

export const disableClassroom = (id) =>
  API.patch(`/api/classroom/${id}/disable`);

export const enableClassroom = (id) => API.patch(`/api/classroom/${id}/enable`);

// =================================================
// CLASS GROUP API
// =================================================

export const addNewClassGroup = (data) =>
  API.post("/api/class-group/add", data);

export const getAllClassGroups = (filters = {}) =>
  API.get("/api/class-group/all", { params: filters });

export const updateClassGroup = (id, data) =>
  API.patch(`/api/class-group/${id}`, data);

export const disableClassGroup = (id) =>
  API.patch(`/api/class-group/${id}/disable`);

export const enableClassGroup = (id) =>
  API.patch(`/api/class-group/${id}/enable`);

/* ================================================= */
/* YEAR */
/* ================================================= */

export const addYear = (data) => API.post("/api/school-year/add", data);

export const getAllYears = () => API.get("/api/school-year/all");

/* ================================================= */
/* FEES */
/* ================================================= */

export const addNewFees = (data) => API.post("/api/fees/add", data);

export const getAllFees = () => API.get("/api/fees/all");



/* ================================================= */
/* SCHOOL USERS API */
/* ADMIN */
/* ================================================= */

// Création d'un utilisateur scolaire
export const addUser = (data) =>
  API.post("/api/school-users", data);

// Liste des utilisateurs de l'établissement
export const getSchoolUsers = (params = {}) =>
  API.get("/api/school-users", { params });

// Détails d'un utilisateur
export const getUser = (id) =>
  API.get(`/api/school-users/${id}`);

// Modification d'un utilisateur
export const updateUser = (id, data) =>
  API.patch(`/api/school-users/${id}`, data);

// Désactivation d'un utilisateur
export const disableUser = (id, data = {}) =>
  API.patch(`/api/school-users/${id}/disable`, data);

// Réactivation d'un utilisateur
export const enableUser = (id) =>
  API.patch(`/api/school-users/${id}/enable`);

// Renvoi du lien d'activation
export const resendUserActivation = (id) =>
  API.post(`/api/school-users/${id}/resend-activation`);

// Historique d'un utilisateur
export const getUserHistory = (id, params = {}) =>
  API.get(`/api/school-users/${id}/history`, { params });

/* ================================================= */
/* STUDENT */
/* ================================================= */

// Ajouter un nouvel élève
export const addStudent = (data) => API.post("/api/student/add", data);

// Récupérer tous les élèves de l'établissement
export const getAllStudents = () => API.get("/api/student/all");

// Alias temporaire pour préserver les anciens imports
export const getAllStudets = getAllStudents;

// Récupérer un élève par ID
export const getStudentById = (id) => API.get(`/api/student/${id}`);

// Alias temporaire pour préserver les anciens imports
export const getStudents = getStudentById;

// Rechercher un élève pour une réinscription
export const searchStudents = (search) =>
  API.get("/api/student/search", { params: { search } });

// Modifier le dossier d'un élève
export const updateStudent = (id, data) =>
  API.patch(`/api/student/${id}`, data);

/* ================================================= */
/* REGISTER */
/* ================================================= */

// Toutes les inscriptions
export const allRegisters = (params = {}) =>
  API.get("/api/register/all", { params });

// Inscriptions dont les frais d'inscription ne sont pas payés
export const allRegistersNoFeePaid = () =>
  API.get("/api/register/no-registration-fee-paid");

// Statistiques des inscriptions
export const getRegistrationStats = (params = {}) =>
  API.get("/api/register/stats", { params });

// Statistiques comparatives des inscriptions par année scolaire
export const getRegistrationStatsByYear = (params = {}) =>
  API.get("/api/register/stats/by-year", { params });

// Inscriptions d'un étudiant
export const getRegistrationsByStudent = (studentId) =>
  API.get(`/api/register/student/${studentId}`);

// Inscriptions d'une classe
export const getRegistrationsByClassGroup = (classGroupId) =>
  API.get(`/api/register/class-group/${classGroupId}`);

// Créer une inscription ou réinscription
export const createRegistration = (data) => API.post("/api/register", data);

// Modifier une inscription
export const updateRegistration = (registrationId, data) =>
  API.put(`/api/register/${registrationId}`, data);

// Détails d'une inscription
export const getRegister = (registrationId) =>
  API.get(`/api/register/${registrationId}`);

// Suspendre une inscription
export const suspendRegistration = (registrationId) =>
  API.patch(`/api/register/${registrationId}/suspend`);

// Réactiver une inscription
export const reactivateRegistration = (registrationId) =>
  API.patch(`/api/register/${registrationId}/reactivate`);

// Annuler une inscription
export const cancelRegistration = (registrationId) =>
  API.patch(`/api/register/${registrationId}/cancel`);

// Terminer une inscription
export const completeRegistration = (registrationId) =>
  API.patch(`/api/register/${registrationId}/complete`);


/* ================================================= */
/* PAYMENT */
/* ================================================= */

// Créer un paiement : inscription ou frais scolaires
export const addPayment = (data) => API.post("/api/payment", data);

// Alias temporaire pour conserver la compatibilité
// avec PaymentModal.jsx qui utilise encore addRegisterPaid
export const addRegisterPaid = addPayment;

// Récupérer tous les paiements de l'établissement
export const allPayments = (params = {}) =>
  API.get("/api/payment/all", { params });

// Récupérer les paiements de l'année scolaire courante
export const currentPayments = () => API.get("/api/payment/current");

// Statistiques comparatives des paiements par année scolaire
export const getPaymentStatsByYear = (params = {}) =>
  API.get("/api/payment/stats/by-year", { params });

export const verifyPublicReceipt = (paymentId) =>
  API.get(`/api/payment/${paymentId}/verify`);

// Récupérer les détails d'un paiement
export const getPaymentById = (paymentId) =>
  API.get(`/api/payment/${paymentId}`);

// Récupérer l'historique des paiements d'une inscription
export const getStudentPaymentHistory = (registerId) =>
  API.get(`/api/payment/register/${registerId}/history`);

// Alias pour les anciens appels frontend
export const AllPayments = allPayments;
export const AllCurrentPaid = currentPayments;
export const getRegisterRecu = getPaymentById;

/* ================================================= */
/* FILE UPLOAD */
/* ================================================= */

export const uploadFileToCloudinary = (file, category, onProgress) => {
  const formData = new FormData();

  formData.append("file", file);

  return API.post(`/api/upload-file/${category}`, formData, {
    onUploadProgress: (progressEvent) => {
      if (progressEvent.total) {
        const percentCompleted = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total,
        );

        onProgress?.(percentCompleted);
      }
    },
  });
};

/* ================================================= */
/* PLATFORM - SCHOOL MANAGEMENT */
/* ================================================= */

// Créer un établissement avec ses comptes ADMIN et PROMOTER
export const createSchoolAPI = (data) =>
  API.post("/api/school/add-school", data);

// Récupérer tous les établissements
export const getAllSchoolsAPI = (params = {}) =>
  API.get("/api/school/all", { params });

// Récupérer un établissement
export const getSchoolByIdAPI = (id) =>
  API.get(`/api/school/${id}`);

// Modifier un établissement
export const updateSchoolAPI = (id, data) =>
  API.put(`/api/school/${id}`, data);

// Activer un établissement
export const activateSchoolAPI = (id) =>
  API.patch(`/api/school/${id}/activate`);

// Désactiver un établissement
export const disableSchoolAPI = (id) =>
  API.patch(`/api/school/${id}/disable`);



export default API;
