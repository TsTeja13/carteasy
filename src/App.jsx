import React, { useState } from 'react';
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
  AlertCircle,
  Plus
} from 'lucide-react';

// Odoo standard demo data for "Load Demo Data" option
const DEMO_STOCK = [
  { id: 'st1', name: 'iPhone 15 Pro Max (256GB)', location: 'WH/Stock/A1', onHand: 120, forecasted: 120, cost: 95000, lot: 'LOT-IPH-99', category: 'Electronics' },
  { id: 'st2', name: 'MacBook Pro M3 Max (16-inch)', location: 'WH/Stock/B3', onHand: 45, forecasted: 45, cost: 245000, lot: 'LOT-MAC-12', category: 'Electronics' },
  { id: 'st3', name: 'Ergonomic Office Desk Chair', location: 'WH/Stock/C1', onHand: 350, forecasted: 350, cost: 12500, lot: 'LOT-CHR-05', category: 'Furniture' },
  { id: 'st4', name: 'Logitech MX Master 3S Mouse', location: 'WH/Stock/D2', onHand: 600, forecasted: 600, cost: 8500, lot: 'LOT-MOUS-44', category: 'Accessories' }
];

const DEMO_RECEIPTS = [
  { id: 'REC-001', vendor: 'Apple Distribution Inc', item: 'iPhone 15 Pro Max (256GB)', qty: 50, unit: 'units', cost: 90000, status: 'Ready' },
  { id: 'REC-002', vendor: 'Logitech Asia Logistics', item: 'Logitech MX Master 3S Mouse', qty: 200, unit: 'units', cost: 7200, status: 'Ready' }
];

const DEMO_DELIVERIES = [
  { id: 'OUT-001', customer: 'Reliance Digital Retail', item: 'MacBook Pro M3 Max (16-inch)', qty: 10, unit: 'units', status: 'Ready' },
  { id: 'OUT-002', customer: 'Croma Electronics Hub', item: 'iPhone 15 Pro Max (256GB)', qty: 25, unit: 'units', status: 'Ready' }
];

const DEMO_REORDER_RULES = [
  { id: 'rr1', name: 'iPhone 15 Pro Max (256GB)', minQty: 30, maxQty: 150, status: 'Optimal' },
  { id: 'rr2', name: 'MacBook Pro M3 Max (16-inch)', minQty: 10, maxQty: 50, status: 'Optimal' }
];

export default function App() {
  // Starts completely EMPTY by default, just like newly created Odoo ERP instances
  const [stock, setStock] = useState([]);
  const [receipts, setReceipts] = useState([]);
  const [deliveries, setDeliveries] = useState([]);
  const [reorderRules, setReorderRules] = useState([]);
  const [scrapLogs, setScrapLogs] = useState([]);
  
  // App navigation
  const [activeTab, setActiveTab] = useState('dashboard');
  const [darkMode, setDarkMode] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Search & input states
  const [searchQuery, setSearchQuery] = useState('');
  const [scrapProduct, setScrapProduct] = useState('');
  const [scrapQty, setScrapQty] = useState('');
  const [traceLotQuery, setTraceLotQuery] = useState('');
  const [traceResult, setTraceResult] = useState(null);

  // Stepper delivery states
  const [deliveryStep, setDeliveryStep] = useState({});
  const [selectedFlowNode, setSelectedFlowNode] = useState(null);

  // Modal display states for MANUAL creation forms
  const [showProductModal, setShowProductModal] = useState(false);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [showDeliveryModal, setShowDeliveryModal] = useState(false);
  const [showReorderModal, setShowReorderModal] = useState(false);

  // Form input states
  const [newProduct, setNewProduct] = useState({ name: '', category: 'Electronics', location: 'WH/Stock/A1', cost: '', lot: '', onHand: '0' });
  const [newReceipt, setNewReceipt] = useState({ vendor: '', item: '', qty: '', cost: '' });
  const [newDelivery, setNewDelivery] = useState({ customer: '', item: '', qty: '' });
  const [newReorderRule, setNewReorderRule] = useState({ name: '', minQty: '', maxQty: '' });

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
    alert(`Receipt Processed: ${rec.qty} units of ${rec.item} received into physical stock.`);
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
      alert(`Delivery Complete: ${del.qty} units of ${del.item} dispatched to ${del.customer}.`);
    } else {
      setDeliveryStep({ ...deliveryStep, [id]: nextStep });
    }
  };

  // 3. Move items to Scrap Location (Waste management)
  const handleScrap = (e) => {
    e.preventDefault();
    if (!scrapProduct) {
      alert('Error: Please select a product to scrap.');
      return;
    }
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

  // 6. Manual Creation Handlers
  const handleCreateProduct = (e) => {
    e.preventDefault();
    if (!newProduct.name || !newProduct.cost) {
      alert('Please fill out all required fields.');
      return;
    }
    const costVal = parseFloat(newProduct.cost);
    const qtyVal = parseFloat(newProduct.onHand) || 0;
    
    const newEntry = {
      id: 'st_' + Date.now(),
      name: newProduct.name,
      location: newProduct.location || 'WH/Stock/A1',
      onHand: qtyVal,
      forecasted: qtyVal,
      cost: costVal,
      lot: newProduct.lot || ('LOT-' + newProduct.name.substring(0,3).toUpperCase() + '-' + Math.floor(10 + Math.random()*90)),
      category: newProduct.category
    };

    setStock([...stock, newEntry]);
    setShowProductModal(false);
    setNewProduct({ name: '', category: 'Electronics', location: 'WH/Stock/A1', cost: '', lot: '', onHand: '0' });
    alert(`Product Created: ${newEntry.name} registered in database.`);
  };

  const handleCreateReceipt = (e) => {
    e.preventDefault();
    if (!newReceipt.vendor || !newReceipt.item || !newReceipt.qty || !newReceipt.cost) {
      alert('Please fill out all required fields.');
      return;
    }
    const qtyVal = parseFloat(newReceipt.qty);
    const costVal = parseFloat(newReceipt.cost);

    const newEntry = {
      id: 'REC-' + Math.floor(100 + Math.random() * 900),
      vendor: newReceipt.vendor,
      item: newReceipt.item,
      qty: qtyVal,
      unit: 'units',
      cost: costVal,
      status: 'Ready'
    };

    setReceipts([...receipts, newEntry]);
    setShowReceiptModal(false);
    setNewReceipt({ vendor: '', item: '', qty: '', cost: '' });
    alert(`Receipt Created: Intake order ${newEntry.id} is pending verification.`);
  };

  const handleCreateDelivery = (e) => {
    e.preventDefault();
    if (!newDelivery.customer || !newDelivery.item || !newDelivery.qty) {
      alert('Please fill out all required fields.');
      return;
    }
    const qtyVal = parseFloat(newDelivery.qty);

    const newEntry = {
      id: 'OUT-' + Math.floor(100 + Math.random() * 900),
      customer: newDelivery.customer,
      item: newDelivery.item,
      qty: qtyVal,
      unit: 'units',
      status: 'Ready'
    };

    setDeliveries([...deliveries, newEntry]);
    setShowDeliveryModal(false);
    setNewDelivery({ customer: '', item: '', qty: '' });
    alert(`Delivery Created: Outbound order ${newEntry.id} added to shipping queue.`);
  };

  const handleCreateReorderRule = (e) => {
    e.preventDefault();
    if (!newReorderRule.name || !newReorderRule.minQty || !newReorderRule.maxQty) {
      alert('Please fill out all required fields.');
      return;
    }

    const minVal = parseFloat(newReorderRule.minQty);
    const maxVal = parseFloat(newReorderRule.maxQty);

    const newEntry = {
      id: 'rr_' + Date.now(),
      name: newReorderRule.name,
      minQty: minVal,
      maxQty: maxVal,
      status: 'Optimal'
    };

    setReorderRules([...reorderRules, newEntry]);
    setShowReorderModal(false);
    setNewReorderRule({ name: '', minQty: '', maxQty: '' });
    alert(`Reordering Rule created for ${newEntry.name}.`);
  };

  // Demo Data Actions (Load Demo / Clear All)
  const loadDemoData = () => {
    setStock(DEMO_STOCK);
    setReceipts(DEMO_RECEIPTS);
    setDeliveries(DEMO_DELIVERIES);
    setReorderRules(DEMO_REORDER_RULES);
    setScrapLogs([]);
    setTraceResult(null);
    alert('Demo database loaded successfully.');
  };

  const clearAllData = () => {
    setStock([]);
    setReceipts([]);
    setDeliveries([]);
    setReorderRules([]);
    setScrapLogs([]);
    setTraceResult(null);
    alert('Database cleared. Application reset to fresh empty setup.');
  };

  // Calculated Live Valuations
  const totalValuation = stock.reduce((sum, item) => sum + (item.onHand * item.cost), 0);
  const totalItemsCount = stock.reduce((sum, item) => sum + item.onHand, 0);
  const lowStockCount = stock.filter(item => {
    const rule = reorderRules.find(r => r.name === item.name);
    return rule ? item.onHand < rule.minQty : false;
  }).length;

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

        {/* Database Controls in Sidebar */}
        <div className="flex-col gap-2 mt-6 border-t pt-4">
          <button className="btn btn-primary btn-sm w-full py-1.5" onClick={loadDemoData}>
            Load Demo Data
          </button>
          <button className="btn btn-outline btn-sm w-full py-1.5" onClick={clearAllData}>
            Clear Database
          </button>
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
              onClick={() => {
                setDarkMode(!darkMode);
                if (!darkMode) {
                  document.body.classList.add('dark-mode');
                } else {
                  document.body.classList.remove('dark-mode');
                }
              }}
              title="Toggle Dark/Light Mode"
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
          {/* TAB 1: OVERVIEW DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="flex-col gap-6 fade-in">
              {/* Live Valuation widgets */}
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
                    <span className="text-[10px] text-muted uppercase font-bold tracking-wider">Warehouse Qty</span>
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

              {/* Kanban categories */}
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
                  <div className="flex gap-2 w-full mt-4">
                    <button className="btn btn-primary btn-xs flex-1" onClick={() => setShowReceiptModal(true)}>
                      <Plus className="w-3.5 h-3.5 mr-1" /> New Receipt
                    </button>
                    <button className="btn btn-outline btn-xs flex-1" onClick={() => setActiveTab('receipts')}>
                      Process Queue
                    </button>
                  </div>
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
                  <div className="flex gap-2 w-full mt-4">
                    <button className="btn btn-success btn-xs flex-1" onClick={() => setShowDeliveryModal(true)}>
                      <Plus className="w-3.5 h-3.5 mr-1" /> New Delivery
                    </button>
                    <button className="btn btn-outline btn-xs flex-1" onClick={() => setActiveTab('deliveries')}>
                      Process Shipments
                    </button>
                  </div>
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

              {/* Location Mapping Diagram */}
              <div className="glass-card p-6">
                <h3 className="h3 font-bold text-secondary-deep mb-2 flex items-center gap-1.5">
                  <ArrowRightLeft className="w-5 h-5 text-primary" style={{ color: 'var(--color-primary-light)' }} /> Double-Entry Location Mapping Diagram
                </h3>
                <p className="text-xs text-muted mb-6">Interactive location nodes. Click on a location to audit its virtual routing rules.</p>
                
                <div className="grid grid-4 gap-4 items-center">
                  <div 
                    className={`flowchart-node cursor-pointer ${selectedFlowNode === 'supplier' ? 'active' : ''}`}
                    onClick={() => setSelectedFlowNode('supplier')}
                  >
                    <Upload className="w-5 h-5 mx-auto mb-1 text-muted" />
                    <div className="font-bold text-xs text-secondary-deep">Supplier Location</div>
                    <div className="text-[10px] text-muted mt-1">Virtual Source</div>
                  </div>

                  <div className="flex items-center justify-center text-success">
                    <ChevronRight className="w-6 h-6 animate-pulse" />
                  </div>

                  <div className="flowchart-node cursor-pointer" onClick={() => setSelectedFlowNode('warehouse')}>
                    <Boxes className="w-6 h-6 mx-auto mb-1 text-primary" style={{ color: 'var(--color-primary-light)' }} />
                    <div className="font-bold text-xs text-secondary-deep">WH/Stock Location</div>
                    <div className="text-[10px] text-muted mt-1">Physical Shelf Storage</div>
                  </div>

                  <div 
                    className={`flowchart-node cursor-pointer ${selectedFlowNode === 'customer' ? 'active' : ''}`}
                    onClick={() => setSelectedFlowNode('customer')}
                  >
                    <CheckCircle className="w-5 h-5 mx-auto mb-1 text-success" />
                    <div className="font-bold text-xs text-secondary-deep">Customer Location</div>
                    <div className="text-[10px] text-muted mt-1">Virtual Destination</div>
                  </div>
                </div>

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
          )}

          {/* TAB 2: INVENTORY VALUATION LEDGER */}
          {activeTab === 'stock' && (
            <div className="glass-card p-5 fade-in">
              <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
                <div className="flex gap-3 items-center">
                  <h3 className="h4 font-bold text-secondary-deep">Inventory Valuation Ledger</h3>
                  <button className="btn btn-primary btn-xs flex items-center gap-1" onClick={() => setShowProductModal(true)}>
                    <Plus className="w-3.5 h-3.5" /> Create Product
                  </button>
                </div>
                <div className="relative">
                  <Search className="absolute left-2.5 top-2.5 text-muted icon-xs" />
                  <input 
                    type="text" 
                    placeholder="Search products..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="form-input text-xs pl-8 h-8 py-1"
                  />
                </div>
              </div>

              {stock.length > 0 ? (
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
                      {stock.filter(s => s.name.toLowerCase().includes(searchQuery.toLowerCase())).map(item => (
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
              ) : (
                <div className="text-center py-16 text-muted text-xs">
                  No products in warehouse registry. Click "Create Product" or "Load Demo Data" from sidebar to begin.
                </div>
              )}
            </div>
          )}

          {/* TAB 3: RECEIPTS QUEUE */}
          {activeTab === 'receipts' && (
            <div className="glass-card p-5 fade-in">
              <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
                <h3 className="h4 font-bold text-secondary-deep">Incoming Receipts Queue</h3>
                <button className="btn btn-primary btn-sm flex items-center gap-1.5" onClick={() => setShowReceiptModal(true)}>
                  <Plus className="w-4 h-4" /> Create Receipt
                </button>
              </div>

              {receipts.length > 0 ? (
                <div className="flex-col gap-4">
                  {receipts.map(rec => (
                    <div key={rec.id} className="p-4 border rounded-xl bg-glass flex justify-between items-center gap-4 flex-wrap">
                      <div className="flex-col">
                        <span className="text-[10px] text-muted uppercase font-bold">{rec.id} • Vendor: {rec.vendor}</span>
                        <h4 className="font-semibold text-sm text-secondary-deep mt-1">{rec.item}</h4>
                        <span className="text-xs text-primary font-bold mt-1 block" style={{ color: 'var(--color-primary-light)' }}>
                          Quantity to receive: {rec.qty} units (Cost: ₹{rec.cost.toLocaleString()})
                        </span>
                      </div>
                      <button className="btn btn-sm btn-primary py-1 px-4 font-semibold text-xs flex items-center gap-1.5" style={{ background: 'var(--color-primary-light)' }} onClick={() => validateReceipt(rec.id)}>
                        <CheckCircle className="w-4 h-4" /> Validate Intake
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center p-12 text-muted text-xs">
                  No pending incoming receipts. Stock replenishment is up to date.
                </div>
              )}
            </div>
          )}

          {/* TAB 4: DELIVERIES QUEUE */}
          {activeTab === 'deliveries' && (
            <div className="glass-card p-5 fade-in">
              <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
                <h3 className="h4 font-bold text-secondary-deep">Outgoing Shipments Queue</h3>
                <button className="btn btn-success btn-sm flex items-center gap-1.5" onClick={() => setShowDeliveryModal(true)}>
                  <Plus className="w-4 h-4" /> Create Delivery
                </button>
              </div>

              {deliveries.length > 0 ? (
                <div className="flex-col gap-4">
                  {deliveries.map(del => {
                    const currentStep = deliveryStep[del.id] || 'Ready';
                    return (
                      <div key={del.id} className="p-4 border rounded-xl bg-glass flex justify-between items-center gap-4 flex-wrap">
                        <div className="flex-col">
                          <span className="text-[10px] text-muted uppercase font-bold">{del.id} • Buyer: {del.customer}</span>
                          <h4 className="font-semibold text-sm text-secondary-deep mt-1">{del.item}</h4>
                          <span className="text-xs text-success font-bold mt-1 block">
                            Quantity to ship: {del.qty} units
                          </span>
                          
                          {/* Stepper visualizer */}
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
                <div className="text-center p-12 text-muted text-xs">
                  No pending delivery shipments. All customer orders are delivered.
                </div>
              )}
            </div>
          )}

          {/* TAB 5: SCRAP LEDGER */}
          {activeTab === 'scrap' && (
            <div className="grid grid-2 gap-6 fade-in">
              <div className="glass-card p-5">
                <h3 className="h4 font-bold text-secondary-deep border-b pb-3 mb-4">Log Damaged / Obsolete Stock</h3>
                {stock.length > 0 ? (
                  <form onSubmit={handleScrap} className="flex-col gap-4">
                    <div>
                      <label className="text-[10px] text-secondary font-semibold uppercase tracking-wider block mb-1">Select Product</label>
                      <select 
                        value={scrapProduct}
                        onChange={(e) => setScrapProduct(e.target.value)}
                        className="form-input text-xs bg-glass"
                      >
                        <option value="">-- Choose Product --</option>
                        {stock.map(s => (
                          <option key={s.id} value={s.id}>{s.name} (Qty: {s.onHand} units)</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] text-secondary font-semibold uppercase tracking-wider block mb-1">Quantity to scrap (Units)</label>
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
                      <Trash2 className="w-4 h-4" /> Move to Scrap
                    </button>
                  </form>
                ) : (
                  <div className="text-center py-8 text-muted text-xs">
                    No products in warehouse registry to scrap.
                  </div>
                )}
              </div>

              <div className="glass-card p-5">
                <h3 className="h4 font-bold text-secondary-deep border-b pb-3 mb-4">Scrap Movement Audit Trail</h3>
                {scrapLogs.length > 0 ? (
                  <div className="flex-col gap-3 overflow-y-auto max-h-[250px] pr-1">
                    {scrapLogs.map(log => (
                      <div key={log.id} className="p-3 border rounded-xl bg-glass flex justify-between items-center text-xs">
                        <div>
                          <h4 className="font-semibold text-secondary-deep">{log.productName}</h4>
                          <p className="text-[10px] text-danger mt-0.5">Moved {log.qty} {log.unit} from {log.source} to {log.destination}</p>
                        </div>
                        <span className="text-[10px] text-muted font-mono">{log.date}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-muted text-xs">
                    No scrap items logged in this cycle.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 6: REORDERING RULES */}
          {activeTab === 'reorder' && (
            <div className="glass-card p-5 fade-in">
              <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
                <div className="flex gap-3 items-center">
                  <div>
                    <h3 className="h4 font-bold text-secondary-deep">Auto-Replenishment Rules</h3>
                    <p className="text-xs text-muted">Scheduler automatically drafts purchase orders when stock levels hit minimum limits.</p>
                  </div>
                  <button className="btn btn-primary btn-xs flex items-center gap-1" onClick={() => setShowReorderModal(true)}>
                    <Plus className="w-3 h-3" /> New Rule
                  </button>
                </div>
                <button className="btn btn-primary btn-sm flex items-center gap-1.5" style={{ background: 'var(--color-primary-light)' }} onClick={triggerScheduler}>
                  <Play className="w-4 h-4 fill-white" /> Run Scheduler
                </button>
              </div>

              {reorderRules.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b text-primary" style={{ color: 'var(--color-primary-light)' }}>
                        <th className="py-2.5 font-bold">Product</th>
                        <th className="py-2.5 font-bold text-right">Min Stock Limit</th>
                        <th className="py-2.5 font-bold text-right">Max Stock Target</th>
                        <th className="py-2.5 font-bold text-right">Current On-Hand</th>
                        <th className="py-2.5 font-bold text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reorderRules.map(rule => {
                        const stockItem = stock.find(s => s.name === rule.name);
                        const isShortage = stockItem ? stockItem.onHand < rule.minQty : true;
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
                                {isShortage ? 'Needs Refill' : 'Optimal'}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-12 text-muted text-xs">
                  No reordering rules defined. Click "New Rule" or "Load Demo Data" to configure.
                </div>
              )}
            </div>
          )}

          {/* TAB 7: LOT TRACEABILITY */}
          {activeTab === 'trace' && (
            <div className="grid grid-2 gap-6 fade-in">
              <div className="glass-card p-5">
                <h3 className="h4 font-bold text-secondary-deep border-b pb-3 mb-4">Lot Number Traceability</h3>
                <form onSubmit={runTraceability} className="flex-col gap-4">
                  <div>
                    <label className="text-[10px] text-secondary font-semibold uppercase tracking-wider block mb-1">Enter Product Lot Registry ID</label>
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
                <div className="mt-4 border-t pt-3 text-[10px] text-muted">
                  <strong>Available lot numbers in database:</strong> {stock.map(s => s.lot).join(', ') || 'No products registered yet.'}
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
                      <div><strong>Current Location:</strong> {traceResult.location}</div>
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
                    Awaiting query. Enter a valid Lot ID to display historical supply timeline.
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ========================================== */}
      {/* MODAL SYSTEM FOR MANUAL CREATION FORMS */}
      {/* ========================================== */}

      {/* 1. New Product Modal */}
      {showProductModal && (
        <div className="fixed inset-0 bg-dark-50 flex items-center justify-center p-4 z-[9999] fade-in">
          <div className="glass-card p-6 w-full max-w-md">
            <div className="flex justify-between items-center border-b pb-3 mb-4">
              <h3 className="h3 font-bold text-secondary-deep">Create New ERP Product</h3>
              <button onClick={() => setShowProductModal(false)} className="text-muted hover:text-danger">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateProduct} className="flex-col gap-4">
              <div>
                <label className="text-[10px] text-secondary font-semibold uppercase tracking-wider block mb-1">Product Name</label>
                <input 
                  type="text" 
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                  placeholder="e.g. Dell XPS 13 Laptop"
                  className="form-input text-xs"
                  required
                />
              </div>

              <div className="grid grid-2 gap-4">
                <div>
                  <label className="text-[10px] text-secondary font-semibold uppercase tracking-wider block mb-1">Category</label>
                  <select 
                    value={newProduct.category}
                    onChange={(e) => setNewProduct({...newProduct, category: e.target.value})}
                    className="form-input text-xs"
                  >
                    <option value="Electronics">Electronics</option>
                    <option value="Furniture">Furniture</option>
                    <option value="Accessories">Accessories</option>
                    <option value="Hardware">Hardware</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-secondary font-semibold uppercase tracking-wider block mb-1">Unit Cost (₹)</label>
                  <input 
                    type="number" 
                    value={newProduct.cost}
                    onChange={(e) => setNewProduct({...newProduct, cost: e.target.value})}
                    placeholder="e.g. 85000"
                    className="form-input text-xs"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-2 gap-4">
                <div>
                  <label className="text-[10px] text-secondary font-semibold uppercase tracking-wider block mb-1">Warehouse Location</label>
                  <input 
                    type="text" 
                    value={newProduct.location}
                    onChange={(e) => setNewProduct({...newProduct, location: e.target.value})}
                    placeholder="e.g. WH/Stock/A1"
                    className="form-input text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-secondary font-semibold uppercase tracking-wider block mb-1">Initial Qty</label>
                  <input 
                    type="number" 
                    value={newProduct.onHand}
                    onChange={(e) => setNewProduct({...newProduct, onHand: e.target.value})}
                    placeholder="0"
                    className="form-input text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] text-secondary font-semibold uppercase tracking-wider block mb-1">Custom Lot ID (Optional)</label>
                <input 
                  type="text" 
                  value={newProduct.lot}
                  onChange={(e) => setNewProduct({...newProduct, lot: e.target.value})}
                  placeholder="e.g. LOT-DELL-90"
                  className="form-input text-xs"
                />
              </div>

              <button type="submit" className="btn btn-primary w-full mt-2">
                Register Product
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 2. New Receipt Modal */}
      {showReceiptModal && (
        <div className="fixed inset-0 bg-dark-50 flex items-center justify-center p-4 z-[9999] fade-in">
          <div className="glass-card p-6 w-full max-w-md">
            <div className="flex justify-between items-center border-b pb-3 mb-4">
              <h3 className="h3 font-bold text-secondary-deep">Draft Incoming Intake Order</h3>
              <button onClick={() => setShowReceiptModal(false)} className="text-muted hover:text-danger">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateReceipt} className="flex-col gap-4">
              <div>
                <label className="text-[10px] text-secondary font-semibold uppercase tracking-wider block mb-1">Supplier Vendor Name</label>
                <input 
                  type="text" 
                  value={newReceipt.vendor}
                  onChange={(e) => setNewReceipt({...newReceipt, vendor: e.target.value})}
                  placeholder="e.g. Dell Logistics Global"
                  className="form-input text-xs"
                  required
                />
              </div>

              <div>
                <label className="text-[10px] text-secondary font-semibold uppercase tracking-wider block mb-1">Select Product</label>
                <select 
                  value={newReceipt.item}
                  onChange={(e) => {
                    const item = stock.find(s => s.name === e.target.value);
                    setNewReceipt({...newReceipt, item: e.target.value, cost: item ? item.cost : ''});
                  }}
                  className="form-input text-xs"
                  required
                >
                  <option value="">-- Choose registered product --</option>
                  {stock.map(s => (
                    <option key={s.id} value={s.name}>{s.name} (Unit cost: ₹{s.cost})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-2 gap-4">
                <div>
                  <label className="text-[10px] text-secondary font-semibold uppercase tracking-wider block mb-1">Quantity</label>
                  <input 
                    type="number" 
                    value={newReceipt.qty}
                    onChange={(e) => setNewReceipt({...newReceipt, qty: e.target.value})}
                    placeholder="e.g. 50"
                    className="form-input text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] text-secondary font-semibold uppercase tracking-wider block mb-1">Buying Cost (₹)</label>
                  <input 
                    type="number" 
                    value={newReceipt.cost}
                    onChange={(e) => setNewReceipt({...newReceipt, cost: e.target.value})}
                    placeholder="e.g. 80000"
                    className="form-input text-xs"
                    required
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary w-full mt-2">
                Create Intake Order
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 3. New Delivery Modal */}
      {showDeliveryModal && (
        <div className="fixed inset-0 bg-dark-50 flex items-center justify-center p-4 z-[9999] fade-in">
          <div className="glass-card p-6 w-full max-w-md">
            <div className="flex justify-between items-center border-b pb-3 mb-4">
              <h3 className="h3 font-bold text-secondary-deep">Draft Outbound Delivery</h3>
              <button onClick={() => setShowDeliveryModal(false)} className="text-muted hover:text-danger">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateDelivery} className="flex-col gap-4">
              <div>
                <label className="text-[10px] text-secondary font-semibold uppercase tracking-wider block mb-1">Customer / Client Name</label>
                <input 
                  type="text" 
                  value={newDelivery.customer}
                  onChange={(e) => setNewDelivery({...newDelivery, customer: e.target.value})}
                  placeholder="e.g. Reliance Retail Hub"
                  className="form-input text-xs"
                  required
                />
              </div>

              <div>
                <label className="text-[10px] text-secondary font-semibold uppercase tracking-wider block mb-1">Select Product</label>
                <select 
                  value={newDelivery.item}
                  onChange={(e) => setNewDelivery({...newDelivery, item: e.target.value})}
                  className="form-input text-xs"
                  required
                >
                  <option value="">-- Choose product --</option>
                  {stock.map(s => (
                    <option key={s.id} value={s.name}>{s.name} (On-hand: {s.onHand} units)</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] text-secondary font-semibold uppercase tracking-wider block mb-1">Quantity to Ship</label>
                <input 
                  type="number" 
                  value={newDelivery.qty}
                  onChange={(e) => setNewDelivery({...newDelivery, qty: e.target.value})}
                  placeholder="e.g. 10"
                  className="form-input text-xs"
                  required
                />
              </div>

              <button type="submit" className="btn btn-success w-full mt-2">
                Create Delivery Order
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 4. New Reordering Rule Modal */}
      {showReorderModal && (
        <div className="fixed inset-0 bg-dark-50 flex items-center justify-center p-4 z-[9999] fade-in">
          <div className="glass-card p-6 w-full max-w-md">
            <div className="flex justify-between items-center border-b pb-3 mb-4">
              <h3 className="h3 font-bold text-secondary-deep">New Replenishment Rule</h3>
              <button onClick={() => setShowReorderModal(false)} className="text-muted hover:text-danger">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateReorderRule} className="flex-col gap-4">
              <div>
                <label className="text-[10px] text-secondary font-semibold uppercase tracking-wider block mb-1">Select Product</label>
                <select 
                  value={newReorderRule.name}
                  onChange={(e) => setNewReorderRule({...newReorderRule, name: e.target.value})}
                  className="form-input text-xs"
                  required
                >
                  <option value="">-- Choose product --</option>
                  {stock.map(s => (
                    <option key={s.id} value={s.name}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-2 gap-4">
                <div>
                  <label className="text-[10px] text-secondary font-semibold uppercase tracking-wider block mb-1">Min Safety Quantity</label>
                  <input 
                    type="number" 
                    value={newReorderRule.minQty}
                    onChange={(e) => setNewReorderRule({...newReorderRule, minQty: e.target.value})}
                    placeholder="e.g. 10"
                    className="form-input text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] text-secondary font-semibold uppercase tracking-wider block mb-1">Max target Quantity</label>
                  <input 
                    type="number" 
                    value={newReorderRule.maxQty}
                    onChange={(e) => setNewReorderRule({...newReorderRule, maxQty: e.target.value})}
                    placeholder="e.g. 50"
                    className="form-input text-xs"
                    required
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary w-full mt-2">
                Save Reordering Rule
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const navItems = [
  { id: 'dashboard', label: 'Overview Dashboard', icon: Layers },
  { id: 'stock', label: 'Inventory Valuation', icon: Boxes },
  { id: 'receipts', label: 'Receipts Queue', icon: Download },
  { id: 'deliveries', label: 'Deliveries Queue', icon: Upload },
  { id: 'scrap', label: 'Scrap Ledger', icon: Trash2 },
  { id: 'reorder', label: 'Reordering Rules', icon: RefreshCw },
  { id: 'trace', label: 'Lot Traceability', icon: Search }
];
