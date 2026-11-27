
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import * as api from "../api";

/* ================================================= */
/* UTILITAIRE : GESTION DES ERREURS */
/* ================================================= */

const getErrorMessage = (error) =>
  error.response?.data?.message ||
  error.message ||
  "Une erreur serveur est survenue.";

/* ================================================= */
/* CREATION D'UNE SECTION */
/* ================================================= */

export const addNewSection = createAsyncThunk(
  "section/add",
  async (formData, { rejectWithValue }) => {
    try {
      const response = await api.addSection(formData);
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

/* ================================================= */
/* RECUPERATION DE TOUTES LES SECTIONS */
/* ================================================= */

export const getAllSection = createAsyncThunk(
  "section/all",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.getAllSections(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

/* ================================================= */
/* RECUPERATION DES DETAILS D'UNE SECTION */
/* ================================================= */

export const detailsSection = createAsyncThunk(
  "section/details",
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.getSectionById(id);
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

/* ================================================= */
/* MODIFICATION D'UNE SECTION */
/* ================================================= */

export const updateSection = createAsyncThunk(
  "section/update",
  async ({ id, formData }, { rejectWithValue }) => {
    try {
      const response = await api.updateSection(id, formData);
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

/* ================================================= */
/* DESACTIVATION D'UNE SECTION */
/* ================================================= */

export const disableSection = createAsyncThunk(
  "section/disable",
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.disableSection(id);
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

/* ================================================= */
/* REACTIVATION D'UNE SECTION */
/* ================================================= */

export const enableSection = createAsyncThunk(
  "section/enable",
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.enableSection(id);
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

/* ================================================= */
/* INITIAL STATE */
/* ================================================= */

const initialState = {
  sections: [],
  section: null,
  loading: false,
  actionLoading: false,
  error: null,
};

/* ================================================= */
/* SLICE */
/* ================================================= */

const sectionSlice = createSlice({
  name: "section",
  initialState,

  reducers: {
    clearSectionError: (state) => {
      state.error = null;
    },

    clearCurrentSection: (state) => {
      state.section = null;
    },
  },

  extraReducers: (builder) => {
    /* ================= CREATION ================= */

    builder
      .addCase(addNewSection.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(addNewSection.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.error = null;

        if (action.payload?.data) {
          state.sections.unshift(action.payload.data);
        }
      })
      .addCase(addNewSection.rejected, (state, action) => {
        state.actionLoading = false;
        state.error =
          action.payload || "Erreur lors de la création de la section.";
      });

    /* ================= LISTE ================= */

    builder
      .addCase(getAllSection.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAllSection.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.sections = action.payload?.data || [];
      })
      .addCase(getAllSection.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload || "Erreur lors de la récupération des sections.";
      });

    /* ================= DETAILS ================= */

    builder
      .addCase(detailsSection.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(detailsSection.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.error = null;
        state.section = action.payload?.data || null;
      })
      .addCase(detailsSection.rejected, (state, action) => {
        state.actionLoading = false;
        state.error =
          action.payload || "Erreur lors de la récupération de la section.";
      });

    /* ================= MODIFICATION ================= */

    builder
      .addCase(updateSection.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(updateSection.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.error = null;

        const updatedSection = action.payload?.data;

        if (updatedSection) {
          const index = state.sections.findIndex(
            (item) => item._id === updatedSection._id
          );

          if (index !== -1) {
            state.sections[index] = updatedSection;
          }

          if (state.section?._id === updatedSection._id) {
            state.section = updatedSection;
          }
        }
      })
      .addCase(updateSection.rejected, (state, action) => {
        state.actionLoading = false;
        state.error =
          action.payload || "Erreur lors de la modification de la section.";
      });

    /* ================= DESACTIVATION ================= */

    builder
      .addCase(disableSection.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(disableSection.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.error = null;

        const disabledSection = action.payload?.data;

        if (disabledSection) {
          const index = state.sections.findIndex(
            (item) => item._id === disabledSection._id
          );

          if (index !== -1) {
            state.sections[index] = disabledSection;
          }

          if (state.section?._id === disabledSection._id) {
            state.section = disabledSection;
          }
        }
      })
      .addCase(disableSection.rejected, (state, action) => {
        state.actionLoading = false;
        state.error =
          action.payload || "Erreur lors de la désactivation de la section.";
      });

    /* ================= REACTIVATION ================= */

    builder
      .addCase(enableSection.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(enableSection.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.error = null;

        const enabledSection = action.payload?.data;

        if (enabledSection) {
          const index = state.sections.findIndex(
            (item) => item._id === enabledSection._id
          );

          if (index !== -1) {
            state.sections[index] = enabledSection;
          }

          if (state.section?._id === enabledSection._id) {
            state.section = enabledSection;
          }
        }
      })
      .addCase(enableSection.rejected, (state, action) => {
        state.actionLoading = false;
        state.error =
          action.payload || "Erreur lors de la réactivation de la section.";
      });
  },
});

/* ================================================= */
/* EXPORTS */
/* ================================================= */

export const { clearSectionError, clearCurrentSection } =
  sectionSlice.actions;

export default sectionSlice.reducer;
