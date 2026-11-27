import axios from "axios";
import { setLogout } from "../auth/authSlice";

let store; // injection du store

export const injectStore = (_store) => {
  store = _store;
};

const API = axios.create({
  baseURL: "",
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

export const disableSection = (id) =>
  API.patch(`/api/section/${id}/disable`);

export const enableSection = (id) =>
  API.patch(`/api/section/${id}/enable`);

export const deleteSection = (id) => API.delete(`/api/section/${id}`);

/* ================================================= */
/* OPTION */
/* ================================================= */

export const addNewOption = (data) => API.post("/api/option/add", data);

export const getAllOptions = () => API.get("/api/option/all");

export const getOptionById = (id) => API.get("/api/option/all");

/* ================================================= */
/* CLASSROOM */
/* ================================================= */

export const addNewClassroom = (data) => API.post("/api/classroom/add", data);

export const getAllClassrooms = () => API.get("/api/classroom/all");

/* ================================================= */
/* YEAR */
/* ================================================= */

export const addYear = (data) => API.post("/api/year/add", data);

export const getAllYears = () => API.get("/api/year/all");

/* ================================================= */
/* FEES */
/* ================================================= */

export const addNewFees = (data) => API.post("/api/fees/add", data);

export const getAllFees = () => API.get("/api/fees/all");

/* ================================================= */
/* USER */
/* ================================================= */

export const addUser = (data) => API.post("/api/user/add-user", data);

export const getAllUsers = () => API.get("/api/user/all_users");

export const getSchoolUsers = () => API.get("/api/user/school-users");

export const getUser = (id) => API.get(`/api/user/${id}`);

/* ================================================= */
/* STUDENT */
/* ================================================= */

export const addStudent = (data) => API.post("/api/student/add", data);

export const getAllStudets = () => API.get("/api/student/all");

export const getStudents = (id) => API.get(`/api/student/${id}`);

/* ================================================= */
/* REGISTER */
/* ================================================= */

export const addRegister = (data) => API.post("/api/register/add", data);

export const allRegisters = () => API.get("/api/register/all");

export const registersNoFeePaid = () => API.get("/api/register/all-no-feepaid");

export const getRegister = (id) => API.get(`/api/register/${id}`);

/* ================================================= */
/* REGISTER  PAID*/
/* ================================================= */

export const addRegisterPaid = (FormData) =>
  API.post("/api/regiser-fee-paid/add", FormData);

export const allRegistersPaid = () => API.get("/api/regiser-fee-paid/all");

export const getRegisterRecu = (id) => API.get(`/api/regiser-fee-paid/${id}`);

/* ================================================= */
/* PAYMENT*/
/* ================================================= */

export const AllCurrentPaid = () => API.get("/api/payment/current");

export const AllPayments = () => API.get("/api/payment/all");

export default API;
