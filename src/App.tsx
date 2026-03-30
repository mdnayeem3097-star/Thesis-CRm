import React, { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, 
  FileText, 
  CreditCard, 
  Truck, 
  BarChart3, 
  Plus, 
  Search, 
  X, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  User,
  Settings,
  LogOut,
  Menu,
  ChevronRight,
  Filter,
  Download,
  Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---
interface Patient {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
}

interface Script {
  id: string;
  patientName: string;
  doctor: string;
  medication: string;
  compounded: boolean;
  status: 'Pending' | 'Ready' | 'Picked Up' | 'Delivered';
  createdAt: string;
}

interface Billing {
  invoiceId: string;
  patientName: string;
  amount: number;
  insurance: string;
  paymentStatus: 'Paid' | 'Unpaid' | 'Pending';
  createdAt: string;
}

interface Delivery {
  orderId: string;
  address: string;
  driver: string;
  status: 'Out for Delivery' | 'Delivered' | 'Failed' | 'Pending';
  createdAt: string;
}

type Section = 'dashboard' | 'patients' | 'scripts' | 'billing' | 'delivery' | 'ai-reports' | 'settings';

// --- Main App Component ---
export default function App() {
  // --- State ---
  const [activeSection, setActiveSection] = useState<Section>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [settings, setSettings] = useState({
    pharmacyName: 'Thesis Pharmacy',
    contactEmail: 'admin@thesispharmacy.com'
  });

  // Data Arrays
  const [patientsData, setPatientsData] = useState<Patient[]>([]);
  const [scriptsData, setScriptsData] = useState<Script[]>([]);
  const [billingData, setBillingData] = useState<Billing[]>([]);
  const [deliveryData, setDeliveryData] = useState<Delivery[]>([]);

  // Form State
  const [formData, setFormData] = useState<any>({});

  // --- Persistence ---
  useEffect(() => {
    const savedPatients = localStorage.getItem('patientsData');
    const savedScripts = localStorage.getItem('scriptsData');
    const savedBilling = localStorage.getItem('billingData');
    const savedDelivery = localStorage.getItem('deliveryData');
    const savedSettings = localStorage.getItem('crmSettings');
    const savedTheme = localStorage.getItem('crmTheme');

    if (savedPatients) setPatientsData(JSON.parse(savedPatients));
    if (savedScripts) setScriptsData(JSON.parse(savedScripts));
    if (savedBilling) setBillingData(JSON.parse(savedBilling));
    if (savedDelivery) setDeliveryData(JSON.parse(savedDelivery));
    if (savedSettings) setSettings(JSON.parse(savedSettings));
    if (savedTheme) setTheme(savedTheme as 'light' | 'dark');
  }, []);

  useEffect(() => {
    localStorage.setItem('patientsData', JSON.stringify(patientsData));
    localStorage.setItem('scriptsData', JSON.stringify(scriptsData));
    localStorage.setItem('billingData', JSON.stringify(billingData));
    localStorage.setItem('deliveryData', JSON.stringify(deliveryData));
    localStorage.setItem('crmSettings', JSON.stringify(settings));
    localStorage.setItem('crmTheme', theme);

    // Apply theme to document
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [patientsData, scriptsData, billingData, deliveryData, settings, theme]);

  // --- CRUD Logic ---
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const timestamp = new Date().toISOString();

    if (activeSection === 'patients') {
      const newPatient: Patient = {
        id: `PAT-${Math.floor(Math.random() * 10000)}`,
        name: formData.name || '',
        phone: formData.phone || '',
        email: formData.email || '',
        address: formData.address || '',
      };
      setPatientsData([newPatient, ...patientsData]);
    } else if (activeSection === 'scripts') {
      const newScript: Script = {
        id: `RX-${Math.floor(Math.random() * 10000)}`,
        patientName: formData.patientName || '',
        doctor: formData.doctor || '',
        medication: formData.medication || '',
        compounded: !!formData.compounded,
        status: formData.status || 'Pending',
        createdAt: timestamp
      };
      setScriptsData([newScript, ...scriptsData]);
    } else if (activeSection === 'billing') {
      const newBilling: Billing = {
        invoiceId: `INV-${Date.now().toString().slice(-6)}`,
        patientName: formData.patientName || '',
        amount: parseFloat(formData.amount) || 0,
        insurance: formData.insurance || 'None',
        paymentStatus: formData.paymentStatus || 'Pending',
        createdAt: timestamp
      };
      setBillingData([newBilling, ...billingData]);
    } else if (activeSection === 'delivery') {
      const newDelivery: Delivery = {
        orderId: `DEL-${Math.floor(Math.random() * 10000)}`,
        address: formData.address || '',
        driver: formData.driver || '',
        status: formData.status || 'Pending',
        createdAt: timestamp
      };
      setDeliveryData([newDelivery, ...deliveryData]);
    }

    setFormData({});
    setIsModalOpen(false);
  };

  const deleteItem = (id: string, section: Section) => {
    if (section === 'scripts') setScriptsData(scriptsData.filter(s => s.id !== id));
    if (section === 'billing') setBillingData(billingData.filter(b => b.invoiceId !== id));
    if (section === 'delivery') setDeliveryData(deliveryData.filter(d => d.orderId !== id));
  };

  // --- AI Reports Logic ---
  const reportsData = useMemo(() => {
    const totalRevenue = billingData.reduce((sum, item) => sum + item.amount, 0);
    const readyScripts = scriptsData.filter(s => s.status === 'Ready').length;
    const pendingScripts = scriptsData.filter(s => s.status === 'Pending').length;
    const totalActive = readyScripts + pendingScripts;
    
    const efficiency = totalActive > 0 ? Math.round((readyScripts / totalActive) * 100) : 100;
    const activeScripts = scriptsData.filter(s => s.status !== 'Delivered' && s.status !== 'Picked Up').length;
    const pendingDeliveries = deliveryData.filter(d => d.status !== 'Delivered').length;
    
    // Operational health based on billing and delivery success
    const paidInvoices = billingData.filter(b => b.paymentStatus === 'Paid').length;
    const totalInvoices = billingData.length;
    const billingHealth = totalInvoices > 0 ? (paidInvoices / totalInvoices) * 100 : 100;
    
    return { 
      totalRevenue, 
      activeScripts, 
      pendingDeliveries, 
      efficiency,
      billingHealth,
      fulfillmentRate: efficiency // Using efficiency as a proxy for fulfillment
    };
  }, [billingData, scriptsData, deliveryData]);

  // --- Navigation & Search ---
  const showSection = (id: Section) => {
    setActiveSection(id);
    setSearchQuery('');
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const clearSearch = () => {
    setSearchQuery('');
  };

  // --- Render Helpers ---
  const renderStatusBadge = (status: string) => {
    const colors: any = {
      'Pending': 'bg-amber-100 text-amber-700 border-amber-200',
      'Ready': 'bg-emerald-100 text-emerald-700 border-emerald-200',
      'Picked Up': 'bg-blue-100 text-blue-700 border-blue-200',
      'Delivered': 'bg-slate-100 text-slate-700 border-slate-200',
      'Paid': 'bg-emerald-100 text-emerald-700 border-emerald-200',
      'Unpaid': 'bg-rose-100 text-rose-700 border-rose-200',
      'Out for Delivery': 'bg-blue-100 text-blue-700 border-blue-200',
      'Failed': 'bg-rose-100 text-rose-700 border-rose-200',
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium border ${colors[status] || 'bg-slate-100 text-slate-600'}`}>
        {status}
      </span>
    );
  };

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 font-sans overflow-hidden">
      {/* --- Sidebar --- */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 260 : 80 }}
        className="bg-white border-r border-slate-200 flex flex-col z-20"
      >
        <div className="p-6 flex items-center gap-3 border-b border-slate-100">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/20 shrink-0">
            <FileText size={22} />
          </div>
          {isSidebarOpen && (
            <span className="font-bold text-xl tracking-tight text-slate-800">Thesis CRM</span>
          )}
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <SidebarLink 
            icon={<LayoutDashboard size={20} />} 
            label="Dashboard" 
            active={activeSection === 'dashboard'} 
            onClick={() => showSection('dashboard')}
            collapsed={!isSidebarOpen}
          />
          <SidebarLink 
            icon={<User size={20} />} 
            label="Patients" 
            active={activeSection === 'patients'} 
            onClick={() => showSection('patients')}
            collapsed={!isSidebarOpen}
          />
          <SidebarLink 
            icon={<FileText size={20} />} 
            label="Scripts" 
            active={activeSection === 'scripts'} 
            onClick={() => showSection('scripts')}
            collapsed={!isSidebarOpen}
          />
          <SidebarLink 
            icon={<CreditCard size={20} />} 
            label="Billing" 
            active={activeSection === 'billing'} 
            onClick={() => showSection('billing')}
            collapsed={!isSidebarOpen}
          />
          <SidebarLink 
            icon={<Truck size={20} />} 
            label="Delivery" 
            active={activeSection === 'delivery'} 
            onClick={() => showSection('delivery')}
            collapsed={!isSidebarOpen}
          />
          <SidebarLink 
            icon={<BarChart3 size={20} />} 
            label="AI Reports" 
            active={activeSection === 'ai-reports'} 
            onClick={() => showSection('ai-reports')}
            collapsed={!isSidebarOpen}
          />
        </nav>

        <div className="p-4 border-t border-slate-100 space-y-2">
          <SidebarLink 
            icon={<Settings size={20} />} 
            label="Settings" 
            active={activeSection === 'settings'} 
            onClick={() => showSection('settings')} 
            collapsed={!isSidebarOpen}
          />
          <SidebarLink 
            icon={<LogOut size={20} />} 
            label="Logout" 
            active={false} 
            onClick={() => {}} 
            collapsed={!isSidebarOpen}
          />
        </div>
      </motion.aside>

      {/* --- Main Content --- */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 z-10">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-500"
            >
              <Menu size={20} />
            </button>
            <h2 className="text-lg font-semibold text-slate-800 capitalize">
              {activeSection.replace('-', ' ')}
            </h2>
          </div>

          <div className="flex items-center gap-6">
            <div className="relative hidden md:block">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search records..." 
                className="pl-10 pr-10 py-2 bg-slate-100 border-transparent focus:bg-white focus:border-primary/30 focus:ring-4 focus:ring-primary/5 rounded-xl text-sm transition-all w-64 outline-none"
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
              />
              {searchQuery && (
                <button 
                  onClick={clearSearch}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <X size={16} />
                </button>
              )}
            </div>
            <div className="flex items-center gap-3 pl-6 border-l border-slate-200">
              <button 
                onClick={() => showSection('settings')}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-500 mr-2"
              >
                <Settings size={20} />
              </button>
              <div className="text-right hidden sm:block">
                <p className="text-xs font-bold text-slate-900">{settings.pharmacyName}</p>
                <p className="text-[10px] text-slate-500">Administrator</p>
              </div>
              <div className="w-9 h-9 bg-slate-200 rounded-full flex items-center justify-center text-slate-600 font-bold text-sm">
                SS
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeSection === 'dashboard' && (
                <DashboardSection 
                  reportsData={reportsData} 
                  scripts={scriptsData} 
                  billing={billingData} 
                  onNavigate={showSection}
                />
              )}
              {activeSection === 'patients' && (
                <TableSection 
                  title="Patient Directory"
                  data={patientsData.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()))}
                  columns={['ID', 'Name', 'Phone', 'Email', 'Address', 'Actions']}
                  onAdd={() => setIsModalOpen(true)}
                  renderRow={(item: Patient) => (
                    <tr key={item.id} className="hover:bg-slate-50/50 transition-colors border-b border-slate-100 last:border-0">
                      <td className="py-4 px-4 font-mono text-xs text-slate-500">{item.id}</td>
                      <td className="py-4 px-4 font-medium">{item.name}</td>
                      <td className="py-4 px-4 text-slate-600">{item.phone}</td>
                      <td className="py-4 px-4 text-slate-600">{item.email}</td>
                      <td className="py-4 px-4 text-slate-600 truncate max-w-[150px]">{item.address}</td>
                      <td className="py-4 px-4">
                        <button onClick={() => setPatientsData(patientsData.filter(p => p.id !== item.id))} className="p-1.5 text-slate-400 hover:text-rose-500 transition-colors">
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  )}
                />
              )}
              {activeSection === 'scripts' && (
                <TableSection 
                  title="Prescription Scripts"
                  data={scriptsData.filter(s => s.patientName.toLowerCase().includes(searchQuery.toLowerCase()))}
                  columns={['ID', 'Patient', 'Doctor', 'Medication', 'Type', 'Status', 'Actions']}
                  onAdd={() => setIsModalOpen(true)}
                  renderRow={(item: Script) => (
                    <tr key={item.id} className="hover:bg-slate-50/50 transition-colors border-b border-slate-100 last:border-0">
                      <td className="py-4 px-4 font-mono text-xs text-slate-500">{item.id}</td>
                      <td className="py-4 px-4 font-medium">{item.patientName}</td>
                      <td className="py-4 px-4 text-slate-600">{item.doctor}</td>
                      <td className="py-4 px-4 text-slate-600">{item.medication}</td>
                      <td className="py-4 px-4">
                        {item.compounded ? (
                          <span className="text-[10px] bg-purple-100 text-purple-700 px-2 py-0.5 rounded uppercase font-bold">Compounded</span>
                        ) : (
                          <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded uppercase font-bold">Standard</span>
                        )}
                      </td>
                      <td className="py-4 px-4">{renderStatusBadge(item.status)}</td>
                      <td className="py-4 px-4">
                        <button onClick={() => deleteItem(item.id, 'scripts')} className="p-1.5 text-slate-400 hover:text-rose-500 transition-colors">
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  )}
                />
              )}
              {activeSection === 'billing' && (
                <TableSection 
                  title="Billing & Invoices"
                  data={billingData.filter(b => b.patientName.toLowerCase().includes(searchQuery.toLowerCase()))}
                  columns={['Invoice ID', 'Patient', 'Amount', 'Insurance', 'Status', 'Actions']}
                  onAdd={() => setIsModalOpen(true)}
                  renderRow={(item: Billing) => (
                    <tr key={item.invoiceId} className="hover:bg-slate-50/50 transition-colors border-b border-slate-100 last:border-0">
                      <td className="py-4 px-4 font-mono text-xs text-slate-500">{item.invoiceId}</td>
                      <td className="py-4 px-4 font-medium">{item.patientName}</td>
                      <td className="py-4 px-4 font-bold text-slate-900">${item.amount.toFixed(2)}</td>
                      <td className="py-4 px-4 text-slate-600">{item.insurance}</td>
                      <td className="py-4 px-4">{renderStatusBadge(item.paymentStatus)}</td>
                      <td className="py-4 px-4">
                        <button onClick={() => deleteItem(item.invoiceId, 'billing')} className="p-1.5 text-slate-400 hover:text-rose-500 transition-colors">
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  )}
                />
              )}
              {activeSection === 'delivery' && (
                <TableSection 
                  title="Delivery Tracking"
                  data={deliveryData.filter(d => d.address.toLowerCase().includes(searchQuery.toLowerCase()))}
                  columns={['Order ID', 'Address', 'Driver', 'Status', 'Actions']}
                  onAdd={() => setIsModalOpen(true)}
                  renderRow={(item: Delivery) => (
                    <tr key={item.orderId} className="hover:bg-slate-50/50 transition-colors border-b border-slate-100 last:border-0">
                      <td className="py-4 px-4 font-mono text-xs text-slate-500">{item.orderId}</td>
                      <td className="py-4 px-4 text-slate-600 truncate max-w-[200px]">{item.address}</td>
                      <td className="py-4 px-4 font-medium">{item.driver}</td>
                      <td className="py-4 px-4">{renderStatusBadge(item.status)}</td>
                      <td className="py-4 px-4">
                        <button onClick={() => deleteItem(item.orderId, 'delivery')} className="p-1.5 text-slate-400 hover:text-rose-500 transition-colors">
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  )}
                />
              )}
              {activeSection === 'ai-reports' && (
                <AIReportsSection reportsData={reportsData} />
              )}
              {activeSection === 'settings' && (
                <SettingsSection 
                  settings={settings} 
                  setSettings={setSettings} 
                  theme={theme} 
                  setTheme={setTheme} 
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* --- Shared Modal --- */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-md relative z-10 overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <h3 className="text-lg font-bold text-slate-800">
                  Add New {activeSection === 'scripts' ? 'Script' : activeSection === 'billing' ? 'Invoice' : 'Delivery'}
                </h3>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSave} className="p-6 space-y-4">
                {activeSection === 'patients' && (
                  <>
                    <FormGroup label="Patient Name">
                      <input 
                        required
                        type="text" 
                        className="form-input" 
                        placeholder="Full Name"
                        value={formData.name || ''}
                        onChange={e => setFormData({...formData, name: e.target.value})}
                      />
                    </FormGroup>
                    <FormGroup label="Phone Number">
                      <input 
                        required
                        type="tel" 
                        className="form-input" 
                        placeholder="(555) 000-0000"
                        value={formData.phone || ''}
                        onChange={e => setFormData({...formData, phone: e.target.value})}
                      />
                    </FormGroup>
                    <FormGroup label="Email Address">
                      <input 
                        required
                        type="email" 
                        className="form-input" 
                        placeholder="email@example.com"
                        value={formData.email || ''}
                        onChange={e => setFormData({...formData, email: e.target.value})}
                      />
                    </FormGroup>
                    <FormGroup label="Home Address">
                      <textarea 
                        required
                        className="form-input min-h-[80px]" 
                        placeholder="Street, City, State, Zip"
                        value={formData.address || ''}
                        onChange={e => setFormData({...formData, address: e.target.value})}
                      />
                    </FormGroup>
                  </>
                )}

                {activeSection === 'scripts' && (
                  <>
                    <FormGroup label="Patient Name">
                      <input 
                        required
                        type="text" 
                        className="form-input" 
                        placeholder="Full Name"
                        value={formData.patientName || ''}
                        onChange={e => setFormData({...formData, patientName: e.target.value})}
                      />
                    </FormGroup>
                    <FormGroup label="Doctor">
                      <input 
                        required
                        type="text" 
                        className="form-input" 
                        placeholder="Dr. Name"
                        value={formData.doctor || ''}
                        onChange={e => setFormData({...formData, doctor: e.target.value})}
                      />
                    </FormGroup>
                    <FormGroup label="Medication">
                      <input 
                        required
                        type="text" 
                        className="form-input" 
                        placeholder="Drug Name & Strength"
                        value={formData.medication || ''}
                        onChange={e => setFormData({...formData, medication: e.target.value})}
                      />
                    </FormGroup>
                    <div className="flex items-center gap-3 py-2">
                      <input 
                        type="checkbox" 
                        id="compounded"
                        className="w-4 h-4 rounded border-slate-300 text-primary focus:ring-primary"
                        checked={formData.compounded || false}
                        onChange={e => setFormData({...formData, compounded: e.target.checked})}
                      />
                      <label htmlFor="compounded" className="text-sm font-medium text-slate-700">Compounded Medication</label>
                    </div>
                    <FormGroup label="Status">
                      <select 
                        className="form-input"
                        value={formData.status || 'Pending'}
                        onChange={e => setFormData({...formData, status: e.target.value})}
                      >
                        <option>Pending</option>
                        <option>Ready</option>
                        <option>Picked Up</option>
                      </select>
                    </FormGroup>
                  </>
                )}

                {activeSection === 'billing' && (
                  <>
                    <FormGroup label="Patient Name">
                      <input 
                        required
                        type="text" 
                        className="form-input" 
                        placeholder="Full Name"
                        value={formData.patientName || ''}
                        onChange={e => setFormData({...formData, patientName: e.target.value})}
                      />
                    </FormGroup>
                    <FormGroup label="Amount ($)">
                      <input 
                        required
                        type="number" 
                        step="0.01"
                        className="form-input" 
                        placeholder="0.00"
                        value={formData.amount || ''}
                        onChange={e => setFormData({...formData, amount: e.target.value})}
                      />
                    </FormGroup>
                    <FormGroup label="Insurance Provider">
                      <input 
                        type="text" 
                        className="form-input" 
                        placeholder="Provider Name (Optional)"
                        value={formData.insurance || ''}
                        onChange={e => setFormData({...formData, insurance: e.target.value})}
                      />
                    </FormGroup>
                    <FormGroup label="Payment Status">
                      <select 
                        className="form-input"
                        value={formData.paymentStatus || 'Pending'}
                        onChange={e => setFormData({...formData, paymentStatus: e.target.value})}
                      >
                        <option>Pending</option>
                        <option>Paid</option>
                        <option>Unpaid</option>
                      </select>
                    </FormGroup>
                  </>
                )}

                {activeSection === 'delivery' && (
                  <>
                    <FormGroup label="Delivery Address">
                      <textarea 
                        required
                        className="form-input min-h-[80px]" 
                        placeholder="Full Street Address"
                        value={formData.address || ''}
                        onChange={e => setFormData({...formData, address: e.target.value})}
                      />
                    </FormGroup>
                    <FormGroup label="Assigned Driver">
                      <input 
                        required
                        type="text" 
                        className="form-input" 
                        placeholder="Driver Name"
                        value={formData.driver || ''}
                        onChange={e => setFormData({...formData, driver: e.target.value})}
                      />
                    </FormGroup>
                    <FormGroup label="Status">
                      <select 
                        className="form-input"
                        value={formData.status || 'Pending'}
                        onChange={e => setFormData({...formData, status: e.target.value})}
                      >
                        <option>Pending</option>
                        <option>Out for Delivery</option>
                        <option>Delivered</option>
                        <option>Failed</option>
                      </select>
                    </FormGroup>
                  </>
                )}

                <div className="pt-4 flex gap-3">
                  <button 
                    type="button" 
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 py-2.5 border border-slate-200 rounded-xl font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-2.5 bg-primary text-white rounded-xl font-semibold shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all"
                  >
                    Save Record
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Global CSS for form inputs */}
      <style dangerouslySetInnerHTML={{ __html: `
        .form-input {
          width: 100%;
          padding: 0.625rem 1rem;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 0.75rem;
          font-size: 0.875rem;
          outline: none;
          transition: all 0.2s;
        }
        .form-input:focus {
          background: white;
          border-color: #2563eb;
          box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.05);
        }
      `}} />
    </div>
  );
}

// --- Sub-components ---

function SidebarLink({ icon, label, active, onClick, collapsed }: any) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all group relative ${
        active 
          ? 'bg-primary text-white shadow-md shadow-primary/20' 
          : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
      }`}
    >
      <span className="shrink-0">{icon}</span>
      {!collapsed && <span className="font-medium text-sm">{label}</span>}
      {collapsed && active && (
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-white rounded-r-full" />
      )}
      {collapsed && (
        <div className="absolute left-full ml-2 px-2 py-1 bg-slate-800 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
          {label}
        </div>
      )}
    </button>
  );
}

function DashboardSection({ reportsData, scripts, billing, onNavigate }: any) {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          title="Total Revenue" 
          value={`$${reportsData.totalRevenue.toLocaleString()}`} 
          icon={<CreditCard className="text-emerald-500" />} 
          trend="+12% from last month"
          color="emerald"
        />
        <StatCard 
          title="Active Scripts" 
          value={reportsData.activeScripts} 
          icon={<FileText className="text-blue-500" />} 
          trend="8 ready for pickup"
          color="blue"
        />
        <StatCard 
          title="Pending Deliveries" 
          value={reportsData.pendingDeliveries} 
          icon={<Truck className="text-amber-500" />} 
          trend="3 out for delivery"
          color="amber"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-slate-800">Recent Scripts</h3>
            <button onClick={() => onNavigate('scripts')} className="text-xs font-bold text-primary hover:underline">View All</button>
          </div>
          <div className="space-y-4">
            {scripts.slice(0, 5).map((s: any) => (
              <div key={s.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-400">
                    <FileText size={14} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-800">{s.patientName}</p>
                    <p className="text-[10px] text-slate-500">{s.medication}</p>
                  </div>
                </div>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                  s.status === 'Ready' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                }`}>
                  {s.status}
                </span>
              </div>
            ))}
            {scripts.length === 0 && <EmptyState message="No recent scripts found" />}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-slate-800">Recent Billing</h3>
            <button onClick={() => onNavigate('billing')} className="text-xs font-bold text-primary hover:underline">View All</button>
          </div>
          <div className="space-y-4">
            {billing.slice(0, 5).map((b: any) => (
              <div key={b.invoiceId} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-400">
                    <CreditCard size={14} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-800">{b.patientName}</p>
                    <p className="text-[10px] text-slate-500">{b.invoiceId}</p>
                  </div>
                </div>
                <p className="text-sm font-bold text-slate-900">${b.amount.toFixed(2)}</p>
              </div>
            ))}
            {billing.length === 0 && <EmptyState message="No recent billing records" />}
          </div>
        </div>
      </div>
    </div>
  );
}

function TableSection({ title, data, columns, onAdd, renderRow }: any) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold text-slate-800">{title}</h3>
          <p className="text-sm text-slate-500">Manage and track your pharmacy records</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="p-2 border border-slate-200 rounded-xl text-slate-500 hover:bg-slate-50 transition-colors">
            <Filter size={18} />
          </button>
          <button className="p-2 border border-slate-200 rounded-xl text-slate-500 hover:bg-slate-50 transition-colors">
            <Download size={18} />
          </button>
          <button 
            onClick={onAdd}
            className="flex items-center gap-2 bg-primary text-white px-4 py-2.5 rounded-xl font-bold shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all"
          >
            <Plus size={18} />
            <span>Add New</span>
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/50 border-b border-slate-100">
              {columns.map((col: string) => (
                <th key={col} className="py-4 px-4 text-[11px] font-bold text-slate-400 uppercase tracking-wider">{col}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((item: any) => renderRow(item))}
          </tbody>
        </table>
        {data.length === 0 && (
          <div className="py-20 flex flex-col items-center justify-center text-slate-400">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
              <Search size={32} />
            </div>
            <p className="font-medium">No records found</p>
            <p className="text-xs">Try adjusting your search or add a new record.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function AIReportsSection({ reportsData }: any) {
  return (
    <div className="space-y-8">
      <div className="bg-gradient-to-br from-primary to-blue-700 p-8 rounded-3xl text-white shadow-xl shadow-primary/20 relative overflow-hidden">
        <div className="relative z-10">
          <h2 className="text-3xl font-bold mb-2">AI Performance Insights</h2>
          <p className="text-primary-light/80 max-w-md">Real-time analysis of your pharmacy operations and financial health.</p>
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mt-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-primary-light/60 mb-1">Total Revenue</p>
              <p className="text-4xl font-black">${reportsData.totalRevenue.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-primary-light/60 mb-1">Active Scripts</p>
              <p className="text-4xl font-black">{reportsData.activeScripts}</p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-primary-light/60 mb-1">Efficiency</p>
              <p className="text-4xl font-black">{reportsData.efficiency}%</p>
            </div>
          </div>
        </div>
        <div className="absolute right-[-5%] bottom-[-20%] opacity-10">
          <BarChart3 size={400} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            <CheckCircle2 className="text-emerald-500" />
            Operational Health
          </h3>
          <div className="space-y-6">
            <ProgressItem label="Script Fulfillment" value={reportsData.fulfillmentRate} color="blue" />
            <ProgressItem label="Billing Accuracy" value={Math.round(reportsData.billingHealth)} color="emerald" />
            <ProgressItem label="Delivery Speed" value={72} color="amber" />
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-center items-center text-center">
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center text-primary mb-6">
            <BarChart3 size={40} />
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">Predictive Analysis</h3>
          <p className="text-slate-500 text-sm max-w-xs">Based on current trends, your revenue is projected to increase by 15% next quarter.</p>
          <button 
            onClick={() => window.print()}
            className="mt-8 px-6 py-3 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all"
          >
            Download Full Report
          </button>
        </div>
      </div>
    </div>
  );
}

function SettingsSection({ settings, setSettings, theme, setTheme }: any) {
  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
        <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
          <Settings className="text-primary" />
          Pharmacy Settings
        </h3>
        
        <div className="space-y-6">
          <FormGroup label="Pharmacy Name">
            <input 
              type="text" 
              className="form-input" 
              value={settings.pharmacyName}
              onChange={e => setSettings({...settings, pharmacyName: e.target.value})}
            />
          </FormGroup>
          
          <FormGroup label="Contact Email">
            <input 
              type="email" 
              className="form-input" 
              value={settings.contactEmail}
              onChange={e => setSettings({...settings, contactEmail: e.target.value})}
            />
          </FormGroup>

          <div className="pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-bold text-slate-800">Appearance</h4>
                <p className="text-sm text-slate-500">Switch between light and dark themes</p>
              </div>
              <button 
                onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                className={`w-14 h-8 rounded-full p-1 transition-colors relative ${theme === 'dark' ? 'bg-primary' : 'bg-slate-200'}`}
              >
                <motion.div 
                  animate={{ x: theme === 'dark' ? 24 : 0 }}
                  className="w-6 h-6 bg-white rounded-full shadow-sm"
                />
              </button>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-100 flex justify-end">
          <button className="px-6 py-2.5 bg-primary text-white rounded-xl font-bold shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all">
            Save Changes
          </button>
        </div>
      </div>

      <div className="bg-rose-50 p-6 rounded-2xl border border-rose-100 flex items-center justify-between">
        <div>
          <h4 className="font-bold text-rose-800">Clear All Data</h4>
          <p className="text-sm text-rose-600">This will permanently delete all local records.</p>
        </div>
        <button 
          onClick={() => {
            if(confirm('Are you sure you want to clear all data?')) {
              localStorage.clear();
              window.location.reload();
            }
          }}
          className="px-4 py-2 bg-rose-600 text-white rounded-lg font-bold hover:bg-rose-700 transition-colors"
        >
          Reset CRM
        </button>
      </div>
    </div>
  );
}

// --- UI Helpers ---

function StatCard({ title, value, icon, trend, color }: any) {
  const colorClasses: any = {
    blue: 'bg-blue-50 text-blue-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
  };
  
  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-xl ${colorClasses[color]}`}>
          {icon}
        </div>
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{trend}</span>
      </div>
      <p className="text-slate-500 text-sm font-medium">{title}</p>
      <h4 className="text-2xl font-black text-slate-900 mt-1">{value}</h4>
    </div>
  );
}

function FormGroup({ label, children }: any) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">{label}</label>
      {children}
    </div>
  );
}

function ProgressItem({ label, value, color }: any) {
  const colors: any = {
    blue: 'bg-blue-500',
    emerald: 'bg-emerald-500',
    amber: 'bg-amber-500',
  };
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm">
        <span className="font-medium text-slate-600">{label}</span>
        <span className="font-bold text-slate-900">{value}%</span>
      </div>
      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
          className={`h-full ${colors[color]}`}
        />
      </div>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="py-8 text-center text-slate-400">
      <p className="text-xs italic">{message}</p>
    </div>
  );
}
