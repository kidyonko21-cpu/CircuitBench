import { createBrowserRouter } from 'react-router-dom'
import AppLayout from '../components/layout/AppLayout'
import {
  DashboardPage,
  CalculatorPage,
  ComponentsPage,
  NotebookPage,
  BillOfMaterialsPage,
  NotFoundPage,
} from './pages'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      {
        index: true,
        element: <DashboardPage />,
      },
      {
        path: 'calculators',
        element: <CalculatorPage />,
      },
      {
        path: 'components',
        element: <ComponentsPage />,
      },
      {
        path: 'notebook',
        element: <NotebookPage />,
      },
      {
        path: 'materials',
        element: <BillOfMaterialsPage />,
      },
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
])