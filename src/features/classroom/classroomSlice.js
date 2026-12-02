import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import * as api from "../api";

export const addNewClassroom = createAsyncThunk(
  "classroom/add",
  async ({ finalData, toast }, { rejectWithValue }) => {
    try {
      const response = await api.addNewClassroom(finalData);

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

export const getAllClassrooms = createAsyncThunk(
  "classroom/all",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.getAllClassrooms();

      return response.data;
    } catch (error) {
      const message =
        error.response?.data?.message || error.message || "Erreur serveur";

      return rejectWithValue(message);
    }
  },
);
// =================================================
// UPDATE CLASSROOM
// =================================================

export const editClassroom = createAsyncThunk(
  "classroom/update",
  async ({ id, finalData, toast }, { rejectWithValue }) => {
    try {
      const response = await api.updateClassroom(id, finalData);

      toast.success(response.data.message);

      return response.data;
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Erreur serveur";

      toast.error(message);

      return rejectWithValue(message);
    }
  }
);

// =================================================
// DISABLE CLASSROOM
// =================================================

export const deactivateClassroom = createAsyncThunk(
  "classroom/disable",
  async ({ id, toast }, { rejectWithValue }) => {
    try {
      const response = await api.disableClassroom(id);

      toast.success(response.data.message);

      return response.data;
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Erreur serveur";

      toast.error(message);

      return rejectWithValue(message);
    }
  }
);

// =================================================
// ENABLE CLASSROOM
// =================================================

export const reactivateClassroom = createAsyncThunk(
  "classroom/enable",
  async ({ id, toast }, { rejectWithValue }) => {
    try {
      const response = await api.enableClassroom(id);

      toast.success(response.data.message);

      return response.data;
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Erreur serveur";

      toast.error(message);

      return rejectWithValue(message);
    }
  }
);

const classroomSlice = createSlice({
  name: "classroom",

  initialState: {
    classroom: {},

    classrooms: [],

    loading: false,

    error: null,
  },
  extraReducers: (builder) => {
    builder
      .addCase(addNewClassroom.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(addNewClassroom.fulfilled, (state, action) => {
        state.loading = false;
        state.classroom = action.payload;
        state.error = null;
      })
      .addCase(addNewClassroom.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Erreur de connexion";
      })

      .addCase(getAllClassrooms.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(getAllClassrooms.fulfilled, (state, action) => {
        state.loading = false;
        state.classrooms = action.payload.data;
        state.error = null;
      })
      .addCase(getAllClassrooms.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Erreur de connexion";
      })
      // =================================================
      // UPDATE CLASSROOM
      // =================================================

      .addCase(editClassroom.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(editClassroom.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;

        const updatedClassroom = action.payload.data;

        const index = state.classrooms.findIndex(
          (c) => c._id === updatedClassroom._id,
        );

        if (index !== -1) {
          state.classrooms[index] = updatedClassroom;
        }

        state.classroom = updatedClassroom;
      })

      .addCase(editClassroom.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Erreur de modification";
      })

      // =================================================
      // DISABLE CLASSROOM
      // =================================================

      .addCase(deactivateClassroom.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(deactivateClassroom.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;

        const updatedClassroom = action.payload.data;

        const index = state.classrooms.findIndex(
          (c) => c._id === updatedClassroom._id,
        );

        if (index !== -1) {
          state.classrooms[index] = updatedClassroom;
        }

        state.classroom = updatedClassroom;
      })

      .addCase(deactivateClassroom.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Erreur de désactivation";
      })

      // =================================================
      // ENABLE CLASSROOM
      // =================================================

      .addCase(reactivateClassroom.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(reactivateClassroom.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;

        const updatedClassroom = action.payload.data;

        const index = state.classrooms.findIndex(
          (c) => c._id === updatedClassroom._id,
        );

        if (index !== -1) {
          state.classrooms[index] = updatedClassroom;
        }

        state.classroom = updatedClassroom;
      })

      .addCase(reactivateClassroom.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Erreur de réactivation";
      });
  },
});

export default classroomSlice.reducer;
