import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import * as api from "../api";

// =======================
// Ajouter un élève
// =======================

export const addNewStudent = createAsyncThunk(
  "student/add",
  async ({ finalData, navigate, toast }, { rejectWithValue }) => {
    try {
      const response = await api.addStudent(finalData);

      toast?.success(response.data.message);

      setTimeout(() => {
        navigate("/students");
      }, 1500);

      return response.data;
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Une erreur est survenue lors de l'admission.";

      toast?.error(message);

      return rejectWithValue(message);
    }
  },
);

// =======================
// Liste des élèves
// =======================

export const getAllStudents = createAsyncThunk(
  "student/all",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.getAllStudets();

      return response.data;
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Erreur lors du chargement des élèves.";

      return rejectWithValue(message);
    }
  },
);

// =======================
// Détails d'un élève
// =======================

export const detailsStudent = createAsyncThunk(
  "student/details",
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.getStudents(id);

      return response.data;
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Erreur lors du chargement du dossier élève.";

      return rejectWithValue(message);
    }
  },
);

export const updateStudentProfile = createAsyncThunk(
  "student/update",
  async ({ id, data, toast }, { rejectWithValue }) => {
    try {
      const response = await api.updateStudent(id, data);

      toast?.success(
        response.data.message || "Dossier de l'élève modifié avec succès.",
      );

      return response.data;
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Erreur lors de la modification du dossier.";

      toast?.error(message);

      return rejectWithValue(message);
    }
  },
);

// =======================
// Slice
// =======================

const studentSlice = createSlice({
  name: "student",

  initialState: {
    student: {},
    students: [],
    studentDetails: null,

    loading: false,
    studentsLoading: false,
    detailsLoading: false,

    error: null,
    detailsError: null,

    updateLoading: false,
    updateError: null,
  },

  reducers: {
    clearStudentDetails: (state) => {
      state.studentDetails = null;
      state.detailsError = null;
      state.detailsLoading = false;
    },
  },

  extraReducers: (builder) => {
    builder

      // Ajouter un élève
      .addCase(addNewStudent.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(addNewStudent.fulfilled, (state, action) => {
        state.loading = false;
        state.student = action.payload?.data?.student;
        state.error = null;
      })

      .addCase(addNewStudent.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Erreur lors de l'enregistrement.";
      })

      // Liste des élèves
      .addCase(getAllStudents.pending, (state) => {
        state.studentsLoading = true;
        state.error = null;
      })

      .addCase(getAllStudents.fulfilled, (state, action) => {
        state.studentsLoading = false;
        state.students = action.payload;
        state.error = null;
      })

      .addCase(getAllStudents.rejected, (state, action) => {
        state.studentsLoading = false;
        state.error = action.payload || "Erreur lors du chargement des élèves.";
      })

      // Détails d'un élève
      .addCase(detailsStudent.pending, (state) => {
        state.detailsLoading = true;
        state.detailsError = null;
        state.studentDetails = null;
      })

      .addCase(detailsStudent.fulfilled, (state, action) => {
        state.detailsLoading = false;
        state.studentDetails = action.payload;
        state.detailsError = null;
      })

      .addCase(detailsStudent.rejected, (state, action) => {
        state.detailsLoading = false;
        state.detailsError =
          action.payload || "Erreur lors du chargement du dossier.";
      })
      .addCase(updateStudentProfile.pending, (state) => {
        state.updateLoading = true;
        state.updateError = null;
      })

      .addCase(updateStudentProfile.fulfilled, (state, action) => {
        state.updateLoading = false;
        state.updateError = null;

        if (state.studentDetails?.data?.student) {
          state.studentDetails.data.student = action.payload.student;
        }
      })

      .addCase(updateStudentProfile.rejected, (state, action) => {
        state.updateLoading = false;
        state.updateError = action.payload || "Erreur lors de la modification.";
      });
  },
});

export const { clearStudentDetails } = studentSlice.actions;

export default studentSlice.reducer;
