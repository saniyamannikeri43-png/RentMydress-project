import {Routes,Route,Navigate} from "react-router-dom";
import Home from "./pages/Home";import Dresses from "./pages/Dresses";import DressDetails from "./pages/DressDetails";import Booking from "./pages/Booking";import MyBookings from "./pages/MyBookings";import Login from "./pages/Login";import Register from "./pages/Register";import AdminDashboard from "./pages/AdminDashboard";import Wishlist from "./pages/Wishlist";import Profile from "./pages/Profile";import ForgotPassword from "./pages/ForgotPassword";import ResetPassword from "./pages/ResetPassword";
import ProtectedRoute from "./components/ProtectedRoute";
export default function App(){return <Routes>
 <Route path="/" element={<Home/>}/><Route path="/dresses" element={<Dresses/>}/><Route path="/dress/:id" element={<DressDetails/>}/>
 <Route path="/login" element={<Login/>}/><Route path="/register" element={<Register/>}/><Route path="/forgot-password" element={<ForgotPassword/>}/><Route path="/reset-password" element={<ResetPassword/>}/>
 <Route element={<ProtectedRoute/>}><Route path="/booking/:id" element={<Booking/>}/><Route path="/my-bookings" element={<MyBookings/>}/><Route path="/wishlist" element={<Wishlist/>}/><Route path="/profile" element={<Profile/>}/></Route>
 <Route element={<ProtectedRoute admin/>}><Route path="/admin-panel" element={<AdminDashboard/>}/><Route path="/admin" element={<Navigate to="/admin-panel" replace/>}/></Route>
 <Route path="*" element={<Navigate to="/" replace/>}/>
 </Routes>}
