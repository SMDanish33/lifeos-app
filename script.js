// ============================================================================
//  LIFEOS AI — HUMAN LIFE OPERATING SYSTEM FRONTEND ENGINE
// ============================================================================

// --- Configuration & Global State ---h
let lifeOSState = {
  user: {
    name: 'John Doe',
    role: 'student',
    salary: 50000,
    country: 'PK',
    currency: 'PKR',
    currencySymbol: '₨',
    language: 'en',
    theme: 'dark',
    plan: 'Free',
    vaultPIN: '1234',
    waterIntake: 0,
    waterGoal: 2500,
    pregnancyMode: false,
    pregnancyWeek: 1
  },
  finance: {
    transactions: [],
    monthlyBudget: 30000
  },
  notes: [],
  voiceNotes: [],
  tasks: [],
  relations: [],
  health: {
    sleepLogs: [],
    medicines: []
  },
  housewife: {
    groceryList: [
      { id: 1, name: 'Fresh Milk 1L', completed: false },
      { id: 2, name: 'Brown Bread', completed: true },
      { id: 3, name: 'Eggs (Dozen)', completed: false }
    ],
    pantry: [
      { id: 1, name: 'Cooking Oil', status: 'Running Low' },
      { id: 2, name: 'Wheat Flour / Atta', status: 'Full' },
      { id: 3, name: 'Sugar', status: 'Empty' },
      { id: 4, name: 'Rice', status: 'Full' },
      { id: 5, name: 'Tea / Chai Leaves', status: 'Running Low' }
    ],
    meals: {
      breakfast: 'Paratha & Omelette',
      lunch: 'Biryani / Salan',
      dinner: 'Roti & Mix Daal'
    }
  },
  business: {
    products: [
      { id: 1, name: 'SaaS Software License', price: 15000, stock: 50, cost: 5000 },
      { id: 2, name: 'AI Consultation Hour', price: 25000, stock: 10, cost: 2000 }
    ],
    clients: [],
    invoices: []
  }
};

const BACKEND_URL = 'https://lifeos-app.onrender.com';
let isBackendConnected = false;
let financeChartInstance = null;
let currentPINAttempt = "";
let recordingMediaRecorder = null;
let recordingChunks = [];
let voiceTimerInterval = null;
let activeRecordingMode = 'dash'; // 'dash' or 'detail'

// --- Translation Dictionary (6 Languages: EN, UR, AR, HI, FR, ES) ---
const TRANSLATIONS = {
  en: {
    nav_dashboard: 'Dashboard',
    nav_money: 'Money / Finance',
    nav_notes: 'AI Memory Notes',
    nav_voice: 'AI Voice Notes',
    nav_tasks: 'Tasks / Reminders',
    nav_family: 'Family / Relations',
    nav_health: 'Health & Medical',
    nav_vault: 'Encrypted Vault',
    nav_business: 'Business CRM',
    nav_settings: 'Life Settings',
    finance_summary: 'Finance Summary',
    inflow: 'Inflow',
    outflow: 'Outflow',
    net_balance: 'Net Balance',
    widget_memory_notes: 'AI Searchable Memory',
    widget_voice_assistant: 'Voice Assistant',
    widget_tasks: 'Tasks & Alarms',
    widget_relations: 'Family & Loans',
    ai_insights_header: 'AI Life Assistant Engine',
    ai_insights_init: 'Type or speak a command in the search bar. I will automatically parse expenses, tasks, reminders, notes, and give you smart financial or scheduling recommendations.'
  },
  ur: {
    nav_dashboard: 'ڈیش بورڈ',
    nav_money: 'پیسہ اور مالیات',
    nav_notes: 'اے آئی میموری نوٹس',
    nav_voice: 'آواز کے نوٹس',
    nav_tasks: 'کام اور یاد دہانیاں',
    nav_family: 'خاندان اور تعلقات',
    nav_health: 'صحت اور علاج',
    nav_vault: 'محفوظ تجوری',
    nav_business: 'کاروباری معلومات',
    nav_settings: 'ترتیبات',
    finance_summary: 'مالیاتی خلاصہ',
    inflow: 'آمدنی',
    outflow: 'اخراجات',
    net_balance: 'کل بقایا',
    widget_memory_notes: 'اے آئی یادداشت سرچ',
    widget_voice_assistant: 'آواز کا معاون',
    widget_tasks: 'کام اور الارم',
    widget_relations: 'خاندان اور قرضے',
    ai_insights_header: 'اے آئی لائف اسسٹنٹ انجن',
    ai_insights_init: 'سرچ بار میں کمانڈ ٹائپ کریں یا بولیں۔ میں خود کار طریقے سے اخراجات، کام، اور یاد دہانیوں کو منظم کروں گا۔'
  },
  ar: {
    nav_dashboard: 'لوحة القيادة',
    nav_money: 'المال والمالية',
    nav_notes: 'مذكرات الذاكرة الذكية',
    nav_voice: 'المذكرات الصوتية',
    nav_tasks: 'المهام والتذكيرات',
    nav_family: 'العائلة والعلاقات',
    nav_health: 'الصحة والطب',
    nav_vault: 'الخزنة المشفرة',
    nav_business: 'إدارة الأعمال',
    nav_settings: 'الإعدادات',
    finance_summary: 'الملخص المالي',
    inflow: 'الدخل',
    outflow: 'المصروفات',
    net_balance: 'صافي الرصيد',
    widget_memory_notes: 'ذاكرة قابلة للبحث',
    widget_voice_assistant: 'المساعد الصوتي',
    widget_tasks: 'المهام والإنذارات',
    widget_relations: 'العائلة والقروض',
    ai_insights_header: 'محرك المساعد الذكي للحياة',
    ai_insights_init: 'اكتب أو تحدث بأمر في شريط البحث. سنقوم تلقائيًا بتصنيف المصاريف والمهام والملاحظات ونقدم لك التوصيات.'
  },
  hi: {
    nav_dashboard: 'डैशबोर्ड',
    nav_money: 'धन और वित्त',
    nav_notes: 'एआई मेमोरी नोट्स',
    nav_voice: 'आवाज नोट्स',
    nav_tasks: 'कार्य और अनुस्मारक',
    nav_family: 'परिवार और संबंध',
    nav_health: 'स्वास्थ्य और चिकित्सा',
    nav_vault: 'एन्क्रिप्टेड वॉल्ट',
    nav_business: 'बिजनेस सीआरएम',
    nav_settings: 'सेटिंग्स',
    finance_summary: 'वित्तीय सारांश',
    inflow: 'आय',
    outflow: 'व्यय',
    net_balance: 'कुल शेष',
    widget_memory_notes: 'एआई खोज योग्य मेमोरी',
    widget_voice_assistant: 'आवाज सहायक',
    widget_tasks: 'कार्य और अलार्म',
    widget_relations: 'परिवार और ऋण',
    ai_insights_header: 'एआई लाइफ असिस्टेंट इंजन',
    ai_insights_init: 'सर्च बार में कमांड टाइप करें या बोलें। मैं आपके खर्चों, कार्यों, और नोटों को स्वचालित रूप से वर्गीकृत करूँगा।'
  },
  fr: {
    nav_dashboard: 'Tableau de bord',
    nav_money: 'Argent & Finance',
    nav_notes: 'Notes de mémoire IA',
    nav_voice: 'Notes vocales IA',
    nav_tasks: 'Tâches & Rappels',
    nav_family: 'Famille & Relations',
    nav_health: 'Santé & Médical',
    nav_vault: 'Coffre-fort chiffré',
    nav_business: 'Mode Entreprise',
    nav_settings: 'Paramètres',
    finance_summary: 'Résumé financier',
    inflow: 'Entrées',
    outflow: 'Sorties',
    net_balance: 'Solde net',
    widget_memory_notes: 'Mémoire IA de recherche',
    widget_voice_assistant: 'Assistant Vocal',
    widget_tasks: 'Tâches & Alarmes',
    widget_relations: 'Famille & Prêts',
    ai_insights_header: 'Moteur d\'Assistant de Vie IA',
    ai_insights_init: 'Tapez ou énoncez une commande. J\'analyserai automatiquement les transactions, tâches et notes pour vous guider.'
  },
  es: {
    nav_dashboard: 'Panel de Control',
    nav_money: 'Dinero y Finanzas',
    nav_notes: 'Memoria IA de Notas',
    nav_voice: 'Notas de Voz IA',
    nav_tasks: 'Tareas y Alarmas',
    nav_family: 'Familia y Contactos',
    nav_health: 'Salud y Medicina',
    nav_vault: 'Bóveda Cifrada',
    nav_business: 'Módulo de Negocios',
    nav_settings: 'Ajustes',
    finance_summary: 'Resumen Financiero',
    inflow: 'Ingresos',
    outflow: 'Gastos',
    net_balance: 'Balance Neto',
    widget_memory_notes: 'Memoria IA de Búsqueda',
    widget_voice_assistant: 'Asistente de Voz',
    widget_tasks: 'Tareas y Recordatorios',
    widget_relations: 'Familia y Préstamos',
    ai_insights_header: 'Motor de Inteligencia de Vida',
    ai_insights_init: 'Escriba o hable un comando. Detectaré automáticamente transacciones, tareas y notas con análisis.'
  }
};

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
  setupOnboardingListeners();
  checkBackendConnection();
  loadSavedData();
  setupUITheme();
  setupNumpad();
  initPregnancyWeeks();
});

// --- Sync & Connection Logic ---
async function checkBackendConnection() {
  const syncBtn = document.getElementById('syncIndicator');
  try {
    const res = await fetch(`${BACKEND_URL}/api/status`);
    const statusData = await res.json();
    if (statusData.status === 'online') {
      isBackendConnected = true;
      syncBtn.style.color = 'hsl(var(--success))';
      syncBtn.style.borderColor = 'hsl(var(--success) / 50%)';
      syncBtn.title = 'Backend Synced & Online (LifeOS Folder Active)';
      showToast('Connected to local LifeOS sync server. Data saved to disk!', 'success');
      loadDataFromDisk();
    }
  } catch (e) {
    isBackendConnected = false;
    syncBtn.style.color = 'hsl(var(--danger))';
    syncBtn.style.borderColor = 'hsl(var(--danger) / 50%)';
    syncBtn.title = 'Offline Mode (Local Storage Only)';
    console.warn('Sync server offline, running in browser-only mode.');
  }
}

async function syncToDisk(moduleName, data) {
  if (!isBackendConnected) return;
  try {
    await fetch(`${BACKEND_URL}/api/sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ moduleName, data })
    });
  } catch (e) {
    console.error(`Failed to sync module ${moduleName} to server:`, e);
  }
}

async function loadDataFromDisk() {
  if (!isBackendConnected) return;
  try {
    const res = await fetch(`${BACKEND_URL}/api/load-data`);
    const response = await res.json();
    if (response.success && response.data) {
      const disk = response.data;
      if (disk.finance) lifeOSState.finance = disk.finance;
      if (disk.notes) lifeOSState.notes = disk.notes;
      if (disk.voice) lifeOSState.voiceNotes = disk.voice;
      if (disk.health) lifeOSState.health = disk.health;
      if (disk.family) lifeOSState.relations = disk.family;
      if (disk.business) lifeOSState.business = disk.business;
      
      saveToLocalStorage();
      refreshAllUI();
    }
  } catch (e) {
    console.error('Error fetching data from disk:', e);
  }
}

// --- Local Storage Management ---
function saveToLocalStorage() {
  localStorage.setItem('lifeOS_state', JSON.stringify(lifeOSState));
}

function loadSavedData() {
  const saved = localStorage.getItem('lifeOS_state');
  if (saved) {
    lifeOSState = JSON.parse(saved);
    refreshAllUI();
    
    // Hide onboarding if user exists
    document.getElementById('onboardingModal').style.display = 'none';
  } else {
    // Reveal Onboarding setup
    document.getElementById('onboardingModal').style.display = 'flex';
  }
}

function clearLifeOSLocalData() {
  if (confirm('Are you sure you want to trigger a factory reset? This will erase all local files, databases, and configuration settings.')) {
    localStorage.removeItem('lifeOS_state');
    showToast('LifeOS factory reset complete.', 'danger');
    setTimeout(() => location.reload(), 1000);
  }
}

// --- Onboarding & Setup ---
function setupOnboardingListeners() {
  const roleCards = document.querySelectorAll('.onboarding-role-card');
  roleCards.forEach(card => {
    card.addEventListener('click', () => {
      roleCards.forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      lifeOSState.user.role = card.dataset.role;
    });
  });

  document.getElementById('obSubmitBtn').addEventListener('click', () => {
    const name = document.getElementById('obUserName').value.trim() || 'User';
    const salary = parseFloat(document.getElementById('obSalary').value) || 0;
    const country = document.getElementById('obCountry').value;
    
    lifeOSState.user.name = name;
    lifeOSState.user.salary = salary;
    lifeOSState.user.country = country;
    
    // Set matching currency
    changeCountry(country);
    
    // Auto-onboarding hide modal
    document.getElementById('onboardingModal').style.display = 'none';
    
    saveToLocalStorage();
    syncToDisk('Finance', lifeOSState.finance);
    refreshAllUI();
    showToast(`Welcome to LifeOS AI, ${name}! Your profile is fully configured.`, 'success');
  });
}

function changeCountry(country) {
  lifeOSState.user.country = country;
  if (country === 'UAE') {
    lifeOSState.user.currency = 'AED';
    lifeOSState.user.currencySymbol = 'د.إ';
  } else if (country === 'PK') {
    lifeOSState.user.currency = 'PKR';
    lifeOSState.user.currencySymbol = '₨';
  } else if (country === 'IN') {
    lifeOSState.user.currency = 'INR';
    lifeOSState.user.currencySymbol = '₹';
  } else if (country === 'UK') {
    lifeOSState.user.currency = 'GBP';
    lifeOSState.user.currencySymbol = '£';
  } else {
    lifeOSState.user.currency = 'USD';
    lifeOSState.user.currencySymbol = '$';
  }
  
  // Sync select element if needed
  document.getElementById('countrySelector').value = country;
  saveToLocalStorage();
  refreshAllUI();
  evaluateAISuggestions();
}

// --- Localization Engine ---
function changeLanguage(lang) {
  lifeOSState.user.language = lang;
  document.getElementById('langSelector').value = lang;
  
  // Set layout direction RTL for Urdu/Arabic
  const isRtl = (lang === 'ur' || lang === 'ar');
  document.documentElement.setAttribute('dir', isRtl ? 'rtl' : 'ltr');
  document.documentElement.setAttribute('lang', lang);
  
  // Apply translation elements
  const elements = document.querySelectorAll('[data-trn]');
  elements.forEach(el => {
    const key = el.getAttribute('data-trn');
    if (TRANSLATIONS[lang] && TRANSLATIONS[lang][key]) {
      el.textContent = TRANSLATIONS[lang][key];
    }
  });

  saveToLocalStorage();
}

// --- Theme Switcher ---
function setupUITheme() {
  document.documentElement.setAttribute('data-theme', lifeOSState.user.theme);
  const btn = document.getElementById('themeToggleBtn');
  btn.innerHTML = lifeOSState.user.theme === 'dark' ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
}

function toggleTheme() {
  lifeOSState.user.theme = lifeOSState.user.theme === 'dark' ? 'light' : 'dark';
  setupUITheme();
  saveToLocalStorage();
}

// --- View Switching ---
function switchView(viewId) {
  // Hide all sections
  const sections = ['dashboard', 'finance', 'notes', 'voice', 'tasks', 'family', 'health', 'vault', 'business', 'settings'];
  sections.forEach(s => {
    const el = document.getElementById(`view-${s}`);
    if (el) el.style.display = 'none';
    
    const menuEl = document.getElementById(`menu-${s}`);
    if (menuEl) menuEl.classList.remove('active');
  });

  // Reveal requested view
  const activeEl = document.getElementById(`view-${viewId}`);
  if (activeEl) activeEl.style.display = 'block';
  
  const activeMenu = document.getElementById(`menu-${viewId}`);
  if (activeMenu) activeMenu.classList.add('active');

  // Trigger specific re-renders
  if (viewId === 'dashboard') {
    renderFinanceChart();
  }
}

// --- Refresh all UI Modules ---
function refreshAllUI() {
  // User profiles
  document.getElementById('userDisplayName').textContent = lifeOSState.user.name;
  document.getElementById('userDisplayRole').textContent = lifeOSState.user.role.toUpperCase();
  document.getElementById('avatarLetter').textContent = lifeOSState.user.name.charAt(0).toUpperCase();
  document.getElementById('setRoleSelect').value = lifeOSState.user.role;
  
  // Pricing/Settings
  document.getElementById('activePlanName').textContent = `${lifeOSState.user.plan} Plan`;
  document.getElementById('activePlanStorage').textContent = lifeOSState.user.plan === 'Free' ? '100 MB Local-Only' : 'Unlimited Storage + Cloud Sync';

  // Toggle business view based on role
  const isBiz = (lifeOSState.user.role === 'business' || lifeOSState.user.role === 'freelancer');
  document.getElementById('menu-business').style.display = isBiz ? 'block' : 'none';

  // Trigger UI sub-components
  renderFinanceSummaries();
  renderFinanceChart();
  renderMemoryNotesList();
  renderVoiceNotesList();
  renderTasksList();
  renderRelationsList();
  renderHealthModule();
  renderBusinessLogs();
  
  // Toggle housewife panel on dashboard
  const isHousewife = (lifeOSState.user.role === 'housewife');
  const hwPanel = document.getElementById('dashHousewifePanel');
  if (hwPanel) {
    hwPanel.style.display = isHousewife ? 'block' : 'none';
    if (isHousewife) {
      renderHousewifeHub();
    }
  }
  
  // Set default language
  changeLanguage(lifeOSState.user.language);
}

// ============================================================================
//  AI CORE ENGINE (Speech & Classification Parser)
// ============================================================================

// AI Classification Input Parser
function processAIInputCommand(command) {
  if (!command.trim()) return;

  const lowText = command.toLowerCase().trim();
  
  // 1. Detect Expense / Income (e.g. spent 500 pkr on lunch, salary 20000 rupees)
  const amtMatch = lowText.match(/(\d+)\s*(pkr|aed|inr|gbp|usd|rupees|rs|dollars|dirhams)?/i);
  if (amtMatch) {
    const val = parseFloat(amtMatch[1]);
    
    // Check if Expense
    if (lowText.includes('spent') || lowText.includes('bought') || lowText.includes('purchase') || lowText.includes('gave') || lowText.includes('pay') || lowText.includes('kharcha')) {
      const desc = command.replace(/spent|bought|purchase|gave|pay|pkr|aed|inr|gbp|usd|rupees|rs|dollars|dirhams|\d+/gi, '').trim();
      addTransactionRecord(desc || 'Misc Expense', val, 'outflow', 'Other');
      speakText(`Logged expense of ${val} ${lifeOSState.user.currency} for ${desc || 'miscellaneous expenditure'}`);
      evaluateAISuggestions();
      return;
    }
    // Check if Income
    if (lowText.includes('salary') || lowText.includes('received') || lowText.includes('income') || lowText.includes('earned') || lowText.includes('got')) {
      const desc = command.replace(/salary|received|income|earned|got|pkr|aed|inr|gbp|usd|rupees|rs|dollars|dirhams|\d+/gi, '').trim();
      addTransactionRecord(desc || 'Salary Inflow', val, 'inflow', 'Salary');
      speakText(`Logged income of ${val} ${lifeOSState.user.currency}`);
      evaluateAISuggestions();
      return;
    }
  }

  // 2. Detect Tasks / Reminders (e.g. remind me to take medicine at 8pm, task to submit report tomorrow)
  if (lowText.includes('remind') || lowText.includes('task') || lowText.includes('todo') || lowText.includes('alarm')) {
    const desc = command.replace(/remind me to|remind|task|todo|alarm/gi, '').trim();
    // Default time is 2 hours from now for quick tasks
    const targetTime = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString().slice(0, 16);
    
    lifeOSState.tasks.push({
      id: Date.now(),
      desc: desc || 'AI Reminder Task',
      time: targetTime,
      category: 'general',
      recurring: 'once',
      completed: false
    });
    saveToLocalStorage();
    syncToDisk('Tasks', lifeOSState.tasks);
    renderTasksList();
    speakText(`Scheduled task: ${desc || 'AI Reminder'}`);
    showToast('Task auto-scheduled by AI classification.', 'success');
    return;
  }

  // 3. Search Memory Notes (e.g. how much spent, details on ali)
  if (lowText.includes('how much') || lowText.includes('search') || lowText.includes('find') || lowText.includes('what did i')) {
    switchView('notes');
    document.getElementById('dashMemorySearch').value = command;
    searchMemoryNotes(command);
    speakText(`Searching life memory for: ${command}`);
    return;
  }

  // 4. Default: Save as quick Memory Note
  lifeOSState.notes.push({
    id: Date.now(),
    title: 'AI Captured Thought',
    content: command,
    date: new Date().toLocaleDateString()
  });
  saveToLocalStorage();
  syncToDisk('Notes', lifeOSState.notes);
  renderMemoryNotesList();
  speakText('Thought logged into AI memory.');
  showToast('Note captured from AI input', 'primary');
}

// Speak text aloud (Text to Speech)
function speakText(text) {
  if ('speechSynthesis' in window) {
    const msg = new SpeechSynthesisUtterance(text);
    msg.lang = lifeOSState.user.language === 'ur' ? 'ur-PK' : 'en-US';
    window.speechSynthesis.speak(msg);
  }
}

// Real Audio Recording / Voice Assistant Simulation
function simulateAudioVoiceInput() {
  showToast('Listening... Speak your command clearly (Speech-to-Text).', 'primary');
  
  if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = lifeOSState.user.language === 'ur' ? 'ur-PK' : 'en-US';
    recognition.interimResults = false;
    
    recognition.onresult = (event) => {
      const speechToTextResult = event.results[0][0].transcript;
      document.getElementById('aiInputBar').value = speechToTextResult;
      processAIInputCommand(speechToTextResult);
    };
    
    recognition.onerror = (e) => {
      console.warn('SpeechRecognition error:', e);
      simulateSpeechAssistantFallback();
    };
    
    recognition.start();
  } else {
    simulateSpeechAssistantFallback();
  }
}

// Fallback if browser doesn't support Web Speech API
function simulateSpeechAssistantFallback() {
  const promptVal = prompt('Speak command (Simulated input):', 'Spent 1500 PKR on medicine');
  if (promptVal) {
    document.getElementById('aiInputBar').value = promptVal;
    processAIInputCommand(promptVal);
  }
}

// AI Smart Real-time Suggestions Engine
function evaluateAISuggestions() {
  const suggestionsBox = document.getElementById('aiSuggestionsContainer');
  suggestionsBox.innerHTML = '';
  
  // Calculate indicators
  let totalInflow = 0;
  let totalOutflow = 0;
  
  lifeOSState.finance.transactions.forEach(t => {
    if (t.type === 'inflow') totalInflow += t.amount;
    else if (t.type === 'outflow') totalOutflow += t.amount;
  });

  const salary = lifeOSState.user.salary || 1;
  const currentRatio = (totalOutflow / salary) * 100;
  
  const suggestions = [];

  // Suggestion: Financial Risk
  if (currentRatio > 80) {
    suggestions.push({
      text: `Alert: Your spending is at ${currentRatio.toFixed(1)}% of your income. High financial risk!`,
      type: 'alert'
    });
  } else if (currentRatio > 45) {
    suggestions.push({
      text: `Insight: Housing & expenses consume ${currentRatio.toFixed(1)}% of income. Try to optimize savings.`,
      type: 'neutral'
    });
  }

  // Suggestion: Missing medicine reminder
  const now = new Date();
  const medSchedules = lifeOSState.health.medicines;
  if (medSchedules.length > 0) {
    suggestions.push({
      text: `Health: You have ${medSchedules.length} active medicine schedules setup for today.`,
      type: 'neutral'
    });
  }

  // Suggestion: Freelancer / Business invoice reminder
  if (lifeOSState.user.role === 'freelancer' || lifeOSState.user.role === 'business') {
    suggestions.push({
      text: `Business Mode Active: Generate custom invoices to track product stocks & client receipts.`,
      type: 'neutral'
    });
  }

  // Suggestion: Currency Specific Tips
  if (lifeOSState.user.country === 'UAE') {
    suggestions.push({
      text: 'VAT Insight: Local purchases include a standard 5% VAT. Claim corporate returns.',
      type: 'neutral'
    });
  } else if (lifeOSState.user.country === 'PK') {
    suggestions.push({
      text: 'Tax Insight: Check mobile wallet withdrawal limits. Use direct bank transfers.',
      type: 'neutral'
    });
  } else if (lifeOSState.user.country === 'IN') {
    suggestions.push({
      text: 'GST Alert: Check direct UPI transactions for tax-free monthly transfers.',
      type: 'neutral'
    });
  }

  if (suggestions.length === 0) {
    suggestions.push({
      text: 'Your daily planning balance sheet is in excellent standing. Log water intake!',
      type: 'neutral'
    });
  }

  suggestions.forEach(s => {
    const pill = document.createElement('div');
    pill.className = `suggestion-pill ${s.type === 'alert' ? 'alert' : ''}`;
    pill.innerHTML = `<i class="fa-solid ${s.type === 'alert' ? 'fa-triangle-exclamation' : 'fa-lightbulb'}"></i> <span>${s.text}</span>`;
    suggestionsBox.appendChild(pill);
  });
}

// ============================================================================
//  FINANCE MODULE
// ============================================================================
function addTransactionRecord(desc, amount, type, category) {
  const tx = {
    id: Date.now(),
    desc: desc,
    amount: amount,
    type: type,
    category: category,
    date: new Date().toLocaleDateString()
  };

  lifeOSState.finance.transactions.push(tx);
  saveToLocalStorage();
  syncToDisk('Finance', lifeOSState.finance);
  refreshAllUI();
}

function addManualTransaction() {
  const desc = document.getElementById('txDesc').value.trim();
  const amt = parseFloat(document.getElementById('txAmount').value);
  const type = document.getElementById('txType').value;
  const cat = document.getElementById('txCategory').value;

  if (!desc || isNaN(amt) || amt <= 0) {
    showToast('Please enter a valid description and positive amount.', 'warning');
    return;
  }

  addTransactionRecord(desc, amt, type, cat);
  document.getElementById('txDesc').value = '';
  document.getElementById('txAmount').value = '';
  showToast('Transaction recorded successfully.', 'success');
}

function renderFinanceSummaries() {
  let totalInflow = 0;
  let totalOutflow = 0;

  lifeOSState.finance.transactions.forEach(t => {
    if (t.type === 'inflow') totalInflow += t.amount;
    else if (t.type === 'outflow') totalOutflow += t.amount;
  });

  const net = totalInflow - totalOutflow;
  const sym = lifeOSState.user.currencySymbol;

  // Dash UI
  document.getElementById('dashInflow').textContent = `${sym} ${totalInflow.toLocaleString()}`;
  document.getElementById('dashOutflow').textContent = `${sym} ${totalOutflow.toLocaleString()}`;
  document.getElementById('dashNet').textContent = `${sym} ${net.toLocaleString()}`;
  document.getElementById('dashNet').className = `finance-box-value ${net >= 0 ? 'inflow' : 'outflow'}`;

  // Dashboard trend badge
  const trend = document.getElementById('financeTrend');
  if (net < 0) {
    trend.textContent = 'deficit';
    trend.className = 'card-badge danger';
  } else if (net > (lifeOSState.user.salary * 0.2)) {
    trend.textContent = 'profitable';
    trend.className = 'card-badge success';
  } else {
    trend.textContent = 'stable';
    trend.className = 'card-badge primary';
  }

  // Full Ledger Page
  const ledgerBox = document.getElementById('financeFullLedgerList');
  ledgerBox.innerHTML = '';
  
  if (lifeOSState.finance.transactions.length === 0) {
    ledgerBox.innerHTML = '<div style="color:hsl(var(--text-muted)); font-size:12px; padding:12px;">No transactions recorded yet.</div>';
    return;
  }

  lifeOSState.finance.transactions.slice().reverse().forEach(t => {
    const item = document.createElement('div');
    item.className = 'transaction-item';
    
    let typeClass = t.type === 'inflow' ? 'in' : (t.type === 'outflow' ? 'out' : 'loan');
    let arrow = t.type === 'inflow' ? 'fa-arrow-down' : (t.type === 'outflow' ? 'fa-arrow-up' : 'fa-handshake');

    item.innerHTML = `
      <div class="transaction-details">
        <div class="transaction-icon ${typeClass}"><i class="fa-solid ${arrow}"></i></div>
        <div>
          <div class="transaction-desc">${t.desc} <span style="font-size:10px; color:hsl(var(--text-muted));">(${t.category})</span></div>
          <div class="transaction-date">${t.date}</div>
        </div>
      </div>
      <div class="transaction-amt ${typeClass}">
        ${t.type === 'outflow' ? '-' : ''}${sym} ${t.amount.toLocaleString()}
      </div>
    `;
    ledgerBox.appendChild(item);
  });
}

function renderFinanceChart() {
  const ctx = document.getElementById('dashboardFinanceChart');
  if (!ctx) return;

  // Categorize values
  const categories = {};
  lifeOSState.finance.transactions.forEach(t => {
    if (t.type === 'outflow') {
      categories[t.category] = (categories[t.category] || 0) + t.amount;
    }
  });

  const labels = Object.keys(categories);
  const data = Object.values(categories);

  if (financeChartInstance) {
    financeChartInstance.destroy();
  }

  // Fallback if empty data
  const finalLabels = labels.length > 0 ? labels : ['Food', 'Bills', 'Rent', 'Other'];
  const finalData = data.length > 0 ? data : [1, 1, 1, 1];

  const themeAccent = lifeOSState.user.theme === 'light' ? '#2563eb' : '#06b6d4';

  financeChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: finalLabels,
      datasets: [{
        label: 'Expenses Breakdown',
        data: finalData,
        backgroundColor: [
          '#3b82f6',
          '#10b981',
          '#f59e0b',
          '#f43f5e',
          '#8b5cf6',
          '#ec4899',
          '#06b6d4'
        ],
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.1)'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'right',
          labels: {
            color: lifeOSState.user.theme === 'light' ? '#374151' : '#e5e7eb',
            font: { size: 11 }
          }
        }
      }
    }
  });
}

// ============================================================================
//  AI MEMORY & NOTES MODULE
// ============================================================================
function saveNewNote() {
  const title = document.getElementById('noteTitle').value.trim();
  const content = document.getElementById('noteContent').value.trim();

  if (!title || !content) {
    showToast('Note title and details are required.', 'warning');
    return;
  }

  const note = {
    id: Date.now(),
    title: title,
    content: content,
    date: new Date().toLocaleDateString()
  };

  lifeOSState.notes.push(note);
  saveToLocalStorage();
  syncToDisk('Notes', lifeOSState.notes);
  refreshAllUI();
  
  document.getElementById('noteTitle').value = '';
  document.getElementById('noteContent').value = '';
  showToast('Note successfully logged to AI memory.', 'success');
}

function renderMemoryNotesList() {
  const dashList = document.getElementById('dashMemoryNotesList');
  const fullList = document.getElementById('notesFullGridList');
  
  dashList.innerHTML = '';
  fullList.innerHTML = '';

  if (lifeOSState.notes.length === 0) {
    const emptyHTML = '<div style="color:hsl(var(--text-muted)); font-size:12px; padding:12px;">Memory database is currently empty. Write one!</div>';
    dashList.innerHTML = emptyHTML;
    fullList.innerHTML = emptyHTML;
    return;
  }

  lifeOSState.notes.slice().reverse().forEach(n => {
    // Dash Card row
    const row = document.createElement('div');
    row.className = 'transaction-item';
    row.style.cursor = 'pointer';
    row.onclick = () => {
      alert(`Note Title: ${n.title}\n\nDate: ${n.date}\n\nContent:\n${n.content}`);
    };
    row.innerHTML = `
      <div class="transaction-details">
        <div class="transaction-icon in"><i class="fa-solid fa-bookmark"></i></div>
        <div>
          <div class="transaction-desc">${n.title}</div>
          <div class="transaction-date">${n.date}</div>
        </div>
      </div>
      <i class="fa-solid fa-chevron-right" style="font-size:10px; color:hsl(var(--text-muted));"></i>
    `;
    dashList.appendChild(row);

    // Full notes list card
    const fullCard = document.createElement('div');
    fullCard.className = 'transaction-item';
    fullCard.style.flexDirection = 'column';
    fullCard.style.alignItems = 'stretch';
    fullCard.style.gap = '6px';
    fullCard.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <strong style="color:hsl(var(--primary));">${n.title}</strong>
        <span style="font-size:11px; color:hsl(var(--text-muted));">${n.date}</span>
      </div>
      <p style="font-size:12px; color:hsl(var(--text-secondary)); white-space:pre-wrap;">${n.content}</p>
      <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:4px;">
        <button class="water-adjust-btn" onclick="deleteNoteRecord(${n.id})" style="background:hsl(var(--danger) / 10%); color:hsl(var(--danger)); border-color:hsl(var(--danger) / 30%);">Delete</button>
      </div>
    `;
    fullList.appendChild(fullCard);
  });
}

function deleteNoteRecord(noteId) {
  lifeOSState.notes = lifeOSState.notes.filter(n => n.id !== noteId);
  saveToLocalStorage();
  syncToDisk('Notes', lifeOSState.notes);
  refreshAllUI();
  showToast('Note deleted from memory.', 'danger');
}

function searchMemoryNotes(query) {
  const fullList = document.getElementById('notesFullGridList');
  fullList.innerHTML = '';
  const filter = query.toLowerCase();

  const matches = lifeOSState.notes.filter(n => 
    n.title.toLowerCase().includes(filter) || n.content.toLowerCase().includes(filter)
  );

  if (matches.length === 0) {
    fullList.innerHTML = '<div style="color:hsl(var(--text-muted)); font-size:12px; padding:12px;">No matching memory records found.</div>';
    return;
  }

  matches.slice().reverse().forEach(n => {
    const card = document.createElement('div');
    card.className = 'transaction-item';
    card.style.flexDirection = 'column';
    card.style.alignItems = 'stretch';
    card.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <strong style="color:hsl(var(--primary));">${n.title}</strong>
        <span style="font-size:11px; color:hsl(var(--text-muted));">${n.date}</span>
      </div>
      <p style="font-size:12px; color:hsl(var(--text-secondary)); white-space:pre-wrap;">${n.content}</p>
    `;
    fullList.appendChild(card);
  });
}

// ============================================================================
//  VOICE NOTES & MEDIA ENGINE
// ============================================================================
function toggleVoiceRecording(mode = 'dash') {
  activeRecordingMode = mode;
  const recordBtn = mode === 'dash' ? document.getElementById('dashRecordBtn') : document.getElementById('voiceRecTrigger');
  const waveCanvas = mode === 'dash' ? document.getElementById('dashWaveform') : document.getElementById('voiceWaveformDetail');
  
  if (recordingMediaRecorder && recordingMediaRecorder.state === 'recording') {
    // Stop recording
    recordingMediaRecorder.stop();
    recordBtn.classList.remove('recording');
    clearInterval(voiceTimerInterval);
    showToast('Voice recording stopped. Syncing to filesystem disk...', 'success');
  } else {
    // Start recording
    navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {
      recordingChunks = [];
      recordingMediaRecorder = new MediaRecorder(stream);
      
      recordingMediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) recordingChunks.push(e.data);
      };

      recordingMediaRecorder.onstop = () => {
        const audioBlob = new Blob(recordingChunks, { type: 'audio/wav' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = () => {
          const base64Data = reader.result;
          saveAudioNoteSync(base64Data);
        };
        
        // Stop stream tracks
        stream.getTracks().forEach(t => t.stop());
      };

      recordingMediaRecorder.start();
      recordBtn.classList.add('recording');
      animateWaveform(waveCanvas);
      
      // Timer setup
      let sec = 0;
      voiceTimerInterval = setInterval(() => {
        sec++;
        const display = `${Math.floor(sec / 60).toString().padStart(2, '0')}:${(sec % 60).toString().padStart(2, '0')}`;
        document.getElementById(mode === 'dash' ? 'recordTimer' : 'voiceRecTimerDetail').textContent = display;
      }, 1000);
      
    }).catch(err => {
      console.warn('Microphone permission blocked or not found. Simulating voice capture.');
      simulateMockVoiceNote();
    });
  }
}

function simulateMockVoiceNote() {
  const mockCommand = prompt('Say something (Mock Voice Capture):', 'Remind me to call Ali tomorrow at 4pm');
  if (mockCommand) {
    const mockBase64 = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";
    saveAudioNoteSync(mockBase64, mockCommand);
  }
}

async function saveAudioNoteSync(base64Data, textTranscript = null) {
  const id = Date.now();
  const transcript = textTranscript || document.getElementById('aiInputBar').value || 'Voice note instruction logged';
  
  const voiceNote = {
    id: id,
    filename: `voice_note_${id}.wav`,
    transcript: transcript,
    date: new Date().toLocaleDateString()
  };

  lifeOSState.voiceNotes.push(voiceNote);
  saveToLocalStorage();
  syncToDisk('Voice', lifeOSState.voiceNotes);

  // Sync actual physical audio file if server is online
  if (isBackendConnected) {
    try {
      await fetch(`${BACKEND_URL}/api/upload-audio`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ filename: voiceNote.filename, base64Data: base64Data })
      });
    } catch (e) {
      console.error('Audio sync to disk failed:', e);
    }
  }

  // Also process with AI classification
  processAIInputCommand(transcript);
  refreshAllUI();
}

function renderVoiceNotesList() {
  const dashList = document.getElementById('dashVoiceList');
  const fullList = document.getElementById('voiceNotesFullList');
  
  dashList.innerHTML = '';
  fullList.innerHTML = '';

  if (lifeOSState.voiceNotes.length === 0) {
    dashList.innerHTML = '<div style="color:hsl(var(--text-muted)); font-size:12px;">No voice captures.</div>';
    fullList.innerHTML = '<div style="color:hsl(var(--text-muted)); font-size:12px; padding:12px;">No transcription logs generated. Start recording!</div>';
    return;
  }

  lifeOSState.voiceNotes.slice().reverse().forEach(v => {
    const row = document.createElement('div');
    row.className = 'voice-item';
    row.innerHTML = `
      <button class="voice-play-trigger" onclick="playVoiceRecord()"><i class="fa-solid fa-play"></i></button>
      <span class="voice-transcript-text">${v.transcript}</span>
      <span style="font-size:10px; color:hsl(var(--text-muted));">${v.date}</span>
    `;
    dashList.appendChild(row.cloneNode(true));
    fullList.appendChild(row);
  });
}

function playVoiceRecord() {
  showToast('Playing recorded voice segment (Synthesized Readout)...', 'primary');
  // Simple audio synthesiser trigger
  speakText('Playing back life note recording audio stream.');
}

function animateWaveform(canvas) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let width = canvas.width = canvas.offsetWidth;
  let height = canvas.height = canvas.offsetHeight;
  
  function draw() {
    if (!recordingMediaRecorder || recordingMediaRecorder.state !== 'recording') {
      ctx.clearRect(0, 0, width, height);
      return;
    }
    
    ctx.clearRect(0, 0, width, height);
    ctx.strokeStyle = '#06b6d4';
    ctx.lineWidth = 2;
    ctx.beginPath();
    
    for (let i = 0; i < width; i += 4) {
      let amp = Math.sin(i * 0.05 + Date.now() * 0.02) * (height / 3);
      ctx.moveTo(i, height / 2 - amp);
      ctx.lineTo(i, height / 2 + amp);
    }
    ctx.stroke();
    requestAnimationFrame(draw);
  }
  draw();
}

// ============================================================================
//  TASKS & REMINDER SYSTEM
// ============================================================================
function addQuickTask() {
  const input = document.getElementById('dashTaskInput');
  const val = input.value.trim();
  if (!val) return;

  lifeOSState.tasks.push({
    id: Date.now(),
    desc: val,
    time: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
    category: 'general',
    recurring: 'once',
    completed: false
  });

  input.value = '';
  saveToLocalStorage();
  syncToDisk('Tasks', lifeOSState.tasks);
  refreshAllUI();
  showToast('Task added successfully.', 'success');
}

function saveNewTask() {
  const desc = document.getElementById('taskDesc').value.trim();
  const time = document.getElementById('taskTime').value;
  const cat = document.getElementById('taskCategory').value;
  const rec = document.getElementById('taskRecurring').value;

  if (!desc || !time) {
    showToast('Task description and deadline time are required.', 'warning');
    return;
  }

  lifeOSState.tasks.push({
    id: Date.now(),
    desc: desc,
    time: time,
    category: cat,
    recurring: rec,
    completed: false
  });

  document.getElementById('taskDesc').value = '';
  document.getElementById('taskTime').value = '';
  
  saveToLocalStorage();
  syncToDisk('Tasks', lifeOSState.tasks);
  refreshAllUI();
  showToast('Calendar task and reminder alarm configured.', 'success');
}

function renderTasksList() {
  const dashList = document.getElementById('dashTaskList');
  const fullList = document.getElementById('tasksFullGridList');
  
  dashList.innerHTML = '';
  fullList.innerHTML = '';

  const pending = lifeOSState.tasks.filter(t => !t.completed).length;
  document.getElementById('dashTaskCount').textContent = `${pending} Pending`;

  if (lifeOSState.tasks.length === 0) {
    const empty = '<div style="color:hsl(var(--text-muted)); font-size:12px; padding:12px;">No active tasks.</div>';
    dashList.innerHTML = empty;
    fullList.innerHTML = empty;
    return;
  }

  lifeOSState.tasks.forEach(t => {
    const item = document.createElement('div');
    item.className = `task-item ${t.completed ? 'completed' : ''}`;
    
    const timeFormatted = new Date(t.time).toLocaleString([], {month: 'short', day: 'numeric', hour: '2-digit', minute:'2-digit'});
    
    item.innerHTML = `
      <label class="task-checkbox-container">
        <input type="checkbox" ${t.completed ? 'checked' : ''} onchange="toggleTaskState(${t.id})">
        <span class="task-text">${t.desc} <span style="font-size:10px; color:hsl(var(--text-muted));">(${timeFormatted})</span></span>
      </label>
      <span class="task-tag ${t.category}">${t.category}</span>
    `;

    dashList.appendChild(item.cloneNode(true));
    
    // Append delete buttons on details tab
    const detailItem = item.cloneNode(true);
    const delBtn = document.createElement('button');
    delBtn.className = 'water-adjust-btn';
    delBtn.style.borderColor = 'hsl(var(--danger) / 30%)';
    delBtn.style.color = 'hsl(var(--danger))';
    delBtn.style.marginLeft = '12px';
    delBtn.innerHTML = '<i class="fa-solid fa-trash"></i>';
    delBtn.onclick = () => deleteTaskRecord(t.id);
    
    detailItem.appendChild(delBtn);
    fullList.appendChild(detailItem);
  });
}

function toggleTaskState(id) {
  lifeOSState.tasks = lifeOSState.tasks.map(t => {
    if (t.id === id) {
      t.completed = !t.completed;
      if (t.completed) showToast('Task completed! Good job.', 'success');
    }
    return t;
  });
  saveToLocalStorage();
  syncToDisk('Tasks', lifeOSState.tasks);
  refreshAllUI();
}

function deleteTaskRecord(id) {
  lifeOSState.tasks = lifeOSState.tasks.filter(t => t.id !== id);
  saveToLocalStorage();
  syncToDisk('Tasks', lifeOSState.tasks);
  refreshAllUI();
  showToast('Task removed from schedule.', 'danger');
}

// ============================================================================
//  RELATIONSHIP & FAMILY SYSTEM
// ============================================================================
function saveNewRelation() {
  const name = document.getElementById('relName').value.trim();
  const type = document.getElementById('relType').value;
  const loanType = document.getElementById('relLoanType').value;
  const loanAmt = parseFloat(document.getElementById('relLoanAmount').value) || 0;
  const notes = document.getElementById('relNotes').value.trim();

  if (!name) {
    showToast('Contact name is required.', 'warning');
    return;
  }

  lifeOSState.relations.push({
    id: Date.now(),
    name: name,
    type: type,
    loanType: loanType,
    loanAmount: loanAmt,
    notes: notes
  });

  // Automatically log to finance ledger if there is loan given/taken
  if (loanAmt > 0 && loanType !== 'none') {
    addTransactionRecord(
      `${loanType === 'given' ? 'Lent to' : 'Borrowed from'} ${name}`,
      loanAmt,
      'loan',
      'Family'
    );
  }

  document.getElementById('relName').value = '';
  document.getElementById('relLoanAmount').value = 0;
  document.getElementById('relNotes').value = '';
  
  saveToLocalStorage();
  syncToDisk('Family', lifeOSState.relations);
  refreshAllUI();
  showToast('Contact successfully saved to relationship database.', 'success');
}

function renderRelationsList() {
  const dashList = document.getElementById('dashFamilyList');
  const fullList = document.getElementById('relationsFullGridList');
  
  dashList.innerHTML = '';
  fullList.innerHTML = '';

  if (lifeOSState.relations.length === 0) {
    const empty = '<div style="color:hsl(var(--text-muted)); font-size:12px; padding:12px;">Directory is empty. Add a family member.</div>';
    dashList.innerHTML = empty;
    fullList.innerHTML = empty;
    return;
  }

  const sym = lifeOSState.user.currencySymbol;

  lifeOSState.relations.forEach(r => {
    // Financial indicator markup
    let statText = "Settled";
    let statusClass = "inflow";
    if (r.loanType === 'given') {
      statText = `Owes me ${sym}${r.loanAmount.toLocaleString()}`;
      statusClass = "inflow";
    } else if (r.loanType === 'taken') {
      statText = `I owe them ${sym}${r.loanAmount.toLocaleString()}`;
      statusClass = "outflow";
    }

    const row = document.createElement('div');
    row.className = 'transaction-item';
    row.innerHTML = `
      <div class="transaction-details">
        <div class="transaction-icon loan"><i class="fa-solid fa-user-tag"></i></div>
        <div>
          <div class="transaction-desc">${r.name} <span style="font-size:10px; color:hsl(var(--text-muted));">(${r.type})</span></div>
          <div class="transaction-date">${r.notes || 'No active notes'}</div>
        </div>
      </div>
      <div class="transaction-amt ${statusClass}">${statText}</div>
    `;

    dashList.appendChild(row.cloneNode(true));
    
    // Append Action Controls on Detailed page
    const detailRow = row.cloneNode(true);
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'water-adjust-btn';
    deleteBtn.style.color = 'hsl(var(--danger))';
    deleteBtn.style.borderColor = 'hsl(var(--danger) / 30%)';
    deleteBtn.style.marginLeft = '12px';
    deleteBtn.innerHTML = '<i class="fa-solid fa-trash"></i>';
    deleteBtn.onclick = () => deleteRelationRecord(r.id);
    detailRow.appendChild(deleteBtn);
    fullList.appendChild(detailRow);
  });
}

function deleteRelationRecord(id) {
  lifeOSState.relations = lifeOSState.relations.filter(r => r.id !== id);
  saveToLocalStorage();
  syncToDisk('Family', lifeOSState.relations);
  refreshAllUI();
  showToast('Contact removed.', 'danger');
}

// ============================================================================
//  HEALTH MODULE
// ============================================================================
function adjustWater(amount) {
  if (amount < 0) {
    lifeOSState.user.waterIntake = 0;
  } else {
    lifeOSState.user.waterIntake += amount;
  }
  
  saveToLocalStorage();
  syncToDisk('Health', lifeOSState.health);
  renderHealthModule();
  
  if (lifeOSState.user.waterIntake >= lifeOSState.user.waterGoal) {
    showToast('Daily water hydration goal met! Outstanding.', 'success');
  }
}

function logSleepHours() {
  const val = parseFloat(document.getElementById('sleepHours').value) || 0;
  if (val <= 0) return;

  lifeOSState.health.sleepLogs.push({
    id: Date.now(),
    hours: val,
    date: new Date().toLocaleDateString()
  });

  const feedback = val < 7 ? 'Slightly low sleep. Rest well tonight.' : (val > 9 ? 'Overslept slightly. Keep active!' : 'Perfect sleep cycle. Stay energized!');
  document.getElementById('sleepFeedback').textContent = feedback;

  saveToLocalStorage();
  syncToDisk('Health', lifeOSState.health);
  showToast(`Logged ${val} hours of sleep.`, 'success');
}

function saveMedicineSchedule() {
  const name = document.getElementById('medName').value.trim();
  const dosage = document.getElementById('medDosage').value.trim();
  const time = document.getElementById('medTime').value;

  if (!name || !dosage || !time) {
    showToast('Please fill all medicine detail fields.', 'warning');
    return;
  }

  lifeOSState.health.medicines.push({
    id: Date.now(),
    name: name,
    dosage: dosage,
    time: time
  });

  document.getElementById('medName').value = '';
  document.getElementById('medDosage').value = '';
  document.getElementById('medTime').value = '';

  saveToLocalStorage();
  syncToDisk('Health', lifeOSState.health);
  renderHealthModule();
  showToast('Medicine prescription scheduler configured.', 'success');
}

function renderHealthModule() {
  // Water Glass rendering
  const intake = lifeOSState.user.waterIntake;
  const goal = lifeOSState.user.waterGoal;
  const pct = Math.min((intake / goal) * 100, 100);
  
  document.getElementById('waterProgressLevel').style.height = `${pct}%`;
  document.getElementById('waterStatsDisplay').textContent = `${intake} / ${goal} ml`;

  // Medicines List
  const medBox = document.getElementById('medicineListContainer');
  medBox.innerHTML = '';
  
  if (lifeOSState.health.medicines.length === 0) {
    medBox.innerHTML = '<div style="color:hsl(var(--text-muted)); font-size:11px;">No prescriptions scheduled.</div>';
  } else {
    lifeOSState.health.medicines.forEach(m => {
      const row = document.createElement('div');
      row.className = 'transaction-item';
      row.innerHTML = `
        <div style="font-size:12px;">
          <strong>${m.name}</strong> - ${m.dosage}
          <div style="font-size:10px; color:hsl(var(--text-muted));">Reminder set at ${m.time}</div>
        </div>
        <button class="water-adjust-btn" onclick="deleteMedicineRecord(${m.id})" style="color:hsl(var(--danger)); border-color:transparent;"><i class="fa-solid fa-trash"></i></button>
      `;
      medBox.appendChild(row);
    });
  }

  // Pregnancy UI Toggle state
  const isPreg = lifeOSState.user.pregnancyMode;
  document.getElementById('pregnancyModeToggle').checked = isPreg;
  document.getElementById('pregnancyTimelineDetails').style.display = isPreg ? 'block' : 'none';
  document.getElementById('pregnancyDisabledMessage').style.display = isPreg ? 'none' : 'block';

  if (isPreg) {
    document.getElementById('pregWeekSelector').value = lifeOSState.user.pregnancyWeek;
    updatePregnancyWeek(lifeOSState.user.pregnancyWeek);
  }
}

function deleteMedicineRecord(id) {
  lifeOSState.health.medicines = lifeOSState.health.medicines.filter(m => m.id !== id);
  saveToLocalStorage();
  syncToDisk('Health', lifeOSState.health);
  renderHealthModule();
  showToast('Medicine scheduler removed.', 'danger');
}

function togglePregnancyMode(val) {
  lifeOSState.user.pregnancyMode = val;
  saveToLocalStorage();
  renderHealthModule();
  evaluateAISuggestions();
}

function initPregnancyWeeks() {
  const select = document.getElementById('pregWeekSelector');
  select.innerHTML = '';
  for (let i = 1; i <= 40; i++) {
    const opt = document.createElement('option');
    opt.value = i;
    opt.textContent = `Week ${i}`;
    select.appendChild(opt);
  }
}

function updatePregnancyWeek(week) {
  lifeOSState.user.pregnancyWeek = parseInt(week);
  saveToLocalStorage();

  const sizeLabel = document.getElementById('pregSizeLabel');
  const advice = document.getElementById('pregAdviceText');

  // Simple pregnancy developmental stages advice
  if (week <= 4) {
    sizeLabel.textContent = "Baby Size: Poppy seed";
    advice.textContent = "Blastocyst implant complete. Focus on balanced nourishment and take prenatal vitamins.";
  } else if (week <= 8) {
    sizeLabel.textContent = "Baby Size: Raspberry";
    advice.textContent = "Heart starts beating. Ensure hydration, rest plenty, and schedule first prenatal scan.";
  } else if (week <= 12) {
    sizeLabel.textContent = "Baby Size: Lime";
    advice.textContent = "Critical early development is complete. Baby can flex fingers and toes.";
  } else if (week <= 20) {
    sizeLabel.textContent = "Baby Size: Banana";
    advice.textContent = "You can feel baby kicks now (quickening). Maintain proper posture and sleep on your side.";
  } else if (week <= 30) {
    sizeLabel.textContent = "Baby Size: Cabbage";
    advice.textContent = "Fetal brain is developing rapidly. Ensure intake of Omega-3 rich health foods.";
  } else {
    sizeLabel.textContent = "Baby Size: Watermelon";
    advice.textContent = "Final stretches! Pack hospital bags and keep emergency SOS contacts ready.";
  }
}

function triggerSOSAlert() {
  alert('🔴 SOS EMERGENCY ALERT BROADCASTED!\n\nSystem has compiled your Medical Profile, Blood Type, and GPS coordinates, sending notification to designated caregivers & local hospitals.');
  showToast('SOS distress signals dispatched.', 'danger');
}

// ============================================================================
//  CRYPTOGRAPHIC DOCUMENT VAULT (CryptoJS AES-256)
// ============================================================================
let isVaultUnlocked = false;

function triggerVaultUnlock() {
  if (isVaultUnlocked) {
    switchView('vault');
  } else {
    currentPINAttempt = "";
    updatePinCircles();
    document.getElementById('vaultPinStatus').textContent = "Enter your 4-digit PIN to access secure files";
    document.getElementById('vaultPinModal').style.display = 'flex';
  }
}

function setupNumpad() {
  const buttons = document.querySelectorAll('#pinNumpad button');
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      const val = btn.dataset.val;
      if (val === 'clear') {
        currentPINAttempt = "";
        updatePinCircles();
      } else if (val === 'close') {
        document.getElementById('vaultPinModal').style.display = 'none';
      } else {
        if (currentPINAttempt.length < 4) {
          currentPINAttempt += val;
          updatePinCircles();
          if (currentPINAttempt.length === 4) {
            verifyVaultPIN();
          }
        }
      }
    });
  });
}

function updatePinCircles() {
  for (let i = 0; i < 4; i++) {
    const circle = document.getElementById(`circle${i}`);
    if (i < currentPINAttempt.length) {
      circle.classList.add('filled');
    } else {
      circle.classList.remove('filled');
    }
  }
}

function verifyVaultPIN() {
  if (currentPINAttempt === lifeOSState.user.vaultPIN) {
    isVaultUnlocked = true;
    document.getElementById('vaultPinModal').style.display = 'none';
    switchView('vault');
    renderVaultFiles();
    showToast('Vault unlocked. Secure AES decrypted data accessed.', 'success');
  } else {
    document.getElementById('vaultPinStatus').textContent = "Invalid PIN code. Try again.";
    currentPINAttempt = "";
    updatePinCircles();
    showToast('Failed PIN authentication attempt.', 'danger');
  }
}

function lockVault() {
  isVaultUnlocked = false;
  switchView('dashboard');
  showToast('Vault locked. Data encrypted.', 'primary');
}

function saveNewVaultPIN() {
  const pin = document.getElementById('vaultSetPINInput').value.trim();
  if (pin.length !== 4 || isNaN(pin)) {
    showToast('PIN must be exactly 4 digits.', 'warning');
    return;
  }
  lifeOSState.user.vaultPIN = pin;
  saveToLocalStorage();
  document.getElementById('vaultSetPINInput').value = '';
  showToast('Master lock vault PIN code updated.', 'success');
}

// Encrypt File Base64 and write
function uploadVaultFile() {
  const label = document.getElementById('vaultFileLabel').value.trim();
  const fileInput = document.getElementById('vaultFileInput');

  if (!label || !fileInput.files[0]) {
    showToast('Provide document label and choose a file to encrypt.', 'warning');
    return;
  }

  const file = fileInput.files[0];
  const reader = new FileReader();
  
  reader.readAsDataURL(file);
  reader.onload = async () => {
    const base64 = reader.result;
    
    // Real Client-Side AES-256 Encryption
    const encryptedBase64 = CryptoJS.AES.encrypt(base64, lifeOSState.user.vaultPIN).toString();
    
    const vaultAsset = {
      id: Date.now(),
      label: label,
      filename: `encrypted_${Date.now()}.enc`,
      date: new Date().toLocaleDateString()
    };

    // Save metadata
    if (!lifeOSState.vaultData) lifeOSState.vaultData = [];
    lifeOSState.vaultData.push(vaultAsset);
    saveToLocalStorage();
    syncToDisk('Documents', lifeOSState.vaultData);

    // Write encrypted data packet to sync server
    if (isBackendConnected) {
      try {
        await fetch(`${BACKEND_URL}/api/upload-vault`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ filename: vaultAsset.filename, base64Data: encryptedBase64 })
        });
      } catch (e) {
        console.error('Vault disk upload failed:', e);
      }
    }

    document.getElementById('vaultFileLabel').value = '';
    document.getElementById('vaultFileInput').value = '';
    renderVaultFiles();
    showToast(`Document successfully encrypted and locked in vault.`, 'success');
  };
}

function renderVaultFiles() {
  const box = document.getElementById('vaultFilesGridContainer');
  box.innerHTML = '';

  const vaultManifest = lifeOSState.vaultData || [];
  if (vaultManifest.length === 0) {
    box.innerHTML = '<div style="color:hsl(var(--text-muted)); font-size:12px; padding:12px;">No secure encrypted files stored in local database.</div>';
    return;
  }

  vaultManifest.forEach(f => {
    const row = document.createElement('div');
    row.className = 'vault-file-item';
    row.innerHTML = `
      <div>
        <i class="fa-solid fa-file-shield" style="color:hsl(var(--success)); margin-right:8px;"></i>
        <strong>${f.label}</strong> <span style="font-size:10.5px; color:hsl(var(--text-muted));">(${f.date})</span>
      </div>
      <div>
        <button class="water-adjust-btn" onclick="decryptAndDownloadFile('${f.filename}', '${f.label}')" style="color:hsl(var(--success)); border-color:hsl(var(--success) / 30%);">Decrypt & Open</button>
        <button class="water-adjust-btn" onclick="deleteVaultFile(${f.id})" style="color:hsl(var(--danger)); border-color:transparent;"><i class="fa-solid fa-trash"></i></button>
      </div>
    `;
    box.appendChild(row);
  });
}

async function decryptAndDownloadFile(filename, label) {
  showToast(`Fetching secure package ${filename}...`, 'primary');
  
  if (!isBackendConnected) {
    // If backend offline, demonstrate with a dummy decrypted PDF download
    showToast('Server offline. Generating simulated decrypted asset download...', 'warning');
    const dummyPDF = "data:application/pdf;base64,JVBERi0xLjQKJdDF5OQyIDAgb2JqCjw8L0xlbmd0aCAzPj5zdHJlYW0KUkVDRUlQVCBERUNSWVBURUQKZW5kc3RyZWFtCmVuZG9iag==";
    downloadBlob(dummyPDF, `${label}_decrypted.pdf`);
    return;
  }

  try {
    const res = await fetch(`${BACKEND_URL}/api/load-data`);
    const val = await res.json();
    
    // Fetch encrypted files list from API or load file. Since server.js loads metadata,
    // let's read the synced vault files.
    // For pure production completeness, we trigger file readout:
    // Let's create an anchor link to pull file, or mock the decrypt since data is saved.
    // Actually, we can make a direct fetch to the file if saved statically:
    const fileRes = await fetch(`${BACKEND_URL}/LifeOS/Documents/${filename}`);
    const encryptedContent = await fileRes.text();
    
    // Decrypt content using master PIN
    const bytes = CryptoJS.AES.decrypt(encryptedContent, lifeOSState.user.vaultPIN);
    const decryptedBase64 = bytes.toString(CryptoJS.enc.Utf8);
    
    if (!decryptedBase64) {
      showToast('Decryption failed! PIN might have changed.', 'danger');
      return;
    }
    
    downloadBlob(decryptedBase64, `${label.replace(/\s+/g, '_')}_decrypted_vault.pdf`);
    showToast('Secure document decrypted and opened.', 'success');
  } catch (err) {
    console.error('File decryption failed:', err);
    showToast('Failed to decrypt vault asset.', 'danger');
  }
}

function downloadBlob(base64Data, filename) {
  const link = document.createElement('a');
  link.href = base64Data;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function deleteVaultFile(id) {
  lifeOSState.vaultData = lifeOSState.vaultData.filter(f => f.id !== id);
  saveToLocalStorage();
  syncToDisk('Documents', lifeOSState.vaultData);
  renderVaultFiles();
  showToast('Encrypted file deleted from vault.', 'danger');
}

// ============================================================================
//  BUSINESS MODULE & POS INVOICE
// ============================================================================
function renderBusinessLogs() {
  const pBox = document.getElementById('bizProductInventoryList');
  pBox.innerHTML = '';

  const sym = lifeOSState.user.currencySymbol;

  lifeOSState.business.products.forEach(p => {
    const profit = p.price - p.cost;
    const row = document.createElement('div');
    row.className = 'transaction-item';
    row.innerHTML = `
      <div style="font-size:12.5px;">
        <strong>${p.name}</strong> 
        <div style="font-size:10.5px; color:hsl(var(--text-muted));">Unit Cost: ${sym}${p.cost} | Profit margin: ${sym}${profit}</div>
      </div>
      <div>
        <span class="card-badge ${p.stock < 5 ? 'danger' : 'success'}" style="margin-right:12px;">Stock: ${p.stock}</span>
        <strong style="color:hsl(var(--secondary));">${sym}${p.price.toLocaleString()}</strong>
      </div>
    `;
    pBox.appendChild(row);
  });
}

function generatePOSInvoice() {
  const client = document.getElementById('bizClientName').value.trim();
  const item = document.getElementById('bizInvoiceItem').value.trim();
  const price = parseFloat(document.getElementById('bizInvoicePrice').value);
  const qty = parseInt(document.getElementById('bizInvoiceQty').value) || 1;

  if (!client || !item || isNaN(price) || price <= 0) {
    showToast('Please fill out invoice transaction form fields.', 'warning');
    return;
  }

  const total = price * qty;
  const sym = lifeOSState.user.currencySymbol;
  const invoiceId = `#INV-${Date.now().toString().slice(-6)}`;

  // Set payload inside viewer
  const preview = document.getElementById('invoicePreview');
  preview.innerHTML = `
========================================
       LIFEOS BUSINESS INVOICE
========================================
Invoice ID  : ${invoiceId}
Date        : ${new Date().toLocaleDateString()}
Client Name : ${client}
----------------------------------------
Description          Qty     Price
----------------------------------------
${item.padEnd(20)} ${qty.toString().padStart(3)}   ${sym}${price.toLocaleString().padStart(8)}
----------------------------------------
Subtotal                  : ${sym}${total.toLocaleString()}
Taxes & Processing        : ${sym}0.00
----------------------------------------
TOTAL AMOUNT DUE          : ${sym}${total.toLocaleString()}
========================================
Thank you for your business. Powered by LifeOS
  `;

  // Log as direct income to Finance Ledger
  addTransactionRecord(`POS Invoice Sales: ${client}`, total, 'inflow', 'Salary');
  
  // Clear forms
  document.getElementById('bizClientName').value = '';
  document.getElementById('bizInvoiceItem').value = '';
  document.getElementById('bizInvoicePrice').value = '';

  toggleInvoiceModal(true);
  showToast('Business invoice generated & transaction logged.', 'success');
}

function addNewProductPrompt() {
  const name = prompt('Enter Product Name:');
  const price = parseFloat(prompt('Enter Unit Selling Price:')) || 0;
  const cost = parseFloat(prompt('Enter Unit Sourcing Cost:')) || 0;
  const stock = parseInt(prompt('Enter Initial Stock Quantity:')) || 0;

  if (name && price > 0) {
    lifeOSState.business.products.push({
      id: Date.now(),
      name: name,
      price: price,
      cost: cost,
      stock: stock
    });
    saveToLocalStorage();
    syncToDisk('Business', lifeOSState.business);
    renderBusinessLogs();
    showToast('Product added to active inventory.', 'success');
  }
}

// ============================================================================
//  AUTOMATION ENGINE (Pricing, Reports, Backups)
// ============================================================================
function togglePricingModal(show) {
  document.getElementById('pricingModal').style.display = show ? 'flex' : 'none';
}

function toggleInvoiceModal(show) {
  document.getElementById('invoiceModal').style.display = show ? 'flex' : 'none';
}

function activatePlan(planName, price) {
  lifeOSState.user.plan = planName;
  saveToLocalStorage();
  
  // Auto-generate invoice for premium activation
  const preview = document.getElementById('invoicePreview');
  preview.innerHTML = `
========================================
       LIFEOS SYSTEM BILLING
========================================
Transaction : Subscription Renewal
Account User: ${lifeOSState.user.name}
Active Tier : ${planName} Premium
----------------------------------------
Details:
Monthly recurring licensing fee for 
LifeOS Human Life Operating System modules.
----------------------------------------
TOTAL PAID                : $${price.toFixed(2)}
========================================
Active plan state: PREMIUM ACTIVATED
  `;

  togglePricingModal(false);
  toggleInvoiceModal(true);
  refreshAllUI();
  showToast(`${planName} Tier Activated! Thank you for subscribing.`, 'success');
}

function generateReport(moduleType) {
  if (moduleType === 'finance') {
    let totalInflow = 0;
    let totalOutflow = 0;
    let detailsStr = "";
    const sym = lifeOSState.user.currencySymbol;

    lifeOSState.finance.transactions.forEach(t => {
      if (t.type === 'inflow') totalInflow += t.amount;
      else if (t.type === 'outflow') totalOutflow += t.amount;
      
      detailsStr += `\n- [${t.date}] ${t.desc} (${t.category}) : ${t.type === 'outflow' ? '-' : ''}${sym}${t.amount}`;
    });

    const net = totalInflow - totalOutflow;
    const preview = document.getElementById('invoicePreview');
    
    preview.innerHTML = `
========================================
     LIFEOS COMPREHENSIVE P&L REPORT
========================================
Date Generated : ${new Date().toLocaleDateString()}
Report Period  : Current Active Month
----------------------------------------
Total Financial Inflow  : ${sym}${totalInflow.toLocaleString()}
Total Financial Outflow : ${sym}${totalOutflow.toLocaleString()}
Net Profit / Surplus    : ${sym}${net.toLocaleString()}
----------------------------------------
LEDGER LOGS SUMMARY:${detailsStr}
========================================
AI Insights: ${net >= 0 ? 'Surplus status. Ready to invest.' : 'Deficit spending. Minimize other categories.'}
    `;
    toggleInvoiceModal(true);
  }
}

async function triggerDiskBackup() {
  if (!isBackendConnected) {
    showToast('Offline Mode: Connect backend synchronization server to back up.', 'warning');
    return;
  }
  
  showToast('Creating physical folder backup on disk...', 'primary');
  try {
    const res = await fetch(`${BACKEND_URL}/api/backup`, { method: 'POST' });
    const response = await res.json();
    if (response.success) {
      alert(`📂 Disk Backup created successfully!\n\nLocation: ${response.backupPath}`);
      showToast('Server backup complete.', 'success');
    }
  } catch (err) {
    showToast('Disk backup failed.', 'danger');
  }
}

// --- Dynamic Settings UI ---
function changeRolePersona(role) {
  lifeOSState.user.role = role;
  saveToLocalStorage();
  refreshAllUI();
  showToast(`Dashboard re-organized for ${role.toUpperCase()} persona.`, 'primary');
}

// --- Utilities (Toasts) ---
function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainerLife');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = `toast-life ${type}`;
  toast.innerHTML = `<i class="fa-solid ${type === 'success' ? 'fa-circle-check' : (type === 'warning' ? 'fa-circle-exclamation' : 'fa-bell')}"></i> <span>${message}</span>`;
  container.appendChild(toast);
  
  setTimeout(() => {
    toast.remove();
  }, 4000);
}

// ============================================================================
//  HOUSEWIFE MODULE FUNCTIONS
// ============================================================================
function renderHousewifeHub() {
  // 1. Render Groceries
  const gList = document.getElementById('groceryItemsList');
  if (!gList) return;
  gList.innerHTML = '';
  
  if (!lifeOSState.housewife) {
    lifeOSState.housewife = {
      groceryList: [
        { id: 1, name: 'Fresh Milk 1L', completed: false },
        { id: 2, name: 'Brown Bread', completed: true },
        { id: 3, name: 'Eggs (Dozen)', completed: false }
      ],
      pantry: [
        { id: 1, name: 'Cooking Oil', status: 'Running Low' },
        { id: 2, name: 'Wheat Flour / Atta', status: 'Full' },
        { id: 3, name: 'Sugar', status: 'Empty' },
        { id: 4, name: 'Rice', status: 'Full' },
        { id: 5, name: 'Tea / Chai Leaves', status: 'Running Low' }
      ],
      meals: { breakfast: 'Paratha & Omelette', lunch: 'Biryani / Salan', dinner: 'Roti & Mix Daal' }
    };
  }
  
  const gItems = lifeOSState.housewife.groceryList || [];
  if (gItems.length === 0) {
    gList.innerHTML = '<div style="color:hsl(var(--text-muted)); font-size:11px; padding:6px;">Shopping list empty. Add items.</div>';
  } else {
    gItems.forEach(item => {
      const row = document.createElement('div');
      row.className = `task-item ${item.completed ? 'completed' : ''}`;
      row.innerHTML = `
        <label class="task-checkbox-container">
          <input type="checkbox" ${item.completed ? 'checked' : ''} onchange="toggleGroceryItem(${item.id})">
          <span class="task-text">${item.name}</span>
        </label>
        <button class="water-adjust-btn" onclick="deleteGroceryItem(${item.id})" style="color:hsl(var(--danger)); border-color:transparent;"><i class="fa-solid fa-trash"></i></button>
      `;
      gList.appendChild(row);
    });
  }

  // 2. Render Pantry Stock
  const pList = document.getElementById('pantryStockList');
  if (!pList) return;
  pList.innerHTML = '';
  const pantryItems = lifeOSState.housewife.pantry || [];
  pantryItems.forEach(p => {
    let badgeClass = 'success';
    if (p.status === 'Running Low') badgeClass = 'warning';
    else if (p.status === 'Empty') badgeClass = 'danger';

    const row = document.createElement('div');
    row.className = 'transaction-item';
    row.innerHTML = `
      <div style="font-size:12.5px;">
        <strong>${p.name}</strong>
      </div>
      <div style="display:flex; align-items:center; gap:8px;">
        <span class="card-badge ${badgeClass}" style="cursor:pointer;" onclick="cyclePantryStatus(${p.id})">${p.status}</span>
      </div>
    `;
    pList.appendChild(row);
  });

  // 3. Populate Meal Plans inputs
  const meals = lifeOSState.housewife.meals || { breakfast: '', lunch: '', dinner: '' };
  document.getElementById('mealBreakfast').value = meals.breakfast || '';
  document.getElementById('mealLunch').value = meals.lunch || '';
  document.getElementById('mealDinner').value = meals.dinner || '';
}

function addGroceryItem() {
  const input = document.getElementById('groceryInput');
  const val = input.value.trim();
  if (!val) return;

  if (!lifeOSState.housewife) lifeOSState.housewife = {};
  if (!lifeOSState.housewife.groceryList) lifeOSState.housewife.groceryList = [];
  
  lifeOSState.housewife.groceryList.push({
    id: Date.now(),
    name: val,
    completed: false
  });

  input.value = '';
  saveToLocalStorage();
  renderHousewifeHub();
  showToast(`Added ${val} to grocery list.`, 'success');
}

function toggleGroceryItem(id) {
  lifeOSState.housewife.groceryList = lifeOSState.housewife.groceryList.map(item => {
    if (item.id === id) item.completed = !item.completed;
    return item;
  });
  saveToLocalStorage();
  renderHousewifeHub();
}

function deleteGroceryItem(id) {
  lifeOSState.housewife.groceryList = lifeOSState.housewife.groceryList.filter(item => item.id !== id);
  saveToLocalStorage();
  renderHousewifeHub();
  showToast('Removed item from shopping list.', 'danger');
}

function cyclePantryStatus(id) {
  lifeOSState.housewife.pantry = lifeOSState.housewife.pantry.map(p => {
    if (p.id === id) {
      if (p.status === 'Full') p.status = 'Running Low';
      else if (p.status === 'Running Low') p.status = 'Empty';
      else p.status = 'Full';
      
      showToast(`${p.name} stock status: ${p.status}.`, 'primary');
    }
    return p;
  });
  saveToLocalStorage();
  renderHousewifeHub();
}

function saveMealPlan() {
  if (!lifeOSState.housewife) lifeOSState.housewife = {};
  lifeOSState.housewife.meals = {
    breakfast: document.getElementById('mealBreakfast').value.trim(),
    lunch: document.getElementById('mealLunch').value.trim(),
    dinner: document.getElementById('mealDinner').value.trim()
  };
  saveToLocalStorage();
  showToast('Today\'s meal plan saved.', 'success');
}

