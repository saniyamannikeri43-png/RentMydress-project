import {Navigate,Outlet} from "react-router-dom";
import {useAuth} from "../Context/AuthContext";
export default function ProtectedRoute({admin=false}){const {isLoggedIn,user}=useAuth();if(!isLoggedIn)return <Navigate to="/login" replace/>;if(admin&&user?.role!=="admin")return <Navigate to="/" replace/>;return <Outlet/>;}
