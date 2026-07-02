import React, { useState, useEffect } from 'react';
import { 
  Boxes, 
  ArrowRightLeft, 
  Download, 
  Upload, 
  Trash2, 
  RefreshCw, 
  Search, 
  FileText, 
  CheckCircle, 
  ChevronRight, 
  Package, 
  Settings, 
  AlertTriangle,
  Play,
  Layers,
  Database,
  Menu,
  X,
  Sun,
  Moon,
  Bell,
  User,
  Heart,
  TrendingUp,
  Activity,
  DollarSign,
  ShieldCheck,
  Cpu,
  Layers3,
  Calendar,
  AlertCircle
} from 'lucide-react';

// Standard Corporate Enterprise Products Mock Data
const INITIAL_STOCK = [
  { id: 'st1', name: 'iPhone 15 Pro Max (256GB)', location: 'WH/Stock/A1', onHand: 120, forecasted: 120, cost: 95000, lot: 'LOT-IPH-99', category: 'Electronics' },
  { id: 'st2', name: 'MacBook Pro M3 Max (16-inch)', location: 'WH/Stock/B3', onHand: 45, forecasted: 45, cost: 245000, lot: 'LOT-MAC-12', category: 'Electronics' },
  { id: 'st3', name: 'Ergonomic Office Desk Chair', location: 'WH/Stock/C1', onHand: 350, forecasted: 350, cost: 12500, lot: 'LOT-CHR-05', category: 'Furniture' },
  { id: 'st4', name: 'Logitech MX Master 3S Mouse', location: 'WH/Stock/D2', onHand: 600, forecasted: 600, cost: 8500, lot: 'LOT-MOUS-44', category: 'Accessories' }
];

const INITIAL_RECEIPTS = [
  { id: 'REC-001', vendor: 'Apple Distribution Inc', item: 'iPhone 15 Pro Max (256GB)', qty: 50, unit: 'units', cost: 90000, status: 'Ready' },
  { id: 'REC-002', vendor: 'Logitech Asia Logistics', item: 'Logitech MX Master 3S Mouse', qty: 200, unit: 'units', cost: 7200, status: 'Ready' },
  { id: 'REC-003', vendor: 'Steelcase Manufacturing', item: 'Ergonomic Office Desk Chair', qty: 80, unit: 'units', cost: 11000, status: 'Ready' }
];

const INITIAL_DELIVERIES = [
  { id: 'OUT-001', customer: 'Reliance Digital Retail', item: 'MacBook Pro M3 Max (16-inch)', qty: 10, unit: 'units', status: 'Ready' },
  { id: 'OUT-002', customer: 'Croma Electronics Hub', item: 'iPhone 15 Pro Max (256GB)', qty: 25, unit: 'units', status: 'Ready' },
  { id: 'OUT-003', customer: 'Corporate Office Fitters', item: 'Ergonomic Office Desk Chair', qty: 120, unit: 'units', status: 'Ready' }
];

export default function App() {
  const [stock, setStock] = useState(INITIAL_STOCK);
  const [receipts, setReceipts] = useState(INITIAL_RECEIPTS);
  const [deliveries, setDeliveries] = useState(INITIAL_DELIVERIES);
  const [scrapLogs, setScrapLogs] = useState([]);
  
  // Navigation tabs
  const [activeTab, setActiveTab] = useState('dashboard');
  const [darkMode, setDarkMode] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Search & input states
  const [searchQuery, setSearchQuery] = useState('');
  const [scrapProduct, setScrapProduct] = useState('st1');
  const [scrapQty, setScrapQty] = useState('');
  const [traceLotQuery, setTraceLotQuery] = useState('');
  const [traceResult, setTraceResult] = useState(null);

  // Reordering rules
  const [reorderRules, setReorderRules] = useState([
    { id: 'rr1', name: 'iPhone 15 Pro Max (256GB)', minQty: 30, maxQty: 150, status: 'Optimal' },
    { id: 'rr2', name: 'MacBook Pro M3 Max (16-inch)', minQty: 10, maxQty: 50, status: 'Optimal' },
    { id: 'rr3', name: 'Logitech MX Master 3S Mouse', minQty: 100, maxQty: 800, status: 'Optimal' }
  ]);

  // Step indicator for Delivery Pick-Pack-Ship
  const [deliveryStep, setDeliveryStep] = useState({});
  const [selectedFlowNode, setSelectedFlowNode] = useState(null);

  // Handle Theme Toggle
  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    if (!darkMode) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  };

  // 1. Process Receipt ( incoming stock validation )
  const validateReceipt = (id) => {
    const rec = receipts.find(r => r.id === id);
    if (!rec) return;

    // Check if item exists in stock
    const existing = stock.find(s => s.name === rec.item);
    let updatedStock = [...stock];

    if (existing) {
      updatedStock = stock.map(s => 
        s.name === rec.item ? { ...s, onHand: s.onHand + rec.qty, forecasted: s.forecasted + rec.qty } : s
      );
    } else {
      updatedStock.push({
        id: 'st_' + Date.now(),
        name: rec.item,
        location: 'WH/Stock/Temp-Bay',
        onHand: rec.qty,
        forecasted: rec.qty,
        cost: rec.cost,
        lot: 'LOT-NEW-' + Math.floor(100 + Math.random() * 900),
        category: 'Hardware'
      });
    }

    setStock(updatedStock);
    setReceipts(receipts.filter(r => r.id !== id));
    alert(`Receipt Processed: ${rec.qty} ${rec.unit} of ${rec.item} received into physical stock.`);
  };

  // 2. Process Delivery step-by-step (Pick, Pack, Ship)
  const advanceDeliveryStep = (id) => {
    const del = deliveries.find(d => d.id === id);
    if (!del) return;

    const currentStep = deliveryStep[id] || 'Ready';
    let nextStep = 'Ready';

    if (currentStep === 'Ready') nextStep = 'Picked';
    else if (currentStep === 'Picked') nextStep = 'Packed';
    else if (currentStep === 'Packed') nextStep = 'Shipped';

    if (nextStep === 'Shipped') {
      const stockItem = stock.find(s => s.name === del.item);
      if (!stockItem || stockItem.onHand < del.qty) {
        alert(`Error: Insufficient stock of ${del.item} in warehouse to complete shipment!`);
        return;
      }

      setStock(stock.map(s => 
        s.name === del.item ? { ...s, onHand: Math.max(0, s.onHand - del.qty), forecasted: Math.max(0, s.forecasted - del.qty) } : s
      ));

      setDeliveries(deliveries.filter(d => d.id !== id));
      alert(`Delivery Complete: ${del.qty} ${del.unit} of ${del.item} dispatched to ${del.customer}.`);
    } else {
      setDeliveryStep({ ...deliveryStep, [id]: nextStep });
    }
  };

  // 3. Move items to Scrap Location (Waste management)
  const handleScrap = (e) => {
    e.preventDefault();
    const qty = parseFloat(scrapQty);
    if (isNaN(qty) || qty <= 0) return;

    const item = stock.find(s => s.id === scrapProduct);
    if (!item || item.onHand < qty) {
      alert('Error: Insufficient stock to allocate to scrap!');
      return;
    }

    setStock(stock.map(s => 
      s.id === scrapProduct ? { ...s, onHand: s.onHand - qty, forecasted: s.forecasted - qty } : s
    ));

    const newLog = {
      id: 'SCRP_' + Date.now(),
      productName: item.name,
      qty,
      unit: 'units',
      source: item.location,
      destination: 'Virtual/Scrap Location',
      date: new Date().toLocaleTimeString()
    };
    setScrapLogs([newLog, ...scrapLogs]);
    setScrapQty('');
    alert(`Audit Warning: ${qty} units of ${item.name} relocated to Virtual Scrap Location.`);
  };

  // 4. Lot Traceability lookup
  const runTraceability = (e) => {
    e.preventDefault();
    if (!traceLotQuery.trim()) return;

    const matchedStock = stock.find(s => s.lot.toLowerCase() === traceLotQuery.trim().toLowerCase());
    
    if (matchedStock) {
      setTraceResult({
        lot: matchedStock.lot,
        productName: matchedStock.name,
        category: matchedStock.category,
        location: matchedStock.location,
        timeline: [
          { time: '09:30 AM', event: 'Supplier purchase confirmed', location: 'Partner Location/Vendor' },
          { time: '11:15 AM', event: 'Quality inspection passed', location: 'WH/Input Gate' },
          { time: '02:00 PM', event: 'Items putaway completed', location: matchedStock.location }
        ]
      });
    } else {
      setTraceResult(null);
      alert('Error: Lot ID not found in system.');
    }
  };

  // 5. Run Reordering Rules scheduler
  const triggerScheduler = () => {
    let triggeredCount = 0;
    const newReceipts = [...receipts];

    reorderRules.forEach(rule => {
      const stockItem = stock.find(s => s.name === rule.name);
      if (stockItem && stockItem.onHand < rule.minQty) {
        triggeredCount++;
        newReceipts.push({
          id: 'AUTO-REC-' + Math.floor(100 + Math.random() * 900),
          vendor: 'System Automated Replenishment',
          item: rule.name,
          qty: rule.maxQty - stockItem.onHand,
          unit: 'units',
          cost: stockItem.cost,
          status: 'Triggered by Scheduler'
        });
      }
    });

    if (triggeredCount > 0) {
      setReceipts(newReceipts);
      alert(`Scheduler Action: ${triggeredCount} auto-replenishment receipts drafted successfully!`);
    } else {
      alert('Scheduler Action: All stock quantities are optimal.');
    }
  };

  // Calculated Live Valuations
  const totalValuation = stock.reduce((sum, item) => sum + (item.onHand * item.cost), 0);
  const totalItemsCount = stock.reduce((sum, item) => sum + item.onHand, 0);
  const lowStockCount = stock.filter(item => {
    const rule = reorderRules.find(r => r.name === item.name);
    return rule ? item.onHand < rule.minQty : false;
  }).length;

  const navItems = [
    { id: 'dashboard', label: 'Overview Dashboard', icon: Layers },
    { id: 'stock', label: 'Inventory Valuation', icon: Boxes },
    { id: 'receipts', label: 'Receipts Queue', icon: Download },
    { id: 'deliveries', label: 'Deliveries Queue', icon: Upload },
    { id: 'scrap', label: 'Scrap Ledger', icon: Trash2 },
    { id: 'reorder', label: 'Reordering Rules', icon: RefreshCw },
    { id: 'trace', label: 'Lot Traceability', icon: Search }
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="flex-col gap-6 fade-in">
            {/* Live Valuation Widget cards */}
            <div className="grid grid-4 gap-6">
              <div className="glass-card p-5 flex items-center gap-4">
                <div className="icon-wrapper bg-primary-10 text-primary">
                  <DollarSign className="w-6 h-6" />
                </div>
                <div className="flex-col">
                  <span className="text-[10px] text-muted uppercase font-bold tracking-wider">Total Valuation</span>
                  <span className="text-xl font-extrabold text-secondary-deep">₹{totalValuation.toLocaleString()}</span>
                </div>
              </div>

              <div className="glass-card p-5 flex items-center gap-4">
                <div className="icon-wrapper bg-success-10 text-success">
                  <Package className="w-6 h-6" />
                </div>
                <div className="flex-col">
                  <span className="text-[10px] text-muted uppercase font-bold tracking-wider">Units in Warehouse</span>
                  <span className="text-xl font-extrabold text-secondary-deep">{totalItemsCount} units</span>
                </div>
              </div>

              <div className="glass-card p-5 flex items-center gap-4">
                <div className="icon-wrapper bg-warning-10 text-warning">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <div className="flex-col">
                  <span className="text-[10px] text-muted uppercase font-bold tracking-wider">Low Stock Alerts</span>
                  <span className="text-xl font-extrabold text-danger">{lowStockCount} items</span>
                </div>
              </div>

              <div className="glass-card p-5 flex items-center gap-4">
                <div className="icon-wrapper bg-info-10 text-info">
                  <Cpu className="w-6 h-6" />
                </div>
                <div className="flex-col">
                  <span className="text-[10px] text-muted uppercase font-bold tracking-wider">Active Operations</span>
                  <span className="text-xl font-extrabold text-secondary-deep">{receipts.length + deliveries.length} routes</span>
                </div>
              </div>
            </div>

            {/* Kanban / Overview section */}
            <div className="grid grid-3 gap-6">
              {/* Receipts Kanban Card */}
              <div className="glass-card p-6 flex-col flex-between h-[210px] border-l-4" style={{ borderColor: 'var(--color-primary-light)' }}>
                <div className="flex-col gap-1">
                  <h3 className="h3 font-bold text-secondary-deep uppercase tracking-tight">Receipts Queue</h3>
                  <p className="text-xs text-muted">Incoming shipments waiting in intake bay</p>
                  <span className="text-3xl font-black mt-4 block text-primary" style={{ color: 'var(--color-primary-light)' }}>
                    {receipts.length} TO PROCESS
                  </span>
                </div>
                <button className="btn btn-outline btn-xs w-full mt-4 flex justify-between items-center" onClick={() => setActiveTab('receipts')}>
                  <span>Process Intake Queue</span> <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Deliveries Kanban Card */}
              <div className="glass-card p-6 flex-col flex-between h-[210px] border-l-4 border-success">
                <div className="flex-col gap-1">
                  <h3 className="h3 font-bold text-secondary-deep uppercase tracking-tight">Deliveries Queue</h3>
                  <p className="text-xs text-muted">Outgoing shipments to regional retail hubs</p>
                  <span className="text-3xl font-black mt-4 block text-success">
                    {deliveries.length} TO SHIP
                  </span>
                </div>
                <button className="btn btn-outline btn-xs w-full mt-4 flex justify-between items-center" onClick={() => setActiveTab('deliveries')}>
                  <span>Process Shipments</span> <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Scrap Card */}
              <div className="glass-card p-6 flex-col flex-between h-[210px] border-l-4 border-danger">
                <div className="flex-col gap-1">
                  <h3 className="h3 font-bold text-secondary-deep uppercase tracking-tight">Scrap & Damaged</h3>
                  <p className="text-xs text-muted">Relocate damaged stock to virtual loss account</p>
                  <span className="text-3xl font-black mt-4 block text-danger">
                    {scrapLogs.length} AUDITS LOGGED
                  </span>
                </div>
                <button className="btn btn-outline btn-xs w-full mt-4 flex justify-between items-center" onClick={() => setActiveTab('scrap')}>
                  <span>Open Scrap Ledger</span> <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Custom Interactive Double-Entry Stock Flow Diagram */}
            <div className="glass-card p-6">
              <h3 className="h3 font-bold text-secondary-deep mb-2 flex items-center gap-1.5">
                <ArrowRightLeft className="w-5 h-5 text-primary" style={{ color: 'var(--color-primary-light)' }} /> Double-Entry Location Mapping Diagram
              </h3>
              <p className="text-xs text-muted mb-6">Interactive location nodes. Click on a location to audit its virtual routing rules.</p>
              
              <div className="grid grid-4 gap-4 items-center">
                {/* Node 1 */}
                <div 
                  className={`flowchart-node cursor-pointer ${selectedFlowNode === 'supplier' ? 'active' : ''}`}
                  onClick={() => setSelectedFlowNode('supplier')}
                >
                  <Upload className="w-5 h-5 mx-auto mb-1 text-muted" />
                  <div className="font-bold text-xs text-secondary-deep">Supplier Location</div>
                  <div className="text-[10px] text-muted mt-1">Virtual Source</div>
                </div>

                {/* Arrow 1 */}
                <div className="flex items-center justify-center text-success">
                  <ChevronRight className="w-6 h-6 animate-pulse" />
                </div>

                {/* Node 2 */}
                <div 
                  className={`flowchart-node cursor-pointer ${selectedFlowNode === 'warehouse' ? 'active' : ''}`}
                  onClick={() => setSelectedFlowNode('warehouse')}
                >
                  <Boxes className="w-6 h-6 mx-auto mb-1 text-primary" style={{ color: 'var(--color-primary-light)' }} />
                  <div className="font-bold text-xs text-secondary-deep">WH/Stock Location</div>
                  <div className="text-[10px] text-muted mt-1">Physical Shelf Storage</div>
                </div>

                {/* Node 3 */}
                <div 
                  className={`flowchart-node cursor-pointer ${selectedFlowNode === 'customer' ? 'active' : ''}`}
                  onClick={() => setSelectedFlowNode('customer')}
                >
                  <CheckCircle className="w-5 h-5 mx-auto mb-1 text-success" />
                  <div className="font-bold text-xs text-secondary-deep">Customer Location</div>
                  <div className="text-[10px] text-muted mt-1">Virtual Destination</div>
                </div>
              </div>

              {/* Dynamic node explanations */}
              {selectedFlowNode && (
                <div className="mt-4 p-4 bg-primary-10 rounded-xl border border-primary-light fade-in text-xs">
                  {selectedFlowNode === 'supplier' && (
                    <div>
                      <strong>Virtual Supplier Location:</strong> Acts as the credit account in double-entry bookkeeping. When stock enters, Odoo debits WH/Stock and credits Supplier Location so quantities are never created from thin air.
                    </div>
                  )}
                  {selectedFlowNode === 'warehouse' && (
                    <div>
                      <strong>WH/Stock Physical Location:</strong> The core physical coordinate (e.g. WH/Stock/A1) representing warehouse shelves. Any movement inside here constitutes an internal transfer audit path.
                    </div>
                  )}
                  {selectedFlowNode === 'customer' && (
                    <div>
                      <strong>Virtual Customer Destination:</strong> The audit trail endpoint. When sales checkouts complete, Odoo decrements WH/Stock and increments this virtual location, closing the transaction balance sheet loop.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        );

      case 'stock':
        return (
          <div className="glass-card p-5 fade-in">
            <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
              <h3 className="h4 font-bold text-secondary-deep">Inventory Valuation Ledger</h3>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 text-muted icon-xs" />
                <input 
                  type="text" 
                  placeholder="Search products, categories..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="form-input text-xs pl-8 h-8 py-1"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b text-primary" style={{ color: 'var(--color-primary-light)' }}>
                    <th className="py-2.5 font-bold">Product Name</th>
                    <th className="py-2.5 font-bold">Category</th>
                    <th className="py-2.5 font-bold">Location</th>
                    <th className="py-2.5 font-bold">Lot ID</th>
                    <th className="py-2.5 font-bold text-right">On Hand</th>
                    <th className="py-2.5 font-bold text-right">Forecasted</th>
                    <th className="py-2.5 font-bold text-right">Landed Cost</th>
                    <th className="py-2.5 font-bold text-right">Total Value</th>
                  </tr>
                </thead>
                <tbody>
                  {stock.filter(s => s.name.toLowerCase().includes(searchQuery.toLowerCase()) || s.category.toLowerCase().includes(searchQuery.toLowerCase())).map(item => (
                    <tr key={item.id} className="border-b hover:bg-glass">
                      <td className="py-3 font-semibold text-secondary-deep">{item.name}</td>
                      <td className="py-3 text-muted">{item.category}</td>
                      <td className="py-3"><span className="badge badge-info">{item.location}</span></td>
                      <td className="py-3 font-mono">{item.lot}</td>
                      <td className="py-3 text-right font-bold text-secondary-deep">{item.onHand} units</td>
                      <td className="py-3 text-right text-muted">{item.forecasted} units</td>
                      <td className="py-3 text-right">₹{item.cost.toLocaleString()}</td>
                      <td className="py-3 text-right font-bold text-success">₹{(item.onHand * item.cost).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'receipts':
        return (
          <div className="glass-card p-5 fade-in">
            <h3 className="h4 font-bold text-secondary-deep mb-4">Incoming Receipts Queue</h3>
            {receipts.length > 0 ? (
              <div className="flex-col gap-4">
                {receipts.map(rec => (
                  <div key={rec.id} className="p-4 border rounded-xl bg-glass flex justify-between items-center gap-4 flex-wrap">
                    <div className="flex-col">
                      <span className="text-[10px] text-muted uppercase font-bold">{rec.id} • Vendor: {rec.vendor}</span>
                      <h4 className="font-semibold text-sm text-secondary-deep mt-1">{rec.item}</h4>
                      <span className="text-xs text-primary font-bold mt-1 block" style={{ color: 'var(--color-primary-light)' }}>
                        Quantity to receive: {rec.qty} {rec.unit} (Cost per unit: ₹{rec.cost.toLocaleString()})
                      </span>
                    </div>
                    <button className="btn btn-sm btn-primary py-1 px-4 font-semibold text-xs flex items-center gap-1.5" style={{ background: 'var(--color-primary-light)' }} onClick={() => validateReceipt(rec.id)}>
                      <CheckCircle className="w-4 h-4" /> Validate Intake
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center p-8 text-muted text-xs">
                No pending incoming receipts. Warehouse stock is fully replenished.
              </div>
            )}
          </div>
        );

      case 'deliveries':
        return (
          <div className="glass-card p-5 fade-in">
            <h3 className="h4 font-bold text-secondary-deep mb-4">Outgoing Shipments Queue</h3>
            {deliveries.length > 0 ? (
              <div className="flex-col gap-4">
                {deliveries.map(del => {
                  const currentStep = deliveryStep[del.id] || 'Ready';
                  return (
                    <div key={del.id} className="p-4 border rounded-xl bg-glass flex justify-between items-center gap-4 flex-wrap">
                      <div className="flex-col">
                        <span className="text-[10px] text-muted uppercase font-bold">{del.id} • Client: {del.customer}</span>
                        <h4 className="font-semibold text-sm text-secondary-deep mt-1">{del.item}</h4>
                        <span className="text-xs text-success font-bold mt-1 block">
                          Quantity to dispatch: {del.qty} {del.unit}
                        </span>
                        
                        {/* Custom visual routing diagram */}
                        <div className="flex items-center gap-2 mt-3">
                          <span className={`badge text-[9px] ${currentStep === 'Ready' ? 'badge-primary' : 'badge-outline'}`}>Picked</span>
                          <ChevronRight className="w-3 h-3 text-muted" />
                          <span className={`badge text-[9px] ${currentStep === 'Picked' ? 'badge-info' : 'badge-outline'}`}>Packed</span>
                          <ChevronRight className="w-3 h-3 text-muted" />
                          <span className={`badge text-[9px] ${currentStep === 'Packed' ? 'badge-warning' : 'badge-outline'}`}>Shipped</span>
                        </div>
                      </div>

                      <button 
                        className={`btn btn-sm py-1.5 px-4 font-semibold text-xs flex items-center gap-1.5 ${
                          currentStep === 'Packed' ? 'btn-success' : 'btn-outline'
                        }`} 
                        onClick={() => advanceDeliveryStep(del.id)}
                      >
                        <Package className="w-4 h-4" /> 
                        {currentStep === 'Ready' && 'Process picking'}
                        {currentStep === 'Picked' && 'Pack & Label'}
                        {currentStep === 'Packed' && 'Validate Ship'}
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center p-8 text-muted text-xs">
                No pending delivery orders. All shipments are dispatched.
              </div>
            )}
          </div>
        );

      case 'scrap':
        return (
          <div className="grid grid-2 gap-6 fade-in">
            <div className="glass-card p-5">
              <h3 className="h4 font-bold text-secondary-deep border-b pb-3 mb-4">Log Damaged / Obsolete Stock</h3>
              <form onSubmit={handleScrap} className="flex-col gap-4">
                <div>
                  <label className="text-[10px] text-secondary font-semibold uppercase tracking-wider block mb-1">Select Product</label>
                  <select 
                    value={scrapProduct}
                    onChange={(e) => setScrapProduct(e.target.value)}
                    className="form-input text-xs bg-glass"
                  >
                    {stock.map(s => (
                      <option key={s.id} value={s.id}>{s.name} (Location: {s.location} | Stock: {s.onHand} units)</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] text-secondary font-semibold uppercase tracking-wider block mb-1">Quantity to Scrap (Units)</label>
                  <input 
                    type="number" 
                    value={scrapQty}
                    onChange={(e) => setScrapQty(e.target.value)}
                    placeholder="e.g. 5"
                    className="form-input text-xs"
                    required
                  />
                </div>

                <button type="submit" className="btn btn-primary w-full flex items-center justify-center gap-1.5" style={{ background: 'var(--color-primary-light)' }}>
                  <Trash2 className="w-4 h-4" /> Allocate to Scrap
                </button>
              </form>
            </div>

            <div className="glass-card p-5">
              <h3 className="h4 font-bold text-secondary-deep border-b pb-3 mb-4">Scrap Audit Ledger</h3>
              {scrapLogs.length > 0 ? (
                <div className="flex-col gap-3 overflow-y-auto max-h-[250px] pr-1">
                  {scrapLogs.map(log => (
                    <div key={log.id} className="p-3 border rounded-xl bg-glass flex justify-between items-center text-xs">
                      <div>
                        <h4 className="font-semibold text-secondary-deep">{log.productName}</h4>
                        <p className="text-[10px] text-danger mt-0.5">Scrapped {log.qty} {log.unit} from {log.source}</p>
                      </div>
                      <span className="text-[10px] text-muted font-mono">{log.date}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-muted text-xs">
                  No scrap entries logged in this cycle.
                </div>
              )}
            </div>
          </div>
        );

      case 'reorder':
        return (
          <div className="glass-card p-5 fade-in">
            <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
              <div>
                <h3 className="h4 font-bold text-secondary-deep">Auto-Procurement Schedulers</h3>
                <p className="text-xs text-muted">Automatic replenishment drafts triggered when stock falls below safety limits.</p>
              </div>
              <button className="btn btn-primary btn-sm flex items-center gap-1.5" style={{ background: 'var(--color-primary-light)' }} onClick={triggerScheduler}>
                <Play className="w-4 h-4 fill-white" /> Run Procurement Scheduler
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b text-primary" style={{ color: 'var(--color-primary-light)' }}>
                    <th className="py-2.5 font-bold">Product</th>
                    <th className="py-2.5 font-bold text-right">Min Qty</th>
                    <th className="py-2.5 font-bold text-right">Max Target Qty</th>
                    <th className="py-2.5 font-bold text-right">Current On-Hand</th>
                    <th className="py-2.5 font-bold text-right">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {reorderRules.map(rule => {
                    const stockItem = stock.find(s => s.name === rule.name);
                    const isShortage = stockItem ? stockItem.onHand < rule.minQty : false;
                    return (
                      <tr key={rule.id} className="border-b">
                        <td className="py-3 font-semibold text-secondary-deep">{rule.name}</td>
                        <td className="py-3 text-right font-bold">{rule.minQty} units</td>
                        <td className="py-3 text-right font-bold">{rule.maxQty} units</td>
                        <td className={`py-3 text-right font-bold ${isShortage ? 'text-danger' : 'text-success'}`}>
                          {stockItem ? `${stockItem.onHand} units` : '0 units'}
                        </td>
                        <td className="py-3 text-right">
                          <span className={`badge ${isShortage ? 'badge-danger' : 'badge-success'}`}>
                            {isShortage ? 'Reorder Alert' : 'Optimal'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        );

      case 'trace':
        return (
          <div className="grid grid-2 gap-6 fade-in">
            <div className="glass-card p-5">
              <h3 className="h4 font-bold text-secondary-deep border-b pb-3 mb-4">Lot Number Traceability</h3>
              <form onSubmit={runTraceability} className="flex-col gap-4">
                <div>
                  <label className="text-[10px] text-secondary font-semibold uppercase tracking-wider block mb-1">Enter Lot Registry ID</label>
                  <input 
                    type="text" 
                    value={traceLotQuery}
                    onChange={(e) => setTraceLotQuery(e.target.value)}
                    placeholder="e.g. LOT-IPH-99"
                    className="form-input text-xs"
                    required
                  />
                </div>

                <button type="submit" className="btn btn-primary w-full flex items-center justify-center gap-1.5" style={{ background: 'var(--color-primary-light)' }}>
                  <Search className="w-4 h-4" /> Trace Stock Path
                </button>
              </form>
              <div className="mt-4 border-t pt-3 text-[10px] text-muted font-semibold">
                Sample Lot Registry IDs: LOT-IPH-99, LOT-MAC-12, LOT-CHR-05, LOT-MOUS-44
              </div>
            </div>

            <div className="glass-card p-5">
              <h3 className="h4 font-bold text-secondary-deep border-b pb-3 mb-4">Upstream Audit Timeline</h3>
              {traceResult ? (
                <div className="flex-col gap-4 text-xs">
                  <div className="flex-col gap-1 border-b pb-3">
                    <div><strong>Product:</strong> {traceResult.productName}</div>
                    <div><strong>Lot ID:</strong> <span className="font-mono text-primary font-bold" style={{ color: 'var(--color-primary-light)' }}>{traceResult.lot}</span></div>
                    <div><strong>Category:</strong> {traceResult.category}</div>
                    <div><strong>Current Coordinate:</strong> {traceResult.location}</div>
                  </div>

                  <div className="flex-col gap-4 relative pl-4 border-l-2" style={{ borderColor: 'var(--color-primary-light)' }}>
                    {traceResult.timeline.map((t, idx) => (
                      <div key={idx} className="relative flex-col gap-0.5 timeline-item">
                        <span className="timeline-dot" />
                        <div className="font-semibold text-secondary-deep">{t.event}</div>
                        <div className="text-[10px] text-muted">{t.location} • {t.time}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 text-muted text-xs">
                  Awaiting search query. Input a valid Lot Registry ID to display audit trail.
                </div>
              )}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <aside className={`sidebar ${mobileMenuOpen ? 'open' : ''}`}>
        <div>
          <div className="sidebar-logo">
            <Boxes className="logo-icon" />
            <span className="logo-text">Carteasy</span>
          </div>

          <nav className="nav-list">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <div 
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
                >
                  <Icon className="nav-icon" />
                  <span>{item.label}</span>
                </div>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="border-t pt-4 mt-6 flex-col gap-1 text-[10px] text-muted sidebar-footer-text">
          <p className="flex items-center gap-1">Made with <Heart className="icon-xs text-danger fill-danger" /> for Enterprise</p>
          <p>© 2026 Carteasy Corp.</p>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="content-wrapper">
        <header className="header">
          <div className="flex items-center gap-3">
            <button 
              className="btn btn-outline btn-sm md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="icon-sm" /> : <Menu className="icon-sm" />}
            </button>
            <h2 className="header-title capitalize text-primary font-bold">
              {navItems.find(item => item.id === activeTab)?.label}
            </h2>
          </div>

          <div className="header-actions">
            {/* Theme Toggle */}
            <button 
              className="btn btn-outline btn-sm p-2 rounded-full"
              onClick={toggleDarkMode}
              title="Toggle Dark Mode"
            >
              {darkMode ? <Sun className="icon-xs text-warning" /> : <Moon className="icon-xs text-muted" />}
            </button>

            {/* Notification Badge */}
            <div className="relative cursor-pointer hover:opacity-85" title="Notifications">
              <span className="absolute top-0 right-0 w-2 h-2 bg-danger rounded-full pulse-dot" />
              <Bell className="text-muted icon-sm" />
            </div>

            {/* User Profile */}
            <div className="flex items-center gap-2 border-l pl-3 ml-2">
              <div className="icon-wrapper bg-primary-10 text-primary h-8 w-8 rounded-full">
                <User className="icon-xs" />
              </div>
              <div className="hidden lg:flex flex-col text-[11px]">
                <span className="font-semibold text-secondary-deep">Admin Manager</span>
                <span className="text-muted text-[10px]">Logistics Specialist</span>
              </div>
            </div>
          </div>
        </header>

        <main className="main-content">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}
