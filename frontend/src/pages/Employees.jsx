import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  RefreshCw, 
  UserPlus, 
  X,
  Mail,
  Phone,
  Briefcase,
  Calendar,
  Layers,
  Heart
} from 'lucide-react';
import api from '../services/api';

const Employees = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add' or 'edit'
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    department: '',
    role: '',
    age: '',
    joining_date: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    setLoading(true);
    setErrorMessage('');
    try {
      const data = await api.employees.getAll();
      setEmployees(data);
    } catch (err) {
      console.error('Error fetching employees:', err);
      setErrorMessage('Failed to load employee list.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const openAddModal = () => {
    setModalMode('add');
    setFormData({
      name: '',
      email: '',
      phone: '',
      department: '',
      role: '',
      age: '',
      joining_date: new Date().toISOString().split('T')[0]
    });
    setErrorMessage('');
    setIsModalOpen(true);
  };

  const openEditModal = (emp) => {
    setModalMode('edit');
    setSelectedEmployeeId(emp.id);
    setFormData({
      name: emp.name || '',
      email: emp.email || '',
      phone: emp.phone || '',
      department: emp.department || '',
      role: emp.role || '',
      age: emp.age || '',
      joining_date: emp.joining_date ? emp.joining_date.split('T')[0] : new Date().toISOString().split('T')[0]
    });
    setErrorMessage('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    
    // Validations
    if (!formData.name.trim() || !formData.email.trim() || !formData.joining_date) {
      setErrorMessage('Name, Email, and Joining Date are required.');
      return;
    }

    try {
      if (modalMode === 'add') {
        await api.employees.create(formData);
      } else {
        await api.employees.update(selectedEmployeeId, formData);
      }
      setIsModalOpen(false);
      fetchEmployees();
    } catch (err) {
      console.error('Error saving employee:', err);
      setErrorMessage(err.response?.data?.error || 'Failed to save employee record.');
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete ${name}? This will delete all their historical attendance logs and call logs.`)) {
      try {
        await api.employees.delete(id);
        fetchEmployees();
      } catch (err) {
        console.error('Error deleting employee:', err);
        alert('Failed to delete employee.');
      }
    }
  };

  const filteredEmployees = employees.filter(emp => 
    emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (emp.department && emp.department.toLowerCase().includes(searchQuery.toLowerCase())) ||
    (emp.role && emp.role.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Filter and Actions Row */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        {/* Search Bar */}
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search by name, email, department, or role..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5 bg-slate-950/40 text-slate-100 rounded-xl border border-slate-900 focus:border-indigo-500/50 focus:outline-none text-xs transition-colors"
          />
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button 
            onClick={fetchEmployees}
            className="flex items-center justify-center p-2.5 rounded-xl border border-slate-800 hover:border-slate-700 bg-slate-950/40 text-slate-300 hover:text-white transition-colors"
            title="Reload Employee Roster"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
          
          <button
            onClick={openAddModal}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-lg shadow-indigo-600/10 hover:shadow-indigo-600/25 transition-all duration-200"
          >
            <UserPlus className="h-4 w-4" /> Add Employee
          </button>
        </div>
      </div>

      {/* Main Employee Table */}
      <div className="glass-panel p-6 rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-900 text-[10px] font-bold text-slate-400 uppercase tracking-wider bg-slate-950/30">
                <th className="py-3.5 px-4 rounded-l-xl">Name</th>
                <th className="py-3.5 px-4">Contact</th>
                <th className="py-3.5 px-4">Department & Role</th>
                <th className="py-3.5 px-4">Age</th>
                <th className="py-3.5 px-4">Joining Date</th>
                <th className="py-3.5 px-4 text-right rounded-r-xl">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900/50 text-xs text-slate-300">
              {loading ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <RefreshCw className="h-6 w-6 text-indigo-500 animate-spin" />
                      <span className="text-slate-400 text-xs">Loading employee directory...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredEmployees.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-slate-500 italic">
                    {searchQuery ? 'No employees matches your search filters.' : 'No employees in directory. Click "Add Employee" to create one.'}
                  </td>
                </tr>
              ) : (
                filteredEmployees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-slate-900/20 transition-colors">
                    <td className="py-4 px-4 font-bold text-white">
                      {emp.name}
                    </td>
                    <td className="py-4 px-4 space-y-1">
                      <div className="flex items-center gap-1.5 text-slate-300">
                        <Mail className="h-3.5 w-3.5 text-slate-500" />
                        <span>{emp.email}</span>
                      </div>
                      {emp.phone && (
                        <div className="flex items-center gap-1.5 text-slate-400">
                          <Phone className="h-3.5 w-3.5 text-slate-500" />
                          <span>{emp.phone}</span>
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-4">
                      <div className="font-semibold text-slate-200">{emp.department || 'N/A'}</div>
                      <div className="text-[10px] text-slate-500 mt-0.5">{emp.role || 'N/A'}</div>
                    </td>
                    <td className="py-4 px-4 text-slate-300 font-medium">
                      {emp.age ? `${emp.age} yrs` : 'N/A'}
                    </td>
                    <td className="py-4 px-4 font-medium text-slate-300">
                      {new Date(emp.joining_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="py-4 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEditModal(emp)}
                          className="p-2 hover:bg-indigo-600/10 text-slate-400 hover:text-indigo-400 rounded-lg transition-colors border border-transparent hover:border-indigo-500/10"
                          title="Edit Profile"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(emp.id, emp.name)}
                          className="p-2 hover:bg-rose-600/10 text-slate-400 hover:text-rose-400 rounded-lg transition-colors border border-transparent hover:border-rose-500/10"
                          title="Delete Employee"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* FORM MODAL: ADD / EDIT EMPLOYEE */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="w-full max-w-lg glass-panel bg-[#070B18] border-slate-900 rounded-2xl shadow-2xl flex flex-col relative animate-fade-in p-6">
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-900 mb-6">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-xl border border-indigo-500/20">
                  <UserPlus className="h-5 w-5" />
                </div>
                <h3 className="text-sm font-bold text-white">
                  {modalMode === 'add' ? 'Register New Employee' : 'Modify Employee Record'}
                </h3>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 hover:bg-slate-900 text-slate-400 hover:text-white rounded-lg transition-colors border border-transparent hover:border-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Error Message */}
            {errorMessage && (
              <div className="p-3 mb-4 bg-rose-500/10 border border-rose-500/25 text-rose-400 rounded-xl text-xs font-medium">
                {errorMessage}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Name */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Full Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="John Doe"
                    required
                    className="w-full px-3 py-2 bg-slate-950/50 border border-slate-900 focus:border-indigo-500/50 rounded-xl text-xs focus:outline-none text-white transition-colors"
                  />
                </div>

                {/* Email */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Corporate Email *</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="john.doe@company.com"
                    required
                    className="w-full px-3 py-2 bg-slate-950/50 border border-slate-900 focus:border-indigo-500/50 rounded-xl text-xs focus:outline-none text-white transition-colors"
                  />
                </div>

                {/* Phone */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="+1 555-0100"
                    className="w-full px-3 py-2 bg-slate-950/50 border border-slate-900 focus:border-indigo-500/50 rounded-xl text-xs focus:outline-none text-white transition-colors"
                  />
                </div>

                {/* Department */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Department</label>
                  <input
                    type="text"
                    name="department"
                    value={formData.department}
                    onChange={handleInputChange}
                    placeholder="Engineering"
                    className="w-full px-3 py-2 bg-slate-950/50 border border-slate-900 focus:border-indigo-500/50 rounded-xl text-xs focus:outline-none text-white transition-colors"
                  />
                </div>

                {/* Role */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Job Role</label>
                  <input
                    type="text"
                    name="role"
                    value={formData.role}
                    onChange={handleInputChange}
                    placeholder="Software Engineer"
                    className="w-full px-3 py-2 bg-slate-950/50 border border-slate-900 focus:border-indigo-500/50 rounded-xl text-xs focus:outline-none text-white transition-colors"
                  />
                </div>

                {/* Age */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Age</label>
                  <input
                    type="number"
                    name="age"
                    value={formData.age}
                    onChange={handleInputChange}
                    placeholder="30"
                    min="18"
                    max="100"
                    className="w-full px-3 py-2 bg-slate-950/50 border border-slate-900 focus:border-indigo-500/50 rounded-xl text-xs focus:outline-none text-white transition-colors"
                  />
                </div>

                {/* Joining Date */}
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Date of Joining *</label>
                  <input
                    type="date"
                    name="joining_date"
                    value={formData.joining_date}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 bg-slate-950/50 border border-slate-900 focus:border-indigo-500/50 rounded-xl text-xs focus:outline-none text-white transition-colors"
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-6 border-t border-slate-900 mt-6">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-950/40 hover:bg-slate-900 border border-slate-900 rounded-xl text-xs font-semibold text-slate-300 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-lg shadow-indigo-600/10 hover:shadow-indigo-600/25 transition-all duration-200"
                >
                  {modalMode === 'add' ? 'Add Employee' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Employees;
