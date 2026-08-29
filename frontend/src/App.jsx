import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Boxes,
  AlertTriangle,
  PlusCircle,
  RefreshCw,
  Search,
  History,
  LayoutDashboard,
  BarChart3,
  IndianRupee,
  Layers,
  ArrowUpRight,
  ArrowDownRight,
  X,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
} from "chart.js";
import { Bar, Doughnut } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const API_BASE_URL = "http://127.0.0.1:8000/api";

export default function App() {
  const [activeTab, setActiveTab] = useState("inventory");
  const [assets, setAssets] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(false);

  // Top banner alert state
  const [bannerAlert, setBannerAlert] = useState({ show: false, message: "", type: "success" });

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAdjustModal, setShowAdjustModal] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState(null);

  // Form states
  const [newAsset, setNewAsset] = useState({
    name: "",
    sku: "",
    category: "",
    quantity: 0,
    min_threshold: 5,
    unit_price: 0.0,
  });

  const [adjustment, setAdjustment] = useState({
    transaction_type: "STOCK_IN",
    quantity: 1,
    notes: "",
  });

  const triggerTopAlert = (message, type = "success") => {
    setBannerAlert({ show: true, message, type });
    setTimeout(() => {
      setBannerAlert({ show: false, message: "", type: "success" });
    }, 4500);
  };

  const fetchAssets = async () => {
    setLoading(true);
    try {
      let url = `${API_BASE_URL}/assets?`;
      if (search) url += `search=${encodeURIComponent(search)}&`;
      if (category) url += `category=${encodeURIComponent(category)}&`;
      const res = await axios.get(url);
      setAssets(res.data);
    } catch (err) {
      triggerTopAlert("Failed to load inventory. Ensure FastAPI backend is running on port 8000.", "error");
    } finally {
      setLoading(false);
    }
  };

  const fetchTransactions = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/transactions`);
      setTransactions(res.data);
    } catch (err) {
      triggerTopAlert("Unable to fetch movement audit records.", "error");
    }
  };

  useEffect(() => {
    fetchAssets();
  }, [search, category]);

  useEffect(() => {
    if (activeTab === "audit" || activeTab === "analytics") {
      fetchTransactions();
    }
  }, [activeTab]);

  const handleCreateAsset = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_BASE_URL}/assets`, {
        ...newAsset,
        quantity: parseInt(newAsset.quantity),
        min_threshold: parseInt(newAsset.min_threshold),
        unit_price: parseFloat(newAsset.unit_price),
      });
      setShowAddModal(false);
      setNewAsset({ name: "", sku: "", category: "", quantity: 0, min_threshold: 5, unit_price: 0.0 });
      triggerTopAlert(`Asset "${newAsset.name}" successfully created!`, "success");
      fetchAssets();
    } catch (err) {
      const errorMsg = err.response?.data?.detail || "Asset registration failed. SKU must be unique.";
      triggerTopAlert(errorMsg, "error");
    }
  };

  const handleStockAdjustment = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_BASE_URL}/stock/adjust`, {
        asset_id: selectedAsset.id,
        transaction_type: adjustment.transaction_type,
        quantity: parseInt(adjustment.quantity),
        notes: adjustment.notes,
      });
      setShowAdjustModal(false);
      setAdjustment({ transaction_type: "STOCK_IN", quantity: 1, notes: "" });
      triggerTopAlert(`Stock movement processed for ${selectedAsset.name}`, "success");
      fetchAssets();
      fetchTransactions();
    } catch (err) {
      const errorMsg = err.response?.data?.detail || "Stock adjustment failed.";
      triggerTopAlert(errorMsg, "error");
    }
  };

  const totalAssets = assets.length;
  const lowStockCount = assets.filter((a) => a.quantity <= a.min_threshold).length;
  const totalValuation = assets.reduce((sum, a) => sum + a.quantity * a.unit_price, 0);

  const categoryCounts = assets.reduce((acc, a) => {
    acc[a.category] = (acc[a.category] || 0) + a.quantity;
    return acc;
  }, {});

  const categoryLabels = Object.keys(categoryCounts);
  const categoryData = Object.values(categoryCounts);

  const barChartData = {
    labels: categoryLabels.length > 0 ? categoryLabels : ["No Data"],
    datasets: [
      {
        label: "Stock Quantity by Category",
        data: categoryData.length > 0 ? categoryData : [0],
        backgroundColor: "#0284c7",
        borderRadius: 6,
      },
    ],
  };

  const doughnutData = {
    labels: categoryLabels.length > 0 ? categoryLabels : ["No Data"],
    datasets: [
      {
        data: categoryData.length > 0 ? categoryData : [1],
        backgroundColor: ["#0284c7", "#38bdf8", "#fbbf24", "#f87171", "#a855f7", "#34d399"],
        borderColor: "#0f172a",
        borderWidth: 2,
      },
    ],
  };

  return (
    <div style={styles.appContainer}>
      {/* TOP NOTIFICATION BANNER */}
      {bannerAlert.show && (
        <div style={bannerAlert.type === "error" ? styles.topBannerError : styles.topBannerSuccess}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            {bannerAlert.type === "error" ? <AlertCircle size={20} /> : <CheckCircle2 size={20} />}
            <span style={{ fontSize: "14px", fontWeight: "600" }}>{bannerAlert.message}</span>
          </div>
          <button onClick={() => setBannerAlert({ show: false, message: "", type: "success" })} style={styles.bannerCloseBtn}>
            <X size={18} />
          </button>
        </div>
      )}

      {/* TOP HEADER & SYSTEM BRANDING */}
      <header style={styles.header}>
        <div style={styles.brandGroup}>
          <div style={styles.logoBadge}>
            <Boxes size={28} color="#38bdf8" />
          </div>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <h1 style={styles.brandTitle}>ASSETPULSE</h1>
              <span style={styles.versionBadge}>ENTERPRISE SYSTEM</span>
            </div>
            <p style={styles.brandSubtitle}>Centralized Stock Ledger, Asset Tracking & Operations Platform</p>
          </div>
        </div>

        <button onClick={() => setShowAddModal(true)} style={styles.primaryBtn}>
          <PlusCircle size={17} /> Register Asset
        </button>
      </header>

      {/* PRIMARY TOP NAVIGATION HEADINGS */}
      <nav style={styles.topNavContainer}>
        <div style={styles.tabGroup}>
          <button
            onClick={() => setActiveTab("inventory")}
            style={activeTab === "inventory" ? styles.activeTabBtn : styles.tabBtn}
          >
            <LayoutDashboard size={18} /> Live Inventory
          </button>
          <button
            onClick={() => setActiveTab("audit")}
            style={activeTab === "audit" ? styles.activeTabBtn : styles.tabBtn}
          >
            <History size={18} /> Movement Audit Log
          </button>
          <button
            onClick={() => setActiveTab("analytics")}
            style={activeTab === "analytics" ? styles.activeTabBtn : styles.tabBtn}
          >
            <BarChart3 size={18} /> Visual Analytics
          </button>
        </div>
      </nav>

      {/* EXECUTIVE KPI SUMMARY CARDS */}
      <section style={styles.kpiGrid}>
        <div style={styles.kpiCard}>
          <div style={styles.kpiHeader}>
            <span style={styles.kpiLabel}>TOTAL REGISTERED ITEMS</span>
            <Layers size={18} color="#94a3b8" />
          </div>
          <div style={styles.kpiValue}>{totalAssets}</div>
          <span style={styles.kpiSub}>Tracked in live database</span>
        </div>

        <div style={styles.kpiCard}>
          <div style={styles.kpiHeader}>
            <span style={{ ...styles.kpiLabel, color: "#f59e0b" }}>LOW STOCK WARNINGS</span>
            <AlertTriangle size={18} color="#f59e0b" />
          </div>
          <div style={{ ...styles.kpiValue, color: "#fbbf24" }}>{lowStockCount}</div>
          <span style={styles.kpiSub}>Items requiring replenishment</span>
        </div>

        <div style={styles.kpiCard}>
          <div style={styles.kpiHeader}>
            <span style={{ ...styles.kpiLabel, color: "#10b981" }}>TOTAL STACK VALUATION</span>
            <IndianRupee size={18} color="#10b981" />
          </div>
          <div style={{ ...styles.kpiValue, color: "#34d399" }}>
            ₹{totalValuation.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
          </div>
          <span style={styles.kpiSub}>Current aggregate holding cost</span>
        </div>
      </section>

      {/* HEADING 1: LIVE INVENTORY */}
      {activeTab === "inventory" && (
        <main>
          <div style={styles.filterBar}>
            <div style={styles.searchWrapper}>
              <Search size={18} color="#64748b" style={styles.searchIcon} />
              <input
                type="text"
                placeholder="Search asset name or SKU identifier..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={styles.searchInput}
              />
            </div>

            <input
              type="text"
              placeholder="Filter by category..."
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              style={styles.categoryInput}
            />

            <button onClick={fetchAssets} style={styles.iconBtn} title="Reload Catalog">
              <RefreshCw size={17} color="#cbd5e1" />
            </button>
          </div>

          <div style={styles.tableCard}>
            <table style={styles.table}>
              <thead>
                <tr style={styles.tableHeadRow}>
                  <th style={styles.th}>ASSET NAME</th>
                  <th style={styles.th}>SKU</th>
                  <th style={styles.th}>CATEGORY</th>
                  <th style={styles.th}>IN STOCK</th>
                  <th style={styles.th}>UNIT COST</th>
                  <th style={styles.th}>HEALTH STATUS</th>
                  <th style={{ ...styles.th, textAlign: "right" }}>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="7" style={styles.emptyTd}>Fetching inventory records...</td>
                  </tr>
                ) : assets.length === 0 ? (
                  <tr>
                    <td colSpan="7" style={styles.emptyTd}>No records match your criteria. Click "Register Asset" to add one.</td>
                  </tr>
                ) : (
                  assets.map((asset) => {
                    const isLow = asset.quantity <= asset.min_threshold;
                    return (
                      <tr key={asset.id} style={styles.tableRow}>
                        <td style={styles.tdPrimary}>{asset.name}</td>
                        <td style={styles.tdCode}>{asset.sku}</td>
                        <td style={styles.td}>{asset.category}</td>
                        <td style={{ ...styles.td, fontWeight: "700" }}>
                          {asset.quantity} <span style={{ fontSize: "12px", color: "#64748b", fontWeight: "normal" }}>/ min {asset.min_threshold}</span>
                        </td>
                        <td style={styles.td}>₹{asset.unit_price.toFixed(2)}</td>
                        <td style={styles.td}>
                          {isLow ? (
                            <span style={styles.badgeDanger}>Low Stock</span>
                          ) : (
                            <span style={styles.badgeSuccess}>Adequate</span>
                          )}
                        </td>
                        <td style={{ ...styles.td, textAlign: "right" }}>
                          <button
                            onClick={() => {
                              setSelectedAsset(asset);
                              setShowAdjustModal(true);
                            }}
                            style={styles.actionBtn}
                          >
                            Adjust Stock
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </main>
      )}

      {/* HEADING 2: MOVEMENT AUDIT LOG */}
      {activeTab === "audit" && (
        <div style={styles.tableCard}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.tableHeadRow}>
                <th style={styles.th}>TIMESTAMP (IST)</th>
                <th style={styles.th}>TARGET ASSET</th>
                <th style={styles.th}>ACTION PERFORMED</th>
                <th style={styles.th}>QUANTITY CHANGED</th>
                <th style={styles.th}>TRANSACTION REMARKS</th>
              </tr>
            </thead>
            <tbody>
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan="5" style={styles.emptyTd}>No recorded stock transactions in database.</td>
                </tr>
              ) : (
                transactions.map((tx) => (
                  <tr key={tx.id} style={styles.tableRow}>
                    <td style={styles.tdCode}>{new Date(tx.timestamp).toLocaleString("en-IN")}</td>
                    <td style={{ ...styles.td, fontWeight: "600", color: "#f8fafc" }}>Asset ID #{tx.asset_id}</td>
                    <td style={styles.td}>
                      {tx.transaction_type === "STOCK_IN" ? (
                        <span style={styles.badgeIn}>
                          <ArrowUpRight size={13} /> STOCK IN
                        </span>
                      ) : (
                        <span style={styles.badgeOut}>
                          <ArrowDownRight size={13} /> STOCK OUT
                        </span>
                      )}
                    </td>
                    <td style={{ ...styles.td, fontWeight: "700" }}>{tx.quantity} Units</td>
                    <td style={{ ...styles.td, color: "#94a3b8" }}>{tx.notes || "—"}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* HEADING 3: VISUAL ANALYTICS */}
      {activeTab === "analytics" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))", gap: "20px" }}>
          <div style={styles.chartCard}>
            <h3 style={styles.chartTitle}>Stock Distribution by Category</h3>
            <Bar
              data={barChartData}
              options={{
                responsive: true,
                plugins: { legend: { display: false } },
                scales: {
                  x: { grid: { color: "#1e293b" }, ticks: { color: "#94a3b8" } },
                  y: { grid: { color: "#1e293b" }, ticks: { color: "#94a3b8" } },
                },
              }}
            />
          </div>
          <div style={styles.chartCard}>
            <h3 style={styles.chartTitle}>Category Proportions</h3>
            <div style={{ width: "240px", margin: "0 auto" }}>
              <Doughnut
                data={doughnutData}
                options={{
                  responsive: true,
                  plugins: { legend: { labels: { color: "#cbd5e1" } } },
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* MODAL: REGISTER ASSET */}
      {showAddModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <div style={styles.modalHeader}>
              <h3 style={styles.modalTitle}>Register Asset Item</h3>
              <button onClick={() => setShowAddModal(false)} style={styles.closeBtn}>
                <X size={18} color="#94a3b8" />
              </button>
            </div>
            <form onSubmit={handleCreateAsset} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <div>
                <label style={styles.formLabel}>Item Title</label>
                <input
                  required
                  type="text"
                  placeholder="e.g. MacBook Air M2"
                  value={newAsset.name}
                  onChange={(e) => setNewAsset({ ...newAsset, name: e.target.value })}
                  style={styles.modalInput}
                />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div>
                  <label style={styles.formLabel}>SKU Code</label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. LAP-001"
                    value={newAsset.sku}
                    onChange={(e) => setNewAsset({ ...newAsset, sku: e.target.value })}
                    style={styles.modalInput}
                  />
                </div>
                <div>
                  <label style={styles.formLabel}>Category</label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. Hardware"
                    value={newAsset.category}
                    onChange={(e) => setNewAsset({ ...newAsset, category: e.target.value })}
                    style={styles.modalInput}
                  />
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div>
                  <label style={styles.formLabel}>Initial Quantity</label>
                  <input
                    required
                    min="0"
                    type="number"
                    value={newAsset.quantity}
                    onChange={(e) => setNewAsset({ ...newAsset, quantity: e.target.value })}
                    style={styles.modalInput}
                  />
                </div>
                <div>
                  <label style={styles.formLabel}>Min Safe Threshold</label>
                  <input
                    required
                    min="0"
                    type="number"
                    value={newAsset.min_threshold}
                    onChange={(e) => setNewAsset({ ...newAsset, min_threshold: e.target.value })}
                    style={styles.modalInput}
                  />
                </div>
              </div>
              <div>
                <label style={styles.formLabel}>Unit Value (₹ INR)</label>
                <input
                  required
                  min="0"
                  step="0.01"
                  type="number"
                  placeholder="0.00"
                  value={newAsset.unit_price}
                  onChange={(e) => setNewAsset({ ...newAsset, unit_price: e.target.value })}
                  style={styles.modalInput}
                />
              </div>
              <div style={styles.modalActions}>
                <button type="button" onClick={() => setShowAddModal(false)} style={styles.secondaryBtn}>
                  Cancel
                </button>
                <button type="submit" style={styles.primaryBtn}>
                  Save to Catalog
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADJUST STOCK */}
      {showAdjustModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <div style={styles.modalHeader}>
              <div>
                <h3 style={styles.modalTitle}>Stock Movement</h3>
                <p style={{ margin: "2px 0 0", fontSize: "13px", color: "#38bdf8" }}>{selectedAsset?.name}</p>
              </div>
              <button onClick={() => setShowAdjustModal(false)} style={styles.closeBtn}>
                <X size={18} color="#94a3b8" />
              </button>
            </div>
            <form onSubmit={handleStockAdjustment} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <div>
                <label style={styles.formLabel}>Movement Action</label>
                <select
                  value={adjustment.transaction_type}
                  onChange={(e) => setAdjustment({ ...adjustment, transaction_type: e.target.value })}
                  style={styles.modalInput}
                >
                  <option value="STOCK_IN">STOCK IN (+ Add units into inventory)</option>
                  <option value="STOCK_OUT">STOCK OUT (- Deduct units for deployment)</option>
                </select>
              </div>
              <div>
                <label style={styles.formLabel}>Quantity Units</label>
                <input
                  required
                  min="1"
                  type="number"
                  value={adjustment.quantity}
                  onChange={(e) => setAdjustment({ ...adjustment, quantity: e.target.value })}
                  style={styles.modalInput}
                />
              </div>
              <div>
                <label style={styles.formLabel}>Transaction Reason / Remarks</label>
                <input
                  type="text"
                  placeholder="e.g. Dispatched to operations unit"
                  value={adjustment.notes}
                  onChange={(e) => setAdjustment({ ...adjustment, notes: e.target.value })}
                  style={styles.modalInput}
                />
              </div>
              <div style={styles.modalActions}>
                <button type="button" onClick={() => setShowAdjustModal(false)} style={styles.secondaryBtn}>
                  Cancel
                </button>
                <button type="submit" style={styles.primaryBtn}>
                  Commit Movement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ================== CLEAN PROFESSIONAL STYLES ================== */
const styles = {
  appContainer: {
    backgroundColor: "#090d16",
    minHeight: "100vh",
    color: "#f8fafc",
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    padding: "24px 44px 48px",
    boxSizing: "border-box",
  },
  topBannerSuccess: {
    backgroundColor: "#065f46",
    border: "1px solid #059669",
    color: "#d1fae5",
    padding: "12px 20px",
    borderRadius: "8px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "24px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
  },
  topBannerError: {
    backgroundColor: "#7f1d1d",
    border: "1px solid #dc2626",
    color: "#fee2e2",
    padding: "12px 20px",
    borderRadius: "8px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "24px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
  },
  bannerCloseBtn: {
    background: "none",
    border: "none",
    color: "inherit",
    cursor: "pointer",
    padding: 0,
    display: "flex",
    alignItems: "center",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: "24px",
    borderBottom: "1px solid #1e293b",
    marginBottom: "24px",
  },
  brandGroup: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
  },
  logoBadge: {
    background: "linear-gradient(135deg, #0284c7 0%, #0369a1 100%)",
    padding: "12px",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 0 20px rgba(2, 132, 199, 0.4)",
  },
  brandTitle: {
    margin: 0,
    fontSize: "26px",
    fontWeight: "900",
    letterSpacing: "0.5px",
    color: "#f8fafc",
  },
  versionBadge: {
    backgroundColor: "rgba(56, 189, 248, 0.15)",
    color: "#38bdf8",
    fontSize: "11px",
    fontWeight: "700",
    padding: "3px 8px",
    borderRadius: "4px",
    border: "1px solid rgba(56, 189, 248, 0.3)",
    letterSpacing: "0.05em",
  },
  brandSubtitle: {
    margin: "4px 0 0",
    fontSize: "13px",
    color: "#94a3b8",
  },
  topNavContainer: {
    marginBottom: "28px",
  },
  tabGroup: {
    display: "flex",
    gap: "12px",
    backgroundColor: "#0f172a",
    padding: "6px",
    borderRadius: "10px",
    border: "1px solid #1e293b",
    width: "fit-content",
  },
  tabBtn: {
    background: "none",
    border: "none",
    padding: "10px 18px",
    color: "#94a3b8",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    borderRadius: "6px",
    transition: "all 0.2s ease",
  },
  activeTabBtn: {
    backgroundColor: "#0284c7",
    border: "none",
    padding: "10px 18px",
    color: "#ffffff",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    borderRadius: "6px",
    boxShadow: "0 2px 8px rgba(2, 132, 199, 0.4)",
  },
  kpiGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
    gap: "18px",
    marginBottom: "32px",
  },
  kpiCard: {
    backgroundColor: "#0f172a",
    border: "1px solid #1e293b",
    borderRadius: "12px",
    padding: "20px 22px",
    boxShadow: "0 4px 16px -2px rgba(0, 0, 0, 0.4)",
  },
  kpiHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "12px",
  },
  kpiLabel: {
    fontSize: "11px",
    fontWeight: "700",
    letterSpacing: "0.08em",
    color: "#94a3b8",
  },
  kpiValue: {
    fontSize: "28px",
    fontWeight: "800",
    color: "#f8fafc",
    marginBottom: "4px",
  },
  kpiSub: {
    fontSize: "12px",
    color: "#64748b",
  },
  filterBar: {
    display: "flex",
    gap: "12px",
    marginBottom: "18px",
  },
  searchWrapper: {
    position: "relative",
    flex: 1,
  },
  searchIcon: {
    position: "absolute",
    left: "14px",
    top: "13px",
  },
  searchInput: {
    width: "100%",
    backgroundColor: "#0f172a",
    border: "1px solid #1e293b",
    borderRadius: "10px",
    padding: "12px 14px 12px 42px",
    color: "#f8fafc",
    fontSize: "14px",
    outline: "none",
    boxSizing: "border-box",
  },
  categoryInput: {
    backgroundColor: "#0f172a",
    border: "1px solid #1e293b",
    borderRadius: "10px",
    padding: "12px 16px",
    color: "#f8fafc",
    fontSize: "14px",
    outline: "none",
    width: "220px",
  },
  iconBtn: {
    backgroundColor: "#0f172a",
    border: "1px solid #1e293b",
    borderRadius: "10px",
    padding: "12px 16px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  tableCard: {
    backgroundColor: "#0f172a",
    border: "1px solid #1e293b",
    borderRadius: "12px",
    overflow: "hidden",
    boxShadow: "0 4px 20px -2px rgba(0, 0, 0, 0.4)",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    textAlign: "left",
    fontSize: "14px",
  },
  tableHeadRow: {
    borderBottom: "1px solid #1e293b",
    backgroundColor: "#0b1120",
  },
  th: {
    padding: "16px 20px",
    color: "#64748b",
    fontWeight: "700",
    fontSize: "11px",
    letterSpacing: "0.06em",
  },
  tableRow: {
    borderBottom: "1px solid #162032",
  },
  td: {
    padding: "16px 20px",
    color: "#cbd5e1",
  },
  tdPrimary: {
    padding: "16px 20px",
    fontWeight: "600",
    color: "#f8fafc",
  },
  tdCode: {
    padding: "16px 20px",
    fontFamily: "ui-monospace, monospace",
    color: "#38bdf8",
    fontSize: "13px",
  },
  emptyTd: {
    padding: "48px",
    textAlign: "center",
    color: "#64748b",
  },
  badgeDanger: {
    backgroundColor: "rgba(239, 68, 68, 0.12)",
    color: "#f87171",
    border: "1px solid rgba(239, 68, 68, 0.25)",
    padding: "4px 8px",
    borderRadius: "6px",
    fontSize: "12px",
    fontWeight: "600",
  },
  badgeSuccess: {
    backgroundColor: "rgba(16, 185, 129, 0.12)",
    color: "#34d399",
    border: "1px solid rgba(16, 185, 129, 0.25)",
    padding: "4px 8px",
    borderRadius: "6px",
    fontSize: "12px",
    fontWeight: "600",
  },
  badgeIn: {
    display: "inline-flex",
    alignItems: "center",
    gap: "4px",
    backgroundColor: "rgba(16, 185, 129, 0.15)",
    color: "#34d399",
    padding: "4px 8px",
    borderRadius: "6px",
    fontSize: "12px",
    fontWeight: "700",
  },
  badgeOut: {
    display: "inline-flex",
    alignItems: "center",
    gap: "4px",
    backgroundColor: "rgba(239, 68, 68, 0.15)",
    color: "#f87171",
    padding: "4px 8px",
    borderRadius: "6px",
    fontSize: "12px",
    fontWeight: "700",
  },
  actionBtn: {
    backgroundColor: "#1e293b",
    border: "1px solid #334155",
    color: "#f8fafc",
    padding: "7px 14px",
    borderRadius: "8px",
    fontSize: "12px",
    fontWeight: "600",
    cursor: "pointer",
  },
  primaryBtn: {
    backgroundColor: "#0284c7",
    border: "none",
    color: "#ffffff",
    padding: "10px 18px",
    borderRadius: "10px",
    fontWeight: "600",
    fontSize: "13px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  secondaryBtn: {
    backgroundColor: "#1e293b",
    border: "1px solid #334155",
    color: "#94a3b8",
    padding: "10px 16px",
    borderRadius: "10px",
    fontWeight: "600",
    fontSize: "13px",
    cursor: "pointer",
  },
  chartCard: {
    backgroundColor: "#0f172a",
    border: "1px solid #1e293b",
    borderRadius: "14px",
    padding: "24px",
  },
  chartTitle: {
    margin: "0 0 16px",
    fontSize: "15px",
    fontWeight: "600",
    color: "#f8fafc",
  },
  modalOverlay: {
    position: "fixed",
    inset: 0,
    backgroundColor: "rgba(0, 0, 0, 0.75)",
    backdropFilter: "blur(6px)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 50,
  },
  modalContent: {
    backgroundColor: "#0f172a",
    border: "1px solid #1e293b",
    borderRadius: "16px",
    padding: "26px",
    width: "440px",
    maxWidth: "92%",
    boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.6)",
  },
  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "18px",
  },
  modalTitle: {
    margin: 0,
    fontSize: "18px",
    fontWeight: "700",
  },
  closeBtn: {
    background: "none",
    border: "none",
    cursor: "pointer",
    padding: 0,
  },
  formLabel: {
    display: "block",
    fontSize: "12px",
    fontWeight: "600",
    color: "#94a3b8",
    marginBottom: "6px",
  },
  modalInput: {
    width: "100%",
    backgroundColor: "#090d16",
    border: "1px solid #1e293b",
    borderRadius: "8px",
    padding: "10px 12px",
    color: "#f8fafc",
    fontSize: "13px",
    outline: "none",
    boxSizing: "border-box",
  },
  modalActions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "10px",
    marginTop: "8px",
  },
};