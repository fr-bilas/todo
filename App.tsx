
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Task, Priority, Category, Theme, UserPreferences } from './types';
import { ICONS, PRIORITY_COLORS, COLORS } from './constants';
import { EmptyState } from './components/EmptyState';
import { TaskForm } from './components/TaskForm';
import { StatsDashboard } from './components/StatsDashboard';
import { Onboarding } from './components/Onboarding';
import { NotificationService } from './services/notificationService';

const STORAGE_KEY = 'smart_todo_tasks_v3';
const PREFS_KEY = 'smart_todo_prefs_v3';
const THEME_KEY = 'smart_todo_theme_v3';

const App: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activeTab, setActiveTab] = useState<'active' | 'completed' | 'stats' | 'settings'>('active');
  const [showModal, setShowModal] = useState(false);
  const [theme, setTheme] = useState<Theme>('system');
  const [isSplashVisible, setIsSplashVisible] = useState(true);
  
  const [prefs, setPrefs] = useState<UserPreferences>({
    userName: '',
    theme: 'system',
    notificationsEnabled: false,
    summaryTimes: [],
    dailyReminderTime: "09:00",
    focusMode: false,
    onboardingCompleted: false,
    sounds: true,
    haptics: true,
    compactMode: false,
    autoClean: false,
    aiInsightsEnabled: false
  });

  const firedReminders = useRef<Set<string>>(new Set());

  // Initial Load
  useEffect(() => {
    const timer = setTimeout(() => setIsSplashVisible(false), 2000);
    const savedTasks = localStorage.getItem(STORAGE_KEY);
    const savedTheme = localStorage.getItem(THEME_KEY) as Theme;
    const savedPrefs = localStorage.getItem(PREFS_KEY);
    
    if (savedTasks) setTasks(JSON.parse(savedTasks));
    if (savedTheme) {
      setTheme(savedTheme);
      setPrefs(p => ({ ...p, theme: savedTheme }));
    }
    if (savedPrefs) setPrefs(prev => ({ ...prev, ...JSON.parse(savedPrefs) }));
    
    return () => clearTimeout(timer);
  }, []);

  // Save State
  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); }, [tasks]);
  useEffect(() => { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); }, [prefs]);

  // Theme Sync
  useEffect(() => {
    const root = window.document.documentElement;
    localStorage.setItem(THEME_KEY, theme);
    const isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    root.classList.toggle('dark', isDark);
    setPrefs(p => ({ ...p, theme }));
  }, [theme]);

  const triggerFeedback = () => {
    if (prefs.haptics && navigator.vibrate) navigator.vibrate(10);
  };

  // Notification Core Logic
  useEffect(() => {
    if (!prefs.notificationsEnabled) return;

    const interval = setInterval(() => {
      const now = new Date();
      const currentTimestamp = now.getTime();
      
      tasks.forEach(task => {
        if (!task.completed && task.reminderAt && !firedReminders.current.has(task.id)) {
          // রিমাইন্ডার তখনই ফায়ার হবে যখন বর্তমান সময় টার্গেট সময়ের সমান বা বেশি হবে
          // কিন্তু টার্গেট সময়ের ২ মিনিটের বেশি দেরি হলে ফায়ার হবে না (পুরানো টাস্কের জন্য)
          if (currentTimestamp >= task.reminderAt && currentTimestamp < (task.reminderAt + 120000)) {
            NotificationService.showTaskReminder(task.title);
            firedReminders.current.add(task.id);
          }
        }
      });
    }, 5000); // আরও নিখুঁত করার জন্য প্রতি ৫ সেকেন্ডে চেক করবে

    return () => clearInterval(interval);
  }, [prefs.notificationsEnabled, tasks]);

  const addTask = (taskData: Omit<Task, 'id' | 'createdAt' | 'completed'>) => {
    triggerFeedback();
    const newTask = { ...taskData, id: crypto.randomUUID(), completed: false, createdAt: Date.now() };
    setTasks(prev => [newTask, ...prev]);
  };

  const toggleTask = (id: string) => {
    triggerFeedback();
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id: string) => {
    triggerFeedback();
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const clearCompleted = () => {
    triggerFeedback();
    if (confirm("সব সম্পন্ন করা কাজ মুছে ফেলবেন?")) {
      setTasks(prev => prev.filter(t => !t.completed));
    }
  };

  const testNotification = async () => {
    const granted = await NotificationService.requestPermission();
    if (granted) {
      setPrefs(p => ({ ...p, notificationsEnabled: true }));
      NotificationService.testNotification();
    } else {
      alert("ব্রাউজার নোটিফিকেশন পারমিশন রিজেক্ট করেছে। দয়া করে সেটিংস থেকে এলাউ করুন।");
    }
  };

  if (isSplashVisible) {
    return (
      <div className="fixed inset-0 z-[600] bg-indigo-600 flex flex-col items-center justify-center">
        <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center shadow-2xl animate-bounce">
          <ICONS.Zap className="w-10 h-10 text-indigo-600" />
        </div>
        <h1 className="text-white text-2xl font-black mt-6 tracking-tight">Smart To-Do</h1>
      </div>
    );
  }

  if (!prefs.onboardingCompleted) {
    return <Onboarding onComplete={(name, notifs) => setPrefs(p => ({ ...p, userName: name, notificationsEnabled: notifs, onboardingCompleted: true }))} />;
  }

  return (
    <div className="flex flex-col min-h-screen max-w-xl mx-auto bg-slate-50 dark:bg-neutral-950">
      {/* Header */}
      <header className="px-6 pt-12 pb-4 sticky top-0 bg-slate-50/80 dark:bg-neutral-950/80 backdrop-blur-xl z-30 flex items-center justify-between">
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-0.5">Focusing on</p>
          <h1 className="text-2xl font-black text-slate-900 dark:text-neutral-50">
            {activeTab === 'settings' ? 'Settings' : (activeTab === 'stats' ? 'Analytics' : `Hi, ${prefs.userName}`)}
          </h1>
        </div>
        <div className="flex gap-2">
          {activeTab === 'completed' && tasks.some(t => t.completed) && (
            <button onClick={clearCompleted} className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/20 text-rose-500 shadow-sm border border-rose-100 dark:border-rose-900/30">
              <ICONS.Delete className="w-5 h-5" />
            </button>
          )}
          <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} className="p-3 rounded-2xl bg-white dark:bg-neutral-900 shadow-sm border border-slate-100 dark:border-neutral-800">
            {theme === 'light' ? <ICONS.Light className="w-5 h-5 text-amber-500" /> : <ICONS.Dark className="w-5 h-5 text-indigo-400" />}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-6 pb-32">
        {activeTab === 'active' || activeTab === 'completed' ? (
          <div className="space-y-6">
            <div className="flex gap-2 p-1 bg-slate-200/50 dark:bg-neutral-900 rounded-2xl w-fit">
              <button onClick={() => setActiveTab('active')} className={`px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'active' ? 'bg-white dark:bg-neutral-800 shadow-sm text-indigo-600' : 'text-slate-500'}`}>Active</button>
              <button onClick={() => setActiveTab('completed')} className={`px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'completed' ? 'bg-white dark:bg-neutral-800 shadow-sm text-indigo-600' : 'text-slate-500'}`}>History</button>
            </div>
            
            {tasks.filter(t => activeTab === 'completed' ? t.completed : !t.completed).length === 0 ? <EmptyState type={activeTab} /> : (
              <div className="grid gap-3">
                {tasks
                  .filter(t => activeTab === 'completed' ? t.completed : !t.completed)
                  .map(task => (
                    <div key={task.id} className="p-5 rounded-[2rem] bg-white dark:bg-neutral-900 border border-slate-100 dark:border-neutral-800 flex items-center gap-4 group transition-all active:scale-[0.98]">
                      <button onClick={() => toggleTask(task.id)} className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${task.completed ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-slate-200 dark:border-neutral-700'}`}>
                        {task.completed && <ICONS.Check className="w-4 h-4" />}
                      </button>
                      <div className="flex-1 min-w-0">
                        <h3 className={`font-bold truncate ${task.completed ? 'line-through opacity-40' : ''}`}>{task.title}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-md ${COLORS.category[task.category]}`}>{task.category}</span>
                          {task.reminderAt && !task.completed && <span className="text-[8px] font-black text-indigo-500 uppercase flex items-center gap-1"><ICONS.Bell className="w-2.5 h-2.5" /> Notification Active</span>}
                        </div>
                      </div>
                      <button onClick={() => deleteTask(task.id)} className="opacity-0 group-hover:opacity-100 p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-xl transition-all"><ICONS.Delete className="w-4 h-4" /></button>
                    </div>
                  ))}
              </div>
            )}
          </div>
        ) : activeTab === 'stats' ? (
          <StatsDashboard tasks={tasks} stats={{ streak: 1, productivityScore: 0 }} />
        ) : (
          <div className="space-y-6 pb-10">
            {/* Identity */}
            <div className="bg-white dark:bg-neutral-900 rounded-[2.5rem] p-6 border border-slate-100 dark:border-neutral-800 space-y-4">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Personalization</label>
              <input 
                type="text" 
                value={prefs.userName}
                onChange={(e) => setPrefs(p => ({ ...p, userName: e.target.value }))}
                className="w-full bg-slate-50 dark:bg-neutral-800 border-none rounded-2xl px-5 py-3 font-bold focus:ring-2 ring-indigo-500" 
                placeholder="Your Name"
              />
              <div className="grid grid-cols-3 gap-2 mt-2">
                {(['system', 'light', 'dark'] as Theme[]).map(t => (
                  <button 
                    key={t}
                    onClick={() => setTheme(t)}
                    className={`py-2 rounded-xl text-[10px] font-black uppercase tracking-wider border-2 transition-all ${theme === t ? 'bg-indigo-600 border-indigo-600 text-white shadow-md' : 'border-slate-100 dark:border-neutral-800 text-slate-400'}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Notification Control */}
            <div className="bg-white dark:bg-neutral-900 rounded-[2.5rem] p-6 border border-slate-100 dark:border-neutral-800 space-y-6">
               <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">System Preferences</label>
               
               <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-indigo-50 dark:bg-indigo-950/30 rounded-2xl text-indigo-600"><ICONS.Bell className="w-5 h-5" /></div>
                    <div>
                      <span className="font-bold block">Push Notifications</span>
                      <span className="text-[10px] text-slate-400">Task reminders & alerts</span>
                    </div>
                  </div>
                  <button onClick={() => setPrefs(p => ({ ...p, notificationsEnabled: !p.notificationsEnabled }))} className={`w-12 h-6 rounded-full relative transition-colors ${prefs.notificationsEnabled ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-neutral-700'}`}>
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${prefs.notificationsEnabled ? 'right-1' : 'left-1'}`} />
                  </button>
               </div>

               <button 
                  onClick={testNotification}
                  className="w-full py-4 bg-slate-50 dark:bg-neutral-800 rounded-2xl text-xs font-black text-indigo-600 uppercase tracking-widest flex items-center justify-center gap-2 active:scale-95 transition-all"
                >
                  <ICONS.Bell className="w-4 h-4" />
                  Test Notification System
                </button>
            </div>

            {/* Danger Zone */}
            <div className="pt-4">
              <button onClick={() => { if(confirm("সব ডাটা মুছে যাবে। আপনি কি নিশ্চিত?")) { localStorage.clear(); location.reload(); } }} className="w-full p-6 text-rose-500 font-bold bg-rose-50 dark:bg-rose-950/10 rounded-[2rem] border border-rose-100 dark:border-rose-900/30 flex items-center justify-center gap-2 active:bg-rose-100 transition-all">
                <ICONS.Delete className="w-5 h-5" />
                Factory Reset App
              </button>
              <p className="text-center text-[10px] text-slate-400 font-black uppercase mt-4 tracking-tighter">Smart To-Do v3.1.2 Build Stable</p>
            </div>
          </div>
        )}
      </main>

      {/* Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-xl mx-auto bg-white/90 dark:bg-neutral-900/90 backdrop-blur-xl border-t px-8 py-5 flex items-center justify-between z-40 rounded-t-[2.5rem] shadow-[0_-10px_30px_-15px_rgba(0,0,0,0.1)]">
        <button onClick={() => setActiveTab('active')} className={`p-2 transition-all ${activeTab === 'active' || activeTab === 'completed' ? 'text-indigo-600 scale-110' : 'text-slate-400 hover:text-slate-600'}`}><ICONS.Dashboard className="w-6 h-6" /></button>
        <button onClick={() => setActiveTab('stats')} className={`p-2 transition-all ${activeTab === 'stats' ? 'text-indigo-600 scale-110' : 'text-slate-400 hover:text-slate-600'}`}><ICONS.Stats className="w-6 h-6" /></button>
        <button onClick={() => setActiveTab('settings')} className={`p-2 transition-all ${activeTab === 'settings' ? 'text-indigo-600 scale-110' : 'text-slate-400 hover:text-slate-600'}`}><ICONS.Settings className="w-6 h-6" /></button>
      </nav>

      {/* Floating Action Button */}
      {(activeTab === 'active' || activeTab === 'completed') && (
        <button onClick={() => { triggerFeedback(); setShowModal(true); }} className="fixed bottom-28 right-6 w-14 h-14 rounded-2xl bg-indigo-600 text-white shadow-2xl flex items-center justify-center z-40 hover:scale-105 active:scale-95 transition-all">
          <ICONS.Add className="w-7 h-7" />
        </button>
      )}

      {showModal && <TaskForm onAdd={addTask} onClose={() => setShowModal(false)} />}
    </div>
  );
};

export default App;
