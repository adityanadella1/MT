import { useState, useMemo } from 'react';
import { 
  Home, 
  PieChart, 
  Sparkles, 
  X,
  Wallet,
  ArrowRightLeft,
  Briefcase,
  Coffee,
  Car,
  MonitorPlay,
  ShoppingBag,
  Zap,
  MoreHorizontal,
  PiggyBank,
  Mic,
  CalendarCheck,
  ChevronDown,
  ChevronUp,
  Play,
  Minus,
  Check,
  ClipboardList,
  Smartphone,
  TrendingUp,
  BrainCircuit,
  Moon,
  Sun,
  Plus as PlusIcon
} from 'lucide-react';
import { 
  PieChart as RePieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { useAppStore, type Expense } from './store';
import { formatCurrency, formatDate, COLORS, categorizeExpense } from './utils';
import './App.css';

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  Housing: <Briefcase size={20} />,
  Food: <Coffee size={20} />,
  Transportation: <Car size={20} />,
  Entertainment: <MonitorPlay size={20} />,
  Shopping: <ShoppingBag size={20} />,
  Utilities: <Zap size={20} />,
  Other: <MoreHorizontal size={20} />
};

export default function App() {
  const { 
    state, 
    isLoaded, 
    addExpense, 
    updateExpense,
    setCurrency, 
    getTotalSpent, 
    getExpensesByCategory,
    addPlan,
    addSaving,
    addNote,
    addReminder,
    addStickyTask,
    toggleStickyTask,
    getTotalSavings
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<'dashboard' | 'analytics' | 'insights' | 'workspace'>('dashboard');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  
  const [isDarkMode, setIsDarkMode] = useState(false);
  
  // Apply dark mode class to body globally
  useMemo(() => {
    if (typeof document !== 'undefined') {
      if (isDarkMode) document.body.classList.add('dark-app-theme');
      else document.body.classList.remove('dark-app-theme');
    }
  }, [isDarkMode]);

  // Form State
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<string>('');
  const [note, setNote] = useState('');

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(Number(amount))) return;
    
    addExpense({
      amount: Number(amount),
      category,
      note,
      date: new Date().toISOString()
    });
    
    setAmount('');
    setNote('');
    setIsAddModalOpen(false);
  };

  const handleNoteChange = (val: string) => {
    setNote(val);
    const mappedCategory = categorizeExpense(val);
    if (mappedCategory) {
      setCategory(mappedCategory);
    }
  };

  const handleSyncSMS = () => {
    // Simulated native SMS notification extraction using AI categorization patterns
    const mockSMSNotifications = [
      "Debited INR 1800.00 from A/C XX1234 on 28-Mar at BPCL Petrol Pump",
      "Payment of Rs 450 made to DMart Groceries",
      "Spent 950 at PVR Cinemas Multiplex",
      "Transfer to Uber Trips Rs 850",
      "Debited Rs 250 at Costa Coffee",
      "Paid 2500 for Rent Transfer via UPI"
    ];

    mockSMSNotifications.forEach(sms => {
      // Mock AI NLP string parser
      const amtMatch = sms.match(/(\d+\.?\d*)/);
      const amountStr = amtMatch ? amtMatch[1] : "0";

      let cat = "Other";
      const lower = sms.toLowerCase();

      // Mock "Google Maps API / AI Pattern" category mapper
      if (lower.includes('petrol') || lower.includes('gas') || lower.includes('fuel') || lower.includes('uber') || lower.includes('ola')) {
        cat = "Transportation"; 
      } else if (lower.includes('movies') || lower.includes('cinemas') || lower.includes('netflix') || lower.includes('theater')) {
        cat = "Entertainment";
      } else if (lower.includes('groceries') || lower.includes('mall') || lower.includes('dmart') || lower.includes('supermarket')) {
        cat = "Shopping";
      } else if (lower.includes('coffee') || lower.includes('starbucks') || lower.includes('snacks') || lower.includes('food')) {
        cat = "Food";
      } else if (lower.includes('rent') || lower.includes('housing') || lower.includes('power') || lower.includes('electricity')) {
        cat = "Housing";
      }

      addExpense({
        amount: Number(amountStr),
        category: cat,
        note: `[SMS] ${sms}`,
        date: new Date().toISOString()
      });
    });
    
    alert("AI Synchronized & Categorized 6 new expenses from SMS/Google Maps Vendor Mapping!");
  };

  const chartData = useMemo(() => getExpensesByCategory(), [state.expenses]);

  const [expandedCats, setExpandedCats] = useState<Record<string, boolean>>({});

  const toggleCat = (catStr: string) => {
    setExpandedCats(prev => ({ ...prev, [catStr]: !prev[catStr] }));
  };

  const groupedExpenses = useMemo(() => {
    const map = new Map<string, { total: number, items: Expense[] }>();
    state.expenses.forEach(e => {
      // Grouping case-insensitively and ignoring anything in parentheses e.g "Food (snacks)" -> "Food"
      const rawCat = e.category.replace(/\s*\(.*\)/, '').trim();
      const normalizedCat = rawCat.toLowerCase();
      
      // Attempt to find an existing key to preserve original casing
      let key = rawCat;
      for (const [existingKey] of map.entries()) {
        if (existingKey.toLowerCase() === normalizedCat) {
          key = existingKey;
          break;
        }
      }

      if (!map.has(key)) map.set(key, { total: 0, items: [] });
      const group = map.get(key)!;
      group.total += e.amount;
      group.items.push(e);
    });
    return Array.from(map.entries()).sort((a,b) => b[1].total - a[1].total);
  }, [state.expenses]);

  if (!isLoaded) return <div className="loading">Loading...</div>;

  return (
    <div className="app-layout">
      {/* Sidebar / Bottom Nav */}
      <nav className="main-nav">
        <div className="nav-brand-container">
          <Wallet className="text-accent" size={28} />
          <span className="nav-brand-text">MoneyTrack</span>
        </div>
        
        <div className="nav-links">
          <button 
            className={`nav-link ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <Home size={24} />
            <span>Dashboard</span>
          </button>
          <button 
            className={`nav-link ${activeTab === 'analytics' ? 'active' : ''}`}
            onClick={() => setActiveTab('analytics')}
          >
            <PieChart size={24} />
            <span>Analytics</span>
          </button>
          <button 
            className={`nav-link ${activeTab === 'insights' ? 'active' : ''}`}
            onClick={() => setActiveTab('insights')}
          >
            <Sparkles size={24} />
            <span>AI Insights</span>
          </button>
          <button 
            className={`nav-link ${activeTab === 'workspace' ? 'active' : ''}`}
            onClick={() => setActiveTab('workspace')}
          >
            <CalendarCheck size={24} />
            <span>Workspace</span>
          </button>
        </div>

        <div className="nav-actions-bottom">
          <select 
            className="currency-select"
            value={state.currency}
            onChange={(e) => setCurrency(e.target.value)}
          >
            <option value="USD">USD ($)</option>
            <option value="EUR">EUR (€)</option>
            <option value="GBP">GBP (£)</option>
            <option value="INR">INR (₹)</option>
          </select>
        </div>
      </nav>

      {/* Main Content */}
      <main className="main-content container">
        <header className="page-header">
          <h1 className="page-title animate-in">
            {activeTab === 'dashboard' && 'Dashboard'}
            {activeTab === 'analytics' && 'Analytics'}
            {activeTab === 'insights' && 'AI Insights'}
            {activeTab === 'workspace' && 'Workspace'}
          </h1>
          
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <button
               className="btn btn-secondary animate-in mobile-icon-only"
               style={{ animationDelay: '0.1s', padding: '10px' }}
               onClick={() => setIsDarkMode(!isDarkMode)}
            >
               {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button 
              className="btn btn-secondary animate-in mobile-icon-only" 
              onClick={handleSyncSMS}
              style={{ animationDelay: '0.1s' }}
            >
              <Smartphone size={20} />
              <span className="mobile-hide">Sync SMS</span>
            </button>
            <button 
              className="btn btn-primary animate-in mobile-icon-only" 
              onClick={() => setIsAddModalOpen(true)}
              style={{ animationDelay: '0.1s' }}
            >
              <PlusIcon size={20} />
              <span className="mobile-hide">Add Expense</span>
            </button>
          </div>
        </header>

        {/* Global Config Row */}
        <div style={{ display: 'flex', justifyContent: 'flex-start', marginBottom: 'var(--spacing-md)' }}>
          <select 
            className="header-currency animate-in"
            style={{ animationDelay: '0.1s', border: '1px solid rgba(0,0,0,0.1)', background: 'var(--color-primary)' }}
            value={state.currency}
            onChange={(e) => setCurrency(e.target.value)}
          >
            <option value="USD">🇺🇸 $ USD</option>
            <option value="EUR">🇪🇺 € EUR</option>
            <option value="GBP">🇬🇧 £ GBP</option>
            <option value="INR">🇮🇳 ₹ INR</option>
          </select>
        </div>

        {activeTab === 'dashboard' && (
          <div className="dashboard-content animate-in" style={{ animationDelay: '0.2s' }}>
            
            {/* Dashboard Glassmorphism Hover Scrolling Card for Reminders/Sticky Notes */}
            {state.stickyTasks.length > 0 && (
              <div className="dashboard-reminders-wrapper">
                <h3 className="card-title text-accent mb-sm"><ClipboardList size={18} /> Today's Reminders & Notes</h3>
                <div className="dashboard-reminders-scroll">
                  {state.stickyTasks.map((t: any) => (
                    <div key={t.id} className={`dash-reminder-card ${t.isDone ? 'is-done' : ''}`} onClick={() => toggleStickyTask(t.id)}>
                       <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                         <h4 style={{ margin: 0, fontWeight: 600 }}>Sticky Note</h4>
                         <div className="reminder-btn-check">
                           {t.isDone && <Check size={14} />}
                         </div>
                       </div>
                       <p style={{ marginTop: '8px', color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>{t.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="glass-panel card total-card">
              <span className="card-title">
                <Wallet size={18} className="text-accent" />
                Total Spent
              </span>
              <span className="card-value">
                {formatCurrency(getTotalSpent(), state.currency)}
              </span>
            </div>

            <div className="dashboard-grid">
              <div className="glass-panel card recent-activity">
                <div className="card-header">
                  <h3 className="card-title"><ArrowRightLeft size={18} className="text-highlight" /> Recent Activity</h3>
                </div>
                {state.expenses.length === 0 ? (
                  <div className="empty-state text-muted">No expenses yet. Start tracking!</div>
                ) : (
                  <div className="expense-list">
                    {groupedExpenses.map(([cat, group]) => (
                      <div key={cat} className="expense-group">
                        <div 
                          className="expense-item"
                          onClick={() => toggleCat(cat)}
                          style={{ cursor: 'pointer' }}
                        >
                          <div className="expense-info">
                            <div className="expense-icon">
                              {CATEGORY_ICONS[cat] || <MoreHorizontal size={20} />}
                            </div>
                            <div className="expense-details">
                              <span className="expense-cat">{cat}</span>
                              <span className="expense-note">
                                {group.items.length} transaction{group.items.length !== 1 ? 's' : ''}
                              </span>
                            </div>
                          </div>
                          <span className="expense-amount">
                            {formatCurrency(group.total, state.currency)}
                          </span>
                        </div>
                        
                        {expandedCats[cat] && (
                          <div className="expense-accordion">
                            {group.items.map(expense => (
                              <div key={expense.id} className="expense-subitem">
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1 }}>
                                  <span className="expense-subnote" style={{ maxWidth: '80%' }}>{expense.note || expense.category} • {formatDate(expense.date)}</span>
                                  <select 
                                    value={expense.category}
                                    onChange={(e) => updateExpense(expense.id, { category: e.target.value })}
                                    style={{ fontSize: '0.8rem', padding: '2px 4px', width: 'fit-content', background: 'rgba(0,0,0,0.05)', borderRadius: '4px', border: 'none', cursor: 'pointer' }}
                                  >
                                    <option value="Uncategorized">Uncategorized</option>
                                    <option value="Housing">Housing</option>
                                    <option value="Food">Food</option>
                                    <option value="Transportation">Transportation</option>
                                    <option value="Entertainment">Entertainment</option>
                                    <option value="Shopping">Shopping</option>
                                    <option value="Utilities">Utilities</option>
                                    <option value="Savings">Savings</option>
                                    <option value="Holiday">Holiday</option>
                                    <option value="Other">Other</option>
                                  </select>
                                </div>
                                <span className="expense-subamount">{formatCurrency(expense.amount, state.currency)}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              <div className="glass-panel card top-categories">
                 <div className="card-header">
                  <h3 className="card-title"><PieChart size={18} className="text-danger" /> Top Categories</h3>
                </div>
                {chartData.length === 0 ? (
                  <div className="empty-state text-muted">Not enough data to generate chart.</div>
                ) : (
                  <div className="chart-container">
                    <ResponsiveContainer width="100%" height="100%">
                      <RePieChart>
                        <Pie
                          data={chartData}
                          innerRadius={60}
                          outerRadius={90}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {chartData.map((_, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip 
                          formatter={(value: any) => formatCurrency(Number(value), state.currency)}
                          contentStyle={{ background: '#FFFFFF', border: '1px solid rgba(0,0,0,0.08)', borderRadius: '12px', color: '#1C2321' }}
                          itemStyle={{ color: '#113426' }}
                        />
                      </RePieChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="analytics-content animate-in" style={{ animationDelay: '0.2s' }}>
             <div className="glass-panel card mb-lg">
                <h3 className="card-title mb-md">Expense Distribution</h3>
                <div className="chart-container" style={{ height: '400px' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                      <XAxis dataKey="name" stroke="rgba(0,0,0,0.4)" />
                      <YAxis stroke="rgba(0,0,0,0.4)" tickFormatter={(value) => `${value}`} />
                      <Tooltip 
                        formatter={(value: any) => formatCurrency(Number(value), state.currency)}
                        cursor={{ fill: 'rgba(0,0,0,0.04)' }}
                        contentStyle={{ background: '#FFFFFF', border: '1px solid rgba(0,0,0,0.08)', borderRadius: '12px', color: '#1C2321' }}
                      />
                      <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                        {chartData.map((_, index) => (
                           <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
             </div>
          </div>
        )}

        {activeTab === 'insights' && (
          <div className="insights-content animate-in" style={{ animationDelay: '0.2s', display: 'flex', flexDirection: 'column', gap: '24px' }}>
            
            {/* Monthly Trends & Reports Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
              <div className="glass-panel card">
                <h3 className="card-title text-accent mb-sm"><TrendingUp size={18} /> Monthly Trends</h3>
                <div style={{ padding: '16px', background: 'rgba(17,52,38,0.03)', borderRadius: '12px', marginTop: '12px' }}>
                   <p className="text-muted" style={{ fontSize: '0.95rem' }}>Your spending has increased by <strong>12%</strong> compared to the previous month. Top growth was seen in the <strong>Entertainment</strong> and <strong>Food</strong> categories.</p>
                </div>
              </div>
              <div className="glass-panel card">
                <h3 className="card-title text-accent mb-sm"><BrainCircuit size={18} /> Deep Vendor AI</h3>
                <div style={{ padding: '16px', background: 'rgba(17,52,38,0.03)', borderRadius: '12px', marginTop: '12px' }}>
                   <p className="text-muted" style={{ fontSize: '0.95rem' }}>AI analyzed 4 SMS payments. 1 payment (<strong>Kirana Store</strong>) categorized as <em>Uncategorized</em>. Remember to update it on the dashboard!</p>
                </div>
              </div>
            </div>

            {/* Savings & Investment Ideas Grid */}
            <div className="glass-panel card ai-insights-panel" style={{ padding: '32px' }}>
               <h3 className="card-title mb-lg" style={{ fontSize: '1.4rem' }}>
                 <Sparkles size={24} className="text-accent" />
                 Saving & Investment Ideas
               </h3>
               
               {state.expenses.length < 3 ? (
                 <div className="insight-card empty-insight">
                   <p>Track a few more expenses across different vendors to unlock high-yield investment ideas.</p>
                 </div>
               ) : (
                 <div className="insight-list" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginTop: 0 }}>
                    <div className="insight-card highlight" style={{ borderLeft: '4px solid #EAFFB5', borderTop: 'none', background: '#FAFAFA' }}>
                      <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>💰 Money Saving Idea</h4>
                      <p>You spend heavily on morning cafes. By brewing at home 3 days a week, you could save approximately <strong>{formatCurrency(getTotalSpent() * 0.15, state.currency)}</strong> monthly.</p>
                    </div>

                    <div className="insight-card tip" style={{ borderLeft: '4px solid #2D6B58', borderTop: 'none', background: '#FAFAFA' }}>
                      <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>📈 Investment Action</h4>
                      <p>Your "Small Savings" tracker shows untapped potential. Move this small change into an <strong>Index Fund (S&P 500)</strong> or an automated micro-investing app to accumulate 8% avg annual yield.</p>
                    </div>

                    {(() => {
                      const highestCat = [...chartData].sort((a,b) => b.value - a.value)[0];
                      return (
                        <div className="insight-card" style={{ borderLeft: '4px solid rgba(0,0,0,0.1)', borderTop: 'none', background: '#FAFAFA' }}>
                          <h4>Category Optimization</h4>
                          <p>Your <strong>{highestCat?.name}</strong> expenses could be optimized using cashback credit cards specific to that category.</p>
                        </div>
                      )
                    })()}
                 </div>
               )}
            </div>
          </div>
        )}

        {activeTab === 'workspace' && (
          <WorkspaceView 
             state={state} 
             addPlan={addPlan} 
             addSaving={addSaving} 
             addNote={addNote}
             addReminder={addReminder}
             addStickyTask={addStickyTask}
             toggleStickyTask={toggleStickyTask}
             getTotalSavings={getTotalSavings} 
          />
        )}
      </main>

      {/* Add Expense Modal */}
      {isAddModalOpen && (
        <div className="modal-overlay" onClick={() => setIsAddModalOpen(false)}>
          <div className="modal-content glass-panel" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setIsAddModalOpen(false)}>
              <X size={24} />
            </button>
            
            <div className="modal-header">
              <h2 className="modal-title page-title">New Expense</h2>
            </div>
            
            <form onSubmit={handleAddExpense}>
              <div className="form-group">
                <label className="form-label">Amount</label>
                <input 
                  type="number" 
                  step="0.01"
                  className="form-control" 
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  autoFocus
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Category</label>
                <input 
                  type="text"
                  list="category-options"
                  className="form-control"
                  placeholder="e.g. Snacks, Holiday, Savings"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  required
                />
                <datalist id="category-options">
                  <option value="Housing" />
                  <option value="Food" />
                  <option value="Transportation" />
                  <option value="Entertainment" />
                  <option value="Shopping" />
                  <option value="Utilities" />
                  <option value="Savings" />
                  <option value="Holiday" />
                  <option value="Other" />
                </datalist>
              </div>

              <div className="form-group">
                <label className="form-label">Note (Optional)</label>
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="What was this for?"
                  value={note}
                  onChange={(e) => handleNoteChange(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-primary btn-block mt-lg" style={{ marginTop: '32px' }}>
                Save Expense
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function WorkspaceView({ state, addPlan, addSaving, addNote, addStickyTask, toggleStickyTask, getTotalSavings }: any) {
  const [planTitle, setPlanTitle] = useState('');
  const [planBudget, setPlanBudget] = useState('');
  const [savingItem, setSavingItem] = useState('');
  const [savingAmount, setSavingAmount] = useState('');
  
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');

  const [stickyContent, setStickyContent] = useState('');

  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  const handleAddPlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!planTitle || !planBudget) return;
    addPlan({ title: planTitle, budget: Number(planBudget), date: selectedDate });
    setPlanTitle('');
    setPlanBudget('');
  };

  const handleAddSaving = (e: React.FormEvent) => {
    e.preventDefault();
    if (!savingItem || !savingAmount) return;
    addSaving({ item: savingItem, amount: Number(savingAmount), date: new Date().toISOString() });
    setSavingItem('');
    setSavingAmount('');
  };

  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);

  const toggleListening = () => {
    if (isListening) {
      if (recognition) {
        recognition.stop();
      }
      setIsListening(false);
      return;
    }

    // @ts-ignore
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser. Please use Chrome or Edge.");
      return;
    }

    const newRecognition = new SpeechRecognition();
    newRecognition.continuous = true;
    newRecognition.lang = 'en-US';
    newRecognition.interimResults = true;

    newRecognition.onstart = () => {
      setIsListening(true);
      console.log("Voice recognition started");
    };

    newRecognition.onresult = (event: any) => {
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        }
      }
      if (finalTranscript) {
        setNoteContent(prev => prev ? `${prev} ${finalTranscript}` : finalTranscript);
      }
    };

    newRecognition.onerror = (event: any) => {
      console.error("Speech recognition error:", event.error);
      if (event.error === 'not-allowed') {
        alert("Microphone access denied. Please allow microphone permissions in your browser settings.");
      } else {
        alert("Speech recognition error: " + event.error);
      }
      setIsListening(false);
    };

    newRecognition.onend = () => {
      setIsListening(false);
      console.log("Voice recognition ended");
    };

    try {
      newRecognition.start();
      setRecognition(newRecognition);
    } catch (err) {
      console.error("Failed to start speech recognition:", err);
      setIsListening(false);
    }
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle || !noteContent) return;
    addNote({ title: noteTitle, content: noteContent, date: new Date().toISOString() });
    setNoteTitle('');
    setNoteContent('');
  };

  const handleAddStickyTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stickyContent) return;
    addStickyTask({ content: stickyContent, isDone: false, date: new Date().toISOString() });
    setStickyContent('');
  };

  const [viewingMonthDate, setViewingMonthDate] = useState(new Date());

  // Generate calendar days for the full month grid
  const viewingYear = viewingMonthDate.getFullYear();
  const viewingMonth = viewingMonthDate.getMonth();
  const daysInMonth = new Date(viewingYear, viewingMonth + 1, 0).getDate();
  const firstDayOfMonth = new Date(viewingYear, viewingMonth, 1).getDay(); // 0 (Sun) to 6 (Sat)
  const prevMonthDays = new Date(viewingYear, viewingMonth, 0).getDate();

  const calendarDays = [];
  
  // Previous month padding
  for (let i = firstDayOfMonth - 1; i >= 0; i--) {
    const d = new Date(viewingYear, viewingMonth - 1, prevMonthDays - i);
    calendarDays.push({ day: prevMonthDays - i, isCurrentMonth: false, dateStr: d.toISOString().split('T')[0] });
  }
  
  // Current month
  for (let i = 1; i <= daysInMonth; i++) {
    const d = new Date(viewingYear, viewingMonth, i);
    calendarDays.push({ day: i, isCurrentMonth: true, dateStr: d.toISOString().split('T')[0] });
  }
  
  // Next month padding (complete 42 cells = 6 weeks)
  const remainingDays = 42 - calendarDays.length;
  for (let i = 1; i <= remainingDays; i++) {
    const d = new Date(viewingYear, viewingMonth + 1, i);
    calendarDays.push({ day: i, isCurrentMonth: false, dateStr: d.toISOString().split('T')[0] });
  }

  const handlePrevMonth = () => setViewingMonthDate(new Date(viewingYear, viewingMonth - 1, 1));
  const handleNextMonth = () => setViewingMonthDate(new Date(viewingYear, viewingMonth + 1, 1));

  const formatMonthTitle = viewingMonthDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const formatSelectedTitle = new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' });

  const dailyPlans = state.plans.filter((p: any) => p.date === selectedDate);

  return (
    <div className="workspace-container animate-in dark-glass-theme" style={{ animationDelay: '0.2s' }}>
      <div className="workspace-grid">
        
        {/* Planner Section styling matching Windows 11 flyout perfectly */}
        <div className="win-calendar-panel planner-section">
          {/* Main Top Header */}
          <div className="win-cal-header-top">
            <span className="win-cal-selected-title">{formatSelectedTitle}</span>
            <button className="win-icon-btn"><ChevronDown size={14} /></button>
          </div>
          
          <div className="win-cal-divider"></div>
          
          {/* Calendar View */}
          <div className="win-cal-body">
            <div className="win-cal-nav">
              <span className="win-cal-month">{formatMonthTitle}</span>
              <div className="win-cal-arrows">
                <button className="win-icon-btn" onClick={handlePrevMonth}><ChevronUp size={14} /></button>
                <button className="win-icon-btn" onClick={handleNextMonth}><ChevronDown size={14} /></button>
              </div>
            </div>

            <div className="win-cal-grid">
              {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
                 <div key={day} className="win-cal-day-header">{day}</div>
              ))}
              {calendarDays.map((calDay, i) => {
                const isSelected = calDay.dateStr === selectedDate;
                return (
                  <div 
                    key={i} 
                    className={`win-cal-cell ${!calDay.isCurrentMonth ? 'faded' : ''} ${isSelected ? 'selected' : ''}`}
                    onClick={() => setSelectedDate(calDay.dateStr)}
                  >
                    <div className="win-cal-day-circle">
                      {calDay.day}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
          
          {/* Timer/Focus footer */}
          <div className="win-cal-footer">
            <div className="win-cal-timer">
               <button className="win-timer-btn"><Minus size={14} /></button>
               <span className="win-timer-text"><strong>30</strong> mins</span>
               <button className="win-timer-btn"><PlusIcon size={14} /></button>
            </div>
            <button className="win-focus-btn">
               <Play size={12} fill="currentColor" /> Focus
            </button>
          </div>

          <div className="win-cal-divider" style={{ margin: '16px 0' }}></div>
          
          {/* Sticky Notes Timeline */}
          <div className="sticky-notes-timeline">
            {dailyPlans.length === 0 ? (
               <div className="empty-state">No plans for this date.</div>
            ) : (
              dailyPlans.map((plan: any, idx: number) => (
                <div key={plan.id} className="sticky-note neon-border animate-pop" style={{ animationDelay: `${idx * 0.1}s` }}>
                  <div className="sticky-content">
                    <h4>{plan.title}</h4>
                    <span className="sticky-budget">{formatCurrency(plan.budget, state.currency)} Budget</span>
                  </div>
                </div>
              ))
            )}
          </div>

          <form className="add-sticky-form mt-md" onSubmit={handleAddPlan}>
             <input 
               type="text" 
               className="dark-input" 
               placeholder="Plan (e.g. Trip to Munar)" 
               value={planTitle} 
               onChange={e => setPlanTitle(e.target.value)} 
               required 
             />
             <div className="input-group">
               <input 
                 type="number" 
                 className="dark-input flex-1" 
                 placeholder="Budget Amount" 
                 value={planBudget} 
                 onChange={e => setPlanBudget(e.target.value)} 
                 required 
               />
               <button type="submit" className="btn btn-primary btn-glow">+</button>
             </div>
          </form>
        </div>

        {/* Savings Section */}
        <div className="glass-panel dark-card savings-section">
          <div className="card-header border-b-dark">
             <h3 className="card-title text-glow"><PiggyBank size={18} /> Small Savings</h3>
          </div>
          
          <div className="savings-total-display">
             <span className="savings-label">Total Saved:</span>
             <span className="savings-big-amount glow-text">{formatCurrency(getTotalSavings(), state.currency)}</span>
          </div>

          <div className="savings-list">
             {state.savings.slice().reverse().map((saving: any) => (
               <div key={saving.id} className="savings-item-glass animate-pop">
                 <span className="saving-desc">{saving.item}</span>
                 <span className="saving-amt">+{formatCurrency(saving.amount, state.currency)}</span>
               </div>
             ))}
          </div>

          <form className="add-saving-form mt-md" onSubmit={handleAddSaving}>
             <input 
               type="text" 
               className="dark-input" 
               placeholder="What did you save on?" 
               value={savingItem} 
               onChange={e => setSavingItem(e.target.value)} 
               required 
             />
             <div className="input-group">
               <input 
                 type="number" 
                 className="dark-input flex-1" 
                 placeholder="Amount" 
                 value={savingAmount} 
                 onChange={e => setSavingAmount(e.target.value)} 
                 required 
               />
               <button type="submit" className="btn btn-primary btn-glow">+</button>
             </div>
          </form>
        </div>

        {/* Sticky Notes Section */}
        <div className="glass-panel dark-card sticky-section">
          <div className="card-header border-b-dark">
             <h3 className="card-title text-glow"><ClipboardList size={18} /> Sticky Notes</h3>
          </div>
          
          <div className="sticky-tasks-list mt-sm" style={{ flex: 1, overflowY: 'auto' }}>
            {state.stickyTasks.map((t: any) => (
              <div key={t.id} className={`sticky-task-item ${t.isDone ? 'done' : ''}`} onClick={() => toggleStickyTask(t.id)} style={{ cursor: 'pointer' }}>
                 <div className="reminder-btn-check" style={{ width: '20px', height: '20px', border: '1px solid rgba(255,255,255,0.4)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {t.isDone && <Check size={12} color="#fff" />}
                 </div>
                 <span style={{ color: '#fff' }}>{t.content}</span>
              </div>
            ))}
          </div>

          <form className="add-sticky-task-form mt-md" onSubmit={handleAddStickyTask}>
             <div className="input-group">
               <input 
                 type="text" 
                 className="dark-input flex-1" 
                 placeholder="New small task..." 
                 value={stickyContent} 
                 onChange={e => setStickyContent(e.target.value)} 
                 required 
               />
               <button type="submit" className="btn btn-primary btn-glow">+</button>
             </div>
          </form>
        </div>

        {/* Notes & Voice Memos Section */}
        <div className="glass-panel dark-card notes-section" style={{ gridColumn: '1 / -1' }}>
          <div className="card-header border-b-dark">
            <h3 className="card-title text-glow"><Mic size={18} /> AI Notes & Voice Memos</h3>
          </div>
          
          <div className="notes-list mt-md" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {state.notes.slice().reverse().map((n: any, idx: number) => {
              // Alternate colors
              const isDark = idx % 2 === 1;
              return (
                <div key={n.id} className={`glass-info-card animate-pop ${isDark ? 'dark-variant' : ''}`} style={{ animationDelay: `${idx * 0.1}s` }}>
                  <div className="info-content">
                    <div className="info-tags">
                       <span className="info-tag">#note</span>
                       {n.title.length > 5 && <span className="info-tag">#important</span>}
                    </div>
                    <h4>{n.title}</h4>
                    <p className="info-desc">{n.content}</p>
                    <div className="info-footer">
                       <span>Today at {new Date(n.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                       <button className="info-btn"><Mic size={14} /></button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <form className="add-note-form mt-lg" onSubmit={handleAddNote}>
             <input 
               type="text" 
               className="dark-input" 
               placeholder="Note Title (e.g. Project Idea)" 
               value={noteTitle} 
               onChange={e => setNoteTitle(e.target.value)} 
               required 
             />
             <div className="input-group">
                <div style={{ position: 'relative', flex: 1, display: 'flex' }}>
                  <textarea 
                    className="dark-input flex-1" 
                    placeholder="Note content or simulated transcribed voice..." 
                    value={noteContent} 
                    onChange={(e) => setNoteContent(e.target.value)} 
                    required 
                    style={{ minHeight: '60px', resize: 'vertical', paddingRight: '48px' }}
                  />
                  <button 
                    type="button"
                    onClick={toggleListening}
                    className={`mic-btn ${isListening ? 'listening' : ''}`}
                    style={{ 
                      position: 'absolute', 
                      right: '12px', 
                      top: '12px',
                      background: 'transparent',
                      border: 'none',
                      color: isListening ? '#E7FBA0' : 'rgba(255,255,255,0.4)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'all 0.3s'
                    }}
                    title={isListening ? "Stop Listening" : "Start Voice Recording"}
                  >
                    <Mic size={20} className={isListening ? 'pulse' : ''} />
                  </button>
                </div>
                <button type="submit" className="btn btn-primary btn-glow btn-pill" style={{ height: 'fit-content', alignSelf: 'center' }}>Save Note</button>
             </div>
          </form>
        </div>
        
      </div>
    </div>
  );
}
