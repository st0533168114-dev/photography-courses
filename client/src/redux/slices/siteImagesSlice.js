import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as siteImageApi from "../../api/siteImageApi";

// נטענות כל התמונות, של הבאנר ושל הגלריה, והקומפוננטות מסננות לפי section
export const getSiteImages = createAsyncThunk("siteImages/getSiteImages", async (_, thunkAPI) => {
  try {
    const response = await siteImageApi.getSiteImages();
    return response;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || "שליפת התמונות נכשלה");
  }
});

export const addSiteImage = createAsyncThunk(
  "siteImages/addSiteImage",
  async (siteImage, thunkAPI) => {
    try {
      const response = await siteImageApi.addSiteImage(siteImage);
      return response;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || "הוספת התמונה נכשלה");
    }
  }
);

export const updateSiteImage = createAsyncThunk(
  "siteImages/updateSiteImage",
  async ({ siteImageId, siteImageToUpdate }, thunkAPI) => {
    try {
      const response = await siteImageApi.updateSiteImage(siteImageId, siteImageToUpdate);
      return response;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || "עדכון התמונה נכשל");
    }
  }
);

export const deleteSiteImage = createAsyncThunk(
  "siteImages/deleteSiteImage",
  async (siteImageId, thunkAPI) => {
    try {
      await siteImageApi.deleteSiteImage(siteImageId);
      return siteImageId;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || "מחיקת התמונה נכשלה");
    }
  }
);

export const siteImagesSlice = createSlice({
  name: "siteImages",
  initialState: {
    siteImagesList: [],
    listStatus: "idle",
    isLoading: false,
    error: null,
  },
  reducers: {
    // ניקוי השגיאה הגלובלית - מוטציה שנכשלה משאירה שגיאה שאף שליפה לא תנקה
    clearSiteImagesError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getSiteImages.pending, (state) => {
        state.isLoading = true;
        state.listStatus = "loading";
        state.error = null;
      })
      .addCase(getSiteImages.fulfilled, (state, action) => {
        state.isLoading = false;
        state.listStatus = "succeeded";
        state.siteImagesList = action.payload;
      })
      .addCase(getSiteImages.rejected, (state, action) => {
        state.isLoading = false;
        state.listStatus = "failed";
        state.error = action.payload;
      })

      .addCase(addSiteImage.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(addSiteImage.fulfilled, (state, action) => {
        state.isLoading = false;
        state.siteImagesList.push(action.payload);
      })
      .addCase(addSiteImage.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      .addCase(updateSiteImage.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateSiteImage.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.siteImagesList.findIndex((img) => img._id === action.payload._id);
        if (index !== -1) {
          state.siteImagesList[index] = action.payload;
        }
      })
      .addCase(updateSiteImage.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      .addCase(deleteSiteImage.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteSiteImage.fulfilled, (state, action) => {
        state.isLoading = false;
        state.siteImagesList = state.siteImagesList.filter((img) => img._id !== action.payload);
      })
      .addCase(deleteSiteImage.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearSiteImagesError } = siteImagesSlice.actions;

export default siteImagesSlice.reducer;
