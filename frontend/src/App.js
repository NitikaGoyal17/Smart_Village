import { useState, useEffect, useMemo, useCallback } from "react";

const STORAGE_KEY = "svp_users";
const SESSION_KEY = "svp_session";

const SEED_USERS = [
  { id: "u1", name: "Admin Kumar", username: "admin", email: "admin@smartvillage.gov.in", password: "Admin@123", role: "admin", phone: "9876543210", village: "Ludhiana HQ", aadhar: "123456789012", joinedAt: "2024-01-10", isActive: true },
  { id: "u2", name: "Gurpreet Singh", username: "sarpanch", email: "sarpanch@smartvillage.gov.in", password: "Sarpa@123", role: "sarpanch", phone: "9871234567", village: "Main Village", aadhar: "234567890123", joinedAt: "2024-01-12", isActive: true },
  { id: "u3", name: "Ramesh Verma", username: "villager", email: "rverma@gmail.com", password: "Villa@123", role: "villager", phone: "9754321098", village: "Sector-B", aadhar: "345678901234", joinedAt: "2024-02-01", isActive: true },
  { id: "u4", name: "Priya Devi", username: "priya_d", email: "priya@gmail.com", password: "Villa@123", role: "villager", phone: "9643210987", village: "Sector-A", aadhar: "456789012345", joinedAt: "2024-02-15", isActive: true },
  { id: "u5", name: "Ajay Sharma", username: "ajay_s", email: "ajay@gmail.com", password: "Villa@123", role: "villager", phone: "9532109876", village: "Sector-C", aadhar: "567890123456", joinedAt: "2024-03-01", isActive: true },
];

const SEED_COMPLAINTS = [
  { id: "c1", userId: "u3", name: "Ramesh Verma", phone: "9754321098", village: "Sector-B", category: "Water Supply", title: "No water supply for 3 days", description: "The overhead tank has been empty and our sector has had no water supply for 3 consecutive days. Approximately 200 households are affected. Tanker service is also insufficient.", priority: "Critical", status: "In Progress", createdAt: "2026-05-02", updatedAt: "2026-05-04", adminNote: "Borewell pump under repair, expected resolution by 12 May." },
  { id: "c2", userId: "u4", name: "Priya Devi", phone: "9643210987", village: "Sector-A", category: "Street Lights", title: "10 street lights not working in Zone-E", description: "The street lights near the school and main road in Zone-E have been non-functional for 2 weeks. This is a safety hazard especially for children returning from school.", priority: "High", status: "Acknowledged", createdAt: "2026-05-01", updatedAt: "2026-05-03", adminNote: "Electrician team dispatched, parts ordered." },
  { id: "c3", userId: "u5", name: "Ajay Sharma", phone: "9532109876", village: "Sector-C", category: "Road Damage", title: "Large pothole on SH-42 near market", description: "A very large pothole near the weekly market has caused 3 accidents in the past week. Requires urgent repair before the weekend market.", priority: "High", status: "Resolved", createdAt: "2026-04-25", updatedAt: "2026-05-01", adminNote: "Road repair completed on 1 May 2026 by PWD team." },
  { id: "c4", userId: "u3", name: "Ramesh Verma", phone: "9754321098", village: "Sector-B", category: "Sanitation", title: "Blocked drain causing flooding", description: "The main drainage channel near Sector-B community hall is blocked. During last rain, water entered 15 homes. Immediate desilting required.", priority: "Medium", status: "Pending", createdAt: "2026-05-05", updatedAt: "2026-05-05", adminNote: "" },
  { id: "c5", userId: "u4", name: "Priya Devi", phone: "9643210987", village: "Sector-A", category: "Health Centre", title: "PHC out of essential medicines", description: "The Primary Health Centre has been out of paracetamol, ORS, and basic antibiotics for 10 days. Patients are being turned away.", priority: "Critical", status: "Acknowledged", createdAt: "2026-05-03", updatedAt: "2026-05-05", adminNote: "Medicine supply request sent to district HQ." },
  { id: "c6", userId: "u5", name: "Ajay Sharma", phone: "9532109876", village: "Sector-C", category: "Electricity", title: "Transformer overload tripping daily", description: "The transformer serving Sector-C trips 3-4 times daily due to overload. We face 5-6 hours extra power cuts beyond scheduled load shedding.", priority: "High", status: "In Progress", createdAt: "2026-04-28", updatedAt: "2026-05-06", adminNote: "New transformer of 250 kVA being procured." },
];

const SEED_REGISTRATION_REQUESTS = [
  { id: "r1", name: "Sunita Rani", aadhar: "678901234567", phone: "9421098765", email: "sunita@gmail.com", village: "Sector-D", sector: "South", reason: "I want to access government schemes and file complaints online.", status: "pending", submittedAt: "2026-05-08" },
  { id: "r2", name: "Mohan Lal Gupta", aadhar: "789012345678", phone: "9310987654", email: "mohan@gmail.com", village: "Sector-A", sector: "North", reason: "I need to monitor my PMKISAN application status.", status: "pending", submittedAt: "2026-05-09" },
  { id: "r3", name: "Kavita Kumari", aadhar: "890123456789", phone: "9209876543", email: "", village: "Main Village", sector: "", reason: "New resident, want to connect with village services.", status: "approved", submittedAt: "2026-04-30", adminNote: "Verified. Account created.", approvedAt: "2026-05-02" },
  { id: "r4", name: "Rakesh Pandey", aadhar: "901234567890", phone: "9108765432", email: "rakesh@yahoo.com", village: "Sector-B", sector: "East", reason: "Want to participate in digital village initiative.", status: "rejected", submittedAt: "2026-04-28", adminNote: "Duplicate Aadhar found in system.", rejectedAt: "2026-05-01" },
];

const VILLAGE_DATA = {
  name: "Dhanaura Village", district: "Mehsana", state: "Gujarat", block: "Kadi",
  population: 14820, households: 3240, maleCount: 7600, femaleCount: 7220,
  literacyRate: 78, waterTankLevel: 72, waterSupplyHours: 5,
  electricityHours: 18, loadSheddingHours: 6, householdsElectrified: 3210,
  schoolCount: 4, phcCount: 2, area: "12.4 km²", gpMembers: 11,
  lastElection: "Jan 2025", mainCrops: ["Wheat", "Bajra", "Cotton"],
  sarpanch: "Gurpreet Singh",
};

const INFRA_DATA = [
  { icon: "💧", title: "Water Supply", status: "operational", statusText: "Operational", color: "#1D9E75", items: [["Source", "Underground Borewell"], ["Tank Capacity", "2,00,000 L"], ["Current Level", "72%"], ["Daily Supply", "5 AM – 9 AM"], ["Households Covered", "3,100 / 3,240"], ["Last Maintenance", "18 Apr 2026"]] },
  { icon: "⚡", title: "Electricity Grid", status: "operational", statusText: "Operational", color: "#BA7517", items: [["Supply Hours", "18 hrs / day"], ["Load Shedding", "11 PM – 5 AM"], ["Transformer Capacity", "750 kVA"], ["Connections", "3,210"], ["Pending Connections", "30"], ["Last Fault", "5 May 2026"]] },
  { icon: "🛣️", title: "Road Network", status: "partial", statusText: "Partial Repair", color: "#993C1D", items: [["Total Length", "48 km"], ["Pucca Roads", "34 km (71%)"], ["Kaccha Roads", "14 km (29%)"], ["Under Repair", "SH-42 (3 km)"], ["Completion ETA", "Jun 2026"], ["Speed Bumps", "42 installed"]] },
  { icon: "🏫", title: "Schools", status: "operational", statusText: "Operational", color: "#3B6D11", items: [["Govt. Schools", "2"], ["Private Schools", "2"], ["Total Students", "1,840"], ["Teachers", "48"], ["Classrooms", "72"], ["Mid-day Meal", "Available"]] },
  { icon: "🏥", title: "Health Centres", status: "operational", statusText: "Operational", color: "#993556", items: [["Doctors", "6"], ["Nurses", "18"], ["Beds", "30"], ["Ambulance", "1"], ["OPD Hours", "9 AM – 3 PM"], ["Emergency", "24x7"]] },
  { icon: "🌐", title: "Internet / Telecom", status: "partial", statusText: "Partial Coverage", color: "#185FA5", items: [["Jio Coverage", "85%"], ["Airtel Coverage", "78%"], ["BSNL Landline", "340"], ["BharatNet", "Phase-2 pending"], ["Common Service Centre", "1"], ["Nearest Taluka", "Kadi (12 km)"]] },
  { icon: "🔦", title: "Street Lights", status: "offline", statusText: "Zone-E Offline", color: "#A32D2D", items: [["Total Lights", "420"], ["LED Lights", "380"], ["Faulty (Zone-E)", "40"], ["Solar Lights", "60"], ["Last Inspection", "28 Apr 2026"], ["ETA Repair", "15 May 2026"]] },
  { icon: "🚿", title: "Sanitation", status: "partial", statusText: "68% Coverage", color: "#534AB7", items: [["ODF Status", "Achieved 2023"], ["HH Toilets", "3,100"], ["Drain Coverage", "68%"], ["Open Drains Left", "14 km"], ["Dustbins Installed", "180"], ["Sweepers", "8"]] },
];

const SCHEMES_DATA = [
  { icon: "🏠", title: "Pradhan Mantri Awas Yojana (PMAY-G)", desc: "Financial assistance up to ₹1.2 lakh for construction of pucca houses to eligible rural BPL households.", cat: "Housing", status: "Active", dept: "Ministry of Rural Development", link: "https://pmaymis.gov.in/", benefit: "₹1.2 lakh subsidy", docs: ["Aadhaar", "BPL Certificate", "Bank Passbook", "Land Records"] },
  { icon: "💧", title: "Jal Jeevan Mission", desc: "Safe and adequate piped drinking water supply to every rural household. Free Functional Household Tap Connection.", cat: "Water", status: "Active", dept: "Ministry of Jal Shakti", link: "https://ejalshakti.gov.in/JJM/Login.aspx?Ty=se", benefit: "Free tap connection", docs: ["Aadhaar", "Household Proof"] },
  { icon: "⚡", title: "Saubhagya Scheme", desc: "Free electricity connections to all un-electrified rural households. BPL families get connection + 5 LED bulbs + fan.", cat: "Electricity", status: "Active", dept: "Ministry of Power", link: "https://powermin.gov.in/en/content/saubhagya", benefit: "Free connection + equipment", docs: ["Aadhaar", "BPL Card"] },
  { icon: "🌾", title: "PM Kisan Samman Nidhi", desc: "₹6,000 per year direct income support to farmer families in 3 equal instalments of ₹2,000 each directly to bank accounts.", cat: "Agriculture", status: "Active", dept: "Ministry of Agriculture", link: "https://pmkisan.gov.in", benefit: "₹6,000/year", docs: ["Aadhaar", "Land Records", "Bank Account"] },
  { icon: "🏥", title: "Ayushman Bharat — PMJAY", desc: "Health insurance coverage of ₹5 lakh per family per year for secondary and tertiary hospitalisation. Cashless treatment.", cat: "Health", status: "Active", dept: "Ministry of Health", link: "https://pmjay.gov.in", benefit: "₹5 lakh/year", docs: ["Aadhaar", "Ration Card"] },
  { icon: "📚", title: "Samagra Shiksha Abhiyan", desc: "Integrated school education from pre-primary to Class 12 including free textbooks, mid-day meals, and teacher training.", cat: "Education", status: "Active", dept: "Ministry of Education", link: "https://samagra.gov.in", benefit: "Free education + books + meals", docs: ["Aadhaar", "Birth Certificate"] },
  { icon: "👵", title: "PM Shram Yogi Maandhan", desc: "Pension scheme for unorganised sector workers aged 18–40. Monthly pension of ₹3,000 after age 60.", cat: "Social Security", status: "Active", dept: "Ministry of Labour", link: "https://maandhan.in", benefit: "₹3,000/month pension", docs: ["Aadhaar", "Savings Bank Account"] },
  { icon: "🛣️", title: "Pradhan Mantri Gram Sadak Yojana", desc: "All-weather road connectivity to unconnected habitations. Connecting villages to markets and district headquarters.", cat: "Roads", status: "In Progress", dept: "Ministry of Rural Development", link: "https://pmgsy.nic.in", benefit: "Road infrastructure", docs: ["Gram Sabha Resolution"] },
];

const CONTACTS_DATA = [
  { name: "Gurpreet Singh", role: "Sarpanch", phone: "+91 98712 34567", email: "sarpanch@smartvillage.gov.in", icon: "👑" },
  { name: "Ajay Kumar Sharma", role: "Development Officer", phone: "+91 98654 32109", email: "officer@smartvillage.gov.in", icon: "🏛️" },
  { name: "Dr. Meena Patel", role: "PHC Doctor In-charge", phone: "+91 97532 10987", email: "phc@smartvillage.gov.in", icon: "🏥" },
  { name: "Ranjit Singh", role: "Police Post In-charge", phone: "+91 96412 09876", email: "police@smartvillage.gov.in", icon: "👮" },
  { name: "Emergency Helpline", role: "24×7 Control Room", phone: "1800-000-111", email: "help@smartvillage.gov.in", icon: "🆘" },
  { name: "District Collector Office", role: "Mehsana District", phone: "02762-251001", email: "collector.mehsana@gujarat.gov.in", icon: "🏢" },
];

function getStorage(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
}
function setStorage(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} }

function initUsers() {
  const existing = getStorage(STORAGE_KEY, null);
  if (!existing) { setStorage(STORAGE_KEY, SEED_USERS); return SEED_USERS; }
  return existing;
}
function initComplaints() {
  const key = "svp_complaints";
  const existing = getStorage(key, null);
  if (!existing) { setStorage(key, SEED_COMPLAINTS); return SEED_COMPLAINTS; }
  return existing;
}
function initRequests() {
  const key = "svp_requests";
  const existing = getStorage(key, null);
  if (!existing) { setStorage(key, SEED_REGISTRATION_REQUESTS); return SEED_REGISTRATION_REQUESTS; }
  return existing;
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Tiro+Devanagari+Hindi&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:'Plus Jakarta Sans',sans-serif;background:#f5f3ef;min-height:100vh;color:#1a1a1a}
.app{min-height:100vh}
/* NAV */
.nav{background:#1a3a2a;display:flex;align-items:center;gap:0;padding:0 24px;height:60px;position:sticky;top:0;z-index:100}
.nav-brand{color:#a8d5a2;font-size:18px;font-weight:700;letter-spacing:-0.3px;display:flex;align-items:center;gap:8px;text-decoration:none;flex-shrink:0}
.nav-brand span{color:#fff}
.nav-links{display:flex;gap:2px;flex:1;padding:0 24px;overflow-x:auto;scrollbar-width:none}
.nav-links::-webkit-scrollbar{display:none}
.nav-link{color:#8fa89a;font-size:13px;font-weight:500;padding:6px 10px;border-radius:6px;cursor:pointer;white-space:nowrap;border:none;background:none;transition:all .15s}
.nav-link:hover{color:#fff;background:rgba(255,255,255,.08)}
.nav-link.active{color:#a8d5a2;background:rgba(168,213,162,.1)}
.nav-right{display:flex;align-items:center;gap:10px;flex-shrink:0}
.nav-avatar{width:34px;height:34px;border-radius:50%;background:#2d5a3d;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;color:#a8d5a2;cursor:default}
.nav-name{color:#ccc;font-size:13px}
.nav-logout{background:none;border:1px solid rgba(255,255,255,.15);color:#aaa;padding:5px 12px;border-radius:6px;font-size:12px;cursor:pointer;transition:all .15s}
.nav-logout:hover{border-color:rgba(255,255,255,.3);color:#fff}
.nav-role-badge{font-size:11px;padding:2px 8px;border-radius:4px;font-weight:600}
.role-admin{background:#fff3cd;color:#664d03}
.role-sarpanch{background:#d1ecf1;color:#0c5460}
.role-villager{background:#d4edda;color:#155724}
/* PAGE */
.page{padding:24px;max-width:1200px;margin:0 auto}
.page-sm{padding:24px;max-width:700px;margin:0 auto}
/* CARDS */
.card{background:#fff;border-radius:12px;border:1px solid #e8e4dc;overflow:hidden}
.card-header{padding:16px 20px;border-bottom:1px solid #f0ece4;display:flex;align-items:flex-start;justify-content:space-between;gap:12px}
.card-title{font-size:15px;font-weight:600;color:#1a1a1a}
.card-sub{font-size:13px;color:#6b6b6b;margin-top:2px}
.card-body{padding:16px 20px}
/* STAT CARDS */
.stat-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-bottom:20px}
.stat-card{background:#fff;border-radius:10px;border:1px solid #e8e4dc;padding:16px}
.stat-label{font-size:12px;color:#888;font-weight:500;margin-bottom:6px;text-transform:uppercase;letter-spacing:.5px}
.stat-value{font-size:28px;font-weight:700;color:#1a1a1a;line-height:1}
.stat-sub{font-size:12px;color:#888;margin-top:4px}
.sv-green .stat-value{color:#1e6e3a}
.sv-blue .stat-value{color:#185FA5}
.sv-amber .stat-value{color:#854F0B}
.sv-red .stat-value{color:#A32D2D}
/* BADGES */
.badge{display:inline-flex;align-items:center;padding:3px 8px;border-radius:4px;font-size:11px;font-weight:600}
.badge-green{background:#d4edda;color:#155724}
.badge-amber{background:#fff3cd;color:#664d03}
.badge-red{background:#f8d7da;color:#721c24}
.badge-blue{background:#cce5ff;color:#004085}
.badge-gray{background:#e9ecef;color:#495057}
.badge-purple{background:#e2d9f3;color:#4a1b8c}
/* FORMS */
.form-group{margin-bottom:14px}
.form-label{display:block;font-size:13px;font-weight:500;color:#444;margin-bottom:5px}
.form-control{width:100%;padding:9px 12px;border:1.5px solid #ddd;border-radius:8px;font-size:14px;font-family:inherit;transition:border .15s;outline:none;background:#fff}
.form-control:focus{border-color:#2d5a3d;box-shadow:0 0 0 3px rgba(45,90,61,.1)}
.form-control.err{border-color:#dc3545}
textarea.form-control{min-height:90px;resize:vertical}
select.form-control{cursor:pointer}
.grid-2{display:grid;grid-template-columns:1fr 1fr;gap:14px}
/* BUTTONS */
.btn{display:inline-flex;align-items:center;gap:6px;padding:9px 16px;border-radius:8px;font-size:13px;font-weight:600;cursor:pointer;border:none;transition:all .15s;font-family:inherit}
.btn-primary{background:#1a3a2a;color:#fff}
.btn-primary:hover{background:#24503b}
.btn-danger{background:#dc3545;color:#fff}
.btn-danger:hover{background:#c82333}
.btn-success{background:#28a745;color:#fff}
.btn-success:hover{background:#218838}
.btn-ghost{background:none;border:1px solid #ddd;color:#444}
.btn-ghost:hover{background:#f5f5f5}
.btn-sm{padding:5px 10px;font-size:12px}
.btn-full{width:100%;justify-content:center}
.btn:disabled{opacity:.6;cursor:not-allowed}
/* LOGIN PAGE */
.login-wrap{min-height:100vh;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#1a3a2a 0%,#2d5a3d 50%,#1a3a2a 100%);padding:24px}
.login-card{background:#fff;border-radius:16px;padding:36px;width:100%;max-width:420px;box-shadow:0 20px 60px rgba(0,0,0,.3)}
.login-logo{font-size:24px;font-weight:800;color:#1a3a2a;text-align:center;margin-bottom:4px}
.login-tagline{font-size:13px;color:#888;text-align:center;margin-bottom:20px}
.demo-box{background:#f8f9fa;border-radius:8px;padding:12px 14px;margin-bottom:20px;border-left:3px solid #2d5a3d}
.demo-box strong{font-size:12px;display:block;margin-bottom:4px;color:#444}
.demo-box div{font-size:12px;color:#666;line-height:1.6}
.err-msg{background:#fff3cd;border-radius:6px;padding:8px 12px;font-size:13px;color:#664d03;margin-bottom:12px}
.tabs{display:flex;border-bottom:2px solid #eee;margin-bottom:20px;gap:0}
.tab{padding:10px 20px;font-size:14px;font-weight:500;cursor:pointer;border:none;background:none;color:#888;border-bottom:2px solid transparent;margin-bottom:-2px;transition:all .15s}
.tab.active{color:#1a3a2a;border-bottom-color:#1a3a2a}
/* DASHBOARD */
.dash-head{display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:24px;flex-wrap:wrap;gap:12px}
.dash-title{font-size:24px;font-weight:700;color:#1a1a1a}
.dash-sub{font-size:14px;color:#888;margin-top:2px}
.panel-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px;margin-bottom:20px}
.live-strip{background:#1a3a2a;color:#a8d5a2;padding:8px 16px;font-size:12px;display:flex;align-items:center;gap:10px;border-radius:8px;margin-bottom:20px;overflow:hidden}
.live-dot{width:7px;height:7px;background:#4ade80;border-radius:50%;animation:blink 1.2s infinite;flex-shrink:0}
@keyframes blink{0%,100%{opacity:1}50%{opacity:.3}}
.live-text{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
/* WATER METER */
.water-ring{width:100px;height:100px;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:0 auto 12px;position:relative}
.water-inner{font-size:20px;font-weight:700;color:#1a3a2a}
/* ZONE GRID */
.zone-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:12px}
.zone{padding:8px 4px;border-radius:6px;text-align:center;font-size:11px;font-weight:600;background:#f5e5e5;color:#a32d2d}
.zone.on{background:#d4edda;color:#155724}
/* PROJECT BARS */
.proj-row{margin-bottom:12px}
.proj-head{display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px}
.proj-bar{height:8px;background:#eee;border-radius:4px;overflow:hidden}
.proj-fill{height:100%;border-radius:4px;transition:width .3s}
/* COMPLAINT LIST */
.complaint-item{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:14px 0;border-bottom:1px solid #f0ece4}
.complaint-item:last-child{border-bottom:none}
.complaint-cat{font-size:11px;font-weight:600;color:#888;margin-bottom:2px;text-transform:uppercase}
.complaint-title{font-size:14px;font-weight:600;color:#1a1a1a;margin-bottom:3px}
.complaint-meta{font-size:12px;color:#888}
.complaint-actions{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}
/* INFRA */
.infra-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px}
.infra-card{background:#fff;border-radius:10px;border:1px solid #e8e4dc;overflow:hidden}
.infra-header{padding:12px 16px;display:flex;align-items:center;justify-content:space-between}
.infra-title{font-size:14px;font-weight:600;margin-top:2px}
.infra-icon{font-size:22px}
.infra-body{padding:0 16px 14px}
.infra-row{display:flex;justify-content:space-between;font-size:12px;padding:6px 0;border-bottom:1px solid #f5f5f5;color:#666}
.infra-row:last-child{border-bottom:none}
.infra-row strong{color:#1a1a1a}
/* SCHEMES */
.scheme-card{background:#fff;border-radius:10px;border:1px solid #e8e4dc;overflow:hidden}
.scheme-top{padding:16px;display:flex;gap:12px}
.scheme-icon{font-size:28px}
.scheme-title{font-size:14px;font-weight:600;margin-bottom:4px}
.scheme-desc{font-size:12px;color:#555;line-height:1.5}
.scheme-footer{padding:10px 16px;background:#fafaf8;border-top:1px solid #f0ece4;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
/* ADMIN */
.req-item{padding:14px 0;border-bottom:1px solid #f0ece4}
.req-item:last-child{border-bottom:none}
.req-name{font-size:14px;font-weight:600;margin-bottom:3px}
.req-detail{font-size:12px;color:#666}
.req-actions{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}
/* MODAL */
.modal-overlay{position:fixed;inset:0;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;z-index:1000;padding:16px}
.modal{background:#fff;border-radius:14px;width:100%;max-width:500px;max-height:85vh;overflow-y:auto}
.modal-header{padding:18px 20px;border-bottom:1px solid #eee;display:flex;align-items:center;justify-content:space-between;position:sticky;top:0;background:#fff;z-index:1}
.modal-body{padding:20px}
.modal-close{background:none;border:none;font-size:20px;cursor:pointer;color:#888;padding:0 4px}
/* ALERT */
.alert{padding:10px 14px;border-radius:8px;font-size:13px;margin-bottom:14px}
.alert-success{background:#d4edda;color:#155724;border:1px solid #c3e6cb}
.alert-error{background:#f8d7da;color:#721c24;border:1px solid #f5c6cb}
.alert-info{background:#cce5ff;color:#004085;border:1px solid #b8daff}
/* MISC */
.muted{color:#888;font-size:13px}
.mt-8{margin-top:8px}
.mt-12{margin-top:12px}
.mt-16{margin-top:16px}
.mt-20{margin-top:20px}
.mb-16{margin-bottom:16px}
.mb-20{margin-bottom:20px}
.text-center{text-align:center}
.flex{display:flex}
.flex-between{display:flex;align-items:center;justify-content:space-between}
.flex-gap-8{display:flex;gap:8px;flex-wrap:wrap}
.info-row{display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid #f0ece4;font-size:13px}
.info-row:last-child{border-bottom:none}
.info-row span{color:#666}
.info-row strong{color:#1a1a1a}
.user-list-item{display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid #f5f5f5}
.user-list-item:last-child{border-bottom:none}
.filter-chips{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px}
.chip{padding:5px 12px;border-radius:20px;border:1px solid #ddd;font-size:12px;cursor:pointer;font-weight:500;background:#fff;transition:all .15s}
.chip.active{background:#1a3a2a;color:#fff;border-color:#1a3a2a}
.empty-state{text-align:center;padding:40px 20px;color:#888;font-size:14px}
.quick-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px;margin-top:16px}
.quick-card{background:#fff;border:1px solid #e8e4dc;border-radius:10px;padding:14px;text-align:center;cursor:pointer;transition:all .15s}
.quick-card:hover{border-color:#2d5a3d;background:#f8faf8}
.quick-card .qi{font-size:24px;display:block;margin-bottom:6px}
.quick-card .ql{font-size:12px;font-weight:600;color:#444}
.section-title{font-size:18px;font-weight:700;margin-bottom:16px;color:#1a1a1a}
.two-col{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.contact-card{background:#fff;border:1px solid #e8e4dc;border-radius:10px;padding:16px;display:flex;gap:12px}
.contact-icon{font-size:28px;flex-shrink:0}
.contact-name{font-size:14px;font-weight:600}
.contact-role{font-size:12px;color:#666;margin-bottom:6px}
.contact-detail{font-size:12px;color:#444}
.search-input{width:100%;padding:8px 12px;border:1.5px solid #ddd;border-radius:8px;font-size:13px;font-family:inherit;outline:none}
.search-input:focus{border-color:#2d5a3d}
/* Highlight for current user complaints */
.my-complaint{background:#f8fef9;border-left:3px solid #28a745}
`;

function Badge({ children, type = "gray" }) {
  const map = { green: "badge-green", amber: "badge-amber", red: "badge-red", blue: "badge-blue", gray: "badge-gray", purple: "badge-purple" };
  return <span className={`badge ${map[type] || "badge-gray"}`}>{children}</span>;
}

function statusBadge(status) {
  const map = { "Resolved": "green", "In Progress": "blue", "Acknowledged": "amber", "Pending": "amber", "Rejected": "red", "Operational": "green", "Active": "green", "partial": "amber", "offline": "red" };
  return <Badge type={map[status] || "gray"}>{status}</Badge>;
}

function reqStatusBadge(status) {
  const map = { "pending": "amber", "approved": "green", "rejected": "red" };
  return <Badge type={map[status] || "gray"}>{status.charAt(0).toUpperCase() + status.slice(1)}</Badge>;
}

// ── LOGIN / REGISTER ─────────────────────────────────────────
function AuthPage({ onLogin }) {
  const [tab, setTab] = useState("login");
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [regForm, setRegForm] = useState({ name: "", aadhar: "", phone: "", email: "", village: "", sector: "", reason: "" });
  const [err, setErr] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const doLogin = (e) => {
    e.preventDefault();
    setErr("");
    if (!loginForm.username || !loginForm.password) { setErr("Username and password required."); return; }
    setLoading(true);
    setTimeout(() => {
      const users = getStorage(STORAGE_KEY, SEED_USERS);
      const user = users.find(u => (u.username === loginForm.username.trim() || u.email === loginForm.username.trim()) && u.password === loginForm.password);
      if (!user) { setErr("Invalid username or password."); setLoading(false); return; }
      if (!user.isActive) { setErr("Account deactivated. Contact admin."); setLoading(false); return; }
      setStorage(SESSION_KEY, user);
      onLogin(user);
      setLoading(false);
    }, 600);
  };

  const doRegister = (e) => {
    e.preventDefault();
    setErr(""); setSuccess("");
    if (!regForm.name || regForm.name.length < 2) { setErr("Enter full name (min 2 chars)."); return; }
    if (!/^\d{12}$/.test(regForm.aadhar)) { setErr("Aadhar must be exactly 12 digits."); return; }
    if (!/^[6-9]\d{9}$/.test(regForm.phone)) { setErr("Enter valid 10-digit phone starting with 6-9."); return; }
    if (!regForm.village) { setErr("Village is required."); return; }
    if (regForm.email && !/^\S+@\S+\.\S+$/.test(regForm.email)) { setErr("Enter valid email."); return; }
    setLoading(true);
    setTimeout(() => {
      const requests = getStorage("svp_requests", SEED_REGISTRATION_REQUESTS);
      const dup = requests.find(r => r.aadhar === regForm.aadhar);
      if (dup) { setErr("This Aadhar is already registered."); setLoading(false); return; }
      const users = getStorage(STORAGE_KEY, SEED_USERS);
      const dupUser = users.find(u => u.aadhar === regForm.aadhar);
      if (dupUser) { setErr("Aadhar already linked to an account."); setLoading(false); return; }
      const newReq = { id: "r" + Date.now(), ...regForm, status: "pending", submittedAt: new Date().toISOString().split("T")[0] };
      setStorage("svp_requests", [...requests, newReq]);
      setSuccess("✅ Registration request submitted! Admin will review and create your account.");
      setRegForm({ name: "", aadhar: "", phone: "", email: "", village: "", sector: "", reason: "" });
      setLoading(false);
    }, 700);
  };

  return (
    <div className="login-wrap">
      <div className="login-card">
        <div className="login-logo">🌾 Smart Village Portal</div>
        <div className="login-tagline">Dhanaura Village · Mehsana, Gujarat — Digital Services</div>

        <div className="tabs">
          <button className={`tab ${tab === "login" ? "active" : ""}`} onClick={() => { setTab("login"); setErr(""); setSuccess(""); }}>Login</button>
          <button className={`tab ${tab === "register" ? "active" : ""}`} onClick={() => { setTab("register"); setErr(""); setSuccess(""); }}>Register</button>
        </div>

        {tab === "login" ? (
          <>
            <div className="demo-box">
              <strong>Demo Accounts</strong>
              <div>
                <b>admin</b> / Admin@123 — Admin Portal<br />
                <b>sarpanch</b> / Sarpa@123 — Sarpanch Portal<br />
                <b>villager</b> / Villa@123 — Villager Portal
              </div>
            </div>
            <form onSubmit={doLogin}>
              <div className="form-group">
                <label className="form-label">Username or Email</label>
                <input className={`form-control ${err && !loginForm.username ? "err" : ""}`} value={loginForm.username} onChange={e => setLoginForm(p => ({ ...p, username: e.target.value }))} placeholder="e.g. admin" />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <input type="password" className="form-control" value={loginForm.password} onChange={e => setLoginForm(p => ({ ...p, password: e.target.value }))} placeholder="••••••••" />
              </div>
              {err && <div className="err-msg">❌ {err}</div>}
              <button type="submit" className="btn btn-primary btn-full" disabled={loading}>{loading ? "Logging in..." : "Login to Portal"}</button>
            </form>
          </>
        ) : (
          <>
            <p className="muted mb-16" style={{ fontSize: 13 }}>Submit your details for admin approval. Once approved, you'll receive login credentials.</p>
            <form onSubmit={doRegister}>
              <div className="grid-2">
                <div className="form-group"><label className="form-label">Full Name *</label><input className="form-control" value={regForm.name} onChange={e => setRegForm(p => ({ ...p, name: e.target.value }))} placeholder="As per Aadhar" /></div>
                <div className="form-group"><label className="form-label">Aadhar No. *</label><input className="form-control" value={regForm.aadhar} maxLength={12} onChange={e => setRegForm(p => ({ ...p, aadhar: e.target.value.replace(/\D/g, "") }))} placeholder="12-digit number" /></div>
              </div>
              <div className="grid-2">
                <div className="form-group"><label className="form-label">Phone *</label><input className="form-control" value={regForm.phone} maxLength={10} onChange={e => setRegForm(p => ({ ...p, phone: e.target.value.replace(/\D/g, "") }))} placeholder="10-digit mobile" /></div>
                <div className="form-group"><label className="form-label">Email</label><input className="form-control" value={regForm.email} onChange={e => setRegForm(p => ({ ...p, email: e.target.value.trim() }))} placeholder="Optional" /></div>
              </div>
              <div className="grid-2">
                <div className="form-group"><label className="form-label">Village *</label><input className="form-control" value={regForm.village} onChange={e => setRegForm(p => ({ ...p, village: e.target.value }))} placeholder="Your village" /></div>
                <div className="form-group"><label className="form-label">Sector / Ward</label><input className="form-control" value={regForm.sector} onChange={e => setRegForm(p => ({ ...p, sector: e.target.value }))} placeholder="Optional" /></div>
              </div>
              <div className="form-group"><label className="form-label">Reason for Registration</label><textarea className="form-control" value={regForm.reason} onChange={e => setRegForm(p => ({ ...p, reason: e.target.value }))} placeholder="Why do you need access?" /></div>
              {err && <div className="err-msg">❌ {err}</div>}
              {success && <div className="alert alert-success">{success}</div>}
              <button type="submit" className="btn btn-primary btn-full" disabled={loading}>{loading ? "Submitting..." : "Submit Registration Request"}</button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

// ── DASHBOARD ────────────────────────────────────────────────
function DashboardPage({ user, setPage }) {
  const [zoneState, setZoneState] = useState([true, true, true, true, false, true, true, true]);
  useEffect(() => {
    const t = setInterval(() => {
      setZoneState(prev => prev.map((v, i) => i === 4 ? false : Math.random() > 0.15 ? true : v));
    }, 3500);
    return () => clearInterval(t);
  }, []);

  const complaints = getStorage("svp_complaints", SEED_COMPLAINTS);
  const activeComplaints = complaints.filter(c => c.status !== "Resolved" && c.status !== "Rejected").length;
  const myComplaints = complaints.filter(c => c.userId === user.id);

  const dateLabel = new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  const updates = [
    "Water supply restored in Sector-A after borewell repair",
    "Road repair on SH-42 near market completed — 3 May 2026",
    "PHC medicine supply dispatch approved by District HQ",
    "Zone-E street light tender issued — repair by 15 May",
    "PM Kisan 3rd instalment credited to 2,840 farmers",
    "New Anganwadi centre opens in Sector-D from 1 June",
  ];

  const isAdmin = user.role === "admin" || user.role === "sarpanch";

  return (
    <div className="page">
      <div className="live-strip">
        <div className="live-dot" />
        <div className="live-text">{updates.join("  ·  ")}</div>
      </div>

      <div className="dash-head">
        <div>
          <div className="dash-title">Welcome, {user.name.split(" ")[0]} 👋</div>
          <div className="dash-sub">{VILLAGE_DATA.name} · {VILLAGE_DATA.district} · {dateLabel}</div>
        </div>
        <button className="btn btn-primary" onClick={() => setPage("complaint")}>📣 File Complaint</button>
      </div>

      <div className="stat-grid">
        <div className="stat-card sv-green">
          <div className="stat-label">Population</div>
          <div className="stat-value">{VILLAGE_DATA.population.toLocaleString("en-IN")}</div>
          <div className="stat-sub">↑ 2.3% from last year</div>
        </div>
        <div className="stat-card sv-blue">
          <div className="stat-label">Households</div>
          <div className="stat-value">{VILLAGE_DATA.households.toLocaleString("en-IN")}</div>
          <div className="stat-sub">38 new this year</div>
        </div>
        <div className="stat-card sv-amber">
          <div className="stat-label">Active Complaints</div>
          <div className="stat-value">{activeComplaints}</div>
          <div className="stat-sub">Needs attention</div>
        </div>
        <div className="stat-card sv-red">
          <div className="stat-label">Water Tank Level</div>
          <div className="stat-value">{VILLAGE_DATA.waterTankLevel}%</div>
          <div className="stat-sub">Refill: Tomorrow 6 AM</div>
        </div>
      </div>

      <div className="panel-grid">
        <div className="card">
          <div className="card-header">
            <div><div className="card-title">💧 Water Supply</div><div className="card-sub">Main overhead tank</div></div>
            <Badge type="green">Normal</Badge>
          </div>
          <div className="card-body">
            <div style={{ textAlign: "center", marginBottom: 12 }}>
              <div className="water-ring" style={{ background: `conic-gradient(#1e6e3a ${VILLAGE_DATA.waterTankLevel * 3.6}deg, #e8e4dc 0deg)` }}>
                <div className="water-inner">{VILLAGE_DATA.waterTankLevel}%</div>
              </div>
            </div>
            <div className="info-row"><span>Supply Hours</span><strong>5 AM – 9 AM</strong></div>
            <div className="info-row"><span>Households Covered</span><strong>3,100 / 3,240</strong></div>
            <div className="info-row"><span>Source</span><strong>Underground Borewell</strong></div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div><div className="card-title">⚡ Electricity</div><div className="card-sub">Zone-wise status</div></div>
            <Badge type="green">Active</Badge>
          </div>
          <div className="card-body">
            <div className="zone-grid">
              {["Zone-A", "Zone-B", "Zone-C", "Zone-D", "Zone-E", "Zone-F", "Zone-G", "Zone-H"].map((z, i) => (
                <div key={z} className={`zone ${zoneState[i] ? "on" : ""}`}>{z}</div>
              ))}
            </div>
            <div className="info-row"><span>Supply Today</span><strong>{VILLAGE_DATA.electricityHours} hrs</strong></div>
            <div className="info-row"><span>Load Shedding</span><strong>{VILLAGE_DATA.loadSheddingHours} hrs (11PM–5AM)</strong></div>
            <div className="info-row"><span>Zone-E Status</span><strong style={{ color: "#A32D2D" }}>Offline (repair pending)</strong></div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div><div className="card-title">🏗️ Development Progress</div><div className="card-sub">Ongoing projects</div></div>
          </div>
          <div className="card-body">
            {[["Road Construction — SH-42", 61, "#BA7517"], ["School Renovation — Govt. Primary", 95, "#1e6e3a"], ["Water Pipeline Extension", 55, "#185FA5"], ["Solar Street Lights — Zone-E", 40, "#A32D2D"], ["Community Hall Renovation", 82, "#1e6e3a"]].map(([label, val, color]) => (
              <div key={label} className="proj-row">
                <div className="proj-head"><span style={{ fontSize: 12 }}>{label}</span><strong style={{ fontSize: 12 }}>{val}%</strong></div>
                <div className="proj-bar"><div className="proj-fill" style={{ width: val + "%", background: color }} /></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="panel-grid">
        <div className="card">
          <div className="card-header">
            <div><div className="card-title">🏘️ Village Info</div><div className="card-sub">{VILLAGE_DATA.district} District</div></div>
          </div>
          <div className="card-body">
            <div className="info-row"><span>📍 Location</span><strong>{VILLAGE_DATA.block} Block, {VILLAGE_DATA.district}</strong></div>
            <div className="info-row"><span>🗺️ Area</span><strong>{VILLAGE_DATA.area}</strong></div>
            <div className="info-row"><span>🏫 Schools</span><strong>{VILLAGE_DATA.schoolCount} (2 Govt, 2 Private)</strong></div>
            <div className="info-row"><span>🏥 PHC / CHC</span><strong>{VILLAGE_DATA.phcCount} + 1 CHC</strong></div>
            <div className="info-row"><span>🌾 Main Crops</span><strong>{VILLAGE_DATA.mainCrops.join(", ")}</strong></div>
            <div className="info-row"><span>🗳️ Sarpanch</span><strong>{VILLAGE_DATA.sarpanch}</strong></div>
            <div className="info-row"><span>📅 Last Election</span><strong>{VILLAGE_DATA.lastElection}</strong></div>
            <div className="info-row"><span>📖 Literacy Rate</span><strong>{VILLAGE_DATA.literacyRate}%</strong></div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div><div className="card-title">🗂️ {isAdmin ? "Recent Complaints" : "My Complaints"}</div><div className="card-sub">{isAdmin ? "Latest submissions" : "Your filed complaints"}</div></div>
            <button className="btn btn-ghost btn-sm" onClick={() => setPage("complaints-list")}>View All →</button>
          </div>
          <div className="card-body">
            {(isAdmin ? complaints.slice(0, 4) : myComplaints.slice(0, 4)).length === 0 ? (
              <div className="empty-state">No complaints yet. <button className="btn btn-sm btn-ghost" onClick={() => setPage("complaint")}>File one</button></div>
            ) : (
              (isAdmin ? complaints.slice(0, 4) : myComplaints.slice(0, 4)).map(c => (
                <div key={c.id} className="complaint-item">
                  <div>
                    <div className="complaint-cat">{c.category}</div>
                    <div className="complaint-title" style={{ fontSize: 13 }}>{c.title}</div>
                    <div className="complaint-meta">{c.village} · {c.createdAt}</div>
                  </div>
                  {statusBadge(c.status)}
                </div>
              ))
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div><div className="card-title">⚡ Quick Access</div></div>
          </div>
          <div className="card-body">
            <div className="quick-grid">
              {[["📣", "Complaint", "complaint"], ["📋", "Schemes", "schemes"], ["🏗️", "Infrastructure", "infrastructure"], ["📞", "Contacts", "contacts"]].map(([icon, label, pg]) => (
                <div key={label} className="quick-card" onClick={() => setPage(pg)}>
                  <span className="qi">{icon}</span>
                  <span className="ql">{label}</span>
                </div>
              ))}
              {isAdmin && [["👤", "Admin Panel", "admin"], ["👥", "Villagers", "villagers"]].map(([icon, label, pg]) => (
                <div key={label} className="quick-card" onClick={() => setPage(pg)} style={{ borderColor: "#2d5a3d" }}>
                  <span className="qi">{icon}</span>
                  <span className="ql">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── FILE COMPLAINT ───────────────────────────────────────────
function ComplaintPage({ user, notify, setPage }) {
  const [form, setForm] = useState({ name: user.name, phone: user.phone || "", village: user.village || "", category: "Water Supply", title: "", description: "", priority: "Medium" });
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const upd = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const submit = (e) => {
    e.preventDefault();
    if (!form.name || !form.phone || !form.village || !form.title || !form.description) { notify("Please fill all required fields.", "error"); return; }
    setLoading(true);
    setTimeout(() => {
      const complaints = getStorage("svp_complaints", SEED_COMPLAINTS);
      const newC = { id: "c" + Date.now(), userId: user.id, ...form, status: "Pending", adminNote: "", createdAt: new Date().toISOString().split("T")[0], updatedAt: new Date().toISOString().split("T")[0] };
      setStorage("svp_complaints", [...complaints, newC]);
      notify("Complaint submitted successfully!", "success");
      setDone(true);
      setLoading(false);
    }, 600);
  };

  if (done) return (
    <div className="page-sm">
      <div className="card" style={{ textAlign: "center", padding: 40 }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>✅</div>
        <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Complaint Submitted!</div>
        <div className="muted mb-16">Your complaint has been registered. Admin will review and take action.</div>
        <div className="flex-gap-8" style={{ justifyContent: "center" }}>
          <button className="btn btn-ghost" onClick={() => setPage("complaints-list")}>View My Complaints</button>
          <button className="btn btn-primary" onClick={() => setDone(false)}>File Another</button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="page-sm">
      <div className="card">
        <div className="card-header">
          <div><div className="card-title">📣 File a Complaint</div><div className="card-sub">Report any village issue for quick action</div></div>
          <button className="btn btn-ghost btn-sm" onClick={() => setPage("complaints-list")}>View All</button>
        </div>
        <div className="card-body">
          <form onSubmit={submit}>
            <div className="grid-2">
              <div className="form-group"><label className="form-label">Full Name *</label><input className="form-control" value={form.name} onChange={e => upd("name", e.target.value)} /></div>
              <div className="form-group"><label className="form-label">Phone *</label><input className="form-control" value={form.phone} onChange={e => upd("phone", e.target.value)} /></div>
            </div>
            <div className="grid-2">
              <div className="form-group"><label className="form-label">Village *</label><input className="form-control" value={form.village} onChange={e => upd("village", e.target.value)} /></div>
              <div className="form-group"><label className="form-label">Category *</label>
                <select className="form-control" value={form.category} onChange={e => upd("category", e.target.value)}>
                  {["Water Supply", "Electricity", "Road Damage", "Sanitation / Drainage", "Health Centre", "Street Lights", "School / Education", "Other"].map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group"><label className="form-label">Title *</label><input className="form-control" value={form.title} onChange={e => upd("title", e.target.value)} placeholder="Brief subject" /></div>
            <div className="form-group"><label className="form-label">Description *</label><textarea className="form-control" value={form.description} onChange={e => upd("description", e.target.value)} placeholder="Describe the problem in detail..." /></div>
            <div className="form-group"><label className="form-label">Priority</label>
              <select className="form-control" value={form.priority} onChange={e => upd("priority", e.target.value)}>
                {["Low", "Medium", "High", "Critical"].map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>{loading ? "Submitting..." : "Submit Complaint"}</button>
          </form>
        </div>
      </div>
    </div>
  );
}

// ── COMPLAINTS LIST ──────────────────────────────────────────
function ComplaintsListPage({ user, notify }) {
  const [complaints, setComplaints] = useState(getStorage("svp_complaints", SEED_COMPLAINTS));
  const [filter, setFilter] = useState("All");
  const [selectedId, setSelectedId] = useState(null);
  const [adminNote, setAdminNote] = useState("");
  const isAdmin = user.role === "admin" || user.role === "sarpanch";

  const reload = () => setComplaints(getStorage("svp_complaints", SEED_COMPLAINTS));
  const displayed = isAdmin
    ? (filter === "All" ? complaints : complaints.filter(c => c.status === filter))
    : complaints.filter(c => c.userId === user.id);

  const selected = complaints.find(c => c.id === selectedId);

  const updateStatus = (id, status) => {
    const updated = complaints.map(c => c.id === id ? { ...c, status, adminNote, updatedAt: new Date().toISOString().split("T")[0] } : c);
    setStorage("svp_complaints", updated); setComplaints(updated); setSelectedId(null); notify(`Status updated to ${status}`, "success");
  };

  const priorityColor = { Low: "gray", Medium: "amber", High: "amber", Critical: "red" };

  return (
    <div className="page">
      <div className="flex-between mb-16">
        <div>
          <div className="section-title" style={{ marginBottom: 4 }}>{isAdmin ? "📋 All Complaints" : "📋 My Complaints"}</div>
          <div className="muted">{displayed.length} complaints{!isAdmin && " filed by you"}</div>
        </div>
      </div>

      {isAdmin && (
        <div className="filter-chips mb-16">
          {["All", "Pending", "Acknowledged", "In Progress", "Resolved", "Rejected"].map(f => (
            <button key={f} className={`chip ${filter === f ? "active" : ""}`} onClick={() => setFilter(f)}>{f}</button>
          ))}
        </div>
      )}

      {displayed.length === 0 ? <div className="card"><div className="empty-state">No complaints found.</div></div> : (
        <div className="card">
          <div className="card-body" style={{ padding: 0 }}>
            {displayed.map((c, i) => (
              <div key={c.id} className={`complaint-item ${c.userId === user.id ? "my-complaint" : ""}`} style={{ padding: "14px 20px" }}>
                <div style={{ flex: 1 }}>
                  <div className="flex-gap-8" style={{ marginBottom: 4 }}>
                    <Badge type={priorityColor[c.priority] || "gray"}>{c.priority}</Badge>
                    {statusBadge(c.status)}
                    <span className="muted" style={{ fontSize: 11 }}>{c.category}</span>
                  </div>
                  <div className="complaint-title">{c.title}</div>
                  <div className="complaint-meta">{c.name} · {c.village} · {c.createdAt}</div>
                  {c.adminNote && <div className="muted mt-8" style={{ fontSize: 12, fontStyle: "italic" }}>📌 Admin: {c.adminNote}</div>}
                  {isAdmin && (
                    <div className="complaint-actions">
                      {c.status !== "Acknowledged" && <button className="btn btn-ghost btn-sm" onClick={() => { setSelectedId(c.id); setAdminNote(c.adminNote || ""); }}>✏️ Update Status</button>}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedId && selected && (
        <div className="modal-overlay" onClick={() => setSelectedId(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div><div className="card-title">Update Complaint</div><div className="card-sub">{selected.title}</div></div>
              <button className="modal-close" onClick={() => setSelectedId(null)}>×</button>
            </div>
            <div className="modal-body">
              <div className="form-group"><label className="form-label">Admin Note</label><textarea className="form-control" value={adminNote} onChange={e => setAdminNote(e.target.value)} placeholder="Note about action taken..." /></div>
              <div className="flex-gap-8">
                <button className="btn btn-ghost btn-sm" onClick={() => updateStatus(selectedId, "Acknowledged")}>Acknowledge</button>
                <button className="btn btn-primary btn-sm" onClick={() => updateStatus(selectedId, "In Progress")}>Mark In Progress</button>
                <button className="btn btn-success btn-sm" onClick={() => updateStatus(selectedId, "Resolved")}>Mark Resolved</button>
                <button className="btn btn-danger btn-sm" onClick={() => updateStatus(selectedId, "Rejected")}>Reject</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── INFRASTRUCTURE ───────────────────────────────────────────
function InfrastructurePage() {
  const statusColor = { operational: "green", partial: "amber", offline: "red" };
  return (
    <div className="page">
      <div className="flex-between mb-16">
        <div><div className="section-title" style={{ marginBottom: 2 }}>🏗️ Village Infrastructure</div><div className="muted">Live status of all village assets — {VILLAGE_DATA.name}</div></div>
      </div>
      <div className="infra-grid">
        {INFRA_DATA.map(item => (
          <div key={item.title} className="infra-card">
            <div className="infra-header" style={{ background: item.color + "18", borderBottom: `2px solid ${item.color}` }}>
              <div>
                <div className="infra-icon">{item.icon}</div>
                <div className="infra-title">{item.title}</div>
              </div>
              <Badge type={statusColor[item.status] || "gray"}>{item.statusText}</Badge>
            </div>
            <div className="infra-body">
              {item.items.map(([k, v]) => (
                <div key={k} className="infra-row"><span>{k}</span><strong>{v}</strong></div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── SCHEMES ─────────────────────────────────────────────────
function SchemesPage() {
  const [cat, setCat] = useState("All");
  const cats = ["All", ...new Set(SCHEMES_DATA.map(s => s.cat))];
  const shown = cat === "All" ? SCHEMES_DATA : SCHEMES_DATA.filter(s => s.cat === cat);
  return (
    <div className="page">
      <div className="flex-between mb-16">
        <div><div className="section-title" style={{ marginBottom: 2 }}>📋 Government Schemes</div><div className="muted">Central & State welfare schemes for {VILLAGE_DATA.district} District, {VILLAGE_DATA.state}</div></div>
      </div>
      <div className="filter-chips">
        {cats.map(c => <button key={c} className={`chip ${cat === c ? "active" : ""}`} onClick={() => setCat(c)}>{c}</button>)}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: 14 }}>
        {shown.map(s => (
          <div key={s.title} className="scheme-card">
            <div className="scheme-top">
              <div className="scheme-icon">{s.icon}</div>
              <div>
                <div className="scheme-title">{s.title}</div>
                <div className="scheme-desc">{s.desc}</div>
                <div className="flex-gap-8 mt-8">
                  <Badge type={s.status === "Active" ? "green" : "amber"}>{s.status}</Badge>
                  <Badge type="blue">{s.benefit}</Badge>
                </div>
              </div>
            </div>
            <div className="scheme-footer">
              <span className="muted" style={{ fontSize: 12 }}>{s.dept}</span>
              <a href={s.link} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm">🌐 Apply Online</a>
            </div>
            <div style={{ padding: "0 16px 12px", fontSize: 11, color: "#666" }}>
              <strong>Documents needed:</strong> {s.docs.join(", ")}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── CONTACTS ─────────────────────────────────────────────────
function ContactsPage() {
  return (
    <div className="page">
      <div className="flex-between mb-16">
        <div><div className="section-title" style={{ marginBottom: 2 }}>📞 Village Contacts</div><div className="muted">Important contacts for {VILLAGE_DATA.name}</div></div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 14 }}>
        {CONTACTS_DATA.map(c => (
          <div key={c.name} className="contact-card">
            <div className="contact-icon">{c.icon}</div>
            <div>
              <div className="contact-name">{c.name}</div>
              <div className="contact-role">{c.role}</div>
              <div className="contact-detail">📱 {c.phone}</div>
              <div className="contact-detail">✉️ {c.email}</div>
            </div>
          </div>
        ))}
      </div>
      <div className="card mt-20">
        <div className="card-header"><div className="card-title">🆘 Emergency Numbers</div></div>
        <div className="card-body">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 12 }}>
            {[["Police", "100"], ["Fire", "101"], ["Ambulance", "108"], ["Disaster", "112"], ["Women Helpline", "1091"], ["Child Helpline", "1098"]].map(([label, num]) => (
              <div key={label} style={{ background: "#f8faf8", border: "1px solid #e8e4dc", borderRadius: 8, padding: "12px", textAlign: "center" }}>
                <div style={{ fontSize: 11, color: "#666", marginBottom: 4 }}>{label}</div>
                <div style={{ fontSize: 20, fontWeight: 700, color: "#1a3a2a" }}>{num}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── VILLAGERS PAGE ────────────────────────────────────────────
function VillagersPage() {
  const [users] = useState(getStorage(STORAGE_KEY, SEED_USERS));
  const [search, setSearch] = useState("");
  const villagers = users.filter(u => {
    const q = search.toLowerCase();
    return !q || u.name.toLowerCase().includes(q) || u.village.toLowerCase().includes(q) || u.username.toLowerCase().includes(q);
  });
  const roleColor = { admin: "red", sarpanch: "blue", officer: "purple", villager: "green" };
  return (
    <div className="page">
      <div className="flex-between mb-16">
        <div><div className="section-title" style={{ marginBottom: 2 }}>👥 Registered Villagers</div><div className="muted">{users.length} accounts registered</div></div>
      </div>
      <div className="mb-16"><input className="search-input" placeholder="Search by name, village, or username..." value={search} onChange={e => setSearch(e.target.value)} /></div>
      <div className="card">
        <div className="card-body" style={{ padding: 0 }}>
          {villagers.map(u => (
            <div key={u.id} className="user-list-item" style={{ padding: "12px 20px" }}>
              <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                <div style={{ width: 40, height: 40, borderRadius: "50%", background: "#1a3a2a", color: "#a8d5a2", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 14, flexShrink: 0 }}>
                  {u.name.split(" ").map(p => p[0]).join("").toUpperCase().slice(0, 2)}
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{u.name}</div>
                  <div className="muted">@{u.username} · {u.village} · {u.phone || "No phone"}</div>
                </div>
              </div>
              <div className="flex-gap-8">
                <Badge type={roleColor[u.role] || "gray"}>{u.role}</Badge>
                <Badge type={u.isActive ? "green" : "red"}>{u.isActive ? "Active" : "Inactive"}</Badge>
              </div>
            </div>
          ))}
          {villagers.length === 0 && <div className="empty-state">No users found.</div>}
        </div>
      </div>
    </div>
  );
}

// ── ADMIN PAGE ────────────────────────────────────────────────
function AdminPage({ notify }) {
  const [users, setUsers] = useState(getStorage(STORAGE_KEY, SEED_USERS));
  const [requests, setRequests] = useState(getStorage("svp_requests", SEED_REGISTRATION_REQUESTS));
  const [complaints] = useState(getStorage("svp_complaints", SEED_COMPLAINTS));
  const [tab, setTab] = useState("requests");
  const [search, setSearch] = useState("");
  const [reqFilter, setReqFilter] = useState("All");
  const [approveId, setApproveId] = useState(null);
  const [approvePass, setApprovePass] = useState("");
  const [approveNote, setApproveNote] = useState("");

  const reload = () => {
    setUsers(getStorage(STORAGE_KEY, SEED_USERS));
    setRequests(getStorage("svp_requests", SEED_REGISTRATION_REQUESTS));
  };

  const filteredReqs = reqFilter === "All" ? requests : requests.filter(r => r.status === reqFilter.toLowerCase());
  const filteredUsers = users.filter(u => {
    const q = search.toLowerCase();
    return !q || u.name.toLowerCase().includes(q) || u.username.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q);
  });

  const approveReq = () => {
    if (!approvePass || approvePass.length < 6) { notify("Password must be at least 6 characters", "error"); return; }
    const req = requests.find(r => r.id === approveId);
    if (!req) return;
    const newUser = { id: "u" + Date.now(), name: req.name, username: req.name.toLowerCase().replace(/\s+/g, "_").slice(0, 15) + "_" + Date.now().toString().slice(-4), email: req.email, password: approvePass, role: "villager", phone: req.phone, village: req.village, aadhar: req.aadhar, joinedAt: new Date().toISOString().split("T")[0], isActive: true };
    const newUsers = [...users, newUser];
    setStorage(STORAGE_KEY, newUsers);
    setUsers(newUsers);
    const newReqs = requests.map(r => r.id === approveId ? { ...r, status: "approved", adminNote: approveNote, approvedAt: new Date().toISOString().split("T")[0] } : r);
    setStorage("svp_requests", newReqs);
    setRequests(newReqs);
    notify(`Approved. Username: ${newUser.username}`, "success");
    setApproveId(null); setApprovePass(""); setApproveNote("");
  };

  const rejectReq = (id, reason) => {
    const newReqs = requests.map(r => r.id === id ? { ...r, status: "rejected", adminNote: reason, rejectedAt: new Date().toISOString().split("T")[0] } : r);
    setStorage("svp_requests", newReqs);
    setRequests(newReqs);
    notify("Request rejected", "success");
  };

  const toggleUser = (id) => {
    const newUsers = users.map(u => u.id === id ? { ...u, isActive: !u.isActive } : u);
    setStorage(STORAGE_KEY, newUsers);
    setUsers(newUsers);
    notify("User status updated", "success");
  };

  const pendingCount = requests.filter(r => r.status === "pending").length;
  const roleColor = { admin: "red", sarpanch: "blue", officer: "purple", villager: "green" };

  return (
    <div className="page">
      <div className="flex-between mb-16">
        <div><div className="section-title" style={{ marginBottom: 2 }}>👤 Admin Portal</div><div className="muted">User management, registrations & village overview</div></div>
        <button className="btn btn-ghost btn-sm" onClick={reload}>🔄 Refresh</button>
      </div>

      <div className="stat-grid mb-20">
        <div className="stat-card sv-green"><div className="stat-label">Total Users</div><div className="stat-value">{users.length}</div></div>
        <div className="stat-card sv-amber"><div className="stat-label">Pending Requests</div><div className="stat-value">{pendingCount}</div></div>
        <div className="stat-card sv-blue"><div className="stat-label">Total Complaints</div><div className="stat-value">{complaints.length}</div></div>
        <div className="stat-card sv-red"><div className="stat-label">Active Issues</div><div className="stat-value">{complaints.filter(c => c.status !== "Resolved" && c.status !== "Rejected").length}</div></div>
      </div>

      <div className="tabs">
        <button className={`tab ${tab === "requests" ? "active" : ""}`} onClick={() => setTab("requests")}>Registration Requests {pendingCount > 0 && <Badge type="amber">{pendingCount}</Badge>}</button>
        <button className={`tab ${tab === "users" ? "active" : ""}`} onClick={() => setTab("users")}>Manage Users</button>
        <button className={`tab ${tab === "overview" ? "active" : ""}`} onClick={() => setTab("overview")}>Village Stats</button>
      </div>

      {tab === "requests" && (
        <div className="card">
          <div className="card-header">
            <div className="card-title">📝 Registration Requests</div>
            <div className="flex-gap-8">
              {["All", "Pending", "Approved", "Rejected"].map(f => (
                <button key={f} className={`chip ${reqFilter === f ? "active" : ""}`} onClick={() => setReqFilter(f)}>{f}</button>
              ))}
            </div>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            {filteredReqs.length === 0 && <div className="empty-state">No requests.</div>}
            {filteredReqs.map(r => (
              <div key={r.id} className="req-item" style={{ padding: "14px 20px" }}>
                <div className="flex-between">
                  <div>
                    <div className="req-name">{r.name}</div>
                    <div className="req-detail">📱 {r.phone} · 🪪 {r.aadhar} · 📍 {r.village}{r.sector ? ", " + r.sector : ""}</div>
                    {r.email && <div className="req-detail">✉️ {r.email}</div>}
                    {r.reason && <div className="req-detail" style={{ marginTop: 2 }}>💬 {r.reason}</div>}
                    <div className="req-detail">Submitted: {r.submittedAt}</div>
                    {r.adminNote && <div className="req-detail" style={{ fontStyle: "italic", color: "#666" }}>Note: {r.adminNote}</div>}
                  </div>
                  {reqStatusBadge(r.status)}
                </div>
                {r.status === "pending" && (
                  <div className="req-actions">
                    <button className="btn btn-success btn-sm" onClick={() => { setApproveId(r.id); setApprovePass(""); setApproveNote(""); }}>✅ Approve</button>
                    <button className="btn btn-danger btn-sm" onClick={() => { const reason = window.prompt("Reason for rejection:"); if (reason) rejectReq(r.id, reason); }}>❌ Reject</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "users" && (
        <div className="card">
          <div className="card-header">
            <div className="card-title">👥 All Users</div>
            <input className="search-input" style={{ width: 220 }} placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            {filteredUsers.map(u => (
              <div key={u.id} className="user-list-item" style={{ padding: "12px 20px" }}>
                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <div style={{ width: 38, height: 38, borderRadius: "50%", background: "#1a3a2a", color: "#a8d5a2", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 13, flexShrink: 0 }}>
                    {u.name.split(" ").map(p => p[0]).join("").toUpperCase().slice(0, 2)}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{u.name}</div>
                    <div className="muted">@{u.username} · {u.email || "no email"} · {u.village}</div>
                  </div>
                </div>
                <div className="flex-gap-8">
                  <Badge type={roleColor[u.role] || "gray"}>{u.role}</Badge>
                  <Badge type={u.isActive ? "green" : "red"}>{u.isActive ? "Active" : "Inactive"}</Badge>
                  {u.role !== "admin" && (
                    <button className="btn btn-ghost btn-sm" onClick={() => toggleUser(u.id)}>{u.isActive ? "Deactivate" : "Activate"}</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "overview" && (
        <div className="panel-grid">
          <div className="card">
            <div className="card-header"><div className="card-title">📊 Village Demographics</div></div>
            <div className="card-body">
              {[["Population", VILLAGE_DATA.population.toLocaleString("en-IN")], ["Households", VILLAGE_DATA.households.toLocaleString("en-IN")], ["Male", VILLAGE_DATA.maleCount.toLocaleString("en-IN")], ["Female", VILLAGE_DATA.femaleCount.toLocaleString("en-IN")], ["Literacy Rate", VILLAGE_DATA.literacyRate + "%"], ["Electrified HH", "3,210 / 3,240"]].map(([k, v]) => (
                <div key={k} className="info-row"><span>{k}</span><strong>{v}</strong></div>
              ))}
            </div>
          </div>
          <div className="card">
            <div className="card-header"><div className="card-title">📋 Complaint Summary</div></div>
            <div className="card-body">
              {["Pending", "Acknowledged", "In Progress", "Resolved", "Rejected"].map(s => {
                const count = complaints.filter(c => c.status === s).length;
                return <div key={s} className="info-row"><span>{s}</span><strong>{count}</strong></div>;
              })}
              <div className="info-row" style={{ borderTop: "2px solid #eee", marginTop: 4, paddingTop: 8 }}><span><strong>Total</strong></span><strong>{complaints.length}</strong></div>
            </div>
          </div>
          <div className="card">
            <div className="card-header"><div className="card-title">👤 User Breakdown</div></div>
            <div className="card-body">
              {["admin", "sarpanch", "officer", "villager"].map(role => {
                const count = users.filter(u => u.role === role).length;
                return <div key={role} className="info-row"><span style={{ textTransform: "capitalize" }}>{role}</span><strong>{count}</strong></div>;
              })}
              <div className="info-row"><span>Inactive accounts</span><strong>{users.filter(u => !u.isActive).length}</strong></div>
            </div>
          </div>
        </div>
      )}

      {approveId && (
        <div className="modal-overlay" onClick={() => setApproveId(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div><div className="card-title">Approve Registration</div><div className="card-sub">{requests.find(r => r.id === approveId)?.name}</div></div>
              <button className="modal-close" onClick={() => setApproveId(null)}>×</button>
            </div>
            <div className="modal-body">
              <div className="alert alert-info" style={{ marginBottom: 16 }}>A new villager account will be created. Set a temporary password for them.</div>
              <div className="form-group"><label className="form-label">Password for New User *</label><input type="password" className="form-control" value={approvePass} onChange={e => setApprovePass(e.target.value)} placeholder="Min 6 characters" /></div>
              <div className="form-group"><label className="form-label">Admin Note (Optional)</label><textarea className="form-control" value={approveNote} onChange={e => setApproveNote(e.target.value)} placeholder="Any notes for this approval..." /></div>
              <div className="flex-gap-8">
                <button className="btn btn-success" onClick={approveReq}>✅ Approve & Create Account</button>
                <button className="btn btn-ghost" onClick={() => setApproveId(null)}>Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── TOP NAV ──────────────────────────────────────────────────
function TopNav({ user, page, setPage, onLogout }) {
  const isAdmin = user.role === "admin";
  const isSarpanch = user.role === "sarpanch";
  const roleColor = { admin: "role-admin", sarpanch: "role-sarpanch", villager: "role-villager", officer: "role-sarpanch" };

  const links = [
    { label: "Dashboard", key: "dashboard", show: true },
    { label: "Infrastructure", key: "infrastructure", show: true },
    { label: "Schemes", key: "schemes", show: true },
    { label: "Complaint", key: "complaint", show: true },
    { label: "My Complaints", key: "complaints-list", show: user.role === "villager" },
    { label: "All Complaints", key: "complaints-list", show: isAdmin || isSarpanch },
    { label: "Contacts", key: "contacts", show: true },
    { label: "Villagers", key: "villagers", show: isAdmin || isSarpanch },
    { label: "Admin Panel", key: "admin", show: isAdmin },
  ].filter(l => l.show);

  const initials = user.name.split(" ").map(p => p[0]).join("").toUpperCase().slice(0, 2);

  return (
    <nav className="nav">
      <div className="nav-brand" style={{ cursor: "pointer" }} onClick={() => setPage("dashboard")}>
        🌾 <span>Smart Village</span>
      </div>
      <div className="nav-links">
        {links.map(l => (
          <button key={l.key + l.label} className={`nav-link ${page === l.key ? "active" : ""}`} onClick={() => setPage(l.key)}>{l.label}</button>
        ))}
      </div>
      <div className="nav-right">
        <div className="nav-avatar">{initials}</div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
          <span className="nav-name" style={{ fontSize: 12, fontWeight: 600 }}>{user.name.split(" ")[0]}</span>
          <span className={`nav-role-badge ${roleColor[user.role] || ""}`}>{user.role}</span>
        </div>
        <button className="nav-logout" onClick={onLogout}>Logout</button>
      </div>
    </nav>
  );
}

// ── TOAST ────────────────────────────────────────────────────
function Toast({ toast }) {
  if (!toast.message) return null;
  const colors = { success: "#28a745", error: "#dc3545", info: "#185FA5" };
  return (
    <div style={{ position: "fixed", top: 70, right: 20, background: colors[toast.type] || "#333", color: "#fff", padding: "12px 20px", borderRadius: 8, fontWeight: 500, fontSize: 14, zIndex: 9999, boxShadow: "0 4px 12px rgba(0,0,0,.2)", maxWidth: 320 }}>
      {toast.message}
    </div>
  );
}

// ── MAIN APP ─────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(() => {
    const s = getStorage(SESSION_KEY, null);
    if (!s) return null;
    const allUsers = getStorage(STORAGE_KEY, SEED_USERS);
    return allUsers.find(u => u.id === s.id) || null;
  });
  const [page, setPage] = useState("dashboard");
  const [toast, setToast] = useState({ message: "", type: "info" });

  useEffect(() => {
    initUsers(); initComplaints(); initRequests();
  }, []);

  const notify = useCallback((message, type = "info") => {
    setToast({ message, type });
    setTimeout(() => setToast({ message: "", type: "info" }), 3000);
  }, []);

  const handleLogin = (u) => { setUser(u); setPage("dashboard"); };
  const handleLogout = () => { setStorage(SESSION_KEY, null); setUser(null); setPage("dashboard"); };

  if (!user) return (
    <>
      <style>{CSS}</style>
      <AuthPage onLogin={handleLogin} />
      <Toast toast={toast} />
    </>
  );

  const pageComponents = {
    dashboard: <DashboardPage user={user} setPage={setPage} />,
    complaint: <ComplaintPage user={user} notify={notify} setPage={setPage} />,
    "complaints-list": <ComplaintsListPage user={user} notify={notify} />,
    infrastructure: <InfrastructurePage />,
    schemes: <SchemesPage />,
    contacts: <ContactsPage />,
    villagers: (user.role === "admin" || user.role === "sarpanch") ? <VillagersPage /> : <DashboardPage user={user} setPage={setPage} />,
    admin: user.role === "admin" ? <AdminPage notify={notify} /> : <DashboardPage user={user} setPage={setPage} />,
  };

  return (
    <>
      <style>{CSS}</style>
      <div className="app">
        <TopNav user={user} page={page} setPage={setPage} onLogout={handleLogout} />
        {pageComponents[page] || <DashboardPage user={user} setPage={setPage} />}
      </div>
      <Toast toast={toast} />
    </>
  );
}
