import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, Search, Bell, Plus, ChevronDown, MoreVertical, Clock, Users, CheckCircle, Circle, ArrowRight, Briefcase, Settings, LogOut, User, X } from 'lucide-react';
import Header from '../components/Header.jsx';
import axios from 'axios';
import { useAuth } from '../context/auth.context.jsx';
import { useToast } from '../context/toast.context.jsx';

const DashboardPage = () => {
  const { auth } = useAuth();
  const toast = useToast();
  const [organizations, setOrganization] = useState([]);
  const [recentBoards, setRecentBoards] = useState([]);
  const [myTasks, setMyTasks] = useState([]);
  const [showOrgModal, setShowOrgModal] = useState(false);
  const [showBoardModal, setShowBoardModal] = useState(false);
  const [orgName, setOrgName] = useState('');
  const [boardName, setBoardName] = useState('');
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [companySearch, setCompanySearch] = useState('');
  
  const [showCompanyDropdown, setShowCompanyDropdown] = useState(false);

  const recentActivity = [];

  const getStatusColor = (status) => {
    switch (status) {
      case 'To Do': return 'bg-slate-100 text-slate-700';
      case 'In Progress': return 'bg-blue-100 text-blue-700';
      case 'Done': return 'bg-green-100 text-green-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High': return 'text-red-600';
      case 'Medium': return 'text-yellow-600';
      case 'Low': return 'text-green-600';
      default: return 'text-gray-600';
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'owner': return 'bg-purple-100 text-purple-700';
      case 'manager': return 'bg-blue-100 text-blue-700';
      case 'member': return 'bg-gray-100 text-gray-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getOrganizations = async () => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/v1/company/getcompanies`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('accessToken')}`
        }
      });
      setOrganization(response.data.companies);
    } catch (error) {
      console.error('Error fetching organizations:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to load organizations. Please try again.';
      toast.error(errorMessage);
    }
  };

  const getRecentBoards = async () => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/v1/board/get-boards`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('accessToken')}`
        }
      });
      setRecentBoards(response.data.data);
    } catch (error) {
      console.error('Error fetching boards:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to load boards. Please try again.';
      toast.error(errorMessage);
    }
  };

  const getMyTasks = async () => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/v1/task/get-tasks`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('accessToken')}`
        }
      });
      setMyTasks(response.data.data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to load tasks. Please try again.';
      toast.error(errorMessage);
    }
  };

  const handleCreateOrganization = async (e) => {
    e.preventDefault();
    try {
      await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/api/v1/company/addcompany`,
        { companyName: orgName },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('accessToken')}`
          }
        }
      );
      setOrgName('');
      setShowOrgModal(false);
      toast.success('Organization created successfully!');
      getOrganizations();
    } catch (error) {
      console.error('Error creating organization:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to create organization. Please try again.';
      toast.error(errorMessage);
    }
  };

  const handleCreateBoard = async (e) => {
    e.preventDefault();
    try {
      console.log("selectedCompany", selectedCompany)
      await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/api/v1/board/create-board`,
        { 
          name: boardName,
          companyId: selectedCompany.companyId._id
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('accessToken')}`
          }
        }
      );
      setBoardName('');
      setSelectedCompany(null);
      setCompanySearch('');
      setShowBoardModal(false);
      toast.success('Board created successfully!');
      getRecentBoards();
    } catch (error) {
      console.error('Error creating board:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to create board. Please try again.';
      toast.error(errorMessage);
    }
  };

  const filteredCompanies = organizations.filter(org =>
    org.companyId.name.toLowerCase().includes(companySearch.toLowerCase())
  );

  useEffect(() => {
    getOrganizations();
    getRecentBoards();
    getMyTasks();
  }, [auth]);

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />

      {/* Organization Modal */}
      {showOrgModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">Create New Organization</h2>
              <button
                onClick={() => setShowOrgModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateOrganization}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Organization Name
                </label>
                <input
                  type="text"
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter organization name"
                  required
                />
              </div>
              <div className="flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={() => setShowOrgModal(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                >
                  Create Organization
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Board Modal */}
      {showBoardModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">Create New Board</h2>
              <button
                onClick={() => setShowBoardModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateBoard}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Board Name
                </label>
                <input
                  type="text"
                  value={boardName}
                  onChange={(e) => setBoardName(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter board name"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Organization
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={selectedCompany ? selectedCompany.companyId.name : companySearch}
                    onChange={(e) => {
                      setCompanySearch(e.target.value);
                      setSelectedCompany(null);
                      setShowCompanyDropdown(true);
                    }}
                    onFocus={() => setShowCompanyDropdown(true)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Search for organization"
                    required
                  />
                  {showCompanyDropdown && filteredCompanies.length > 0 && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-auto">
                      {filteredCompanies.map((org) => (
                        <div
                          key={org._id}
                          onClick={() => {
                            setSelectedCompany(org);
                            setCompanySearch(org.companyId.name);
                            setShowCompanyDropdown(false);
                          }}
                          className="px-4 py-2 hover:bg-gray-100 cursor-pointer flex items-center gap-3"
                        >
                          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-semibold text-sm">
                            {org.companyId.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">{org.companyId.name}</div>
                            <div className="text-xs text-gray-500">{org.role}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div className="flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={() => setShowBoardModal(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                  disabled={!selectedCompany}
                >
                  Create Board
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Welcome back, {auth.name.split(' ')[0]}</h1>
          <p className="text-gray-600 mt-1">Here's what's happening today</p>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap gap-3 mb-8">
          <button 
            onClick={() => setShowBoardModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            Create Board
          </button>
          <button 
            onClick={() => setShowOrgModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-white hover:bg-gray-50 text-gray-900 rounded-lg font-medium border border-gray-300 transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Organization
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - 2/3 width */}
          <div className="lg:col-span-2 space-y-6">
            {/* My Organizations */}
            <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">My Organizations</h2>
                <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                  View All
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {organizations.length > 0 ? (
                  organizations.map(org => (
                    <Link to={`/company/${org.companyId._id}`} key={org.id}>
                    <div key={org.id} className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-semibold">
                            {org.companyId.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <h3 className="font-medium text-gray-900">{org.companyId.name.toUpperCase()}</h3>
                            <span className={`text-xs px-2 py-0.5 rounded-full ${getRoleColor(org.role)}`}>
                              {org.role}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          {org.members}
                        </span>
                        <span className="flex items-center gap-1">
                          <Briefcase className="w-4 h-4" />
                          {org.boards} boards
                        </span>
                      </div>
                    </div>
                    </Link>
                  ))
                ) : (
                  <div className="text-center text-gray-500">No organizations found yet</div>
                )}
              </div>
            </section>

            {/* Recent Boards */}
            <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Recent Boards</h2>
                <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                  View All
                </button>
              </div>
              <div className="space-y-3">
              {recentBoards?.length > 0 ? (
                recentBoards.map((board, index) => {
                  // 🔒 SAFETY GUARD
                  if (!board?.boardId?._id) return null;

                  return (
                    <Link
                      to={`/kanban/${board.boardId._id}`}
                      key={board.boardId._id || index}
                    >
                      <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:shadow-md transition-all cursor-pointer group">
                        
                        <div className="flex-1">
                          {/* Board name + role */}
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-medium text-gray-900 group-hover:text-blue-600">
                              {(board.boardId.name || "Untitled Board").toUpperCase()}
                            </h3>

                            {/* Role badge */}
                            {board.role && (
                              <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 capitalize">
                                {board.role}
                              </span>
                            )}
                          </div>

                          {/* Meta info */}
                          <div className="flex items-center gap-3 text-sm text-gray-600">
                            {board.companyId && (
                              <>
                                <span>Company: {board.companyId}</span>
                                <span>•</span>
                              </>
                            )}

                            {board.boardId.updatedAt && (
                              <span className="flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5" />
                                {new Date(board.boardId.updatedAt).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                        </div>

                        <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
                      </div>
                    </Link>
                  );
                })
              ) : (
                <div className="text-center text-gray-500">
                  No recent boards found yet
                </div>
              )}

              </div>
            </section>

            {/* My Tasks */}
            <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">My Tasks</h2>
                <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                  View All Tasks
                </button>
              </div>
              <div className="space-y-2">
                {myTasks.length > 0 ? (
                  myTasks.map(task => (
                    <div key={task.id} className="flex items-start gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                      <div className="mt-1">
                        {task.status === 'Done' ? (
                          <CheckCircle className="w-5 h-5 text-green-600" />
                        ) : (
                          <Circle className="w-5 h-5 text-gray-400" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className={`font-medium text-gray-900 ${task.status === 'Done' ? 'line-through text-gray-500' : ''}`}>
                          {task.title}
                        </h3>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          <span className="text-xs text-gray-600">{task.board}</span>
                          <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusColor(task.status)}`}>
                            {task.status}
                          </span>
                          <span className={`text-xs font-medium ${getPriorityColor(task.priority)}`}>
                            {task.priority}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center text-gray-500">No tasks found yet</div>
                )}
              </div>
            </section>
          </div>

          {/* Right Column - 1/3 width */}
          <div className="space-y-6">
            {/* Recent Activity */}
            <section className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h2>
              <div className="space-y-4">
                {recentActivity.length > 0 ? (
                  recentActivity.map(activity => (
                    <div key={activity.id} className="flex gap-3">
                      <div className="relative">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-xs font-semibold">
                          {activity.user === 'You' ? 'SK' : activity.user.split(' ').map(n => n[0]).join('')}
                        </div>
                        {activity.id !== recentActivity[recentActivity.length - 1].id && (
                          <div className="absolute left-1/2 top-8 w-px h-4 bg-gray-200 -translate-x-1/2"></div>
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-gray-900">
                          <span className="font-medium">{activity.user}</span>
                          {activity.type === 'assigned' && ' assigned you to '}
                          {activity.type === 'status' && ' changed status to '}
                          {activity.type === 'comment' && ' commented on '}
                          {activity.type === 'completed' && ' completed '}
                          <span className="font-medium">{activity.task}</span>
                          {activity.status && (
                            <span className={`ml-1 text-xs px-2 py-0.5 rounded-full ${getStatusColor(activity.status)}`}>
                              {activity.status}
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center text-gray-500">No recent activity</div>
                )}
              </div>
            </section>

            {/* Quick Stats */}
            <section className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl shadow-sm p-6 text-white">
              <h2 className="text-lg font-semibold mb-4">Your Progress</h2>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span>Tasks Completed</span>
                    <span className="font-semibold">1 of 5</span>
                  </div>
                  <div className="w-full bg-white/20 rounded-full h-2">
                    <div className="bg-white rounded-full h-2" style={{ width: '20%' }}></div>
                  </div>
                </div>
                <div className="pt-4 border-t border-white/20">
                  <p className="text-sm opacity-90">Keep up the great work! You're making steady progress on your tasks.</p>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;