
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
/* CREATION D'UN CYCLE */
/* ================================================= */

export const addNewCycle = createAsyncThunk(
  "cycle/add",
  async (formData, { rejectWithValue }) => {
    try {
      const response = await api.addCycle(formData);
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

/* ================================================= */
/* RECUPERATION DE TOUS LES CYCLES */
/* ================================================= */

export const getAllCycle = createAsyncThunk(
  "cycle/all",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.getAllCycle(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

/* ================================================= */
/* RECUPERATION DES DETAILS D'UN CYCLE */
/* ================================================= */

export const detailsCycle = createAsyncThunk(
  "cycle/details",
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.getCycleById(id);
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

/* ================================================= */
/* MODIFICATION D'UN CYCLE */
/* ================================================= */

export const updateCycle = createAsyncThunk(
  "cycle/update",
  async ({ id, formData }, { rejectWithValue }) => {
    try {
      const response = await api.updateCycle(id, formData);
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

/* ================================================= */
/* DESACTIVATION D'UN CYCLE */
/* ================================================= */

export const disableCycle = createAsyncThunk(
  "cycle/disable",
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.disableCycle(id);
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

/* ================================================= */
/* REACTIVATION D'UN CYCLE */
/* ================================================= */

export const enableCycle = createAsyncThunk(
  "cycle/enable",
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.enableCycle(id);
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

/* ================================================= */
/* SUPPRESSION D'UN CYCLE */
/* ================================================= */

export const deleteCycle = createAsyncThunk(
  "cycle/delete",
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.deleteCycle(id);
      return { id, response: response.data };
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

/* ================================================= */
/* INITIAL STATE */
/* ================================================= */

const initialState = {
  cycles: [],
  cycle: null,
  loading: false,
  actionLoading: false,
  error: null,
};

/* ================================================= */
/* SLICE */
/* ================================================= */

const cycleSlice = createSlice({
  name: "cycle",
  initialState,

  reducers: {
    clearCycleError: (state) => {
      state.error = null;
    },

    clearCurrentCycle: (state) => {
      state.cycle = null;
    },
  },

  extraReducers: (builder) => {
    /* ================= CREATION ================= */

    builder
      .addCase(addNewCycle.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(addNewCycle.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.error = null;

        if (action.payload?.data) {
          state.cycles.unshift(action.payload.data);
        }
      })
      .addCase(addNewCycle.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload || "Erreur lors de la création du cycle.";
      });

    /* ================= LISTE ================= */

    builder
      .addCase(getAllCycle.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAllCycle.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.cycles = action.payload?.data || [];
      })
      .addCase(getAllCycle.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload || "Erreur lors de la récupération des cycles.";
      });

    /* ================= DETAILS ================= */

    builder
      .addCase(detailsCycle.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(detailsCycle.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.error = null;
        state.cycle = action.payload?.data || null;
      })
      .addCase(detailsCycle.rejected, (state, action) => {
        state.actionLoading = false;
        state.error =
          action.payload || "Erreur lors de la récupération du cycle.";
      });

    /* ================= MODIFICATION ================= */

    builder
      .addCase(updateCycle.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(updateCycle.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.error = null;

        const updatedCycle = action.payload?.data;

        if (updatedCycle) {
          const index = state.cycles.findIndex(
            (item) => item._id === updatedCycle._id
          );

          if (index !== -1) {
            state.cycles[index] = updatedCycle;
          }

          if (state.cycle?._id === updatedCycle._id) {
            state.cycle = updatedCycle;
          }
        }
      })
      .addCase(updateCycle.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload || "Erreur lors de la modification du cycle.";
      });

    /* ================= DESACTIVATION ================= */

    builder
      .addCase(disableCycle.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(disableCycle.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.error = null;

        const disabledCycle = action.payload?.data;

        if (disabledCycle) {
          const index = state.cycles.findIndex(
            (item) => item._id === disabledCycle._id
          );

          if (index !== -1) {
            state.cycles[index] = disabledCycle;
          }

          if (state.cycle?._id === disabledCycle._id) {
            state.cycle = disabledCycle;
          }
        }
      })
      .addCase(disableCycle.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload || "Erreur lors de la désactivation du cycle.";
      });

    /* ================= REACTIVATION ================= */

    builder
      .addCase(enableCycle.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(enableCycle.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.error = null;

        const enabledCycle = action.payload?.data;

        if (enabledCycle) {
          const index = state.cycles.findIndex(
            (item) => item._id === enabledCycle._id
          );

          if (index !== -1) {
            state.cycles[index] = enabledCycle;
          }

          if (state.cycle?._id === enabledCycle._id) {
            state.cycle = enabledCycle;
          }
        }
      })
      .addCase(enableCycle.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload || "Erreur lors de la réactivation du cycle.";
      });

    /* ================= SUPPRESSION ================= */

    builder
      .addCase(deleteCycle.pending, (state) => {
        state.actionLoading = true;
        state.error = null;
      })
      .addCase(deleteCycle.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.error = null;

        state.cycles = state.cycles.filter(
          (item) => item._id !== action.payload.id
        );

        if (state.cycle?._id === action.payload.id) {
          state.cycle = null;
        }
      })
      .addCase(deleteCycle.rejected, (state, action) => {
        state.actionLoading = false;
        state.error = action.payload || "Erreur lors de la suppression du cycle.";
      });
  },
});

/* ================================================= */
/* EXPORTS */
/* ================================================= */

export const { clearCycleError, clearCurrentCycle } = cycleSlice.actions;

export default cycleSlice.reducer;
