import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { policyAPI } from '../../services/api';

export const fetchActivePolicy = createAsyncThunk(
  'policy/fetchActive',
  async (workerId, { rejectWithValue }) => {
    try {
      const response = await policyAPI.getActive(workerId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || 'Failed to fetch policy');
    }
  }
);

export const activatePolicy = createAsyncThunk(
  'policy/activate',
  async (workerId, { rejectWithValue }) => {
    try {
      const response = await policyAPI.activate(workerId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || 'Failed to activate policy');
    }
  }
);

const initialState = {
  activePolicy: null,
  policies: [],
  loading: false,
  error: null,
};

const policySlice = createSlice({
  name: 'policy',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchActivePolicy.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchActivePolicy.fulfilled, (state, action) => {
        state.loading = false;
        state.activePolicy = action.payload.data;
      })
      .addCase(fetchActivePolicy.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(activatePolicy.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(activatePolicy.fulfilled, (state, action) => {
        state.loading = false;
        state.activePolicy = action.payload.data;
      })
      .addCase(activatePolicy.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError } = policySlice.actions;
export default policySlice.reducer;