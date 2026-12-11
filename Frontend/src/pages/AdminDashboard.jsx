import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LayoutDashboard, Shirt, CalendarDays, Plus, Search, Pencil, Trash2, LogOut, Store, IndianRupee, PackageCheck, Menu, X } from "lucide-react";
import { api, money, imageFor } from "../lib/api";
import { useAuth } from "../Context/AuthContext";
import "./AdminDashboard.css";

const blank = { name: "", category: "Party Wear", description: "", price: "", images: "", sizes: "XS,S,M,L,XL", colors: "Black", available: true, featured: false, stock: 1 };
const categories = ["Party Wear", "Traditional", "Wedding", "Casual", "Western", "Indo-Western", "Gowns", "Sarees", "Kurtas"];

export default function AdminDashboard() {
  const [items, setItems] = useState([]), [bookings, setBookings] = useState([]);
  const [form, setForm] = useState(blank), [editing, setEditing] = useState(null);
  const [section, setSection] = useState("overview"), [search, setSearch] = useState("");
  const [error, setError] = useState(""), [notice, setNotice] = useState(""), [loading, setLoading] = useState(true), [mobileNav, setMobileNav] = useState(false);
  const { user, logout } = useAuth(); const navigate = useNavigate();

  async function load() {
    setLoading(true); setError("");
    try { const [d, b] = await Promise.all([api("/dresses"), api("/bookings")]); setItems(d); setBookings(b); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => items.filter(d => `${d.name} ${d.category}`.toLowerCase().includes(search.toLowerCase())), [items, search]);
  const revenue = bookings.filter(b => b.paymentStatus === "paid").reduce((sum, b) => sum + Number(b.totalAmount || 0), 0);
  const activeBookings = bookings.filter(b => ["pending", "confirmed"].includes(b.status)).length;

  async function save(e) {
    e.preventDefault(); setError(""); setNotice("");
    const payload = { ...form, price: Number(form.price), stock: Number(form.stock), images: form.images.split("\n").map(x => x.trim()).filter(Boolean), sizes: form.sizes.split(",").map(x => x.trim()).filter(Boolean), colors: form.colors.split(",").map(x => x.trim()).filter(Boolean) };
    try { await api(editing ? `/dresses/${editing}` : "/dresses", { method: editing ? "PUT" : "POST", body: JSON.stringify(payload) }); setForm(blank); setEditing(null); setNotice(editing ? "Collection item updated." : "New outfit added to the collection."); await load(); setSection("collection"); }
    catch (e) { setError(e.message); }
  }
  function edit(d) { setEditing(d._id); setForm({ ...d, images: (d.images || []).join("\n"), sizes: (d.sizes || []).join(","), colors: (d.colors || []).join(",") }); setSection("add"); }
  async function remove(id) { if (!window.confirm("Delete this outfit from the collection?")) return; try { await api(`/dresses/${id}`, { method: "DELETE" }); setNotice("Outfit removed."); await load(); } catch (e) { setError(e.message); } }
  async function setStatus(b, status) { try { await api(`/bookings/${b._id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }); setNotice("Booking status updated."); await load(); } catch (e) { setError(e.message); } }
  function signOut() { logout(); navigate("/login"); }

  const nav = [{ id: "overview", label: "Overview", icon: LayoutDashboard }, { id: "collection", label: "Clothing collection", icon: Shirt }, { id: "bookings", label: "Rental bookings", icon: CalendarDays }, { id: "add", label: "Add an outfit", icon: Plus }];
  return <div className="admin-app">
    <aside className={`admin-sidebar ${mobileNav ? "is-open" : ""}`}>
      <div className="admin-brand"><span className="admin-brand-mark">R</span><span>RENT MY <b>DRESS</b><small>ADMIN STUDIO</small></span><button className="admin-mobile-close" onClick={() => setMobileNav(false)}><X size={19}/></button></div>
      <div className="admin-side-label">WORKSPACE</div>
      {nav.map(n => <button key={n.id} className={`admin-nav-item ${section === n.id ? "active" : ""}`} onClick={() => { setSection(n.id); setMobileNav(false); setError(""); setNotice(""); }}><n.icon size={18}/>{n.label}</button>)}
      <div className="admin-sidebar-bottom"><div className="admin-user"><span>{(user?.name || "A").slice(0, 1).toUpperCase()}</span><div><b>{user?.name || "Administrator"}</b><small>Store administrator</small></div></div><button className="admin-logout" onClick={signOut}><LogOut size={17}/> Sign out</button><button className="admin-store-link" onClick={() => navigate("/")}><Store size={16}/> View customer store</button></div>
    </aside>
    {mobileNav && <button className="admin-backdrop" aria-label="Close menu" onClick={() => setMobileNav(false)}/>}
    <main className="admin-main">
      <header className="admin-topbar"><button className="admin-menu-toggle" onClick={() => setMobileNav(true)}><Menu/></button><div><span>RENT MY DRESS</span><b> / Admin workspace</b></div><div className="admin-top-user">{user?.name || "Admin"}<span>A</span></div></header>
      <div className="admin-content">
        <div className="admin-page-heading"><div><span className="admin-kicker">YOUR STORE, AT A GLANCE</span><h1>{section === "overview" ? "Dashboard" : section === "collection" ? "Clothing collection" : section === "bookings" ? "Rental bookings" : editing ? "Edit outfit" : "Add an outfit"}</h1><p>Manage the outfits, availability and reservations in your rental store.</p></div>{section !== "add" && <button className="admin-primary" onClick={() => { setEditing(null); setForm(blank); setSection("add"); }}><Plus size={17}/> Add outfit</button>}</div>
        {error && <div className="admin-alert error">{error}</div>}{notice && <div className="admin-alert success">{notice}</div>}
        {loading && <div className="admin-loading">Loading your store data…</div>}
        {!loading && section === "overview" && <>
          <div className="admin-stat-grid"><Stat icon={Shirt} label="Outfits in collection" value={items.length}/><Stat icon={CalendarDays} label="Total bookings" value={bookings.length}/><Stat icon={PackageCheck} label="Active reservations" value={activeBookings}/><Stat icon={IndianRupee} label="Paid booking value" value={money(revenue)}/></div>
          <section className="admin-card"><div className="admin-card-heading"><div><span className="admin-kicker">RECENT ACTIVITY</span><h2>Latest bookings</h2></div><button className="admin-text-button" onClick={() => setSection("bookings")}>View all</button></div><BookingTable bookings={bookings.slice(0, 5)} setStatus={setStatus}/></section>
          <section className="admin-card"><div className="admin-card-heading"><div><span className="admin-kicker">THE RENTAL EDIT</span><h2>Recently added outfits</h2></div><button className="admin-text-button" onClick={() => setSection("collection")}>View collection</button></div><div className="admin-mini-grid">{items.slice(0, 4).map(d => <div className="admin-mini-item" key={d._id}><img src={imageFor(d)} onError={e => { e.currentTarget.src = "/dress-placeholder.svg"; }} alt={d.name}/><div><b>{d.name}</b><small>{d.category} · {money(d.price)}/day</small></div></div>)}</div></section>
        </>}
        {!loading && section === "collection" && <section className="admin-card"><div className="admin-toolbar"><label className="admin-search"><Search size={17}/><input placeholder="Search outfits or categories" value={search} onChange={e => setSearch(e.target.value)}/></label><span>{filtered.length} items</span></div><div className="admin-product-grid">{filtered.map(d => <article className="admin-product" key={d._id}><div className="admin-product-image"><img src={imageFor(d)} onError={e => { e.currentTarget.src = "/dress-placeholder.svg"; }} alt={d.name}/><span className={d.available ? "available" : "unavailable"}>{d.available ? "Available" : "Unavailable"}</span></div><div className="admin-product-info"><small>{d.category}</small><h3>{d.name}</h3><b>{money(d.price)} <small>/ day</small></b><p>{d.stock} in stock · {(d.sizes || []).join(", ")}</p><div className="admin-product-actions"><button onClick={() => edit(d)}><Pencil size={15}/> Edit</button><button className="delete" onClick={() => remove(d._id)}><Trash2 size={15}/> Delete</button></div></div></article>)}</div>{!filtered.length && <div className="admin-empty">No outfits found. Add your first collection item.</div>}</section>}
        {!loading && section === "bookings" && <section className="admin-card"><div className="admin-card-heading"><div><span className="admin-kicker">CUSTOMER RESERVATIONS</span><h2>All rental bookings ({bookings.length})</h2></div></div><BookingTable bookings={bookings} setStatus={setStatus}/></section>}
        {section === "add" && <section className="admin-card"><div className="admin-card-heading"><div><span className="admin-kicker">PRODUCT DETAILS</span><h2>{editing ? "Update outfit details" : "Create collection item"}</h2></div></div><form className="admin-product-form" onSubmit={save}>
          <label>Outfit name<input value={form.name} onChange={e => setForm({...form, name:e.target.value})} placeholder="e.g. Midnight satin gown" required/></label>
          <label>Style category<select value={form.category} onChange={e => setForm({...form, category:e.target.value})}>{categories.map(c => <option key={c}>{c}</option>)}</select></label>
          <label>Rental price per day (₹)<input type="number" min="1" value={form.price} onChange={e => setForm({...form, price:e.target.value})} required/></label>
          <label>Available stock<input type="number" min="0" value={form.stock} onChange={e => setForm({...form, stock:e.target.value})}/></label>
          <label className="full">Description<textarea rows="4" value={form.description} onChange={e => setForm({...form, description:e.target.value})} placeholder="Describe the fabric, fit and occasion…"/></label>
          <label className="full">Image URLs <small>(one image URL per line)</small><textarea rows="3" value={form.images} onChange={e => setForm({...form, images:e.target.value})} placeholder="https://…"/></label>
          <label>Sizes <small>(comma separated)</small><input value={form.sizes} onChange={e => setForm({...form, sizes:e.target.value})}/></label>
          <label>Colours <small>(comma separated)</small><input value={form.colors} onChange={e => setForm({...form, colors:e.target.value})}/></label>
          <div className="admin-checks"><label><input type="checkbox" checked={form.available} onChange={e => setForm({...form, available:e.target.checked})}/> Available for rent</label><label><input type="checkbox" checked={form.featured} onChange={e => setForm({...form, featured:e.target.checked})}/> Feature on homepage</label></div>
          <div className="admin-form-actions"><button className="admin-primary" type="submit">{editing ? "Save changes" : "Add to collection"}</button><button type="button" className="admin-secondary" onClick={() => {setEditing(null);setForm(blank);setSection("collection");}}>Cancel</button></div>
        </form></section>}
      </div>
    </main>
  </div>;
}
function Stat({icon:Icon,label,value}) { return <div className="admin-stat"><span><Icon size={19}/></span><small>{label}</small><strong>{value}</strong></div>; }
function BookingTable({bookings,setStatus}) { return <div className="admin-table-wrap"><table className="admin-booking-table"><thead><tr><th>Customer / outfit</th><th>Rental dates</th><th>Amount</th><th>Payment</th><th>Status</th></tr></thead><tbody>{bookings.map(b=><tr key={b._id}><td><b>{b.user?.name || "Customer"}</b><small>{b.dress?.name || "Outfit"} · {b.user?.email || ""}</small></td><td>{new Date(b.startDate).toLocaleDateString()} – {new Date(b.returnDate).toLocaleDateString()}</td><td>{money(b.totalAmount)}</td><td><span className={`admin-pill ${b.paymentStatus === "paid" ? "paid" : "pending"}`}>{b.paymentStatus || "unpaid"}</span></td><td><select value={b.status} onChange={e=>setStatus(b,e.target.value)}><option value="pending">Pending</option><option value="confirmed">Confirmed</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select></td></tr>)}</tbody></table>{!bookings.length && <div className="admin-empty">No bookings yet. New customer reservations will appear here.</div>}</div>; }
