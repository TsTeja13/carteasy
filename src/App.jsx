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
  Activity
} from 'lucide-react';

const INITIAL_STOCK = [
  { id: 'st1', name: 'Certified Organic Basmati Rice', location: 'WH/Stock/A1', onHand: 450, forecasted: 450, cost: 95, lot: 'LOT-RICE-99', category: 'Grains' },
  { id: 'st2', name: 'Fresh Roma Tomatoes', location: 'WH/Stock/B3', onHand: 80, forecasted: 80, cost: 35, lot: 'LOT-TOM-12', category: 'Vegetables' },
  { id: 'st3', name: 'Rich Vermicompost (Premium Grade)', location: 'WH/Stock/C1', onHand: 1200, forecasted: 1200, cost: 12, lot: 'LOT-COMP-05', category: 'Fertilizers' },
  { id: 'st4', name: 'Organic Long-Staple Cotton', location: 'WH/Stock/D2', onHand: 350, forecasted: 350, cost: 78, lot: 'LOT-COTT-44', category: 'Crops' }
];

const INITIAL_RECEIPTS = [
  { id: 'REC-001', vendor: 'Supreme Seeds Corp', item: 'Hybrid Wheat Seeds', qty: 200, unit: 'kg', cost: 50, status: 'Ready' },
  { id: 'REC-002', vendor: 'GreenBio Organic Co', item: 'Rich Vermicompost (Premium Grade)', qty: 300, unit: 'kg', cost: 10, status: 'Ready' }
];

const INITIAL_DELIVERIES = [
  { id: 'OUT-001', customer: 'Anand Organic Market', item: 'Certified Organic Basmati Rice', qty: 100, unit: 'kg', status: 'Ready' },
  { id: 'OUT-002', customer: 'Fresh Veggies Bazaar', item: 'Fresh Roma Tomatoes', qty: 30, unit: 'kg', status: 'Ready' }
];

export default function App() {
  const [stock, setStock] = useState(INITIAL_STOCK);
  const [receipts, setReceipts] = useState(INITIAL_RECEIPTS);
  const [deliveries, setDeliveries] = useState(INITIAL_DELIVERIES);
  const [scrapLogs, setScrapLogs] = useState([]);
  
  // Navigation tabs
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard', 'stock', 'receipts', 'deliveries', 'scrap', 'reorder', 'trace'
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
    { id: 'rr1', name: 'Certified Organic Basmati Rice', minQty: 100, maxQty: 500, status: 'Optimal' },
    { id: 'rr2', name: 'Fresh Roma Tomatoes', minQty: 50, maxQty: 200, status: 'Optimal' }
  ]);

  // Step indicator for Delivery Pick-Pack-Ship
  const [deliveryStep, setDeliveryStep] = useState({});

  // Handle Theme Toggle
  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    if (!darkMode) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  };

  // 1. Process Receipt
  const validateReceipt = (id) => {
    const rec = receipts.find(r => r.id === id);
    if (!rec) return;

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
        lot: 'LOT-NEW-' + Math.floor(10 + Math.random() * 90),
        category: 'Inputs'
      });
    }

    setStock(updatedStock);
    setReceipts(receipts.filter(r => r.id !== id));
    alert(`Success: Received ${rec.qty} ${rec.unit} of ${rec.item} into WH/Stock.`);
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
        alert('Error: Insufficient stock to complete shipment!');
        return;
      }

      setStock(stock.map(s => 
        s.name === del.item ? { ...s, onHand: Math.max(0, s.onHand - del.qty), forecasted: Math.max(0, s.forecasted - del.qty) } : s
      ));

      setDeliveries(deliveries.filter(d => d.id !== id));
      alert(`Success: Delivery ${id} shipped to ${del.customer}.`);
    } else {
      setDeliveryStep({ ...deliveryStep, [id]: nextStep });
    }
  };

  // 3. Scrap Logger
  const handleScrap = (e) => {
    e.preventDefault();
    const qty = parseFloat(scrapQty);
    if (isNaN(qty) || qty <= 0) return;

    const item = stock.find(s => s.id === scrapProduct);
    if (!item || item.onHand < qty) {
      alert('Error: Insufficient stock to scrap!');
      return;
    }

    setStock(stock.map(s => 
      s.id === scrapProduct ? { ...s, onHand: s.onHand - qty, forecasted: s.forecasted - qty } : s
    ));

    const newLog = {
      id: 'SCRP_' + Date.now(),
      productName: item.name,
      qty,
      unit: 'kg',
      source: item.location,
      destination: 'Virtual/Scrap Location',
      date: new Date().toLocaleTimeString()
    };
    setScrapLogs([newLog, ...scrapLogs]);
    setScrapQty('');
    alert(`Damaged goods logged: ${qty} kg moved to Virtual Scrap Location.`);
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
      alert('Error: Lot number not found in warehouse registry.');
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
          vendor: 'Auto-Procurement System',
          item: rule.name,
          qty: rule.maxQty - stockItem.onHand,
          unit: 'kg',
          cost: stockItem.cost,
          status: 'Triggered by Scheduler'
        });
      }
    });

    if (triggeredCount > 0) {
      setReceipts(newReceipts);
      alert(`Scheduler complete: ${triggeredCount} auto-replenishment receipts generated!`);
    } else {
      alert('Scheduler complete: All stock levels optimal. No actions triggered.');
    }
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard Kanban', icon: Layers },
    { id: 'stock', label: 'WH/Stock Inventory', icon: Boxes },
    { id: 'receipts', label: 'Receipts', icon: Download },
    { id: 'deliveries', label: 'Deliveries', icon: Upload },
    { id: 'scrap', label: 'Scrap Location', icon: Trash2 },
    { id: 'reorder', label: 'Reordering Rules', icon: RefreshCw },
    { id: 'trace', label: 'Lot Traceability', icon: Search }
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="grid grid-3 gap-6 fade-in">
            <div className="glass-card p-5 flex-col flex-between h-[180px] border-l-4" style={{ borderColor: 'var(--color-primary-light)' }}>
              <div>
                <h3 className="h4 font-bold text-secondary-deep uppercase">Receipts Queue</h3>
                <p className="text-xs text-muted mt-1">Incoming shipments from vendors</p>
                <span className="text-2xl font-extrabold mt-3 block text-primary" style={{ color: 'var(--color-primary-light)' }}>
                  {receipts.length} TO PROCESS
                </span>
              </div>
              <button className="btn btn-outline btn-xs w-full mt-3" onClick={() => setActiveTab('receipts')}>
                Process Receipts <ChevronRight className="w-3.5 h-3.5 ml-1" />
              </button>
            </div>

            <div className="glass-card p-5 flex-col flex-between h-[180px] border-l-4 border-success">
              <div>
                <h3 className="h4 font-bold text-secondary-deep uppercase">Delivery Orders</h3>
                <p className="text-xs text-muted mt-1">Outgoing shipments to clients</p>
                <span className="text-2xl font-extrabold mt-3 block text-success">
                  {deliveries.length} TO PROCESS
                </span>
              </div>
              <button className="btn btn-outline btn-xs w-full mt-3" onClick={() => setActiveTab('deliveries')}>
                Process Deliveries <ChevronRight className="w-3.5 h-3.5 ml-1" />
              </button>
            </div>

            <div className="glass-card p-5 flex-col flex-between h-[180px] border-l-4 border-danger">
              <div>
                <h3 className="h4 font-bold text-secondary-deep uppercase">Scrap Location</h3>
                <p className="text-xs text-muted mt-1">Log damaged or expired crops</p>
                <span className="text-2xl font-extrabold mt-3 block text-danger">
                  {scrapLogs.length} ENTRIES
                </span>
              </div>
              <button className="btn btn-outline btn-xs w-full mt-3" onClick={() => setActiveTab('scrap')}>
                Open Scrap Module <ChevronRight className="w-3.5 h-3.5 ml-1" />
              </button>
            </div>
          </div>
        );

      case 'stock':
        return (
          <div className="glass-card p-5 fade-in">
            <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
              <h3 className="h4 font-bold text-secondary-deep">WH/Stock Registry</h3>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 text-muted icon-xs" />
                <input 
                  type="text" 
                  placeholder="Search stock..." 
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
                    <th className="py-2.5 font-bold">Product</th>
                    <th className="py-2.5 font-bold">Category</th>
                    <th className="py-2.5 font-bold">Location</th>
                    <th className="py-2.5 font-bold">Lot Number</th>
                    <th className="py-2.5 font-bold text-right">On Hand</th>
                    <th className="py-2.5 font-bold text-right">Forecasted</th>
                    <th className="py-2.5 font-bold text-right">Landed Cost</th>
                    <th className="py-2.5 font-bold text-right">Total Valuation</th>
                  </tr>
                </thead>
                <tbody>
                  {stock.filter(s => s.name.toLowerCase().includes(searchQuery.toLowerCase())).map(item => (
                    <tr key={item.id} className="border-b hover:bg-glass">
                      <td className="py-3 font-semibold text-secondary-deep">{item.name}</td>
                      <td className="py-3 text-muted">{item.category}</td>
                      <td className="py-3"><span className="badge badge-info">{item.location}</span></td>
                      <td className="py-3 font-mono">{item.lot}</td>
                      <td className="py-3 text-right font-bold text-secondary-deep">{item.onHand} kg</td>
                      <td className="py-3 text-right text-muted">{item.forecasted} kg</td>
                      <td className="py-3 text-right">₹{item.cost}</td>
                      <td className="py-3 text-right font-bold text-success">₹{item.onHand * item.cost}</td>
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
                        Quantity to receive: {rec.qty} {rec.unit} (Cost: ₹{rec.cost}/kg)
                      </span>
                    </div>
                    <button className="btn btn-sm btn-primary py-1 px-4 font-semibold text-xs flex items-center gap-1.5" style={{ background: 'var(--color-primary-light)' }} onClick={() => validateReceipt(rec.id)}>
                      <CheckCircle className="w-4 h-4" /> Validate Entry
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center p-8 text-muted text-xs">
                No pending incoming receipts. Stock replenishment is up to date.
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
                        <span className="text-[10px] text-muted uppercase font-bold">{del.id} • Buyer: {del.customer}</span>
                        <h4 className="font-semibold text-sm text-secondary-deep mt-1">{del.item}</h4>
                        <span className="text-xs text-success font-bold mt-1 block">
                          Quantity to ship: {del.qty} {del.unit}
                        </span>
                        
                        <div className="flex items-center gap-2 mt-3">
                          <span className={`badge text-[9px] ${currentStep === 'Ready' ? 'badge-primary' : 'badge-outline'}`}>Ready</span>
                          <ChevronRight className="w-3 h-3 text-muted" />
                          <span className={`badge text-[9px] ${currentStep === 'Picked' ? 'badge-info' : 'badge-outline'}`}>Picked</span>
                          <ChevronRight className="w-3 h-3 text-muted" />
                          <span className={`badge text-[9px] ${currentStep === 'Packed' ? 'badge-warning' : 'badge-outline'}`}>Packed</span>
                        </div>
                      </div>

                      <button 
                        className={`btn btn-sm py-1 px-4 font-semibold text-xs flex items-center gap-1.5 ${
                          currentStep === 'Packed' ? 'btn-success' : 'btn-outline'
                        }`} 
                        onClick={() => advanceDeliveryStep(del.id)}
                      >
                        <Package className="w-4 h-4" /> 
                        {currentStep === 'Ready' && 'Trigger Pick'}
                        {currentStep === 'Picked' && 'Trigger Pack'}
                        {currentStep === 'Packed' && 'Validate Ship'}
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center p-8 text-muted text-xs">
                No pending delivery shipments. All customer orders are delivered.
              </div>
            )}
          </div>
        );

      case 'scrap':
        return (
          <div className="grid grid-2 gap-6 fade-in">
            <div className="glass-card p-5">
              <h3 className="h4 font-bold text-secondary-deep border-b pb-3 mb-4">Log Damaged / Expired Goods</h3>
              <form onSubmit={handleScrap} className="flex-col gap-4">
                <div>
                  <label className="text-[10px] text-secondary font-semibold uppercase tracking-wider block mb-1">Select Product</label>
                  <select 
                    value={scrapProduct}
                    onChange={(e) => setScrapProduct(e.target.value)}
                    className="form-input text-xs bg-glass"
                  >
                    {stock.map(s => (
                      <option key={s.id} value={s.id}>{s.name} (Location: {s.location} | Stock: {s.onHand}kg)</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] text-secondary font-semibold uppercase tracking-wider block mb-1">Quantity to scrap (kg)</label>
                  <input 
                    type="number" 
                    value={scrapQty}
                    onChange={(e) => setScrapQty(e.target.value)}
                    placeholder="e.g. 15"
                    className="form-input text-xs"
                    required
                  />
                </div>

                <button type="submit" className="btn btn-primary w-full flex items-center justify-center gap-1.5" style={{ background: 'var(--color-primary-light)' }}>
                  <Trash2 className="w-4 h-4" /> Move to Scrap Location
                </button>
              </form>
            </div>

            <div className="glass-card p-5">
              <h3 className="h4 font-bold text-secondary-deep border-b pb-3 mb-4">Scrap Movement Audit Trail</h3>
              {scrapLogs.length > 0 ? (
                <div className="flex-col gap-3 overflow-y-auto max-h-[250px] pr-1">
                  {scrapLogs.map(log => (
                    <div key={log.id} className="p-3 border rounded-xl bg-glass flex justify-between items-center text-xs">
                      <div>
                        <h4 className="font-semibold text-secondary-deep">{log.productName}</h4>
                        <p className="text-[10px] text-danger mt-0.5">Moved {log.qty} {log.unit} to {log.destination}</p>
                      </div>
                      <span className="text-[10px] text-muted font-mono">{log.date}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-muted text-xs">
                  No scrap entries logged yet.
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
                <h3 className="h4 font-bold text-secondary-deep">Auto-Procurement Scheduler</h3>
                <p className="text-xs text-muted">Triggers replenishment orders automatically when stock is below safety limit.</p>
              </div>
              <button className="btn btn-primary btn-sm flex items-center gap-1.5" style={{ background: 'var(--color-primary-light)' }} onClick={triggerScheduler}>
                <Play className="w-4 h-4 fill-white" /> Run Scheduler
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b text-primary" style={{ color: 'var(--color-primary-light)' }}>
                    <th className="py-2.5 font-bold">Product</th>
                    <th className="py-2.5 font-bold text-right">Min Qty Limit</th>
                    <th className="py-2.5 font-bold text-right">Max Replenish target</th>
                    <th className="py-2.5 font-bold text-right">Current Stock</th>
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
                        <td className="py-3 text-right font-bold">{rule.minQty} kg</td>
                        <td className="py-3 text-right font-bold">{rule.maxQty} kg</td>
                        <td className={`py-3 text-right font-bold ${isShortage ? 'text-danger' : 'text-success'}`}>
                          {stockItem ? `${stockItem.onHand} kg` : '0 kg'}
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
          </div>
        );

      case 'trace':
        return (
          <div className="grid grid-2 gap-6 fade-in">
            <div className="glass-card p-5">
              <h3 className="h4 font-bold text-secondary-deep border-b pb-3 mb-4">Lot Number Traceability</h3>
              <form onSubmit={runTraceability} className="flex-col gap-4">
                <div>
                  <label className="text-[10px] text-secondary font-semibold uppercase tracking-wider block mb-1">Enter Product Lot Number</label>
                  <input 
                    type="text" 
                    value={traceLotQuery}
                    onChange={(e) => setTraceLotQuery(e.target.value)}
                    placeholder="e.g. LOT-RICE-99"
                    className="form-input text-xs"
                    required
                  />
                </div>

                <button type="submit" className="btn btn-primary w-full flex items-center justify-center gap-1.5" style={{ background: 'var(--color-primary-light)' }}>
                  <Search className="w-4 h-4" /> Trace Stock Path
                </button>
              </form>
              <div className="mt-4 border-t pt-3 text-[10px] text-muted">
                <strong>Sample Lot Numbers:</strong> LOT-RICE-99, LOT-TOM-12, LOT-COMP-05, LOT-COTT-44
              </div>
            </div>

            <div className="glass-card p-5">
              <h3 className="h4 font-bold text-secondary-deep border-b pb-3 mb-4">Upstream Audit Trail Results</h3>
              {traceResult ? (
                <div className="flex-col gap-4 text-xs">
                  <div className="flex-col gap-1 border-b pb-3">
                    <div><strong>Product:</strong> {traceResult.productName}</div>
                    <div><strong>Lot ID:</strong> <span className="font-mono text-primary" style={{ color: 'var(--color-primary-light)' }}>{traceResult.lot}</span></div>
                    <div><strong>Category:</strong> {traceResult.category}</div>
                    <div><strong>Current Location:</strong> {traceResult.location}</div>
                  </div>

                  <div className="flex-col gap-4 relative pl-4 border-l-2 border-primary" style={{ borderColor: 'var(--color-primary-light)' }}>
                    {traceResult.timeline.map((t, idx) => (
                      <div key={idx} className="relative flex-col gap-0.5">
                        <span className="absolute left-[-22px] top-1 w-2.5 h-2.5 rounded-full bg-primary" style={{ background: 'var(--color-primary-light)' }} />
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
                <span className="font-semibold text-secondary-deep">Admin User</span>
                <span className="text-muted text-[10px]">Logistics Manager</span>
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
