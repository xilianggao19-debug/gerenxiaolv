
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Plus, 
  Trash2, 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  Sparkles, 
  Clock, 
  Users, 
  CheckCircle2,
  X,
  LayoutGrid,
  Settings,
  Bell,
  GripVertical,
  LogOut,
  User as UserIcon,
  ShieldCheck,
  UserCog,
  Key,
  Save,
  Lock,
  Pencil,
  Notebook
} from 'lucide-react';
import { Project, DayData, TodoItem, User } from './types';
import { generateSmartSummary } from './services/geminiService';
import { db } from './db';

// --- Reusable Checklist Component ---
interface ChecklistProps {
  category: 'todos' | 'workTasks' | 'meetings';
  title: string;
  items: TodoItem[];
  onToggle: (id: string) => void;
  onAdd: (text: string) => void;
  onRemove: (id: string) => void;
  onDropItem: (itemId: string, sourceCategory: string, targetCategory: string) => void;
  placeholder: string;
  headerBg: string;
  bodyBg: string;
}

const ChecklistModule: React.FC<ChecklistProps> = ({ 
  category, title, items, onToggle, onAdd, onRemove, onDropItem, placeholder, headerBg, bodyBg 
}) => {
  const [inputValue, setInputValue] = useState('');

  const handleAdd = () => {
    if (inputValue.trim()) {
      onAdd(inputValue.trim());
      setInputValue('');
    }
  };

  const activeItems = items.filter(i => !i.completed);

  return (
    <div 
      className={`flex flex-col h-full overflow-hidden border-r border-slate-200/60 last:border-r-0 ${bodyBg}`}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        const itemId = e.dataTransfer.getData('itemId');
        const sourceCategory = e.dataTransfer.getData('sourceCategory');
        if (sourceCategory && sourceCategory !== category) {
          onDropItem(itemId, sourceCategory, category);
        }
      }}
    >
      <div className={`p-4 text-center text-sm font-bold tracking-wider text-slate-800 ${headerBg} border-b border-slate-200/60 uppercase`}>
        {title}
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-2.5 custom-scrollbar">
        {activeItems.map(item => (
          <div 
            key={item.id} 
            draggable 
            onDragStart={(e) => {
              e.dataTransfer.setData('itemId', item.id);
              e.dataTransfer.setData('sourceCategory', category);
            }}
            className="flex items-start gap-3 p-2.5 bg-white rounded-xl shadow-sm border border-slate-100 group transition-all hover:border-indigo-300 cursor-grab active:cursor-grabbing"
          >
            <div className="mt-1 text-slate-300 group-hover:text-indigo-400">
              <GripVertical size={14} />
            </div>
            <input 
              type="checkbox" 
              checked={item.completed} 
              onChange={() => onToggle(item.id)} 
              className="mt-1 w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer shrink-0" 
            />
            <span className="text-sm text-slate-700 flex-1 leading-relaxed select-none">{item.text}</span>
            <button onClick={() => onRemove(item.id)} className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-400 transition-opacity">
              <X size={16} />
            </button>
          </div>
        ))}
        {activeItems.length === 0 && <div className="text-sm text-slate-300 text-center py-10 italic">暂无事项</div>}
      </div>
      <div className="p-4 border-t border-slate-100 bg-white/40">
        <div className="relative">
          <input 
            type="text" 
            placeholder={placeholder} 
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            className="w-full text-sm p-2.5 pr-10 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all bg-white/80"
            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          />
          <button onClick={handleAdd} className="absolute right-3 top-2.5 text-slate-400 hover:text-indigo-600">
            <Plus size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

// --- Login Module Component ---
const LoginScreen: React.FC<{ onLogin: (user: User) => void }> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async () => {
    const user = await db.users.where('username').equals(username).first();
    if (user && user.password === password) {
      onLogin(user);
    } else {
      setError('用户名或密码错误');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900 flex items-center justify-center p-4">
      <div className="bg-white rounded-[2.5rem] p-10 w-full max-w-md shadow-2xl">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-xl mb-6">
            <Lock size={32} />
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">工作台登录</h2>
          <p className="text-slate-400 text-sm mt-2">请输入您的凭据以继续</p>
        </div>
        
        <div className="space-y-4">
          <input 
            type="text" 
            value={username} 
            onChange={(e) => { setUsername(e.target.value); setError(''); }}
            placeholder="用户名" 
            className="w-full p-4 rounded-2xl bg-slate-50 border border-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-lg"
          />
          <input 
            type="password" 
            value={password} 
            onChange={(e) => { setPassword(e.target.value); setError(''); }}
            placeholder="密码" 
            className="w-full p-4 rounded-2xl bg-slate-50 border border-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-lg"
          />
          {error && <p className="text-red-500 text-xs font-bold text-center">{error}</p>}
        </div>

        <button 
          onClick={handleLogin}
          className="w-full mt-8 py-4 bg-indigo-600 text-white rounded-2xl font-bold text-lg hover:bg-indigo-700 transition-all active:scale-[0.98]"
        >
          登录
        </button>
      </div>
    </div>
  );
};

// --- Account Management Modal (Restored) ---
const AccountManagement: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const loadUsers = async () => {
    const list = await db.users.toArray();
    setUsers(list);
  };

  useEffect(() => { if (isOpen) loadUsers(); }, [isOpen]);

  const handleAddUser = async () => {
    if (!newUsername || !newPassword) return;
    await db.users.add({ username: newUsername, password: newPassword, isAdmin: false });
    setNewUsername('');
    setNewPassword('');
    loadUsers();
  };

  const handleDeleteUser = async (id: number) => {
    const user = await db.users.get(id);
    if (user?.isAdmin) {
      alert("不能删除管理员账号");
      return;
    }
    if (confirm("确定删除此账号？")) {
      await db.users.delete(id);
      loadUsers();
    }
  };

  const handleUpdatePassword = async (id: number) => {
    const newPass = prompt("输入新密码:");
    if (newPass) {
      await db.users.update(id, { password: newPass });
      loadUsers();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-6">
      <div className="bg-white rounded-[2rem] w-full max-w-2xl shadow-2xl flex flex-col max-h-[80vh] overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <UserCog className="text-indigo-600" size={24} />
            <h2 className="text-xl font-black text-slate-900">账号管理</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full text-slate-400 transition-all"><X size={20}/></button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">新增账号</h3>
            <div className="flex gap-3">
              <input 
                type="text" 
                placeholder="用户名" 
                className="flex-1 p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-sm"
                value={newUsername} onChange={e => setNewUsername(e.target.value)}
              />
              <input 
                type="password" 
                placeholder="密码" 
                className="flex-1 p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-sm"
                value={newPassword} onChange={e => setNewPassword(e.target.value)}
              />
              <button onClick={handleAddUser} className="bg-indigo-600 text-white px-6 rounded-xl font-bold text-sm hover:bg-indigo-700 transition-all shadow-md shadow-indigo-100">添加</button>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">现有账号</h3>
            {users.map(u => (
              <div key={u.id} className="flex items-center justify-between p-4 bg-white border border-slate-100 rounded-2xl shadow-sm">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${u.isAdmin ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-500'}`}>
                    <UserIcon size={18} />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 text-sm flex items-center gap-2">
                      {u.username}
                      {u.isAdmin && <span className="text-[8px] bg-indigo-600 text-white px-1.5 py-0.5 rounded-full uppercase tracking-tighter">Admin</span>}
                    </p>
                    <p className="text-[10px] text-slate-400 font-mono">Password: ••••••••</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => u.id && handleUpdatePassword(u.id)} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all" title="修改密码"><Key size={16}/></button>
                  {!u.isAdmin && <button onClick={() => u.id && handleDeleteUser(u.id)} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all" title="删除账号"><Trash2 size={16}/></button>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Main App ---
const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // Use local time for initial date to avoid timezone issues
  const [currentDate, setCurrentDate] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  });

  const [projects, setProjects] = useState<Project[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string>('');
  const [allData, setAllData] = useState<Record<string, DayData>>({});
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState(false);
  
  // State for inline project editing
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [editProjectName, setEditProjectName] = useState('');
  const editInputRef = useRef<HTMLInputElement>(null);

  // State for inline project adding
  const [isAddingProject, setIsAddingProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const newProjectInputRef = useRef<HTMLInputElement>(null);

  // Load user
  useEffect(() => {
    const saved = localStorage.getItem('zen_user_data');
    if (saved) {
      try { setCurrentUser(JSON.parse(saved)); } catch (e) { localStorage.removeItem('zen_user_data'); }
    }
  }, []);

  // Sync Database
  useEffect(() => {
    const initData = async () => {
      const savedProjects = await db.projects.toArray();
      if (savedProjects.length > 0) {
        setProjects(savedProjects);
        setActiveProjectId(savedProjects[0].id);
      } else {
        const defaultProjects = [{ id: '1', name: '商城业务' }, { id: '2', name: '悦见业务' }];
        await db.projects.bulkAdd(defaultProjects);
        setProjects(defaultProjects);
        setActiveProjectId('1');
      }

      const savedDayData = await db.dayData.toArray();
      const dataMap: Record<string, DayData> = {};
      savedDayData.forEach(item => { dataMap[item.key] = item.data; });
      setAllData(dataMap);
    };

    if (currentUser) initData();
  }, [currentUser]);

  // Focus input when editing starts
  useEffect(() => {
    if (editingProjectId && editInputRef.current) {
      editInputRef.current.focus();
    }
  }, [editingProjectId]);

  // Focus input when adding starts
  useEffect(() => {
    if (isAddingProject && newProjectInputRef.current) {
      newProjectInputRef.current.focus();
    }
  }, [isAddingProject]);

  const saveDayToDB = async (key: string, data: DayData) => {
    await db.dayData.put({ key, data });
  };

  const currentDayKey = `${activeProjectId}_${currentDate}`;
  const currentDayData: DayData = allData[currentDayKey] || {
    id: currentDate,
    todos: [],
    workTasks: [],
    meetings: [],
    workSummary: '',
    meetingRecords: '',
    remarks: ''
  };

  const updateDayData = (newData: Partial<DayData>) => {
    const updated = { ...currentDayData, ...newData };
    setAllData(prev => {
      const next = { ...prev, [currentDayKey]: updated };
      saveDayToDB(currentDayKey, updated);
      return next;
    });
  };

  const handleAddItem = (field: 'todos' | 'workTasks' | 'meetings', text: string) => {
    const newItem: TodoItem = { id: Date.now().toString(), text, completed: false };
    updateDayData({ [field]: [...currentDayData[field], newItem] });
  };

  const handleToggleItem = (field: 'todos' | 'workTasks' | 'meetings', id: string) => {
    const newList = currentDayData[field].map(item => 
      item.id === id ? { ...item, completed: !item.completed } : item
    );
    updateDayData({ [field]: newList });
  };

  const handleRemoveItem = (field: 'todos' | 'workTasks' | 'meetings', id: string) => {
    updateDayData({ [field]: currentDayData[field].filter(i => i.id !== id) });
  };

  const handleDropItem = (itemId: string, sourceCategory: string, targetCategory: string) => {
    const srcField = sourceCategory as 'todos' | 'workTasks' | 'meetings';
    const tgtField = targetCategory as 'todos' | 'workTasks' | 'meetings';
    const itemToMove = currentDayData[srcField].find(i => i.id === itemId);
    if (!itemToMove) return;
    updateDayData({
      [srcField]: currentDayData[srcField].filter(i => i.id !== itemId),
      [tgtField]: [...currentDayData[tgtField], itemToMove]
    });
  };

  // --- Project Management Logic ---
  const handleStartAddProject = () => {
    setIsAddingProject(true);
    setNewProjectName('');
  };

  const handleSaveNewProject = async () => {
    if (!newProjectName.trim()) {
        setIsAddingProject(false);
        return;
    }
    const newProj = { id: Date.now().toString(), name: newProjectName.trim() };
    await db.projects.add(newProj);
    setProjects(prev => [...prev, newProj]);
    setActiveProjectId(newProj.id);
    setIsAddingProject(false);
    setNewProjectName('');
  };

  const startEditingProject = (id: string, name: string) => {
    setEditingProjectId(id);
    setEditProjectName(name);
  };

  const saveProjectName = async () => {
    if (editingProjectId && editProjectName.trim()) {
      await db.projects.update(editingProjectId, { name: editProjectName.trim() });
      setProjects(prev => prev.map(p => p.id === editingProjectId ? { ...p, name: editProjectName.trim() } : p));
    }
    setEditingProjectId(null);
  };

  const handleDeleteProject = async (id: string) => {
    if (window.confirm('确定删除此项目及所有关联记录？')) {
      await db.projects.delete(id);
      const remaining = projects.filter(p => p.id !== id);
      setProjects(remaining);
      if (activeProjectId === id) setActiveProjectId(remaining.length > 0 ? remaining[0].id : '');
    }
  };

  const handleAiSummary = async () => {
    setIsAiLoading(true);
    const summary = await generateSmartSummary(currentDayData);
    updateDayData({ workSummary: summary });
    setIsAiLoading(false);
  };

  const allCompletedItems = useMemo(() => [
    ...currentDayData.todos.filter(i => i.completed).map(i => ({ ...i, type: '待办' })),
    ...currentDayData.workTasks.filter(i => i.completed).map(i => ({ ...i, type: '工作' })),
    ...currentDayData.meetings.filter(i => i.completed).map(i => ({ ...i, type: '会议' }))
  ], [currentDayData]);

  const calendarDays = useMemo(() => {
    const now = new Date(currentDate);
    // Ensure we are working with the date part only to avoid timezone shifts during calculation
    const year = now.getFullYear();
    const month = now.getMonth();
    
    const startOfMonth = new Date(year, month, 1);
    const days = [];
    const firstDayOfWeek = startOfMonth.getDay(); // 0 (Sun) to 6 (Sat)
    
    // Add days from previous month
    for (let i = 0; i < firstDayOfWeek; i++) {
      const d = new Date(year, month, 1);
      d.setDate(d.getDate() - (firstDayOfWeek - i));
      days.push({ date: d, isCurrentMonth: false });
    }
    
    // Add days of current month
    const endOfMonth = new Date(year, month + 1, 0);
    for (let i = 1; i <= endOfMonth.getDate(); i++) {
      days.push({ date: new Date(year, month, i), isCurrentMonth: true });
    }
    
    // Fill remaining slots
    while (days.length % 7 !== 0) {
      const lastDay = days[days.length - 1].date;
      const d = new Date(lastDay); 
      d.setDate(d.getDate() + 1);
      days.push({ date: d, isCurrentMonth: false });
    }
    return days;
  }, [currentDate]);

  const formatDateString = (date: Date) => {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  };

  if (!currentUser) return <LoginScreen onLogin={(user) => { setCurrentUser(user); localStorage.setItem('zen_user_data', JSON.stringify(user)); }} />;

  return (
    <div className="flex h-screen w-full bg-[#f8fafc] text-slate-800 overflow-hidden selection:bg-indigo-100">
      
      {/* Sidebar - Enhanced Hit Areas and Fixes */}
      <aside className="w-40 md:w-48 bg-white border-r border-slate-200 flex flex-col shadow-sm shrink-0">
        <div className="py-8 flex items-center justify-center">
          <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-indigo-100">
            <Notebook size={28} />
          </div>
        </div>
        
        <div className="flex-1 w-full px-3 space-y-1.5 overflow-y-auto custom-scrollbar">
          <div className="px-2 mb-2">
             <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">项目中心</span>
          </div>
          
          {projects.map(p => {
            const isActive = activeProjectId === p.id;
            const isEditing = editingProjectId === p.id;

            return (
              <div key={p.id} className="relative group">
                <div 
                  className={`w-full flex items-center gap-2.5 p-3 rounded-2xl transition-all cursor-pointer ${
                    isActive ? 'bg-indigo-600 text-white shadow-md' : 'hover:bg-slate-50 text-slate-500'
                  }`}
                  onClick={() => !isEditing && setActiveProjectId(p.id)}
                >
                  <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${isActive ? 'bg-white' : 'bg-slate-300 group-hover:bg-slate-400'}`}></div>
                  
                  {isEditing ? (
                    <input
                      ref={editInputRef}
                      value={editProjectName}
                      onChange={(e) => setEditProjectName(e.target.value)}
                      onBlur={saveProjectName}
                      onKeyDown={(e) => e.key === 'Enter' && saveProjectName()}
                      className="flex-1 min-w-0 bg-white text-slate-900 text-xs py-1 px-2 rounded border border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                      onClick={(e) => e.stopPropagation()} 
                    />
                  ) : (
                    <span 
                      className="text-xs font-bold truncate flex-1 text-left select-none"
                      onDoubleClick={(e) => {
                        e.stopPropagation();
                        startEditingProject(p.id, p.name);
                      }}
                    >
                      {p.name}
                    </span>
                  )}
                </div>
                
                {/* Floating Actions */}
                {!isEditing && (
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                    <button 
                      type="button"
                      onClick={(e) => { e.stopPropagation(); startEditingProject(p.id, p.name); }}
                      className={`p-1.5 rounded-lg transition-colors ${isActive ? 'bg-white/20 hover:bg-white/40 text-white' : 'bg-white shadow-sm border border-slate-100 hover:bg-slate-50 text-slate-400'}`}
                      title="重命名"
                    >
                      <Pencil size={12} />
                    </button>
                    <button 
                      type="button"
                      onClick={(e) => { e.stopPropagation(); handleDeleteProject(p.id); }}
                      className={`p-1.5 rounded-lg transition-colors ${isActive ? 'bg-white/20 hover:bg-white/40 text-white' : 'bg-white shadow-sm border border-slate-100 hover:bg-slate-50 text-slate-400'}`}
                      title="删除"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
          
          {isAddingProject && (
            <div className="relative group animate-in fade-in slide-in-from-top-1 duration-200">
               <div className="w-full flex items-center gap-2.5 p-3 rounded-2xl bg-indigo-50 border border-indigo-200 shadow-sm">
                  <div className="w-1.5 h-1.5 rounded-full shrink-0 bg-indigo-400"></div>
                  <input
                      ref={newProjectInputRef}
                      value={newProjectName}
                      onChange={(e) => setNewProjectName(e.target.value)}
                      onBlur={handleSaveNewProject}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSaveNewProject();
                        if (e.key === 'Escape') {
                            setIsAddingProject(false);
                            setNewProjectName('');
                        }
                      }}
                      className="flex-1 min-w-0 bg-transparent text-slate-900 text-xs py-1 px-0 focus:outline-none placeholder:text-indigo-300"
                      placeholder="输入项目名称..."
                  />
               </div>
            </div>
          )}

          <div className="pt-4 px-1">
            <button 
              type="button"
              onClick={(e) => { e.preventDefault(); handleStartAddProject(); }}
              className="w-full flex items-center gap-2.5 p-3 rounded-2xl border-2 border-dashed border-slate-100 text-slate-400 hover:border-indigo-300 hover:text-indigo-600 hover:bg-indigo-50/50 transition-all group"
            >
              <div className="w-5 h-5 rounded-lg bg-slate-50 flex items-center justify-center group-hover:bg-indigo-100 transition-colors">
                <Plus size={14} />
              </div>
              <span className="text-xs font-bold">新建项目</span>
            </button>
          </div>
        </div>

        <div className="p-4 border-t border-slate-50 flex flex-col gap-4 text-slate-300 items-center">
          {currentUser.isAdmin && (
            <button onClick={() => setIsAdminPanelOpen(true)} className="hover:text-indigo-600 group flex flex-col items-center gap-1 transition-colors">
              <UserCog size={20}/>
              <span className="text-[8px] font-bold group-hover:text-indigo-600 uppercase">Admin</span>
            </button>
          )}
          <div className="flex flex-col items-center gap-1 group cursor-pointer" onClick={() => { setCurrentUser(null); localStorage.removeItem('zen_user_data'); }}>
             <LogOut size={18} className="group-hover:text-red-500 transition-colors" />
             <span className="text-[8px] font-bold group-hover:text-red-500 uppercase">退出</span>
          </div>
          <button className="hover:text-indigo-600 transition-colors"><Settings size={18}/></button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-slate-200 flex items-center px-8 h-24 gap-12">
          <div className="flex flex-col min-w-[160px]">
            <span className="text-xl font-black text-slate-900 tracking-tight mb-1">{currentDate}</span>
            <div className="flex items-center bg-slate-100 rounded-full p-1 gap-1 w-fit">
              <button onClick={() => {
                const d = new Date(currentDate); 
                d.setDate(d.getDate() - 1);
                setCurrentDate(formatDateString(d));
              }} className="p-1.5 hover:bg-white hover:shadow-sm rounded-full transition-all"><ChevronLeft size={16}/></button>
              
              <button onClick={() => {
                const now = new Date();
                setCurrentDate(formatDateString(now));
              }} className="px-3 text-[10px] font-bold text-slate-500 hover:text-indigo-600 uppercase">Today</button>
              
              <button onClick={() => {
                const d = new Date(currentDate); 
                d.setDate(d.getDate() + 1);
                setCurrentDate(formatDateString(d));
              }} className="p-1.5 hover:bg-white hover:shadow-sm rounded-full transition-all"><ChevronRight size={16}/></button>
            </div>
          </div>

          <div className="flex-1 bg-slate-50/50 rounded-2xl border border-slate-100 p-2 flex items-center gap-6 overflow-hidden max-w-2xl">
            <div className="flex-1 overflow-hidden">
                <div className="flex flex-col px-3 mb-1">
                  <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest leading-none">
                    {new Intl.DateTimeFormat('zh-CN', { month: 'long', year: 'numeric' }).format(new Date(currentDate))}
                  </span>
                </div>
                <div className="grid grid-cols-7 gap-1 px-1">
                  {['日','一','二','三','四','五','六'].map(w => (
                    <div key={w} className="text-[8px] text-center font-black text-slate-300 uppercase pb-0.5">{w}</div>
                  ))}
                  {calendarDays.slice(0, 14).map((d, i) => {
                    const dateStr = formatDateString(d.date);
                    const isSelected = dateStr === currentDate;
                    
                    const today = new Date();
                    const isToday = dateStr === formatDateString(today);

                    return (
                      <button key={i} onClick={() => setCurrentDate(dateStr)}
                        className={`h-5 w-full rounded flex items-center justify-center transition-all ${
                          !d.isCurrentMonth ? 'opacity-20' : 
                          isSelected ? 'bg-indigo-600 text-white font-bold' :
                          isToday ? 'bg-indigo-100 text-indigo-600 font-bold' : 'hover:bg-slate-200 text-slate-500'
                        }`}
                      >
                        <span className="text-[9px]">{d.date.getDate()}</span>
                      </button>
                    );
                  })}
                </div>
            </div>
          </div>

          <button onClick={handleAiSummary} disabled={isAiLoading}
            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-2xl text-sm font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 disabled:opacity-50"
          >
            {isAiLoading ? <Clock className="animate-spin" size={16} /> : <Sparkles size={16} />}
            AI 智能总结
          </button>
        </header>

        <div className="flex-1 p-8 overflow-hidden flex flex-col bg-slate-50/30">
          <div 
            className="flex-1 grid grid-rows-[minmax(0,1fr)_auto_minmax(0,1fr)] bg-white rounded-[2rem] border border-slate-200 shadow-xl shadow-slate-200/40 overflow-hidden"
            style={{ gridTemplateColumns: '1fr 1.3fr 1fr 1fr' }}
          >
            
            <ChecklistModule category="todos" title="待办清单" 
              items={currentDayData.todos}
              onToggle={(id) => handleToggleItem('todos', id)}
              onAdd={(text) => handleAddItem('todos', text)}
              onRemove={(id) => handleRemoveItem('todos', id)}
              onDropItem={handleDropItem}
              placeholder="新增待办..."
              headerBg="bg-indigo-100/40"
              bodyBg="bg-indigo-50/5"
            />
            <ChecklistModule category="workTasks" title="日常工作" 
              items={currentDayData.workTasks}
              onToggle={(id) => handleToggleItem('workTasks', id)}
              onAdd={(text) => handleAddItem('workTasks', text)}
              onRemove={(id) => handleRemoveItem('workTasks', id)}
              onDropItem={handleDropItem}
              placeholder="记录具体工作..."
              headerBg="bg-emerald-100/40"
              bodyBg="bg-emerald-50/5"
            />
            <ChecklistModule category="meetings" title="会议活动" 
              items={currentDayData.meetings}
              onToggle={(id) => handleToggleItem('meetings', id)}
              onAdd={(text) => handleAddItem('meetings', text)}
              onRemove={(id) => handleRemoveItem('meetings', id)}
              onDropItem={handleDropItem}
              placeholder="新增会议安排..."
              headerBg="bg-amber-100/40"
              bodyBg="bg-amber-50/5"
            />
            <div className="flex flex-col bg-slate-50/50 row-span-3">
              <div className="p-4 text-center text-sm font-bold tracking-wider text-slate-800 bg-slate-100/60 border-b border-slate-200 uppercase">备忘随笔</div>
              <textarea className="flex-1 p-6 text-sm bg-transparent resize-none focus:outline-none leading-relaxed placeholder:text-slate-300 font-medium"
                placeholder="在此记录灵感、记录、随笔..." value={currentDayData.remarks}
                onChange={(e) => updateDayData({ remarks: e.target.value })}
              />
            </div>

            <div className="bg-indigo-100/40 border-y border-slate-200/60 p-4 text-center text-sm font-bold text-slate-800 uppercase tracking-wider border-r border-slate-200/60">已完成项目</div>
            <div className="bg-emerald-100/40 border-y border-emerald-100 p-4 text-center text-sm font-bold text-emerald-800 uppercase tracking-wider border-r border-slate-200/60">今日成效回顾</div>
            <div className="bg-amber-100/40 border-y border-amber-100 p-4 text-center text-sm font-bold text-amber-800 uppercase tracking-wider border-r border-slate-200/60">重要会议决议</div>

            <div className="flex flex-col border-r border-slate-200/60 p-4 bg-indigo-50/5 overflow-hidden">
              <div className="flex-1 overflow-y-auto space-y-2 custom-scrollbar pr-1">
                {allCompletedItems.map(item => (
                  <div key={item.id} className="flex items-center gap-2 p-2 bg-white rounded-lg text-xs border border-slate-100 shadow-sm">
                    <CheckCircle2 size={12} className="text-emerald-500 shrink-0" />
                    <span className="text-slate-500 line-through truncate flex-1">{item.text}</span>
                    <span className="text-[8px] bg-slate-50 text-slate-400 px-1.5 py-0.5 rounded font-bold">{item.type}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col border-r border-slate-200/60 bg-emerald-50/5">
              <textarea className="flex-1 p-6 text-sm bg-transparent resize-none focus:outline-none leading-relaxed placeholder:text-emerald-300"
                placeholder="总结今日工作输出与成效..." value={currentDayData.workSummary}
                onChange={(e) => updateDayData({ workSummary: e.target.value })}
              />
            </div>

            <div className="flex flex-col border-r border-slate-200/60 bg-amber-50/5">
              <textarea className="flex-1 p-6 text-sm bg-transparent resize-none focus:outline-none leading-relaxed placeholder:text-amber-300"
                placeholder="在此记录会议核心结论与遗留问题..." value={currentDayData.meetingRecords}
                onChange={(e) => updateDayData({ meetingRecords: e.target.value })}
              />
            </div>

          </div>
        </div>

        <footer className="px-8 h-12 flex items-center justify-between border-t border-slate-100 bg-white text-[10px] text-slate-400">
           <div className="flex items-center gap-6 font-bold uppercase">
              <span className="flex items-center gap-2 font-black text-indigo-500">{currentUser.username}</span>
              <span className="flex items-center gap-2"><Clock size={12}/> DB Synced</span>
           </div>
           <div className="font-black tracking-[0.2em] uppercase opacity-20 text-slate-900">ZenGrid Productivity Suite v7.0</div>
        </footer>
      </main>

      <AccountManagement isOpen={isAdminPanelOpen} onClose={() => setIsAdminPanelOpen(false)} />
    </div>
  );
};

export default App;
