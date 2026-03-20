import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { claimAPI } from '../../services/api';

export const fetchWorkerClaims = createAsyncThunk(
  'claim/fetchWorkerClaims',
  async (workerId, { rejectWithValue }) => {
    try {
      const response = await claimAPI.getWorkerClaims(workerId);
      return response.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || 'Failed to fetch claims');
    }
  }
);

const initialState = {
  claims: [],
  loading: false,
  error: null,
};

const claimSlice = createSlice({
  name: 'claim',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWorkerClaims.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchWorkerClaims.fulfilled, (state, action) => {
        state.loading = false;
        state.claims = action.payload.data;
      })
      .addCase(fetchWorkerClaims.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError } = claimSlice.actions;
export default claimSlice.reducer;