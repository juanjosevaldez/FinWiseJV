import { lazy } from 'react';

// Recharts lives in its own chunk and loads only when a chart is on screen.
export const IncomeExpenseChart = lazy(() => import('./charts').then((m) => ({ default: m.IncomeExpenseChart })));
export const TwoLineChart = lazy(() => import('./charts').then((m) => ({ default: m.TwoLineChart })));
export const GrowthChart = lazy(() => import('./charts').then((m) => ({ default: m.GrowthChart })));
