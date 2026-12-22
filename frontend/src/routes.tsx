import { createBrowserRouter } from "react-router"
import App from "./App"
import DashboardPage from "./pages/DashboardPage"

export const router = createBrowserRouter([
    {
      path: '/',
      element: <App />,
    },
    {
      path: '/dashboard',
      element: <DashboardPage />,
    }
  ])