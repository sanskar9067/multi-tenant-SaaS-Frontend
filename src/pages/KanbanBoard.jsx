import React, { useState, useEffect } from 'react';
import { Plus, X, AlertCircle, ChevronDown, Mail } from 'lucide-react';
import Header from '../components/Header.jsx';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { io } from "socket.io-client"

const socket = io("http://localhost:8000", {
  autoConnect: false,
  auth: {
    token: localStorage.getItem("accessToken")
  }
});


export default function KanbanBoard() {
  const socket = io("http://localhost:8000");

  const [tasks, setTasks] = useState([]);
  const [boardMembers, setBoardMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [boardData, setBoardData] = useState(null);
  const [inviteData, setInviteData] = useState({
    email: '',
    role: 'member'
  });
  const [inviteLoading, setInviteLoading] = useState(false);
  const [inviteError, setInviteError] = useState(null);
  const [inviteSuccess, setInviteSuccess] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    assignedTo: '',
    priority: 'Medium',
    status: 'To Do'
  });

  const statuses = {
    'To Do': { label: 'To Do', color: 'bg-slate-50' },
    'In Progress': { label: 'In Progress', color: 'bg-blue-50' },
    'Done': { label: 'Done', color: 'bg-green-50' }
  };

  const priorities = {
    'Urgent': { label: 'Urgent', badge: 'bg-red-100 text-red-700 border-red-300' },
    'High': { label: 'High', badge: 'bg-orange-100 text-orange-700 border-orange-300' },
    'Medium': { label: 'Medium', badge: 'bg-yellow-100 text-yellow-700 border-yellow-300' },
    'Low': { label: 'Low', badge: 'bg-green-100 text-green-700 border-green-300' }
  };

  const priorityOrder = { 'Urgent': 0, 'High': 1, 'Medium': 2, 'Low': 3 };

  const API_BASE_URL = import.meta.env.VITE_BACKEND_URL;
  const boardId = useParams().boardId;

  // Fetch all tasks, board data, and members in one call
  const fetchTasks = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/api/v1/board/get-board/${boardId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
        }
      });

      // Extract board data, tasks, and members from response
      setBoardData(response.data.boardData);
      setTasks(response.data.tasks || []);
      setBoardMembers(response.data.members || []);
      setError(null);
    } catch (err) {
      console.error('Error fetching board data:', err);
      setError(err.message);
      setTasks([]);
      setBoardMembers([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch board details (now handled in fetchTasks)


  // Create a new task
  const createTask = async (taskData) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/v1/task/add-task/${boardId}`, taskData, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
        }
      });
      console.log(response.data.data);
      return response.data;
    } catch (err) {
      console.error('Error creating task:', err);
      // Fallback: add locally with generated ID
      const localTask = { ...taskData, _id: Date.now() };
      setTasks([...tasks, localTask]);
      return localTask;
    }
  };

  // Update a task
  const updateTask = async (taskId, updates) => {
    try {
      const response = await axios.put(`${API_BASE_URL}/api/v1/task/update-task/${taskId}`, updates, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
        }
      });

      const updatedTask = response.data;
      setTasks(tasks.map(task => task._id === taskId ? updatedTask : task));
      return updatedTask;
    } catch (err) {
      console.error('Error updating task:', err);
      // Fallback: update locally anyway
      setTasks(tasks.map(task => task._id === taskId ? { ...task, ...updates } : task));
    }
  };

  // Delete a task
  const deleteTask = async (taskId) => {
    try {
      socket.emit("delete-task", {
        taskId,
        boardId
      });

    } catch (err) {
      console.error('Error deleting task:', err);
      // Fallback: delete locally anyway
      setTasks(tasks.filter(task => task._id !== taskId));
    }
  };

  // Invite a member by email
  const inviteMember = async () => {
    if (!inviteData.email || !boardData?.companyId?._id) {
      setInviteError('Email and company information are required');
      return;
    }

    try {
      setInviteLoading(true);
      setInviteError(null);
      setInviteSuccess(false);

      const response = await axios.post(
        `${API_BASE_URL}/api/v1/board/invite/${boardId}`,
        {
          email: inviteData.email,
          role: inviteData.role,
          companyId: boardData.companyId._id
        },
        {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
          }
        }
      );

      if (response.data.success) {
        setInviteSuccess(true);
        setInviteData({ email: '', role: 'member' });
        // Refresh board data after successful invite
        setTimeout(() => {
          fetchTasks();
          setShowInviteModal(false);
          setInviteSuccess(false);
        }, 1500);
      }
    } catch (err) {
      console.error('Error inviting member:', err);
      setInviteError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Failed to invite member. Please check if the email exists in the system.'
      );
    } finally {
      setInviteLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  useEffect(() => {
    socket.connect();


    return () => {
      socket.disconnect();
    };
  }, []);

  useEffect(() => {
    socket.on("task-deleted", ({ taskId }) => {
      setTasks(prev => prev.filter(task => task._id !== taskId));
    });

    return () => {
      socket.off("task-deleted");
    };
  }, []);

  useEffect(() => {
    socket.on("task-updated", (updatedTask) => {
      setTasks(prev =>
        prev.map(task =>
          task._id === updatedTask._id ? updatedTask : task
        )
      );
    });

    return () => {
      socket.off("task-updated");
    };
  }, []);

  const handleAddTask = () => {
    if (!newTask.title || !newTask.assignedTo) return;

    socket.emit("create-task", {
      boardId,
      taskData: newTask
    });

    setNewTask({
      title: '',
      description: '',
      assignedTo: '',
      priority: 'Medium',
      status: 'To Do'
    });

    setShowModal(false);
  };
  useEffect(() => {
    socket.on("task-created", (task) => {
      setTasks(prev => [...prev, task]);
    });

    return () => {
      socket.off("task-created");
    };
  }, []);



  const handleDeleteTask = async (id) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      await deleteTask(id);
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    socket.emit("update-task-status", {
      taskId,
      status: newStatus,
      boardId
    });
  };

  const getTasksByStatus = (status) => {
    return tasks
      .filter(task => task.status === status)
      .sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
  };

  const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('');
  };

  const getNextStatus = (currentStatus) => {
    const statusFlow = ['To Do', 'In Progress', 'Done'];
    const currentIndex = statusFlow.indexOf(currentStatus);
    return statusFlow[(currentIndex + 1) % statusFlow.length];
  };

  const getStatusButtonLabel = (currentStatus) => {
    const nextStatus = getNextStatus(currentStatus);
    return statuses[nextStatus].label;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading tasks...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold text-slate-800">
                {boardData?.name || 'Task Board'}
              </h1>
              <p className="text-slate-600 mt-1">
                {boardData?.companyId?.name ? `${boardData.companyId.name} - ` : ''}
                Manage your team's tasks by status
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowInviteModal(true)}
                className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors shadow-sm"
              >
                <Mail size={20} />
                Invite Member
              </button>
              <button
                onClick={() => setShowModal(true)}
                className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
              >
                <Plus size={20} />
                Add Task
              </button>
            </div>
          </div>

          {error && (
            <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-start gap-3">
              <AlertCircle className="text-yellow-600 flex-shrink-0 mt-0.5" size={20} />
              <div>
                <p className="text-yellow-800 font-medium">Demo Mode</p>
                <p className="text-yellow-700 text-sm">Could not connect to API. Using sample data.</p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {Object.entries(statuses).map(([status, config]) => (
              <div key={status} className={`${config.color} rounded-lg shadow-sm p-4 border border-slate-200`}>
                <h2 className="text-lg font-semibold text-slate-800 mb-4 pb-3 border-b border-slate-300">
                  {config.label}
                  <span className="ml-2 text-sm font-normal text-slate-500">
                    ({getTasksByStatus(status).length})
                  </span>
                </h2>

                <div className="space-y-3">
                  {getTasksByStatus(status).map(task => (
                    <div
                      key={task._id}
                      className="bg-white border border-slate-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex-1">
                          <h3 className="font-semibold text-slate-800 mb-2">{task.title}</h3>
                          <span className={`inline-block px-2 py-1 rounded text-xs font-medium border ${priorities[task.priority]?.badge || priorities['Medium'].badge}`}>
                            {task.priority}
                          </span>
                        </div>
                        <button
                          onClick={() => handleDeleteTask(task._id)}
                          className="text-slate-400 hover:text-red-600 transition-colors ml-2"
                        >
                          <X size={18} />
                        </button>
                      </div>

                      <p className="text-sm text-slate-600 mb-3 mt-3">{task.description}</p>

                      <div className="flex items-center gap-2 mb-3 pb-3 border-b border-slate-100">
                        <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-medium">
                          {getInitials(task.assignedTo?.name || 'Unknown')}
                        </div>
                        <div>
                          <p className="text-xs text-slate-500">Assigned to</p>
                          <p className="text-sm font-medium text-slate-700">{task.assignedTo?.name || 'Unknown'}</p>
                          {task.assignedTo?.email && (
                            <p className="text-xs text-slate-400">{task.assignedTo.email}</p>
                          )}
                        </div>
                      </div>

                      {task.status !== "Done" ? (
                        <button
                          onClick={() => handleStatusChange(task._id, getNextStatus(task.status))}
                          className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium py-2 px-3 rounded transition-colors flex items-center justify-center gap-2"
                        >
                          Move to {getStatusButtonLabel(task.status)}
                          <ChevronDown size={16} className="rotate-[-90deg]" />
                        </button>
                      ) : (
                        <button
                          onClick={() => handleDeleteTask(task._id)}
                          className="w-full bg-red-100 hover:bg-red-200 text-red-700 text-sm font-medium py-2 px-3 rounded transition-colors flex items-center justify-center gap-2"
                        >
                          Delete Task
                          <X size={16} />
                        </button>
                      )}
                    </div>
                  ))}

                  {getTasksByStatus(status).length === 0 && (
                    <div className="text-center py-12 text-slate-400">
                      <p className="text-sm">No tasks yet</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {showModal && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-slate-800">Add New Task</h2>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Title *
                  </label>
                  <input
                    type="text"
                    value={newTask.title}
                    onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter task title"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Description
                  </label>
                  <textarea
                    value={newTask.description}
                    onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    rows="3"
                    placeholder="Enter task description"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Assigned To *
                  </label>
                  <select
                    value={newTask.assignedTo}
                    onChange={(e) => setNewTask({ ...newTask, assignedTo: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select a member</option>
                    {boardMembers.map(member => (
                      <option key={member._id} value={member.userId?._id}>
                        {member.userId?.name} ({member.role})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Priority *
                  </label>
                  <select
                    value={newTask.priority}
                    onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Urgent">Urgent</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddTask}
                  disabled={!newTask.title || !newTask.assignedTo}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-slate-300 disabled:cursor-not-allowed"
                >
                  Add Task
                </button>
              </div>
            </div>
          </div>
        )}

        {showInviteModal && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-slate-800">Invite Member</h2>
                <button
                  onClick={() => {
                    setShowInviteModal(false);
                    setInviteError(null);
                    setInviteSuccess(false);
                    setInviteData({ email: '', role: 'member' });
                  }}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X size={24} />
                </button>
              </div>

              {inviteSuccess && (
                <div className="mb-4 bg-green-50 border border-green-200 rounded-lg p-3 flex items-start gap-3">
                  <AlertCircle className="text-green-600 flex-shrink-0 mt-0.5" size={20} />
                  <div>
                    <p className="text-green-800 font-medium">Invitation sent successfully!</p>
                    <p className="text-green-700 text-sm">The member will receive an email invitation.</p>
                  </div>
                </div>
              )}

              {inviteError && (
                <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-3">
                  <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
                  <div>
                    <p className="text-red-800 font-medium">Error</p>
                    <p className="text-red-700 text-sm">{inviteError}</p>
                  </div>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    value={inviteData.email}
                    onChange={(e) => setInviteData({ ...inviteData, email: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="Enter member's email address"
                    disabled={inviteLoading}
                  />
                  <p className="text-xs text-slate-500 mt-1">
                    The user must have an account with this email address.
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Role *
                  </label>
                  <select
                    value={inviteData.role}
                    onChange={(e) => setInviteData({ ...inviteData, role: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    disabled={inviteLoading}
                  >
                    <option value="member">Member</option>
                    <option value="manager">Manager</option>
                    <option value="owner">Owner</option>
                  </select>
                  <p className="text-xs text-slate-500 mt-1">
                    Select the role for the invited member.
                  </p>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => {
                    setShowInviteModal(false);
                    setInviteError(null);
                    setInviteSuccess(false);
                    setInviteData({ email: '', role: 'member' });
                  }}
                  className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
                  disabled={inviteLoading}
                >
                  Cancel
                </button>
                <button
                  onClick={inviteMember}
                  disabled={!inviteData.email || inviteLoading || !boardData?.companyId?._id}
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:bg-slate-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {inviteLoading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Sending...
                    </>
                  ) : (
                    <>
                      <Mail size={18} />
                      Send Invitation
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}