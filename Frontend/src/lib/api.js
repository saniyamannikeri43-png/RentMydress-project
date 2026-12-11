// const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
// export function getToken(){return localStorage.getItem("token");}
// export async function api(path, options={}){
//  const headers={"Content-Type":"application/json",...(options.headers||{})};
//  if(getToken())headers.Authorization=`Bearer ${getToken()}`;
//  const res=await fetch(`${API_URL}${path}`,{...options,headers});
//  const data=await res.json().catch(()=>({}));
//  if(!res.ok)throw new Error(data.message||"Request failed");
//  return data;
// }
// export const money=(n)=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(n||0);
// export const imageFor=(dress)=>dress?.images?.[0]||dress?.image||"/dress-placeholder.svg";



const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

export function getToken() {
  return localStorage.getItem("token");
}

export async function api(path, options = {}) {
  const normalizedPath = path.startsWith("/")
    ? path
    : `/${path}`;

  // Add /api prefix to every API request
  const apiPath = normalizedPath.startsWith("/api/")
    ? normalizedPath
    : `/api${normalizedPath}`;

  const headers = {
    ...(options.body instanceof FormData
      ? {}
      : { "Content-Type": "application/json" }),
    ...(options.headers || {}),
  };

  if (getToken()) {
    headers.Authorization = `Bearer ${getToken()}`;
  }

  const res = await fetch(`${API_URL}${apiPath}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || `Request failed: ${res.status}`);
  }

  return data;
}

export const money = (n) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n || 0);

export const imageFor = (dress) =>
  dress?.images?.[0] || dress?.image || "/dress-placeholder.svg";
