import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart, Star } from "lucide-react";
import { api, imageFor, money } from "../lib/api";
import { useAuth } from "../Context/AuthContext";

export default function DressCard({ dress, onWishlistChange }) {
  const { isLoggedIn } = useAuth();
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    if (!isLoggedIn) return;
    let active = true;
    api("/users/wishlist").then(list => {
      if (active) setSaved(list.some(item => item._id === dress._id));
    }).catch(() => {});
    return () => { active = false; };
  }, [isLoggedIn, dress._id]);

  async function toggle(e) {
    e.preventDefault();
    e.stopPropagation();
    if (!isLoggedIn) { window.location.href = "/login"; return; }
    try {
      const list = await api(`/users/wishlist/${dress._id}`, { method: "POST" });
      const isSaved = list.some(item => item._id === dress._id);
      setSaved(isSaved);
      onWishlistChange?.(isSaved);
    } catch (err) { alert(err.message); }
  }

  return <article className="dress-card">
    <div className="dress-photo">
      <Link to={`/dress/${dress._id}`}><img src={imageFor(dress)} alt={dress.name} loading="lazy" onError={e => { e.currentTarget.src = "/dress-placeholder.svg"; }} /></Link>
      <button className={`wishlist-button ${saved ? "saved" : ""}`} onClick={toggle} aria-label="Save to wishlist"><Heart size={18} fill={saved ? "currentColor" : "none"} /></button>
      {dress.featured && <span className="photo-tag">POPULAR</span>}
    </div>
    <div className="dress-info">
      <div className="dress-meta">{dress.category}<span><Star size={13} fill="currentColor" /> New</span></div>
      <h3><Link to={`/dress/${dress._id}`}>{dress.name}</Link></h3>
      <div className="dress-bottom"><div><strong>{money(dress.price)}</strong><small> / day</small></div><Link className="view-link" to={`/dress/${dress._id}`}>View dress <span>↗</span></Link></div>
    </div>
  </article>;
}
