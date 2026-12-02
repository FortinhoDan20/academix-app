
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { uploadFileToCloudinary } from "../api";

export const uploadFile = createAsyncThunk(
  "upload/uploadFile",
  async ({ file, category, key }, { rejectWithValue, dispatch }) => {
    try {
      const response = await uploadFileToCloudinary(
        file,
        category,
        (progress) => {
          dispatch(
            uploadProgress({
              key,
              progress,
            }),
          );
        },
      );

      return {
        key,
        data: response.data.data,
      };
    } catch (error) {
      return rejectWithValue({
        key,
        message:
          error.response?.data?.message ||
          "Échec du téléversement du fichier.",
      });
    }
  },
);

const initialState = {
  uploads: {},
};

const uploadFileSlice = createSlice({
  name: "uploadFile",
  initialState,
  reducers: {
    uploadProgress: (state, action) => {
      const { key, progress } = action.payload;

      if (state.uploads[key]) {
        state.uploads[key].progress = progress;
      }
    },

    resetUpload: (state, action) => {
      const key = action.payload;

      if (key) {
        delete state.uploads[key];
      } else {
        state.uploads = {};
      }
    },
  },

  extraReducers: (builder) => {
    builder
      .addCase(uploadFile.pending, (state, action) => {
        const key = action.meta.arg.key;

        state.uploads[key] = {
          progress: 0,
          status: "uploading",
          error: null,
          data: null,
        };
      })

      .addCase(uploadFile.fulfilled, (state, action) => {
        const { key, data } = action.payload;

        state.uploads[key] = {
          progress: 100,
          status: "success",
          error: null,
          data,
        };
      })

      .addCase(uploadFile.rejected, (state, action) => {
        const key = action.meta.arg.key;

        state.uploads[key] = {
          progress: 0,
          status: "error",
          error:
            action.payload?.message ||
            "Échec du téléversement du fichier.",
          data: null,
        };
      });
  },
});

export const { uploadProgress, resetUpload } =
  uploadFileSlice.actions;

export default uploadFileSlice.reducer;
