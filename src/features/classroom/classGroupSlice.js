
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import * as api from "../api";

// =================================================
// ADD CLASS GROUP
// =================================================

export const addNewClassGroup = createAsyncThunk(
  "classGroup/add",
  async ({ finalData, toast }, { rejectWithValue }) => {
    try {
      const response = await api.addNewClassGroup(finalData);

      toast.success(response.data.message);

      return response.data;
    } catch (error) {
      const message =
        error.response?.data?.message || error.message || "Erreur serveur";

      toast.error(message);

      return rejectWithValue(message);
    }
  },
);

// =================================================
// GET ALL CLASS GROUPS
// =================================================

export const getAllClassGroups = createAsyncThunk(
  "classGroup/all",
  async (filters = {}, { rejectWithValue }) => {
    try {
      const response = await api.getAllClassGroups(filters);

      return response.data;
    } catch (error) {
      const message =
        error.response?.data?.message || error.message || "Erreur serveur";

      return rejectWithValue(message);
    }
  },
);

// =================================================
// UPDATE CLASS GROUP
// =================================================

export const editClassGroup = createAsyncThunk(
  "classGroup/update",
  async ({ id, finalData, toast }, { rejectWithValue }) => {
    try {
      const response = await api.updateClassGroup(id, finalData);

      toast.success(response.data.message);

      return response.data;
    } catch (error) {
      const message =
        error.response?.data?.message || error.message || "Erreur serveur";

      toast.error(message);

      return rejectWithValue(message);
    }
  },
);

// =================================================
// DISABLE CLASS GROUP
// =================================================

export const deactivateClassGroup = createAsyncThunk(
  "classGroup/disable",
  async ({ id, toast }, { rejectWithValue }) => {
    try {
      const response = await api.disableClassGroup(id);

      toast.success(response.data.message);

      return response.data;
    } catch (error) {
      const message =
        error.response?.data?.message || error.message || "Erreur serveur";

      toast.error(message);

      return rejectWithValue(message);
    }
  },
);

// =================================================
// ENABLE CLASS GROUP
// =================================================

export const reactivateClassGroup = createAsyncThunk(
  "classGroup/enable",
  async ({ id, toast }, { rejectWithValue }) => {
    try {
      const response = await api.enableClassGroup(id);

      toast.success(response.data.message);

      return response.data;
    } catch (error) {
      const message =
        error.response?.data?.message || error.message || "Erreur serveur";

      toast.error(message);

      return rejectWithValue(message);
    }
  },
);

// =================================================
// INITIAL STATE
// =================================================

const initialState = {
  classGroup: {},
  classGroups: [],
  loading: false,
  error: null,
};

// =================================================
// SLICE
// =================================================

const classGroupSlice = createSlice({
  name: "classGroup",

  initialState,

  extraReducers: (builder) => {
    builder

      // =================================================
      // ADD
      // =================================================

      .addCase(addNewClassGroup.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(addNewClassGroup.fulfilled, (state, action) => {
        state.loading = false;
        state.classGroup = action.payload.data;
        state.error = null;

        if (action.payload.data) {
          state.classGroups.unshift(action.payload.data);
        }
      })

      .addCase(addNewClassGroup.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Erreur de connexion";
      })

      // =================================================
      // GET ALL
      // =================================================

      .addCase(getAllClassGroups.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(getAllClassGroups.fulfilled, (state, action) => {
        state.loading = false;
        state.classGroups = action.payload.data || [];
        state.error = null;
      })

      .addCase(getAllClassGroups.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Erreur de connexion";
      })

      // =================================================
      // UPDATE
      // =================================================

      .addCase(editClassGroup.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(editClassGroup.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;

        const updatedClassGroup = action.payload.data;

        const index = state.classGroups.findIndex(
          (item) => item._id === updatedClassGroup._id,
        );

        if (index !== -1) {
          state.classGroups[index] = updatedClassGroup;
        }

        state.classGroup = updatedClassGroup;
      })

      .addCase(editClassGroup.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Erreur de modification";
      })

      // =================================================
      // DISABLE
      // =================================================

      .addCase(deactivateClassGroup.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(deactivateClassGroup.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;

        const updatedClassGroup = action.payload.data;

        const index = state.classGroups.findIndex(
          (item) => item._id === updatedClassGroup._id,
        );

        if (index !== -1) {
          state.classGroups[index] = updatedClassGroup;
        }

        state.classGroup = updatedClassGroup;
      })

      .addCase(deactivateClassGroup.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Erreur de désactivation";
      })

      // =================================================
      // ENABLE
      // =================================================

      .addCase(reactivateClassGroup.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(reactivateClassGroup.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;

        const updatedClassGroup = action.payload.data;

        const index = state.classGroups.findIndex(
          (item) => item._id === updatedClassGroup._id,
        );

        if (index !== -1) {
          state.classGroups[index] = updatedClassGroup;
        }

        state.classGroup = updatedClassGroup;
      })

      .addCase(reactivateClassGroup.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Erreur de réactivation";
      });
  },
});

export default classGroupSlice.reducer;
