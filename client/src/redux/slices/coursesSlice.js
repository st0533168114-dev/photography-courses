import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as coursesApi from "../../api/coursesApi";
import { loginUser, logoutUser } from "./authSlice";


export const getCourses = createAsyncThunk("courses/getCourses", async (_, thunkAPI) => {
  try {
    const response = await coursesApi.getCourses();
    return response;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || "שליפת הקורסים נכשלה");
  }
});
// כמעט ולא בשימוש - הקומפוננטות מסננות קורס בודד מתוך הרשימה שבסטייט ולא מביאות אותו בנפרד מהשרת
export const getCourseById = createAsyncThunk(
  "courses/getCourseById",
  async (courseId, thunkAPI) => {
    try {
      const response = await coursesApi.getCourseById(courseId);
      return response;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || "שליפת הקורס נכשלה");
    }
  }
);

export const addCourse = createAsyncThunk("courses/addCourse", async (course, thunkAPI) => {
  try {
    const response = await coursesApi.addCourse(course);
    return response;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || "הוספת הקורס נכשלה");
  }
});

export const updateCourse = createAsyncThunk(
  "courses/updateCourse",
  async ({ courseId, course }, thunkAPI) => {
    try {
      const response = await coursesApi.updateCourse(courseId, course);
      return response;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || "עדכון הקורס נכשל");
    }
  }
);

export const changeCourseStatus = createAsyncThunk(
  "courses/changeCourseStatus",
  async ({ courseId, action }, thunkAPI) => {
    try {
      const response = await coursesApi.changeCourseStatus(courseId, action);
      return response;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || "שינוי סטטוס הקורס נכשל");
    }
  }
);

export const setCoursesSale = createAsyncThunk(
  "courses/setCoursesSale",
  async (sale, thunkAPI) => {
    try {
      const response = await coursesApi.setCoursesSale(sale);
      return response;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || "שמירת המבצע נכשלה");
    }
  }
);

export const removeCoursesSale = createAsyncThunk(
  "courses/removeCoursesSale",
  async (courseIds, thunkAPI) => {
    try {
      const response = await coursesApi.removeCoursesSale(courseIds);
      return response;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || "ביטול המבצע נכשל");
    }
  }
);

export const deleteCourse = createAsyncThunk("courses/deleteCourse", async (courseId, thunkAPI) => {
  try {
    await coursesApi.deleteCourse(courseId);
    return courseId;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || "מחיקת הקורס נכשלה");
  }
});


export const coursesSlice = createSlice({
  name: "courses",
  initialState: {
    coursesList: [],
    listStatus: "idle",
    isLoading: false,
    error: null,
  },
  reducers: {
    // ניקוי השגיאה הגלובלית - מוטציה שנכשלה משאירה שגיאה שאף שליפה לא תנקה
    clearCoursesError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getCourses.pending, (state) => {
        state.isLoading = true;
        state.listStatus = "loading";
        state.error = null;
      })
      .addCase(getCourses.fulfilled, (state, action) => {
        state.isLoading = false;
        state.listStatus = "succeeded";
        state.coursesList = action.payload;
      })
      .addCase(getCourses.rejected, (state, action) => {
        state.isLoading = false;
        state.listStatus = "failed";
        state.error = action.payload;
      })

      // מנהלת מקבלת מהשרת גם טיוטות, ולכן כשהמשתמש מתחלף הרשימה נשלפת מחדש
      .addCase(loginUser.fulfilled, (state) => {
        state.listStatus = "idle";
      })
      .addCase(logoutUser, (state) => {
        state.listStatus = "idle";
        state.coursesList = [];
      })

      .addCase(getCourseById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getCourseById.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(getCourseById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      .addCase(addCourse.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(addCourse.fulfilled, (state, action) => {
        state.isLoading = false;
        state.coursesList.push(action.payload);
      })
      .addCase(addCourse.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      .addCase(updateCourse.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateCourse.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.coursesList.findIndex((c) => c._id === action.payload._id);
        if (index !== -1) {
          state.coursesList[index] = action.payload;
        }
      })
      .addCase(updateCourse.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      .addCase(changeCourseStatus.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(changeCourseStatus.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.coursesList.findIndex((c) => c._id === action.payload._id);
        if (index !== -1) {
          state.coursesList[index] = action.payload;
        }
      })
      .addCase(changeCourseStatus.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      .addCase(setCoursesSale.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(setCoursesSale.fulfilled, (state, action) => {
        state.isLoading = false;
        // השרת מחזיר את כל הקורסים שעודכנו
        action.payload.forEach((updatedCourse) => {
          const index = state.coursesList.findIndex((c) => c._id === updatedCourse._id);
          if (index !== -1) {
            state.coursesList[index] = updatedCourse;
          }
        });
      })
      .addCase(setCoursesSale.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      .addCase(removeCoursesSale.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(removeCoursesSale.fulfilled, (state, action) => {
        state.isLoading = false;
        action.payload.forEach((updatedCourse) => {
          const index = state.coursesList.findIndex((c) => c._id === updatedCourse._id);
          if (index !== -1) {
            state.coursesList[index] = updatedCourse;
          }
        });
      })
      .addCase(removeCoursesSale.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })

      .addCase(deleteCourse.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteCourse.fulfilled, (state, action) => {
        state.isLoading = false;
        state.coursesList = state.coursesList.filter((c) => c._id !== action.payload);
      })
      .addCase(deleteCourse.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { clearCoursesError } = coursesSlice.actions;

export default coursesSlice.reducer;
