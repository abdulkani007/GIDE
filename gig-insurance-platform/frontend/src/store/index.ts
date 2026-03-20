import { configureStore } from '@reduxjs/toolkit';
import workerSlice from './slices/workerSlice';
import policySlice from './slices/policySlice';
import claimSlice from './slices/claimSlice';
import uiSlice from './slices/uiSlice';

export const store = configureStore({
  reducer: {
    worker: workerSlice,
    policy: policySlice,
    claim: claimSlice,
    ui: uiSlice,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }),
  devTools: process.env.NODE_ENV !== 'production',
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;