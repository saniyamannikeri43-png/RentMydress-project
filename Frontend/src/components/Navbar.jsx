import {Link,useNavigate} from "react-router-dom";
import {Heart,UserRound,ShoppingBag,LogOut,Menu,X} from "lucide-react";
import {useAuth} from "../Context/AuthContext";
import {useState} from "react";
export default function Navbar(){
 const {isLoggedIn,user,logout}=useAuth();const [open,setOpen]=useState(false);const nav=useNavigate();
 const signOut=()=>{logout();nav("/login");};
 return <header className="site-header"><div className="nav-wrap">
  <Link to="/" className="brand"><span className="brand-mark">R</span><span>RENT MY <b>DRESS</b><small>STYLE, WITHOUT THE COMMITMENT</small></span></Link>
  <button className="mobile-menu" onClick={()=>setOpen(!open)} aria-label="Toggle menu">{open?<X/>:<Menu/>}</button>
  <nav className={open?"nav-links open":"nav-links"}><Link onClick={()=>setOpen(false)} to="/">Home</Link><Link onClick={()=>setOpen(false)} to="/dresses">Explore Dresses</Link>{isLoggedIn&&<Link onClick={()=>setOpen(false)} to="/my-bookings">My Bookings</Link>}{user?.role==="admin"&&<Link to="/admin-panel">Admin panel</Link>}</nav>
  <div className="nav-actions">{isLoggedIn?<><Link className="icon-link" to="/wishlist" title="Wishlist"><Heart size={18}/></Link><Link className="icon-link" to="/profile" title="My profile"><UserRound size={18}/></Link><button className="text-action" onClick={signOut}><LogOut size={17}/> Logout</button></>:<><Link className="login-link" to="/login">Log in</Link><Link className="button button-small" to="/register">Join now <ShoppingBag size={16}/></Link></>}</div>
 </div></header>;
}
