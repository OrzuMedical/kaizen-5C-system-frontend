import {
  createBrowserRouter,
  Navigate,
  RouterProvider,
} from "react-router-dom";
import { APP_PATHS } from "@/shared/constants/app-paths";
import { LoginPage } from "@/pages/login";
import { ProtectLayout } from "@/pages/protect-layout/ui/protect-layout";
import { HomePage } from "@/pages/home";
import { ResultsPage } from "@/pages/results";
import { SettingsPage } from "@/pages/settings";
import { MyTestsPage } from "@/pages/my-tests";
import { UsersPage } from "@/pages/users";
import { UserPage } from "@/pages/user";
import { TestRunnerPage } from "@/pages/test-runner/ui/page";
import { SolutionsPage } from "@/pages/solution"; // Убедитесь, что путь верный
import { EditTestPage } from "@/pages/edit-test";

const router = createBrowserRouter([
  {
    element: <ProtectLayout />,
    path: APP_PATHS.HOME,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: APP_PATHS.RESULTS,
        element: <ResultsPage />,
      },
      {
        path: APP_PATHS.SETTINGS,
        element: <SettingsPage />,
      },
      {
        path: APP_PATHS.MY_TESTS,
        element: <MyTestsPage />,
      },
      {
        path: APP_PATHS.USER,
        element: <UserPage />,
      },
      {
        path: APP_PATHS.USERS,
        element: <UsersPage />,
      },
      {
        path: APP_PATHS.SOLUTION_TEST,
        element: <SolutionsPage />,
      },
      {
        path: APP_PATHS.RUN_TEST,
        element: <TestRunnerPage />,
      },
      {
        path: APP_PATHS.EDIT_TEST,
        element: <EditTestPage />,
      },
    ],
  },
  {
    element: <LoginPage />,
    path: APP_PATHS.LOGIN,
  },
  {
    path: "*",
    element: <Navigate to={APP_PATHS.HOME} />,
  },
]);

export const ReactRouterProvider = () => {
  return <RouterProvider router={router} />;
};
