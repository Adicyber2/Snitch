import { createBrowserRouter } from "react-router";
import Register from "../feature/auth/pages/Register";
import Login from "../feature/auth/pages/Login";
import CreateProduct from "../feature/products/pages/CreateProduct";
import Dashboard from "../feature/products/pages/Dashboard";
import Protected from "../feature/auth/components/Protected";
import Home from "../feature/products/pages/Home";
import ProductDetail from "../feature/products/pages/ProductDetail";
import SellerProductDetails from "../feature/products/pages/SellerProductDetails";

export const routes = createBrowserRouter([
    {
        path: "/",
        element:<Home/>,
    },
    {
        path: "/register",
        element: <Register />,
    },
    {
        path: "/login",
        element: <Login />,
    },
    {
        path:"/product/:productId",
        element:<ProductDetail/>
    },
    {
        path: "/seller",
        children:[
            {
                path:"/seller/dashboard",
                element:<Protected role="seller">
                    <Dashboard/>
                    </Protected>
            },
            {
                path:"/seller/create-product",
                element:<Protected role="seller">
                    <CreateProduct/>
                    </Protected>
            },
            {
                path:"/seller/product/:productId",
                element:<Protected role="seller">
                    <SellerProductDetails/>
                </Protected>
            }
        ]
    }
]);
