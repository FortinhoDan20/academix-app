
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import * as api from "../api";

/* ================================================= */
/* UTILITAIRE : SYNCHRONISER LE PROFIL LOCAL */
/* ================================================= */

const syncStoredUser = (user) => {
  try {
    const storedProfile = localStorage.getItem("profile");

    if (!storedProfile || storedProfile === "undefined") return;

    const profile = JSON.parse(storedProfile);

    localStorage.setItem(
      "profile",
      JSON.stringify({
        ...profile,
        user,
      })
    );
  } catch (error) {
    console.error("Erreur de synchronisation du profil :", error);
  }
};

/* ================================================= */
/* LOGIN */
/* ================================================= */

export const signIn = createAsyncThunk(
  "auth/login",
  async ({ formValue, navigate, toast }, { rejectWithValue }) => {
    try {
      const response = await api.login(formValue);
      const data = response.data;

      toast?.success(data.message || "Connexion réussie");

      navigate("/");

      return data;
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Erreur serveur";

      toast?.error(message);

      return rejectWithValue(message);
    }
  }
);

/* ================================================= */
/* GET MY PROFILE */
/* ================================================= */

export const fetchMyProfile = createAsyncThunk(
  "auth/getMe",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.getMe();

      const profile = response.data?.data ?? response.data;

      syncStoredUser(profile);

      return profile;
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Impossible de récupérer le profil.";

      return rejectWithValue(message);
    }
  }
);

/* ================================================= */
/* CHANGE PASSWORD */
/* ================================================= */

export const changePassword = createAsyncThunk(
  "auth/changePassword",
  async ({ formValue, navigate, toast }, { rejectWithValue }) => {
    try {
      const response = await api.changePassword(formValue);
      const data = response.data;

      toast?.success(
        data.message || "Mot de passe modifié avec succès."
      );

      localStorage.removeItem("profile");

      navigate("/login", { replace: true });

      return data;
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Erreur lors du changement de mot de passe.";

      toast?.error(message);

      return rejectWithValue(message);
    }
  }
);

/* ================================================= */
/* LOGOUT */
/* ================================================= */

export const logoutUser = createAsyncThunk(
  "auth/logout",
  async (_, { rejectWithValue }) => {
    try {
      await api.logout();

      return true;
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Erreur lors de la déconnexion.";

      return rejectWithValue(message);
    }
  }
);

/* ================================================= */
/* UPDATE PREFERRED LANGUAGE */
/* ================================================= */

export const updateUserPreferredLanguage = createAsyncThunk(
  "auth/updatePreferredLanguage",
  async ({ preferredLanguage, toast }, { rejectWithValue }) => {
    try {
      const response = await api.updatePreferredLanguage({
        preferredLanguage,
      });

      const data = response.data?.data ?? response.data;

      toast?.success(
        response.data?.message || "Langue modifiée avec succès."
      );

      return {
        preferredLanguage:
          data.preferredLanguage || preferredLanguage,
      };
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Erreur lors de la modification de la langue.";

      toast?.error(message);

      return rejectWithValue(message);
    }
  }
);

/* ================================================= */
/* GET LOGIN HISTORY */
/* ================================================= */

export const fetchLoginHistory = createAsyncThunk(
  "auth/getLoginHistory",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.getLoginHistory(params);

      return response.data?.data ?? response.data;
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Impossible de récupérer l'historique des connexions.";

      return rejectWithValue(message);
    }
  }
);

/* ================================================= */
/* INITIAL STATE */
/* ================================================= */

const initialState = {
  user: null,

  loading: false,
  error: null,

  isAuthenticated: false,

  // Profil
  profileLoading: false,
  profileError: null,

  // Changement du mot de passe
  changingPassword: false,
  changePasswordError: null,

  // Déconnexion
  loggingOut: false,
  logoutError: null,

  // Langue préférée
  updatingLanguage: false,
  languageError: null,

  // Historique des connexions
  loginHistory: null,
  loginHistoryLoading: false,
  loginHistoryError: null,
};

/* ================================================= */
/* SLICE */
/* ================================================= */

const authSlice = createSlice({
  name: "auth",
  initialState,

  reducers: {
    /* ================= SET USER ================= */

    setUser: (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = true;
    },

    /* ================= LOCAL LOGOUT ================= */

    setLogout: (state) => {
      localStorage.removeItem("profile");

      state.user = null;
      state.error = null;
      state.profileError = null;
      state.changePasswordError = null;
      state.logoutError = null;
      state.languageError = null;
      state.loginHistory = null;
      state.loginHistoryError = null;

      state.isAuthenticated = false;

      state.loading = false;
      state.profileLoading = false;
      state.changingPassword = false;
      state.loggingOut = false;
      state.updatingLanguage = false;
      state.loginHistoryLoading = false;
    },

    /* ================= CLEAR PASSWORD ERROR ================= */

    clearChangePasswordError: (state) => {
      state.changePasswordError = null;
    },

    /* ================= CLEAR LOGOUT ERROR ================= */

    clearLogoutError: (state) => {
      state.logoutError = null;
    },

    /* ================= CLEAR PROFILE ERROR ================= */

    clearProfileError: (state) => {
      state.profileError = null;
    },

    /* ================= CLEAR LANGUAGE ERROR ================= */

    clearLanguageError: (state) => {
      state.languageError = null;
    },

    /* ================= CLEAR HISTORY ERROR ================= */

    clearLoginHistoryError: (state) => {
      state.loginHistoryError = null;
    },
  },

  extraReducers: (builder) => {
    builder

      /* ========================================== */
      /* LOGIN PENDING */
      /* ========================================== */

      .addCase(signIn.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      /* ========================================== */
      /* LOGIN FULFILLED */
      /* ========================================== */

      .addCase(signIn.fulfilled, (state, action) => {
        state.loading = false;

        state.user = action.payload.user;
        state.isAuthenticated = true;

        localStorage.setItem(
          "profile",
          JSON.stringify(action.payload)
        );

        state.error = null;
      })

      /* ========================================== */
      /* LOGIN REJECTED */
      /* ========================================== */

      .addCase(signIn.rejected, (state, action) => {
        state.loading = false;

        state.error =
          action.payload || "Erreur de connexion";
      })

      /* ========================================== */
      /* GET PROFILE PENDING */
      /* ========================================== */

      .addCase(fetchMyProfile.pending, (state) => {
        state.profileLoading = true;
        state.profileError = null;
      })

      /* ========================================== */
      /* GET PROFILE FULFILLED */
      /* ========================================== */

      .addCase(fetchMyProfile.fulfilled, (state, action) => {
        state.profileLoading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
        state.profileError = null;
      })

      /* ========================================== */
      /* GET PROFILE REJECTED */
      /* ========================================== */

      .addCase(fetchMyProfile.rejected, (state, action) => {
        state.profileLoading = false;

        state.profileError =
          action.payload || "Erreur de récupération du profil.";
      })

      /* ========================================== */
      /* CHANGE PASSWORD PENDING */
      /* ========================================== */

      .addCase(changePassword.pending, (state) => {
        state.changingPassword = true;
        state.changePasswordError = null;
      })

      /* ========================================== */
      /* CHANGE PASSWORD FULFILLED */
      /* ========================================== */

      .addCase(changePassword.fulfilled, (state) => {
        state.changingPassword = false;

        state.user = null;
        state.isAuthenticated = false;

        state.changePasswordError = null;
      })

      /* ========================================== */
      /* CHANGE PASSWORD REJECTED */
      /* ========================================== */

      .addCase(changePassword.rejected, (state, action) => {
        state.changingPassword = false;

        state.changePasswordError =
          action.payload ||
          "Erreur lors du changement de mot de passe.";
      })

      /* ========================================== */
      /* LOGOUT PENDING */
      /* ========================================== */

      .addCase(logoutUser.pending, (state) => {
        state.loggingOut = true;
        state.logoutError = null;
      })

      /* ========================================== */
      /* LOGOUT FULFILLED */
      /* ========================================== */

      .addCase(logoutUser.fulfilled, (state) => {
        localStorage.removeItem("profile");

        state.user = null;
        state.isAuthenticated = false;

        state.loading = false;
        state.profileLoading = false;
        state.changingPassword = false;
        state.loggingOut = false;
        state.updatingLanguage = false;

        state.error = null;
        state.profileError = null;
        state.changePasswordError = null;
        state.logoutError = null;
        state.languageError = null;
        state.loginHistory = null;
      })

      /* ========================================== */
      /* LOGOUT REJECTED */
      /* ========================================== */

      .addCase(logoutUser.rejected, (state, action) => {
        localStorage.removeItem("profile");

        state.user = null;
        state.isAuthenticated = false;

        state.loading = false;
        state.profileLoading = false;
        state.changingPassword = false;
        state.loggingOut = false;
        state.updatingLanguage = false;

        state.error = null;
        state.profileError = null;
        state.changePasswordError = null;

        state.logoutError =
          action.payload || "Erreur lors de la déconnexion.";
      })

      /* ========================================== */
      /* UPDATE LANGUAGE PENDING */
      /* ========================================== */

      .addCase(updateUserPreferredLanguage.pending, (state) => {
        state.updatingLanguage = true;
        state.languageError = null;
      })

      /* ========================================== */
      /* UPDATE LANGUAGE FULFILLED */
      /* ========================================== */

      .addCase(updateUserPreferredLanguage.fulfilled, (state, action) => {
        state.updatingLanguage = false;

        if (state.user) {
          state.user.preferredLanguage =
            action.payload.preferredLanguage;

          syncStoredUser(state.user);
        }

        state.languageError = null;
      })

      /* ========================================== */
      /* UPDATE LANGUAGE REJECTED */
      /* ========================================== */

      .addCase(updateUserPreferredLanguage.rejected, (state, action) => {
        state.updatingLanguage = false;

        state.languageError =
          action.payload || "Erreur lors de la modification de la langue.";
      })

      /* ========================================== */
      /* LOGIN HISTORY PENDING */
      /* ========================================== */

      .addCase(fetchLoginHistory.pending, (state) => {
        state.loginHistoryLoading = true;
        state.loginHistoryError = null;
      })

      /* ========================================== */
      /* LOGIN HISTORY FULFILLED */
      /* ========================================== */

      .addCase(fetchLoginHistory.fulfilled, (state, action) => {
        state.loginHistoryLoading = false;
        state.loginHistory = action.payload;
        state.loginHistoryError = null;
      })

      /* ========================================== */
      /* LOGIN HISTORY REJECTED */
      /* ========================================== */

      .addCase(fetchLoginHistory.rejected, (state, action) => {
        state.loginHistoryLoading = false;

        state.loginHistoryError =
          action.payload || "Erreur de récupération de l'historique.";
      });
  },
});

/* ================================================= */
/* EXPORT ACTIONS */
/* ================================================= */

export const {
  setUser,
  setLogout,
  clearChangePasswordError,
  clearLogoutError,
  clearProfileError,
  clearLanguageError,
  clearLoginHistoryError,
} = authSlice.actions;

/* ================================================= */
/* EXPORT REDUCER */
/* ================================================= */

export default authSlice.reducer;
