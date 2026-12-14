
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import * as api from "../api";

// ==========================================
// AJOUTER UNE GRILLE TARIFAIRE
// ==========================================

export const addNewFees = createAsyncThunk(
  "fees/add",
  async ({ finalData, navigate, toast }, { rejectWithValue }) => {
    try {
      const response = await api.addNewFees(finalData);

      toast.success(response.data.message);

      navigate("/fees-list");

      return response.data.data;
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

// ==========================================
// RECUPERER TOUTES LES GRILLES TARIFAIRES
// ==========================================

export const getAllFees = createAsyncThunk(
  "fees/all",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.getAllFees(params);

      return response.data.data;
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Erreur lors de la récupération des frais.";

      return rejectWithValue(message);
    }
  }
);

// ==========================================
// SLICE
// ==========================================

const feesSlice = createSlice({
  name: "fees",

  initialState: {
    fees: null,
    allFees: [],
    loading: false,
    error: null,
  },

  reducers: {
    clearFeesError: (state) => {
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder

      // AJOUT
      .addCase(addNewFees.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(addNewFees.fulfilled, (state, action) => {
        state.loading = false;
        state.fees = action.payload;
        state.allFees.unshift(action.payload);
        state.error = null;
      })

      .addCase(addNewFees.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Erreur de connexion";
      })

      // LISTE
      .addCase(getAllFees.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(getAllFees.fulfilled, (state, action) => {
        state.loading = false;
        state.allFees = action.payload || [];
        state.error = null;
      })

      .addCase(getAllFees.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Erreur de connexion";
      });
  },
});

export const { clearFeesError } = feesSlice.actions;

export default feesSlice.reducer;
