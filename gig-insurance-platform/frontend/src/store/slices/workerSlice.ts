import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { workerAPI } from '../../services/api';

// Async thunks
export const registerWorker = createAsyncThunk(
  'worker/register',
  async (workerData, { rejectWithValue }) => {
    try {
      const response = await workerAPI.register(workerData);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || 'Registration failed');
    }
  }
);

export const fetchWorkerProfile = createAsyncThunk(
  'worker/fetchProfile',
  async (workerId, { rejectWithValue }) => {
    try {
      const response = await workerAPI.getProfile(workerId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || 'Failed to fetch profile');
    }
  }
);

const initialState = {
  currentWorker: null,
  workers: [],
  loading: false,
  error: null,
  registrationSuccess: false,
};

const workerSlice = createSlice({
  name: 'worker',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearRegistrationSuccess: (state) => {
      state.registrationSuccess = false;
    },
    setCurrentWorker: (state, action) => {
      state.currentWorker = action.payload;
    },
    logout: (state) => {
      state.currentWorker = null;
      localStorage.removeItem('workerId');
    },
  },
  extraReducers: (builder) => {
    builder
      // Register worker
      .addCase(registerWorker.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerWorker.fulfilled, (state, action) => {
        state.loading = false;
        state.registrationSuccess = true;
        state.currentWorker = action.payload.data.worker;
        localStorage.setItem('workerId', action.payload.data.worker.id);
      })
      .addCase(registerWorker.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch worker profile
      .addCase(fetchWorkerProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchWorkerProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.currentWorker = action.payload.data.worker;
      })
      .addCase(fetchWorkerProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, clearRegistrationSuccess, setCurrentWorker, logout } = workerSlice.actions;
export default workerSlice.reducer;