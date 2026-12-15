// src/redux/slices/registerSlice.js

import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as api from "../api";

/* =====================================================
   HELPERS
===================================================== */

// Récupérer les données renvoyées par Axios
const getResponseData = (response) => {
  return response?.data?.data ?? response?.data ?? null;
};

// Récupérer un message d'erreur exploitable
const getErrorMessage = (error) => {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    "Une erreur est survenue."
  );
};

/* =====================================================
   GET ALL REGISTRATIONS
===================================================== */

export const getAllRegisters = createAsyncThunk(
  "register/getAllRegisters",
  async (params = {}, { rejectWithValue }) => {
    try {
      const limit = 100;

      // Première requête
      const firstResponse = await api.allRegisters({
        ...params,
        page: 1,
        limit,
      });

      const firstData = firstResponse?.data?.data ?? [];
      const pagination = firstResponse?.data?.pagination;

      // Si aucune pagination n'est renvoyée,
      // on conserve les données reçues.
      if (!pagination) {
        return {
          data: firstData,
          pagination: null,
        };
      }

      const totalPages = pagination.totalPages || 1;

      // Récupérer les pages restantes
      const remainingRequests = [];

      for (let page = 2; page <= totalPages; page++) {
        remainingRequests.push(
          api.allRegisters({
            ...params,
            page,
            limit,
          }),
        );
      }

      const remainingResponses =
        await Promise.all(remainingRequests);

      const remainingData = remainingResponses.flatMap(
        (response) => response?.data?.data ?? [],
      );

      return {
        data: [...firstData, ...remainingData],
        pagination: {
          ...pagination,
          page: 1,
          limit,
          totalPages,
        },
      };
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message ||
          error?.response?.data?.error ||
          error?.message ||
          "Erreur lors de la récupération des inscriptions.",
      );
    }
  },
);

/* =====================================================
   GET REGISTRATIONS WITH UNPAID REGISTRATION FEES
===================================================== */

export const allRegistersNofeePaid = createAsyncThunk(
  "register/allRegistersNofeePaid",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.allRegistersNoFeePaid();

      return getResponseData(response) ?? [];
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

/* =====================================================
   GET REGISTRATION STATISTICS
===================================================== */

export const getRegistrationStats = createAsyncThunk(
  "register/getRegistrationStats",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.getRegistrationStats(params);

      return getResponseData(response);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

/* =====================================================
   GET REGISTRATION STATISTICS BY SCHOOL YEAR
===================================================== */

export const getRegistrationStatsByYear = createAsyncThunk(
  "register/getRegistrationStatsByYear",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.getRegistrationStatsByYear(params);

      return getResponseData(response) ?? [];
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

/* =====================================================
   GET REGISTRATIONS BY STUDENT
===================================================== */

export const getRegistrationsByStudent = createAsyncThunk(
  "register/getRegistrationsByStudent",
  async (studentId, { rejectWithValue }) => {
    try {
      const response = await api.getRegistrationsByStudent(studentId);

      return getResponseData(response);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

/* =====================================================
   GET REGISTRATIONS BY CLASS GROUP
===================================================== */

export const getRegistrationsByClassGroup = createAsyncThunk(
  "register/getRegistrationsByClassGroup",
  async (classGroupId, { rejectWithValue }) => {
    try {
      const response = await api.getRegistrationsByClassGroup(classGroupId);

      return getResponseData(response);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

/* =====================================================
   GET REGISTRATION DETAILS
===================================================== */

export const getRegisterById = createAsyncThunk(
  "register/getRegisterById",
  async (registrationId, { rejectWithValue }) => {
    try {
      const response = await api.getRegister(registrationId);

      return getResponseData(response);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

/* =====================================================
   CREATE REGISTRATION / RE-REGISTRATION
===================================================== */

export const createRegistration = createAsyncThunk(
  "register/createRegistration",
  async (data, { rejectWithValue }) => {
    try {
      const response = await api.createRegistration(data);

      return getResponseData(response);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

/* =====================================================
   UPDATE REGISTRATION
===================================================== */

export const updateRegistration = createAsyncThunk(
  "register/updateRegistration",
  async ({ registrationId, data }, { rejectWithValue }) => {
    try {
      const response = await api.updateRegistration(registrationId, data);

      return getResponseData(response);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

/* =====================================================
   SUSPEND REGISTRATION
===================================================== */

export const suspendRegistration = createAsyncThunk(
  "register/suspendRegistration",
  async ({ registrationId, reason }, { rejectWithValue }) => {
    try {
      const response = await api.suspendRegistration(
        registrationId,
        reason
      );

      return getResponseData(response);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

/* =====================================================
   REACTIVATE REGISTRATION
===================================================== */

export const reactivateRegistration = createAsyncThunk(
  "register/reactivateRegistration",
  async (registrationId, { rejectWithValue }) => {
    try {
      const response = await api.reactivateRegistration(registrationId);

      return getResponseData(response);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

/* =====================================================
   CANCEL REGISTRATION
===================================================== */

export const cancelRegistration = createAsyncThunk(
  "register/cancelRegistration",
  async ({ registrationId, reason }, { rejectWithValue }) => {
    try {
      const response = await api.cancelRegistration(
        registrationId,
        reason
      );

      return getResponseData(response);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);

/* =====================================================
   COMPLETE REGISTRATION
===================================================== */

export const completeRegistration = createAsyncThunk(
  "register/completeRegistration",
  async (registrationId, { rejectWithValue }) => {
    try {
      const response = await api.completeRegistration(registrationId);

      return getResponseData(response);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  },
);
/* =====================================================
   INITIAL STATE
===================================================== */

const initialState = {
  registers: [],
  registersNoFeePaid: [],

  pagination: null,
  registrationStats: null,

  // Statistiques comparatives des inscriptions par année scolaire
  registrationStatsByYear: [],
  registrationStatsByYearLoading: false,
  registrationStatsByYearError: null,

  studentRegistrations: [],
  classGroupRegistrations: [],

  selectedRegister: null,

  loading: false,
  actionLoading: false,

  error: null,
};

/* =====================================================
   SLICE
===================================================== */

const registerSlice = createSlice({
  name: "register",

  initialState,

  reducers: {
    setSelectedRegister: (state, action) => {
      state.selectedRegister = action.payload;
    },

    clearSelectedRegister: (state) => {
      state.selectedRegister = null;
    },

    clearRegisterError: (state) => {
      state.error = null;
    },

    resetRegisterState: () => initialState,
  },

  extraReducers: (builder) => {
    builder

      /* -----------------------------------------------
         GET ALL REGISTRATIONS
      ----------------------------------------------- */

      .addCase(getAllRegisters.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(getAllRegisters.fulfilled, (state, action) => {
        state.loading = false;
        state.registers = action.payload.data;
        state.pagination = action.payload.pagination;
      })

      .addCase(getAllRegisters.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* -----------------------------------------------
         REGISTRATIONS WITH UNPAID REGISTRATION FEES
      ----------------------------------------------- */

      .addCase(allRegistersNofeePaid.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(allRegistersNofeePaid.fulfilled, (state, action) => {
        state.loading = false;
        state.registersNoFeePaid = Array.isArray(action.payload)
          ? action.payload
          : [];
      })

      .addCase(allRegistersNofeePaid.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* -----------------------------------------------
         REGISTRATION STATISTICS
      ----------------------------------------------- */

      .addCase(getRegistrationStats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(getRegistrationStats.fulfilled, (state, action) => {
        state.loading = false;
        state.registrationStats = action.payload;
      })

      .addCase(getRegistrationStats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* -----------------------------------------------
         REGISTRATION STATISTICS BY SCHOOL YEAR
      ----------------------------------------------- */

      .addCase(getRegistrationStatsByYear.pending, (state) => {
        state.registrationStatsByYearLoading = true;
        state.registrationStatsByYearError = null;
      })

      .addCase(getRegistrationStatsByYear.fulfilled, (state, action) => {
        state.registrationStatsByYearLoading = false;
        state.registrationStatsByYear = Array.isArray(action.payload)
          ? action.payload
          : [];
        state.registrationStatsByYearError = null;
      })

      .addCase(getRegistrationStatsByYear.rejected, (state, action) => {
        state.registrationStatsByYearLoading = false;
        state.registrationStatsByYearError =
          action.payload ||
          "Impossible de charger les statistiques comparatives des inscriptions.";
      })

      /* -----------------------------------------------
         REGISTRATIONS BY STUDENT
      ----------------------------------------------- */

      .addCase(getRegistrationsByStudent.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(getRegistrationsByStudent.fulfilled, (state, action) => {
        state.loading = false;
        state.studentRegistrations = Array.isArray(action.payload)
          ? action.payload
          : [];
      })

      .addCase(getRegistrationsByStudent.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* -----------------------------------------------
         REGISTRATIONS BY CLASS GROUP
      ----------------------------------------------- */

      .addCase(getRegistrationsByClassGroup.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(getRegistrationsByClassGroup.fulfilled, (state, action) => {
        state.loading = false;
        state.classGroupRegistrations = Array.isArray(action.payload)
          ? action.payload
          : [];
      })

      .addCase(getRegistrationsByClassGroup.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* -----------------------------------------------
         REGISTRATION DETAILS
      ----------------------------------------------- */

      .addCase(getRegisterById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(getRegisterById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedRegister = action.payload;
      })

      .addCase(getRegisterById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* -----------------------------------------------
         CREATE REGISTRATION / RE-REGISTRATION
      ----------------------------------------------- */

      .addCase(createRegistration.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })

      .addCase(createRegistration.fulfilled, (state, action) => {
        state.actionLoading = false;

        if (action.payload) {
          state.registers.unshift(action.payload);
        }
      })

      .addCase(createRegistration.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload;
      })

      /* -----------------------------------------------
         UPDATE REGISTRATION
      ----------------------------------------------- */

      .addCase(updateRegistration.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })

      .addCase(updateRegistration.fulfilled, (state, action) => {
        state.actionLoading = false;

        const updatedRegister = action.payload;

        if (!updatedRegister?._id) return;

        const index = state.registers.findIndex(
          (item) => item._id === updatedRegister._id,
        );

        if (index !== -1) {
          state.registers[index] = updatedRegister;
        }

        if (state.selectedRegister?._id === updatedRegister._id) {
          state.selectedRegister = updatedRegister;
        }
      })

      .addCase(updateRegistration.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload;
      })

      /* -----------------------------------------------
         SUSPEND REGISTRATION
      ----------------------------------------------- */

      .addCase(suspendRegistration.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })

      .addCase(suspendRegistration.fulfilled, (state, action) => {
        state.actionLoading = false;

        const updatedRegister = action.payload;

        if (updatedRegister?._id) {
          const index = state.registers.findIndex(
            (item) => item._id === updatedRegister._id,
          );

          if (index !== -1) {
            state.registers[index] = updatedRegister;
          }

          if (state.selectedRegister?._id === updatedRegister._id) {
            state.selectedRegister = updatedRegister;
          }
        }
      })

      .addCase(suspendRegistration.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload;
      })

      /* -----------------------------------------------
         REACTIVATE REGISTRATION
      ----------------------------------------------- */

      .addCase(reactivateRegistration.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })

      .addCase(reactivateRegistration.fulfilled, (state, action) => {
        state.actionLoading = false;

        const updatedRegister = action.payload;

        if (updatedRegister?._id) {
          const index = state.registers.findIndex(
            (item) => item._id === updatedRegister._id,
          );

          if (index !== -1) {
            state.registers[index] = updatedRegister;
          }

          if (state.selectedRegister?._id === updatedRegister._id) {
            state.selectedRegister = updatedRegister;
          }
        }
      })

      .addCase(reactivateRegistration.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload;
      })

      /* -----------------------------------------------
         CANCEL REGISTRATION
      ----------------------------------------------- */

      .addCase(cancelRegistration.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })

      .addCase(cancelRegistration.fulfilled, (state, action) => {
        state.actionLoading = false;

        const updatedRegister = action.payload;

        if (updatedRegister?._id) {
          const index = state.registers.findIndex(
            (item) => item._id === updatedRegister._id,
          );

          if (index !== -1) {
            state.registers[index] = updatedRegister;
          }

          if (state.selectedRegister?._id === updatedRegister._id) {
            state.selectedRegister = updatedRegister;
          }
        }
      })

      .addCase(cancelRegistration.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload;
      })

      /* -----------------------------------------------
         COMPLETE REGISTRATION
      ----------------------------------------------- */

      .addCase(completeRegistration.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })

      .addCase(completeRegistration.fulfilled, (state, action) => {
        state.actionLoading = false;

        const updatedRegister = action.payload;

        if (updatedRegister?._id) {
          const index = state.registers.findIndex(
            (item) => item._id === updatedRegister._id,
          );

          if (index !== -1) {
            state.registers[index] = updatedRegister;
          }

          if (state.selectedRegister?._id === updatedRegister._id) {
            state.selectedRegister = updatedRegister;
          }
        }
      })

      .addCase(completeRegistration.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload;
      });
  },
});
/* =====================================================
   ACTIONS
===================================================== */

export const {
  setSelectedRegister,
  clearSelectedRegister,
  clearRegisterError,
  resetRegisterState,
} = registerSlice.actions;

/* =====================================================
   SELECTORS
===================================================== */

export const selectRegisters = (state) => state.register.registers;

export const selectRegisterPagination = (state) => state.register.pagination;

export const selectRegistrationStats = (state) =>
  state.register.registrationStats;

export const selectStudentRegistrations = (state) =>
  state.register.studentRegistrations;

export const selectClassGroupRegistrations = (state) =>
  state.register.classGroupRegistrations;

export const selectSelectedRegister = (state) =>
  state.register.selectedRegister;

export const selectRegisterLoading = (state) => state.register.loading;

export const selectRegisterActionLoading = (state) =>
  state.register.actionLoading;

export const selectRegisterError = (state) => state.register.error;

// Inscriptions dont les frais d'inscription ne sont pas payés
export const selectRegistersNoFeePaid = (state) =>
  state.register.registersNoFeePaid;

export const selectRegistrationStatsByYear = (state) =>
  state.register.registrationStatsByYear;

export const selectRegistrationStatsByYearLoading = (state) =>
  state.register.registrationStatsByYearLoading;

export const selectRegistrationStatsByYearError = (state) =>
  state.register.registrationStatsByYearError;

/* =====================================================
   REDUCER
===================================================== */

export default registerSlice.reducer;