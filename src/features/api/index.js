import axios from "axios";
import { setLogout } from "../auth/authSlice";

let store; // Injection du store Redux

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
    const requestUrl = error.config?.url || "";

    // Une erreur de connexion ne signifie pas
    // que la session de l'utilisateur est expirée.
    const isLoginRequest = requestUrl.includes("/api/auth/login");

    if (status === 401 && store && !isLoginRequest) {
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

// Connexion
export const login = (formData) =>
  API.post("/api/auth/login", formData);

// Récupérer le profil de l'utilisateur connecté
export const getMe = () =>
  API.get("/api/auth/me");

// Changer le mot de passe
export const changePassword = (data) =>
  API.post("/api/auth/change-password", data);

// Déconnexion
export const logout = () =>
  API.post("/api/auth/logout");

// Modifier la langue préférée
export const updatePreferredLanguage = (data) =>
  API.patch("/api/auth/preferred-language", data);

// Récupérer l'historique des connexions
export const getLoginHistory = (params = {}) =>
  API.get("/api/auth/login-history", { params });

/* ================================================= */
/* CYCLE */
/* ================================================= */

// Ajouter un cycle
export const addCycle = (data) =>
  API.post("/api/cycle/add", data);

// Récupérer tous les cycles
export const getAllCycle = (params = {}) =>
  API.get("/api/cycle/all", { params });

// Récupérer un cycle par son ID
export const getCycleById = (id) =>
  API.get(`/api/cycle/${id}`);

// Modifier un cycle
export const updateCycle = (id, data) =>
  API.patch(`/api/cycle/${id}`, data);

// Désactiver un cycle
export const disableCycle = (id) =>
  API.patch(`/api/cycle/${id}/disable`);

// Réactiver un cycle
export const enableCycle = (id) =>
  API.patch(`/api/cycle/${id}/enable`);

// Supprimer un cycle
export const deleteCycle = (id) =>
  API.delete(`/api/cycle/${id}`);

/* ================================================= */
/* SECTION */
/* ================================================= */

// Ajouter une section
export const addSection = (data) =>
  API.post("/api/section/add", data);

// Récupérer toutes les sections
export const getAllSections = (params = {}) =>
  API.get("/api/section/all", { params });

// Récupérer une section par son ID
export const getSectionById = (id) =>
  API.get(`/api/section/${id}`);

// Modifier une section
export const updateSection = (id, data) =>
  API.patch(`/api/section/${id}`, data);

// Désactiver une section
export const disableSection = (id) =>
  API.patch(`/api/section/${id}/disable`);

// Réactiver une section
export const enableSection = (id) =>
  API.patch(`/api/section/${id}/enable`);

// Supprimer une section
export const deleteSection = (id) =>
  API.delete(`/api/section/${id}`);

/* ================================================= */
/* OPTION */
/* ================================================= */

// Ajouter une option
export const addNewOption = (data) =>
  API.post("/api/option/add", data);

// Récupérer toutes les options
export const getAllOptions = () =>
  API.get("/api/option/all", {
    params: {
      includeInactive: true,
    },
  });

// Récupérer les options d'une section
export const getOptionById = (id) =>
  API.get(`/api/option/all/${id}`);

// Récupérer une option précise
export const getOption = (id) =>
  API.get(`/api/option/${id}`);

// Modifier une option
export const updateOption = (id, data) =>
  API.patch(`/api/option/${id}`, data);

// Désactiver une option
export const disableOption = (id) =>
  API.patch(`/api/option/${id}/disable`);

// Réactiver une option
export const enableOption = (id) =>
  API.patch(`/api/option/${id}/enable`);

/* ================================================= */
/* CLASSROOM */
/* ================================================= */

// Ajouter une salle de classe
export const addNewClassroom = (data) =>
  API.post("/api/classroom/add", data);

// Récupérer toutes les salles de classe
export const getAllClassrooms = () =>
  API.get("/api/classroom/all");

// Modifier une salle de classe
export const updateClassroom = (id, data) =>
  API.patch(`/api/classroom/${id}`, data);

// Désactiver une salle de classe
export const disableClassroom = (id) =>
  API.patch(`/api/classroom/${id}/disable`);

// Réactiver une salle de classe
export const enableClassroom = (id) =>
  API.patch(`/api/classroom/${id}/enable`);

/* ================================================= */
/* CLASS GROUP API */
/* ================================================= */

// Ajouter un groupe de classe
export const addNewClassGroup = (data) =>
  API.post("/api/class-group/add", data);

// Récupérer tous les groupes de classe
export const getAllClassGroups = (filters = {}) =>
  API.get("/api/class-group/all", { params: filters });

// Modifier un groupe de classe
export const updateClassGroup = (id, data) =>
  API.patch(`/api/class-group/${id}`, data);

// Désactiver un groupe de classe
export const disableClassGroup = (id) =>
  API.patch(`/api/class-group/${id}/disable`);

// Réactiver un groupe de classe
export const enableClassGroup = (id) =>
  API.patch(`/api/class-group/${id}/enable`);

/* ================================================= */
/* YEAR */
/* ================================================= */

// Ajouter une année scolaire
export const addYear = (data) =>
  API.post("/api/school-year/add", data);

// Récupérer toutes les années scolaires
export const getAllYears = () =>
  API.get("/api/school-year/all");
/* ================================================= */
/* FEES */
/* ================================================= */

// Créer une grille tarifaire
export const addNewFees = (data) =>
  API.post("/api/fees", data);

// Récupérer toutes les grilles tarifaires
export const getAllFees = (params = {}) =>
  API.get("/api/fees", { params });

// Récupérer une grille tarifaire par ID
export const getFeesById = (id) =>
  API.get(`/api/fees/${id}`);

// Récupérer les frais par cycle et année
export const getFeesByCycle = (cycleId, yearId) =>
  API.get(`/api/fees/cycle/${cycleId}/year/${yearId}`);

// Modifier une grille tarifaire
export const updateFees = (id, data) =>
  API.put(`/api/fees/${id}`, data);

// Archiver une grille tarifaire
export const archiveFees = (id) =>
  API.patch(`/api/fees/${id}/archive`);

/* ================================================= */
/* SCHOOL USERS API */
/* ================================================= */

// Créer un utilisateur scolaire (ADMIN)
export const addUser = (data) =>
  API.post("/api/user/add-user", data);

// Provisionner un utilisateur scolaire (SUPER_ADMIN)
export const provisionSchoolUser = (data) =>
  API.post("/api/user/provision-school-user", data);

// Récupérer tous les utilisateurs de la plateforme (SUPER_ADMIN)
export const getAllUsers = (params = {}) =>
  API.get("/api/user/all-users", { params });

// Récupérer les utilisateurs de l'établissement
export const getSchoolUsers = (params = {}) =>
  API.get("/api/user/school-users", { params });

// Récupérer les détails d'un utilisateur
export const getUser = (id) =>
  API.get(`/api/user/${id}`);

// Modifier un utilisateur
export const updateUser = (id, data) =>
  API.patch(`/api/user/user/update/${id}`, data);

// Activer ou désactiver un utilisateur
export const toggleUserStatus = (id) =>
  API.patch(`/api/user/toggle/${id}`);

/* ================================================= */
/* STUDENT */
/* ================================================= */

// Ajouter un nouvel élève
export const addStudent = (data) =>
  API.post("/api/student/add", data);

// Récupérer tous les élèves de l'établissement
export const getAllStudents = () =>
  API.get("/api/student/all");

// Alias temporaire pour préserver les anciens imports
export const getAllStudets = getAllStudents;

// Récupérer un élève par son ID
export const getStudentById = (id) =>
  API.get(`/api/student/${id}`);

// Alias temporaire pour préserver les anciens imports
export const getStudents = getStudentById;

// Rechercher un élève pour une réinscription
export const searchStudents = (search) =>
  API.get("/api/student/search", {
    params: { search },
  });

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

// Statistiques comparatives par année scolaire
export const getRegistrationStatsByYear = (params = {}) =>
  API.get("/api/register/stats/by-year", { params });

// Inscriptions d'un étudiant
export const getRegistrationsByStudent = (studentId) =>
  API.get(`/api/register/student/${studentId}`);

// Inscriptions d'une classe
export const getRegistrationsByClassGroup = (classGroupId) =>
  API.get(`/api/register/class-group/${classGroupId}`);

// Créer une inscription ou réinscription
export const createRegistration = (data) =>
  API.post("/api/register", data);

// Modifier une inscription
export const updateRegistration = (registrationId, data) =>
  API.put(`/api/register/${registrationId}`, data);

// Récupérer les détails d'une inscription
export const getRegister = (registrationId) =>
  API.get(`/api/register/${registrationId}`);

// Suspendre une inscription
export const suspendRegistration = (registrationId, reason) =>
  API.patch(`/api/register/${registrationId}/suspend`, {
    reason,
  });

// Réactiver une inscription
export const reactivateRegistration = (registrationId) =>
  API.patch(`/api/register/${registrationId}/reactivate`);

// Annuler une inscription
export const cancelRegistration = (registrationId, reason) =>
  API.patch(`/api/register/${registrationId}/cancel`, {
    reason,
  });

// Terminer une inscription
export const completeRegistration = (registrationId) =>
  API.patch(`/api/register/${registrationId}/complete`);

/* ================================================= */
/* PAYMENT */
/* ================================================= */

// Créer un paiement : inscription ou frais scolaires
export const addPayment = (data) =>
  API.post("/api/payment", data);

// Alias temporaire pour conserver la compatibilité
// avec PaymentModal.jsx qui utilise encore addRegisterPaid
export const addRegisterPaid = addPayment;

// Récupérer tous les paiements de l'établissement
export const allPayments = (params = {}) =>
  API.get("/api/payment/all", { params });

// Récupérer les paiements de l'année scolaire courante
export const currentPayments = () =>
  API.get("/api/payment/current");

// Statistiques comparatives des paiements par année scolaire
export const getPaymentStatsByYear = (params = {}) =>
  API.get("/api/payment/stats/by-year", { params });

// Vérifier un reçu public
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

export const uploadFileToCloudinary = (
  file,
  category,
  onProgress
) => {
  const formData = new FormData();

  formData.append("file", file);

  return API.post(
    `/api/upload-file/${category}`,
    formData,
    {
      onUploadProgress: (progressEvent) => {
        if (progressEvent.total) {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );

          onProgress?.(percentCompleted);
        }
      },
    }
  );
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

// Récupérer un établissement par son ID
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

/* ================================================= */
/* MON PROFIL */
/* ================================================= */

// Alias conservé pour les anciens imports
export const getMyProfile = getMe;

/* ================================================= */
/* EXPORT PAR DÉFAUT */
/* ================================================= */

// Récupérer les statistiques du tableau de bord SUPER_ADMIN
export const getPlatformDashboardAPI = () =>
  API.get("/api/school/platform-dashboard");

export default API;