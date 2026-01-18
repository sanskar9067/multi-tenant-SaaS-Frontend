import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Users, 
  Settings, 
  UserPlus, 
  Layout, 
  Calendar,
  ChevronRight,
  MoreVertical,
  Plus,
  Clock,
  CheckSquare,
  X,
  Crown,
  Shield,
  User,
  Bell,
  Search,
  ChevronDown,
  LogOut,
  Building2,
  Home
} from 'lucide-react';
import Header from '../components/Header';
import { use } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/auth.context';

export default function OrganizationDetailsPage() {
  // Simulated organization ID (in real app, this would come from URL params)
  const organizationId = useParams().companyId;
  const currentUserId = useAuth().auth?.user?._id; // This should come from auth context or localStorage
  const navigate = useNavigate();

  const [organization, setOrganization] = useState(null);
  const [boards, setBoards] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showCreateBoardModal, setShowCreateBoardModal] = useState(false);
  const [newBoardName, setNewBoardName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('member');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [currentUser, setCurrentUser] = useState({
    name: 'Sarah Johnson',
    email: 'sarah@acme.com',
    avatar: null
  });

  const API_BASE_URL = `${import.meta.env.VITE_BACKEND_URL}/api/v1`;

  // Get token from localStorage
  const getAuthToken = () => {
    return localStorage.getItem('accessToken');
  };

  // Axios instance with auth headers
  const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
      'Content-Type': 'application/json'
    }
  });

  // Add token to each request
  api.interceptors.request.use((config) => {
    const token = getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  // Fetch organization details
  const fetchOrganization = async () => {
    try {
      const response = await api.get(`/company/getcompany/${organizationId}`);
      
      if (response.data.success && response.data.payload) {
        const { company, boards, members, tasks } = response.data.payload;
        
        // Set organization data
        setOrganization({
          id: company._id,
          name: company.name,
          description: company.description || 'No description provided',
          logo: company.logo || null,
          createdAt: company.createdAt,
          currentUserRole: members.find(m => m.userId._id === currentUserId)?.role || 'member'
        });

        // Set boards data
        setBoards(boards.map(board => ({
          id: board._id,
          name: board.name,
          createdBy: board.createdBy?.name || 'Unknown',
          lastUpdated: board.updatedAt,
          taskCount: tasks.filter(t => t.boardId === board._id).length || 0
        })));

        // Set members data
        setMembers(members.map(member => ({
          id: member._id,
          userId: member.userId._id,
          name: member.userId.name,
          email: member.userId.email,
          role: member.role,
          avatar: member.userId.avatar || null,
          joinedAt: member.createdAt
        })));

        // Update current user info
        const currentMember = members.find(m => m.userId._id === currentUserId);
        if (currentMember) {
          setCurrentUser({
            name: currentMember.userId.name,
            email: currentMember.userId.email,
            avatar: currentMember.userId.avatar || null
          });
        }

      } else {
        throw new Error('No company data found');
      }
    } catch (error) {
      console.error('Error fetching organization:', error);
      // Demo data fallback
      setOrganization({
        id: organizationId,
        name: 'Acme Corporation',
        description: 'Building the future of collaborative work management',
        logo: null,
        createdAt: '2024-01-15T10:00:00Z',
        currentUserRole: 'owner'
      });
    }
  };

  // Fetch boards
  const fetchBoards = async () => {
    // Boards are fetched with organization data, no separate call needed
    return;
  };

  // Fetch members
  const fetchMembers = async () => {
    // Members are fetched with organization data, no separate call needed
    return;
  };

  // Create new board
  const createBoard = async () => {
    if (!newBoardName.trim()) return;

    try {
      const response = await api.post('/board', {
        name: newBoardName,
        companyId: organizationId
      });

      if (response.data.success) {
        const newBoard = response.data.board;
        setBoards([...boards, newBoard]);
        setNewBoardName('');
        setShowCreateBoardModal(false);
      } else {
        throw new Error('Failed to create board');
      }
    } catch (error) {
      console.error('Error creating board:', error);
      // Fallback for demo
      const demoBoard = {
        id: `board-${Date.now()}`,
        name: newBoardName,
        lastUpdated: new Date().toISOString(),
        taskCount: 0
      };
      setBoards([...boards, demoBoard]);
      setNewBoardName('');
      setShowCreateBoardModal(false);
    }
  };

  // Invite member
  const inviteMember = async () => {
    if (!inviteEmail.trim()) return;

    try {
      const response = await api.post(`/company/${organizationId}/invite`, {
        email: inviteEmail,
        role: inviteRole
      });

      if (response.data.success) {
        setInviteEmail('');
        setInviteRole('member');
        setShowInviteModal(false);
        alert('Invitation sent successfully!');
      } else {
        throw new Error('Failed to send invite');
      }
    } catch (error) {
      console.error('Error inviting member:', error);
      alert('Failed to send invitation. Please try again.');
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await fetchOrganization(); // This now fetches everything in one call
      setLoading(false);
    };
    loadData();
  }, [organizationId]);

  const getInitials = (name) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const getRoleIcon = (role) => {
    switch(role) {
      case 'owner': return <Crown size={14} />;
      case 'manager': return <Shield size={14} />;
      default: return <User size={14} />;
    }
  };

  const getRoleColor = (role) => {
    switch(role) {
      case 'owner': return 'bg-purple-100 text-purple-700 border-purple-300';
      case 'manager': return 'bg-blue-100 text-blue-700 border-blue-300';
      default: return 'bg-slate-100 text-slate-700 border-slate-300';
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  const formatRelativeTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now - date;
    const diffInMins = Math.floor(diffInMs / 60000);
    const diffInHours = Math.floor(diffInMs / 3600000);
    const diffInDays = Math.floor(diffInMs / 86400000);

    if (diffInMins < 1) return 'Just now';
    if (diffInMins < 60) return `${diffInMins}m ago`;
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInDays < 7) return `${diffInDays}d ago`;
    return formatDate(dateString);
  };

  const canInviteMembers = organization?.currentUserRole === 'owner' || organization?.currentUserRole === 'manager';
  const canManageSettings = organization?.currentUserRole === 'owner';
  const canCreateBoards = organization?.currentUserRole === 'owner' || organization?.currentUserRole === 'manager';

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="max-w-7xl mx-auto p-6">
          {/* Header Skeleton */}
          <div className="bg-white rounded-xl shadow-sm p-8 mb-6 animate-pulse">
            <div className="flex items-start gap-6">
              <div className="w-20 h-20 bg-slate-200 rounded-xl"></div>
              <div className="flex-1">
                <div className="h-8 bg-slate-200 rounded w-64 mb-3"></div>
                <div className="h-4 bg-slate-200 rounded w-96"></div>
              </div>
            </div>
          </div>

          {/* Stats Skeleton */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            {[1,2,3,4].map(i => (
              <div key={i} className="bg-white rounded-xl shadow-sm p-6 animate-pulse">
                <div className="h-4 bg-slate-200 rounded w-24 mb-3"></div>
                <div className="h-8 bg-slate-200 rounded w-16"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Navbar */}
      <Header />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-6">
        {/* Header Section */}
        <div className="bg-white rounded-xl shadow-sm p-8 mb-6">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-6">
              {/* Organization Avatar */}
              <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                {organization?.logo ? (
                  <img src={organization.logo} alt={organization.name} className="w-full h-full rounded-xl object-cover" />
                ) : (
                  getInitials(organization?.name || '')
                )}
              </div>

              {/* Organization Info */}
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-3xl font-bold text-slate-900">{organization?.name}</h1>
                  <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border ${getRoleColor(organization?.currentUserRole)}`}>
                    {getRoleIcon(organization?.currentUserRole)}
                    {organization?.currentUserRole?.charAt(0).toUpperCase() + organization?.currentUserRole?.slice(1)}
                  </span>
                </div>
                <p className="text-slate-600 max-w-2xl">{organization?.description || 'No description provided'}</p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              {canInviteMembers && (
                <button
                  onClick={() => setShowInviteModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
                >
                  <UserPlus size={18} />
                  Invite Member
                </button>
              )}
              {canManageSettings && (
                <button className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors">
                  <Settings size={18} />
                  Settings
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Layout className="text-blue-600" size={20} />
              </div>
              <div>
                <p className="text-sm text-slate-600">Total Boards</p>
                <p className="text-2xl font-bold text-slate-900">{boards.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <Users className="text-green-600" size={20} />
              </div>
              <div>
                <p className="text-sm text-slate-600">Team Members</p>
                <p className="text-2xl font-bold text-slate-900">{members.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <CheckSquare className="text-purple-600" size={20} />
              </div>
              <div>
                <p className="text-sm text-slate-600">Total Tasks</p>
                <p className="text-2xl font-bold text-slate-900">
                  {boards.reduce((sum, board) => sum + (board.taskCount || 0), 0)}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                <Calendar className="text-orange-600" size={20} />
              </div>
              <div>
                <p className="text-sm text-slate-600">Created</p>
                <p className="text-sm font-semibold text-slate-900">{formatDate(organization?.createdAt)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Boards Section */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-900">Boards</h2>
            {canCreateBoards && (
              <button
                onClick={() => setShowCreateBoardModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
              >
                <Plus size={18} />
                Create Board
              </button>
            )}
          </div>

          {boards.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Layout className="text-slate-400" size={32} />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">No boards yet</h3>
              <p className="text-slate-600 mb-6">Create your first board to start organizing tasks</p>
              {canCreateBoards && (
                <button
                  onClick={() => setShowCreateBoardModal(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Plus size={18} />
                  Create First Board
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {boards.map(board => (
                <div
                  key={board.id}
                  className="group border border-slate-200 rounded-lg p-5 hover:shadow-md hover:border-blue-300 transition-all cursor-pointer"
                  onClick={() => navigate(`/kanban/${board.id}`)}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="font-semibold text-slate-900 mb-1 group-hover:text-blue-600 transition-colors">
                        {board.name}
                      </h3>
                      <p className="text-xs text-slate-500 mb-2">Created by {board.createdBy}</p>
                      <div className="flex items-center gap-4 text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <Clock size={12} />
                          {formatRelativeTime(board.lastUpdated)}
                        </span>
                        <span className="flex items-center gap-1">
                          <CheckSquare size={12} />
                          {board.taskCount} tasks
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="text-slate-400 group-hover:text-blue-600 transition-colors" size={20} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Members Section */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-xl font-bold text-slate-900 mb-6">Team Members</h2>

          {members.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="text-slate-400" size={32} />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">No members yet</h3>
              <p className="text-slate-600">Invite team members to collaborate</p>
            </div>
          ) : (
            <div className="space-y-3">
              {members.map(member => (
                <div
                  key={member.id}
                  className="flex items-center justify-between p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                      {member.avatar ? (
                        <img src={member.avatar} alt={member.name} className="w-full h-full rounded-full object-cover" />
                      ) : (
                        getInitials(member.name)
                      )}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">{member.name}</p>
                      <p className="text-sm text-slate-500">{member.email}</p>
                      <p className="text-xs text-slate-400 mt-0.5">Joined {formatDate(member.joinedAt)}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border ${getRoleColor(member.role)}`}>
                      {getRoleIcon(member.role)}
                      {member.role.charAt(0).toUpperCase() + member.role.slice(1)}
                    </span>
                    {canManageSettings && member.userId !== currentUserId && (
                      <button className="text-slate-400 hover:text-slate-600">
                        <MoreVertical size={18} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Invite Member Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-900">Invite Team Member</h2>
              <button
                onClick={() => setShowInviteModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={24} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Email Address</label>
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="colleague@company.com"
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Role</label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="member">Member</option>
                  <option value="manager">Manager</option>
                  {canManageSettings && <option value="owner">Owner</option>}
                </select>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowInviteModal(false)}
                className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={inviteMember}
                disabled={!inviteEmail.trim()}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-slate-300 disabled:cursor-not-allowed"
              >
                Send Invite
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Board Modal */}
      {showCreateBoardModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-900">Create New Board</h2>
              <button
                onClick={() => setShowCreateBoardModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={24} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Board Name</label>
                <input
                  type="text"
                  value={newBoardName}
                  onChange={(e) => setNewBoardName(e.target.value)}
                  placeholder="e.g., Q1 Product Roadmap"
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  autoFocus
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowCreateBoardModal(false)}
                className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={createBoard}
                disabled={!newBoardName.trim()}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-slate-300 disabled:cursor-not-allowed"
              >
                Create Board
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}