
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import * as api from "../api";

/* ================================================= */
/* HELPERS */
/* ================================================= */

const getErrorMessage = (error) =>
  error.response?.data?.message ||
  error.message ||
  "Une erreur serveur est survenue.";

/* ================================================= */
/* CREATE REGISTRATION PAYMENT */
/* ================================================= */

export const newRegisterPaid = createAsyncThunk(
  "payment/register/add",
  async ({ FormData, navigate, toast }, { rejectWithValue }) => {
    try {
      const response = await api.addPayment(FormData);

      const payment = response?.data?.data;

      if (!payment?._id) {
        throw new Error(
          "Le paiement a été enregistré, mais son identifiant est absent."
        );
      }

      toast?.success(
        response.data.message ||
          "Paiement d'inscription enregistré avec succès."
      );

      navigate?.(`/receipt/${payment._id}`);

      return payment;
    } catch (error) {
      const message = getErrorMessage(error);
      toast?.error(message);

      return rejectWithValue(message);
    }
  }
);

/* ================================================= */
/* CREATE TUITION PAYMENT */
/* ================================================= */

export const newPaid = createAsyncThunk(
  "payment/tuition/add",
  async ({ FormData, navigate, toast }, { rejectWithValue }) => {
    try {
      const response = await api.addPayment(FormData);

      const payment = response?.data?.data;

      if (!payment?._id) {
        throw new Error(
          "Le paiement a été enregistré, mais son identifiant est absent."
        );
      }

      toast?.success(
        response.data.message ||
          "Paiement des frais scolaires enregistré avec succès."
      );

      navigate?.(`/receipt/${payment._id}`);

      return payment;
    } catch (error) {
      const message = getErrorMessage(error);
      toast?.error(message);

      return rejectWithValue(message);
    }
  }
);

/* ================================================= */
/* GET ALL PAYMENTS */
/* ================================================= */

export const getAllPayment = createAsyncThunk(
  "payment/all",
  async (filters = {}, { rejectWithValue }) => {
    try {
      const response = await api.allPayments(filters);
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

/* ================================================= */
/* GET ALL REGISTRATION PAYMENTS */
/* ================================================= */

export const getAllRegisterPaid = createAsyncThunk(
  "payment/register/all",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.allPayments({
        feeType: "REGISTRATION",
      });

      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

/* ================================================= */
/* GET CURRENT YEAR PAYMENTS */
/* ================================================= */

export const getAllCurrentPaid = createAsyncThunk(
  "payment/current/all",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.currentPayments();
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

/* ================================================= */
/* GET PAYMENT STATISTICS BY SCHOOL YEAR */
/* ================================================= */

export const getPaymentStatsByYear = createAsyncThunk(
  "payment/statsByYear",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.getPaymentStatsByYear(params);
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

/* ================================================= */
/* GET PAYMENT DETAILS / INTERNAL RECEIPT */
/* ================================================= */

export const getRegisterRecu = createAsyncThunk(
  "payment/details",
  async (paymentId, { rejectWithValue }) => {
    try {
      const response = await api.getPaymentById(paymentId);
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

/* ================================================= */
/* PUBLIC RECEIPT VERIFICATION */
/* ================================================= */

export const verifyPublicReceipt = createAsyncThunk(
  "payment/publicReceiptVerification",
  async (paymentId, { rejectWithValue }) => {
    try {
      const response = await api.verifyPublicReceipt(paymentId);
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

/* ================================================= */
/* GET REGISTRATION PAYMENT HISTORY */
/* ================================================= */

export const getStudentPaymentHistory = createAsyncThunk(
  "payment/register/history",
  async (registerId, { rejectWithValue }) => {
    try {
      const response = await api.getStudentPaymentHistory(registerId);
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
  registerPaid: null,
  tuitionPaid: null,

  // Paiements et reçus internes
  paymentDetails: null,

  // Vérification publique par QR code
  publicReceiptDetails: null,
  publicReceiptLoading: false,
  publicReceiptError: null,

  studentPaymentHistory: null,

  paymentList: [],
  registersList: [],
  currentPayments: [],

    // Statistiques comparatives des paiements par année scolaire
  paymentStatsByYear: [],
  paymentStatsByYearLoading: false,
  paymentStatsByYearError: null,

  loading: false,
  error: null,
};

/* ================================================= */
/* PAYMENT SLICE */
/* ================================================= */

const paymentSlice = createSlice({
  name: "payment",
  initialState,

  reducers: {
    clearPaymentError: (state) => {
      state.error = null;
    },

    clearPaymentDetails: (state) => {
      state.paymentDetails = null;
    },

    clearPublicReceipt: (state) => {
      state.publicReceiptDetails = null;
      state.publicReceiptLoading = false;
      state.publicReceiptError = null;
    },

    clearStudentPaymentHistory: (state) => {
      state.studentPaymentHistory = null;
    },
  },

  extraReducers: (builder) => {
    builder

      /* --------------------------------------------- */
      /* REGISTRATION PAYMENT */
      /* --------------------------------------------- */

      .addCase(newRegisterPaid.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(newRegisterPaid.fulfilled, (state, action) => {
        state.loading = false;
        state.registerPaid = action.payload;
        state.error = null;
      })

      .addCase(newRegisterPaid.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Erreur de paiement.";
      })

      /* --------------------------------------------- */
      /* TUITION PAYMENT */
      /* --------------------------------------------- */

      .addCase(newPaid.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(newPaid.fulfilled, (state, action) => {
        state.loading = false;
        state.tuitionPaid = action.payload;
        state.error = null;
      })

      .addCase(newPaid.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Erreur de paiement.";
      })

      /* --------------------------------------------- */
      /* ALL PAYMENTS */
      /* --------------------------------------------- */

      .addCase(getAllPayment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(getAllPayment.fulfilled, (state, action) => {
        state.loading = false;
        state.paymentList = action.payload?.data || [];
        state.error = null;
      })

      .addCase(getAllPayment.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload || "Impossible de charger les paiements.";
      })

      /* --------------------------------------------- */
      /* REGISTRATION PAYMENTS */
      /* --------------------------------------------- */

      .addCase(getAllRegisterPaid.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(getAllRegisterPaid.fulfilled, (state, action) => {
        state.loading = false;
        state.registersList = action.payload?.data || [];
        state.error = null;
      })

      .addCase(getAllRegisterPaid.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload ||
          "Impossible de charger les paiements d'inscription.";
      })

      /* --------------------------------------------- */
      /* CURRENT YEAR PAYMENTS */
      /* --------------------------------------------- */

      .addCase(getAllCurrentPaid.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(getAllCurrentPaid.fulfilled, (state, action) => {
        state.loading = false;
        state.currentPayments = action.payload?.data || [];
        state.error = null;
      })

      .addCase(getAllCurrentPaid.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload || "Impossible de charger les paiements courants.";
      })

            /* --------------------------------------------- */
      /* PAYMENT STATISTICS BY SCHOOL YEAR */
      /* --------------------------------------------- */

      .addCase(getPaymentStatsByYear.pending, (state) => {
        state.paymentStatsByYearLoading = true;
        state.paymentStatsByYearError = null;
      })

      .addCase(getPaymentStatsByYear.fulfilled, (state, action) => {
        state.paymentStatsByYearLoading = false;
        state.paymentStatsByYear = action.payload?.data || [];
        state.paymentStatsByYearError = null;
      })

      .addCase(getPaymentStatsByYear.rejected, (state, action) => {
        state.paymentStatsByYearLoading = false;
        state.paymentStatsByYearError =
          action.payload ||
          "Impossible de charger les statistiques comparatives des paiements.";
      })

      /* --------------------------------------------- */
      /* INTERNAL PAYMENT DETAILS / RECEIPT */
      /* --------------------------------------------- */

      .addCase(getRegisterRecu.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(getRegisterRecu.fulfilled, (state, action) => {
        state.loading = false;
        state.paymentDetails = action.payload?.data || null;
        state.error = null;
      })

      .addCase(getRegisterRecu.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload || "Impossible de récupérer le reçu.";
      })

      /* --------------------------------------------- */
      /* PUBLIC RECEIPT VERIFICATION */
      /* --------------------------------------------- */

      .addCase(verifyPublicReceipt.pending, (state) => {
        state.publicReceiptLoading = true;
        state.publicReceiptError = null;
        state.publicReceiptDetails = null;
      })

      .addCase(verifyPublicReceipt.fulfilled, (state, action) => {
        state.publicReceiptLoading = false;
        state.publicReceiptDetails = action.payload?.data || null;
        state.publicReceiptError = null;
      })

      .addCase(verifyPublicReceipt.rejected, (state, action) => {
        state.publicReceiptLoading = false;
        state.publicReceiptDetails = null;
        state.publicReceiptError =
          action.payload || "Impossible de vérifier ce reçu.";
      })

      /* --------------------------------------------- */
      /* STUDENT PAYMENT HISTORY */
      /* --------------------------------------------- */

      .addCase(getStudentPaymentHistory.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(getStudentPaymentHistory.fulfilled, (state, action) => {
        state.loading = false;
        state.studentPaymentHistory = action.payload?.data || null;
        state.error = null;
      })

      .addCase(getStudentPaymentHistory.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload || "Impossible de récupérer l'historique.";
      });
  },
});

/* ================================================= */
/* EXPORT ACTIONS */
/* ================================================= */

export const {
  clearPaymentError,
  clearPaymentDetails,
  clearPublicReceipt,
  clearStudentPaymentHistory,
} = paymentSlice.actions;

/* ================================================= */
/* SELECTORS */
/* ================================================= */

export const selectPaymentList = (state) =>
  state.payment.paymentList;

export const selectPaymentLoading = (state) =>
  state.payment.loading;

export const selectPaymentError = (state) =>
  state.payment.error;

export const selectRegistrationPayments = (state) =>
  state.payment.registersList;

export const selectCurrentPayments = (state) =>
  state.payment.currentPayments;

export const selectPaymentDetails = (state) =>
  state.payment.paymentDetails;

export const selectPublicReceiptDetails = (state) =>
  state.payment.publicReceiptDetails;

export const selectPublicReceiptLoading = (state) =>
  state.payment.publicReceiptLoading;

export const selectPublicReceiptError = (state) =>
  state.payment.publicReceiptError;

export const selectStudentPaymentHistory = (state) =>
  state.payment.studentPaymentHistory;

export const selectPaymentStatsByYear = (state) =>
  state.payment.paymentStatsByYear;

export const selectPaymentStatsByYearLoading = (state) =>
  state.payment.paymentStatsByYearLoading;

export const selectPaymentStatsByYearError = (state) =>
  state.payment.paymentStatsByYearError;

/* ================================================= */
/* EXPORT REDUCER */
/* ================================================= */

export default paymentSlice.reducer;
