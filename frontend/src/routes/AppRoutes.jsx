import RootLayout from "../layouts/AppLayout";
import PublicRoute from "./PublicRoute";
import Home from "../pages/auth/home";
import Login from "../pages/auth/login";
import Register from "../pages/auth/register";
import Categories from "../pages/auth/categories";
import Products from "../pages/auth/products"; 
import ProductDetail from "../pages/auth/details"; 

const AppRoutes = [
  {
    element: <RootLayout />,
    children: [
      {
        path: "/",
        element: <Home />,
      },
      {
        path: "/categories",
        element: <Categories />,
      },
      {
        path: "/products",
        element: <Products />,
      },
      {
        path: "/product/:id",
        element: <ProductDetail />,
      },
    ],
  },

  {
    element: <PublicRoute />,
    children: [
      {
        path: "/login",
        element: <Login />,
      },
      {
        path: "/register",
        element: <Register />,
      },
    ],
  },
];

export default AppRoutes;
