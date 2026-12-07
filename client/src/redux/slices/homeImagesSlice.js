import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as homeImageApi from "../../api/homeImageApi";

// נטענות כל התמונות, של הבאנר ושל הגלריה, והקומפוננטות מסננות לפי section
export const getHomeImages = createAsyncThunk("homeImages/getHomeImages", async (_, thunkAPI) => {
  try {
    const response = await homeImageApi.getHomeImages();
    return response;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || "שליפת התמונות נכשלה");
  }
});

export const addHomeImage = createAsyncThunk(
  "homeImages/addHomeImage",
  async (homeImage, thunkAPI) => {
    try {
      const response = await homeImageApi.addHomeImage(homeImage);
      return response;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || "הוספת התמונה נכשלה");
    }
  }
);

export const updateHomeImage = createAsyncThunk(
  "homeImages/updateHomeImage",
  async ({ homeImageId, homeImageToUpdate }, thunkAPI) => {
    try {
      const response = await homeImageApi.updateHomeImage(homeImageId, homeImageToUpdate);
      return response;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || "עדכון התמונה נכשל");
    }
  }
);

export const deleteHomeImage = createAsyncThunk(
  "homeImages/deleteHomeImage",
  async (homeImageId, thunkAPI) => {
    try {
      await homeImageApi.deleteHomeImage(homeImageId);
      return homeImageId;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || "מחיקת התמונה נכשלה");
    }
  }
);

export const homeImagesSlice = createSlice({
  name: "homeImages",
  initialState: {
    homeImagesList: [],
    listStatus: "idle",
    isLoading: false,
    error: null,
  },
  reducers: {
    // ניקוי השגיאה הגלובלית - מוטציה שנכשלה משאירה שגיאה שאף שליפה לא תנקה
    clearHomeImagesError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getHomeImages.pending, (state) => {
        state.isLoading = true;
        state.listStatus = "loading";
        state.error = null;
      })
      .addCase(getHomeImages.fulfilled, (state, action) => {
        state.isLoading = false;
        state.listStatus = "succeeded";
        state.homeImagesList = action.payload;
      })
      .addCase(getHomeImages.rejected, (state, action) => {
        state.isLoading = false;
        state.listStatus = "failed";
        state.error = action.payload;
      })

      .addCase(addHomeImage.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(addHomeImage.fulfilled, (state, action) => {
        state.isLoading = false;
        state.homeImagesList.push(action.payload);
      })
      .addCase(addHomeImage.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      .addCase(updateHomeImage.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateHomeImage.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.homeImagesList.findIndex((img) => img._id === action.payload._id);
        if (index !== -1) {
          state.homeImagesList[index] = action.payload;
        }
      })
      .addCase(updateHomeImage.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      .addCase(deleteHomeImage.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteHomeImage.fulfilled, (state, action) => {
        state.isLoading = false;
        state.homeImagesList = state.homeImagesList.filter((img) => img._id !== action.payload);
      })
      .addCase(deleteHomeImage.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearHomeImagesError } = homeImagesSlice.actions;

export default homeImagesSlice.reducer;
