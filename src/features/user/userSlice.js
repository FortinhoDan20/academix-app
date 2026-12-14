
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import * as api from "../api";

/* =====================================================
   HELPERS
===================================================== */

const getErrorMessage = (error) => {
  return (
    error.response?.data?.message ||
    error.response?.data?.error ||
    error.message ||
    "Une erreur est survenue. Veuillez réessayer."
  );
};

// Normalisation de l'identifiant utilisateur
const normalizeUser = (user) => {
  if (!user || typeof user !== "object") return user;

  return {
    ...user,
    _id: user._id || user.id,
  };
};

const getResponseData = (response) => response.data?.data;

const getUsersFromResponse = (response) => {
  const data = getResponseData(response);

  const users = Array.isArray(data)
    ? data
    : data?.users;

  return Array.isArray(users)
    ? users.map(normalizeUser)
    : [];
};

const getUserFromResponse = (response) => {
  return normalizeUser(getResponseData(response));
};

const updateUserInList = (users, updatedUser) => {
  if (!updatedUser?._id) return;

  const index = users.findIndex(
    (user) => String(user._id) === String(updatedUser._id)
  );

  if (index !== -1) {
    users[index] = {
      ...users[index],
      ...updatedUser,
    };
  }
};

/* =====================================================
   1. CREATE SCHOOL USER
   ADMIN
===================================================== */

export const createUser = createAsyncThunk(
  "user/create",
  async (userData, { rejectWithValue }) => {
    try {
      const response = await api.addUser(userData);
      const data = getResponseData(response);

      return {
        user: normalizeUser(data?.user),
        activation: data?.activation ?? null,
      };
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

/* =====================================================
   2. PROVISION SCHOOL USER
   SUPER_ADMIN
===================================================== */

export const provisionSchoolUser = createAsyncThunk(
  "user/provision-school-user",
  async (userData, { rejectWithValue }) => {
    try {
      const response = await api.provisionSchoolUser(userData);
      return getUserFromResponse(response);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

/* =====================================================
   3. GET ALL PLATFORM USERS
   SUPER_ADMIN
===================================================== */

export const allUser = createAsyncThunk(
  "user/all-user",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.getAllUsers();
      return getUsersFromResponse(response);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

/* =====================================================
   4. GET SCHOOL USERS
===================================================== */

export const schoolAllUsers = createAsyncThunk(
  "user/school-list",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.getSchoolUsers();
      return getUsersFromResponse(response);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

/* =====================================================
   5. GET USER DETAILS
===================================================== */

export const detailsUser = createAsyncThunk(
  "user/details-infos",
  async (userId, { rejectWithValue }) => {
    try {
      const response = await api.getUser(userId);
      return getUserFromResponse(response);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

/* =====================================================
   6. GET MY PROFILE
   PROFIL DE L'UTILISATEUR CONNECTÉ
===================================================== */

export const fetchMyProfile = createAsyncThunk(
  "user/my-profile",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.getMyProfile();
      return getUserFromResponse(response);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

/* =====================================================
   7. UPDATE USER
===================================================== */

export const updateUser = createAsyncThunk(
  "user/update",
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await api.updateUser(id, data);
      return getUserFromResponse(response);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

/* =====================================================
   8. TOGGLE USER STATUS
===================================================== */

export const toggleUserStatus = createAsyncThunk(
  "user/toggle-status",
  async (userId, { rejectWithValue }) => {
    try {
      const response = await api.toggleUserStatus(userId);
      return getUserFromResponse(response);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

/* =====================================================
   INITIAL STATE
===================================================== */

const initialState = {
  // Utilisateur consulté
  user: null,

  // Liste des utilisateurs
  users: [],

  // Utilisateur créé
  createdUser: null,

  // Profil de la personne connectée
  myProfile: null,

  // Loading states
  loading: false,
  creating: false,
  provisioning: false,
  loadingDetails: false,
  loadingMyProfile: false,
  updating: false,
  togglingStatus: false,

  // Errors
  error: null,
  createError: null,
  provisionError: null,
  detailsError: null,
  myProfileError: null,
  updateError: null,
  statusError: null,

  // Activation
  activation: null,
};

/* =====================================================
   USER SLICE
===================================================== */

const userSlice = createSlice({
  name: "user",
  initialState,

  reducers: {
    /* =============================================
       CLEAR ERRORS
    ============================================= */

    clearUserError: (state) => {
      state.error = null;
      state.createError = null;
      state.provisionError = null;
      state.detailsError = null;
      state.myProfileError = null;
      state.updateError = null;
      state.statusError = null;
    },

    /* =============================================
       CLEAR SELECTED USER
    ============================================= */

    clearSelectedUser: (state) => {
      state.user = null;
      state.detailsError = null;
    },

    /* =============================================
       CLEAR CREATED USER
    ============================================= */

    clearCreatedUser: (state) => {
      state.createdUser = null;
      state.createError = null;
      state.activation = null;
    },

    /* =============================================
       CLEAR MY PROFILE
    ============================================= */

    clearMyProfile: (state) => {
      state.myProfile = null;
      state.myProfileError = null;
      state.loadingMyProfile = false;
    },
  },

  extraReducers: (builder) => {
    builder

      /* =============================================
         CREATE SCHOOL USER
      ============================================= */

      .addCase(createUser.pending, (state) => {
        state.creating = true;
        state.createError = null;
      })

      .addCase(createUser.fulfilled, (state, action) => {
        state.creating = false;

        state.createdUser = action.payload.user;
        state.activation = action.payload.activation;

        const newUser = action.payload.user;

        if (newUser?._id) {
          const exists = state.users.some(
            (user) => String(user._id) === String(newUser._id)
          );

          if (!exists) {
            state.users.unshift(newUser);
          }
        }
      })

      .addCase(createUser.rejected, (state, action) => {
        state.creating = false;
        state.createError = action.payload;
      })

      /* =============================================
         PROVISION SCHOOL USER
      ============================================= */

      .addCase(provisionSchoolUser.pending, (state) => {
        state.provisioning = true;
        state.provisionError = null;
      })

      .addCase(provisionSchoolUser.fulfilled, (state, action) => {
        state.provisioning = false;

        if (action.payload?._id) {
          const exists = state.users.some(
            (user) =>
              String(user._id) === String(action.payload._id)
          );

          if (!exists) {
            state.users.unshift(action.payload);
          }
        }
      })

      .addCase(provisionSchoolUser.rejected, (state, action) => {
        state.provisioning = false;
        state.provisionError = action.payload;
      })

      /* =============================================
         ALL PLATFORM USERS
      ============================================= */

      .addCase(allUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(allUser.fulfilled, (state, action) => {
        state.loading = false;
        state.users = action.payload;
      })

      .addCase(allUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* =============================================
         SCHOOL USERS
      ============================================= */

      .addCase(schoolAllUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(schoolAllUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.users = action.payload;
      })

      .addCase(schoolAllUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* =============================================
         USER DETAILS
      ============================================= */

      .addCase(detailsUser.pending, (state) => {
        state.loadingDetails = true;
        state.detailsError = null;
      })

      .addCase(detailsUser.fulfilled, (state, action) => {
        state.loadingDetails = false;
        state.user = action.payload;
      })

      .addCase(detailsUser.rejected, (state, action) => {
        state.loadingDetails = false;
        state.detailsError = action.payload;
      })

      /* =============================================
         MY PROFILE
      ============================================= */

      .addCase(fetchMyProfile.pending, (state) => {
        state.loadingMyProfile = true;
        state.myProfileError = null;
      })

      .addCase(fetchMyProfile.fulfilled, (state, action) => {
        state.loadingMyProfile = false;
        state.myProfile = action.payload;
      })

      .addCase(fetchMyProfile.rejected, (state, action) => {
        state.loadingMyProfile = false;
        state.myProfileError = action.payload;
      })

      /* =============================================
         UPDATE USER
      ============================================= */

      .addCase(updateUser.pending, (state) => {
        state.updating = true;
        state.updateError = null;
      })

      .addCase(updateUser.fulfilled, (state, action) => {
        state.updating = false;

        updateUserInList(state.users, action.payload);

        if (
          state.user?._id &&
          String(state.user._id) === String(action.payload?._id)
        ) {
          state.user = {
            ...state.user,
            ...action.payload,
          };
        }
      })

      .addCase(updateUser.rejected, (state, action) => {
        state.updating = false;
        state.updateError = action.payload;
      })

      /* =============================================
         TOGGLE USER STATUS
      ============================================= */

      .addCase(toggleUserStatus.pending, (state) => {
        state.togglingStatus = true;
        state.statusError = null;
      })

      .addCase(toggleUserStatus.fulfilled, (state, action) => {
        state.togglingStatus = false;

        updateUserInList(state.users, action.payload);

        if (
          state.user?._id &&
          String(state.user._id) === String(action.payload?._id)
        ) {
          state.user = {
            ...state.user,
            ...action.payload,
          };
        }
      })

      .addCase(toggleUserStatus.rejected, (state, action) => {
        state.togglingStatus = false;
        state.statusError = action.payload;
      })

      /* =============================================
         LOGOUT
         RESET MY PROFILE
      ============================================= */

      .addCase("auth/setLogout", (state) => {
        state.myProfile = null;
        state.loadingMyProfile = false;
        state.myProfileError = null;
      });
  },
});

/* =====================================================
   EXPORTS
===================================================== */

export const {
  clearUserError,
  clearSelectedUser,
  clearCreatedUser,
  clearMyProfile,
} = userSlice.actions;

export default userSlice.reducer;
