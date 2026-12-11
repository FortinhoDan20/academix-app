
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

import {
  createSchoolAPI,
  getAllSchoolsAPI,
  getSchoolByIdAPI,
  updateSchoolAPI,
  activateSchoolAPI,
  disableSchoolAPI,
} from "../api";

// ==========================================
// GESTION DES ERREURS
// ==========================================

const getErrorMessage = (error) =>
  error.response?.data?.message ||
  error.message ||
  "Une erreur est survenue.";

// ==========================================
// OUTIL : IDENTIFIANT D'UN ÉTABLISSEMENT
// ==========================================

const getSchoolId = (school) => school?._id || school?.id;

// ==========================================
// ASYNC THUNKS
// ==========================================

// 1. CRÉER UN ÉTABLISSEMENT
export const createSchool = createAsyncThunk(
  "school/createSchool",
  async (data, { rejectWithValue }) => {
    try {
      const response = await createSchoolAPI(data);
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

// 2. RÉCUPÉRER TOUS LES ÉTABLISSEMENTS
export const fetchSchools = createAsyncThunk(
  "school/fetchSchools",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await getAllSchoolsAPI(params);

      return {
        schools: response.data.data || [],
        meta: response.data.meta || null,
        message: response.data.message || null,
      };
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

// 3. RÉCUPÉRER UN ÉTABLISSEMENT
export const fetchSchoolById = createAsyncThunk(
  "school/fetchSchoolById",
  async (id, { rejectWithValue }) => {
    try {
      const response = await getSchoolByIdAPI(id);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

// 4. MODIFIER UN ÉTABLISSEMENT
export const updateSchool = createAsyncThunk(
  "school/updateSchool",
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await updateSchoolAPI(id, data);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

// 5. ACTIVER UN ÉTABLISSEMENT
export const activateSchool = createAsyncThunk(
  "school/activateSchool",
  async (id, { rejectWithValue }) => {
    try {
      const response = await activateSchoolAPI(id);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

// 6. DÉSACTIVER UN ÉTABLISSEMENT
export const disableSchool = createAsyncThunk(
  "school/disableSchool",
  async (id, { rejectWithValue }) => {
    try {
      const response = await disableSchoolAPI(id);
      return response.data.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

// ==========================================
// ÉTAT INITIAL
// ==========================================

const initialState = {
  schools: [],
  selectedSchool: null,

  meta: {
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  },

  loading: false,
  creating: false,
  updating: false,
  changingStatus: false,
  fetchingDetails: false,

  error: null,
  successMessage: null,

  lastCreatedSchool: null,
};

// ==========================================
// SLICE
// ==========================================

const schoolSlice = createSlice({
  name: "school",
  initialState,

  reducers: {
    clearSchoolError: (state) => {
      state.error = null;
    },

    clearSchoolMessage: (state) => {
      state.successMessage = null;
    },

    clearSchoolMessages: (state) => {
      state.error = null;
      state.successMessage = null;
    },

    clearSelectedSchool: (state) => {
      state.selectedSchool = null;
    },

    clearLastCreatedSchool: (state) => {
      state.lastCreatedSchool = null;
    },
  },

  extraReducers: (builder) => {
    builder

      // ======================================
      // CREATE SCHOOL
      // ======================================

      .addCase(createSchool.pending, (state) => {
        state.creating = true;
        state.error = null;
        state.successMessage = null;
        state.lastCreatedSchool = null;
      })

      .addCase(createSchool.fulfilled, (state, action) => {
        state.creating = false;

        // Réponse complète du backend :
        // { success, message, data: { school, admin, promoter, activation } }

        const result = action.payload.data;

        state.lastCreatedSchool = result || null;

        if (result?.school) {
          const newSchoolId = getSchoolId(result.school);

          const exists = state.schools.some(
            (school) => getSchoolId(school) === newSchoolId
          );

          if (!exists) {
            state.schools.unshift(result.school);
            state.meta.total += 1;
          }
        }

        state.successMessage = action.payload.message;
      })

      .addCase(createSchool.rejected, (state, action) => {
        state.creating = false;
        state.error =
          action.payload || "Erreur lors de la création de l'établissement.";
      })

      // ======================================
      // FETCH ALL SCHOOLS
      // ======================================

      .addCase(fetchSchools.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(fetchSchools.fulfilled, (state, action) => {
        state.loading = false;

        state.schools = action.payload.schools || [];

        if (action.payload.meta) {
          state.meta = {
            ...state.meta,
            ...action.payload.meta,
          };
        }
      })

      .addCase(fetchSchools.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload || "Erreur lors du chargement des établissements.";
      })

      // ======================================
      // FETCH SCHOOL BY ID
      // ======================================

      .addCase(fetchSchoolById.pending, (state) => {
        state.fetchingDetails = true;
        state.error = null;
      })

      .addCase(fetchSchoolById.fulfilled, (state, action) => {
        state.fetchingDetails = false;
        state.selectedSchool = action.payload;
      })

      .addCase(fetchSchoolById.rejected, (state, action) => {
        state.fetchingDetails = false;
        state.error =
          action.payload || "Erreur lors du chargement de l'établissement.";
      })

      // ======================================
      // UPDATE SCHOOL
      // ======================================

      .addCase(updateSchool.pending, (state) => {
        state.updating = true;
        state.error = null;
        state.successMessage = null;
      })

      .addCase(updateSchool.fulfilled, (state, action) => {
        state.updating = false;

        const updatedSchool = action.payload;
        const updatedId = getSchoolId(updatedSchool);

        state.schools = state.schools.map((school) =>
          getSchoolId(school) === updatedId
            ? { ...school, ...updatedSchool }
            : school
        );

        if (
          state.selectedSchool &&
          getSchoolId(state.selectedSchool) === updatedId
        ) {
          state.selectedSchool = {
            ...state.selectedSchool,
            ...updatedSchool,
          };
        }

        state.successMessage = "Établissement modifié avec succès.";
      })

      .addCase(updateSchool.rejected, (state, action) => {
        state.updating = false;
        state.error =
          action.payload || "Erreur lors de la modification de l'établissement.";
      })

      // ======================================
      // ACTIVATE SCHOOL
      // ======================================

      .addCase(activateSchool.pending, (state) => {
        state.changingStatus = true;
        state.error = null;
        state.successMessage = null;
      })

      .addCase(activateSchool.fulfilled, (state, action) => {
        state.changingStatus = false;

        const activatedSchool = action.payload;
        const activatedId = getSchoolId(activatedSchool);

        state.schools = state.schools.map((school) =>
          getSchoolId(school) === activatedId
            ? { ...school, ...activatedSchool }
            : school
        );

        if (
          state.selectedSchool &&
          getSchoolId(state.selectedSchool) === activatedId
        ) {
          state.selectedSchool = {
            ...state.selectedSchool,
            ...activatedSchool,
          };
        }

        state.successMessage = "Établissement activé avec succès.";
      })

      .addCase(activateSchool.rejected, (state, action) => {
        state.changingStatus = false;
        state.error =
          action.payload || "Erreur lors de l'activation de l'établissement.";
      })

      // ======================================
      // DISABLE SCHOOL
      // ======================================

      .addCase(disableSchool.pending, (state) => {
        state.changingStatus = true;
        state.error = null;
        state.successMessage = null;
      })

      .addCase(disableSchool.fulfilled, (state, action) => {
        state.changingStatus = false;

        const disabledSchool = action.payload;
        const disabledId = getSchoolId(disabledSchool);

        state.schools = state.schools.map((school) =>
          getSchoolId(school) === disabledId
            ? { ...school, ...disabledSchool }
            : school
        );

        if (
          state.selectedSchool &&
          getSchoolId(state.selectedSchool) === disabledId
        ) {
          state.selectedSchool = {
            ...state.selectedSchool,
            ...disabledSchool,
          };
        }

        state.successMessage = "Établissement désactivé avec succès.";
      })

      .addCase(disableSchool.rejected, (state, action) => {
        state.changingStatus = false;
        state.error =
          action.payload || "Erreur lors de la désactivation de l'établissement.";
      });
  },
});

// ==========================================
// EXPORTS
// ==========================================

export const {
  clearSchoolError,
  clearSchoolMessage,
  clearSchoolMessages,
  clearSelectedSchool,
  clearLastCreatedSchool,
} = schoolSlice.actions;

export default schoolSlice.reducer;
