import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { ArrowLeft, Users, Settings, MoreVertical, Plus, Edit2, Trash2, Calendar, Clock, X, Check, UserPlus, Share2, Filter, Search } from 'lucide-react';
import { useParams } from 'react-router-dom';

const KanbanBoard = () => {
  const { boardId } = useParams();
  console.log("boardId", boardId);
  const [boardName, setboardName] = useState('Product Roadmap Q1');
  const [isEditingBoardName, setIsEditingBoardName] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [draggedTask, setDraggedTask] = useState(null);
  const [draggedOverColumn, setDraggedOverColumn] = useState(null);
  const [showColumnMenu, setShowColumnMenu] = useState(null);
  const [showTaskMenu, setShowTaskMenu] = useState(null);
  const [newTaskColumn, setNewTaskColumn] = useState(null);
  const [newTaskTitle, setNewTaskTitle] = useState('');

  // Mock online users
  const onlineUsers = [
    { id: 1, name: 'Sarah Chen', avatar: 'SC', color: 'from-pink-400 to-rose-500' },
    { id: 2, name: 'Mike Johnson', avatar: 'MJ', color: 'from-blue-400 to-cyan-500' },
    { id: 3, name: 'You', avatar: 'SK', color: 'from-green-400 to-emerald-500' }
  ];

  const teamMembers = [
    { id: 1, name: 'Sarah Chen', email: 'sarah@acme.com', avatar: 'SC', color: 'from-pink-400 to-rose-500' },
    { id: 2, name: 'Mike Johnson', email: 'mike@acme.com', avatar: 'MJ', color: 'from-blue-400 to-cyan-500' },
    { id: 3, name: 'Emma Davis', email: 'emma@acme.com', avatar: 'ED', color: 'from-purple-400 to-indigo-500' },
    { id: 4, name: 'Alex Kumar', email: 'alex@acme.com', avatar: 'AK', color: 'from-yellow-400 to-orange-500' }
  ];

  const priorities = ['Low', 'Medium', 'High', 'Urgent'];

  const [columns, setColumns] = useState([
    {
      id: 'todo',
      title: 'To Do',
      tasks: [
        { 
          id: 't1', 
          title: 'User research for new feature', 
          assignees: [1, 3], 
          dueDate: '2026-01-15',
          priority: 'High',
          description: 'Conduct user interviews to validate feature requirements'
        },
        { 
          id: 't2', 
          title: 'Update API documentation', 
          assignees: [2], 
          dueDate: '2026-01-10',
          priority: 'Medium',
          description: 'Document new endpoints and update examples'
        },
        { 
          id: 't3', 
          title: 'Design mobile mockups', 
          assignees: [1], 
          priority: 'Low',
          description: 'Create responsive design variations'
        }
      ]
    },
    {
      id: 'inprogress',
      title: 'In Progress',
      tasks: [
        { 
          id: 't4', 
          title: 'Implement authentication flow', 
          assignees: [2, 3], 
          dueDate: '2026-01-08',
          priority: 'Urgent',
          description: 'Build OAuth2 integration with Google and GitHub'
        },
        { 
          id: 't5', 
          title: 'Database optimization', 
          assignees: [2], 
          priority: 'High',
          description: 'Optimize slow queries and add indexes'
        }
      ]
    },
    {
      id: 'review',
      title: 'Review',
      tasks: [
        { 
          id: 't6', 
          title: 'Code review: Dashboard redesign', 
          assignees: [1, 2], 
          dueDate: '2026-01-05',
          priority: 'Medium',
          description: 'Review PR #234 for dashboard improvements'
        }
      ]
    },
    {
      id: 'done',
      title: 'Done',
      tasks: [
        { 
          id: 't7', 
          title: 'Setup CI/CD pipeline', 
          assignees: [3], 
          priority: 'High',
          description: 'Configured GitHub Actions for automated deployments'
        },
        { 
          id: 't8', 
          title: 'Landing page copy review', 
          assignees: [1], 
          priority: 'Medium',
          description: 'Updated marketing copy based on feedback'
        }
      ]
    }
  ]);

  useEffect(() => {
    getBoard();
    getTasks();
  }, []);

  const getBoard = async () => {
    const response = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/v1/board/get-board/${boardId}`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('accessToken')}`
        }
      }
    );
    console.log("response", response.data.data);
  };

  const getTasks = async () => {
    const response = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/v1/task/get-tasks/${boardId}`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('accessToken')}`
        }
      }
    );
    console.log("response", response.data.data);
  };

  const handleDragStart = (e, task, columnId) => {
    setDraggedTask({ task, columnId });
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e, columnId) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDraggedOverColumn(columnId);
  };

  const handleDrop = (e, targetColumnId) => {
    e.preventDefault();
    
    if (!draggedTask || draggedTask.columnId === targetColumnId) {
      setDraggedTask(null);
      setDraggedOverColumn(null);
      return;
    }

    setColumns(prevColumns => {
      const newColumns = prevColumns.map(col => ({ ...col, tasks: [...col.tasks] }));
      
      const sourceColumn = newColumns.find(col => col.id === draggedTask.columnId);
      const targetColumn = newColumns.find(col => col.id === targetColumnId);
      
      const taskIndex = sourceColumn.tasks.findIndex(t => t.id === draggedTask.task.id);
      const [movedTask] = sourceColumn.tasks.splice(taskIndex, 1);
      targetColumn.tasks.push(movedTask);
      
      return newColumns;
    });

    setDraggedTask(null);
    setDraggedOverColumn(null);
  };

  const handleDragEnd = () => {
    setDraggedTask(null);
    setDraggedOverColumn(null);
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'Urgent': return 'bg-red-100 text-red-700 border-red-200';
      case 'High': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'Medium': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'Low': return 'bg-green-100 text-green-700 border-green-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getDaysUntilDue = (dueDate) => {
    if (!dueDate) return null;
    const today = new Date('2026-01-02');
    const due = new Date(dueDate);
    const diffTime = due - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const formatDueDate = (dueDate) => {
    if (!dueDate) return null;
    const date = new Date(dueDate);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const addTask = (columnId) => {
    if (!newTaskTitle.trim()) return;

    const newTask = {
      id: `t${Date.now()}`,
      title: newTaskTitle,
      assignees: [],
      priority: 'Medium',
      description: ''
    };

    setColumns(prevColumns => prevColumns.map(col => 
      col.id === columnId 
        ? { ...col, tasks: [...col.tasks, newTask] }
        : col
    ));

    setNewTaskTitle('');
    setNewTaskColumn(null);
  };

  const deleteTask = (columnId, taskId) => {
    setColumns(prevColumns => prevColumns.map(col => 
      col.id === columnId 
        ? { ...col, tasks: col.tasks.filter(t => t.id !== taskId) }
        : col
    ));
    setShowTaskMenu(null);
  };

  const openTaskDetails = (task, columnId) => {
    setSelectedTask({ ...task, columnId });
    setShowTaskModal(true);
    setShowTaskMenu(null);
  };

  const updateTask = (updatedTask) => {
    setColumns(prevColumns => prevColumns.map(col => 
      col.id === selectedTask.columnId
        ? { ...col, tasks: col.tasks.map(t => t.id === updatedTask.id ? updatedTask : t) }
        : col
    ));
    setSelectedTask(updatedTask);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Navigation */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Left side */}
            <div className="flex items-center gap-4 flex-1 min-w-0">
              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
              
              <div className="flex-1 min-w-0">
                {isEditingBoardName ? (
                  <input
                    type="text"
                    value={boardName}
                    onChange={(e) => setboardName(e.target.value)}
                    onBlur={() => setIsEditingBoardName(false)}
                    onKeyDown={(e) => e.key === 'Enter' && setIsEditingBoardName(false)}
                    className="text-xl font-semibold text-gray-900 border-b-2 border-blue-500 outline-none bg-transparent"
                    autoFocus
                  />
                ) : (
                  <div className="flex items-center gap-2">
                    <h1 className="text-xl font-semibold text-gray-900 truncate">{boardName}</h1>
                    <button 
                      onClick={() => setIsEditingBoardName(true)}
                      className="p-1 hover:bg-gray-100 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Edit2 className="w-4 h-4 text-gray-400" />
                    </button>
                  </div>
                )}
                <p className="text-sm text-gray-500">Acme Corporation</p>
              </div>
            </div>

            {/* Right side */}
            <div className="flex items-center gap-3">
              {/* Online users */}
              <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex -space-x-2">
                  {onlineUsers.slice(0, 3).map((user, index) => (
                    <div
                      key={user.id}
                      className={`w-7 h-7 rounded-full bg-gradient-to-br ${user.color} flex items-center justify-center text-white text-xs font-medium border-2 border-white`}
                      title={user.name}
                    >
                      {user.avatar}
                    </div>
                  ))}
                </div>
                <span className="text-sm font-medium text-green-700 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
                  {onlineUsers.length} online
                </span>
              </div>

              {/* Action buttons */}
              <button 
                onClick={() => setShowInviteModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
              >
                <UserPlus className="w-4 h-4" />
                <span className="hidden sm:inline">Invite</span>
              </button>

              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <Settings className="w-5 h-5 text-gray-600" />
              </button>

              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <MoreVertical className="w-5 h-5 text-gray-600" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Board Controls */}
      <div className="bg-white border-b border-gray-200 px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-3 py-1.5 bg-white hover:bg-gray-50 border border-gray-300 rounded-lg text-sm font-medium transition-colors">
            <Filter className="w-4 h-4" />
            Filter
          </button>
          <button className="flex items-center gap-2 px-3 py-1.5 bg-white hover:bg-gray-50 border border-gray-300 rounded-lg text-sm font-medium transition-colors">
            <Search className="w-4 h-4" />
            Search
          </button>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="p-4 sm:p-6 lg:p-8 overflow-x-auto">
        <div className="flex gap-4 min-w-max">
          {columns.map(column => (
            <div
              key={column.id}
              className={`flex-shrink-0 w-80 bg-gray-100 rounded-xl p-4 transition-all ${
                draggedOverColumn === column.id ? 'ring-2 ring-blue-500 bg-blue-50' : ''
              }`}
              onDragOver={(e) => handleDragOver(e, column.id)}
              onDrop={(e) => handleDrop(e, column.id)}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <h2 className="font-semibold text-gray-900">{column.title}</h2>
                  <span className="px-2 py-0.5 bg-gray-200 text-gray-700 text-xs font-medium rounded-full">
                    {column.tasks.length}
                  </span>
                </div>
                <button 
                  onClick={() => setShowColumnMenu(showColumnMenu === column.id ? null : column.id)}
                  className="p-1 hover:bg-gray-200 rounded transition-colors relative"
                >
                  <MoreVertical className="w-4 h-4 text-gray-600" />
                  {showColumnMenu === column.id && (
                    <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-10">
                      <button className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2">
                        <Edit2 className="w-4 h-4" />
                        Rename column
                      </button>
                      <button className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2 text-red-600">
                        <Trash2 className="w-4 h-4" />
                        Delete column
                      </button>
                    </div>
                  )}
                </button>
              </div>

              {/* Tasks */}
              <div className="space-y-3 mb-3 min-h-[100px]">
                {column.tasks.map(task => (
                  <div
                    key={task.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, task, column.id)}
                    onDragEnd={handleDragEnd}
                    className={`bg-white rounded-lg p-4 border border-gray-200 hover:border-gray-300 hover:shadow-md transition-all cursor-move group ${
                      draggedTask?.task.id === task.id ? 'opacity-50' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <h3 className="font-medium text-gray-900 text-sm flex-1">
                        {task.title}
                      </h3>
                      <button 
                        onClick={() => setShowTaskMenu(showTaskMenu === task.id ? null : task.id)}
                        className="p-1 hover:bg-gray-100 rounded opacity-0 group-hover:opacity-100 transition-opacity relative"
                      >
                        <MoreVertical className="w-4 h-4 text-gray-400" />
                        {showTaskMenu === task.id && (
                          <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-20">
                            <button 
                              onClick={() => openTaskDetails(task, column.id)}
                              className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2"
                            >
                              <Edit2 className="w-4 h-4" />
                              Edit task
                            </button>
                            <button 
                              onClick={() => deleteTask(column.id, task.id)}
                              className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2 text-red-600"
                            >
                              <Trash2 className="w-4 h-4" />
                              Delete task
                            </button>
                          </div>
                        )}
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {task.assignees.length > 0 && (
                          <div className="flex -space-x-2">
                            {task.assignees.map(assigneeId => {
                              const member = teamMembers.find(m => m.id === assigneeId);
                              return member ? (
                                <div
                                  key={member.id}
                                  className={`w-6 h-6 rounded-full bg-gradient-to-br ${member.color} flex items-center justify-center text-white text-xs font-medium border-2 border-white`}
                                  title={member.name}
                                >
                                  {member.avatar}
                                </div>
                              ) : null;
                            })}
                          </div>
                        )}
                        {task.dueDate && (
                          <div className={`flex items-center gap-1 text-xs px-2 py-1 rounded ${
                            getDaysUntilDue(task.dueDate) < 0 
                              ? 'bg-red-100 text-red-700'
                              : getDaysUntilDue(task.dueDate) <= 3
                              ? 'bg-orange-100 text-orange-700'
                              : 'bg-gray-100 text-gray-700'
                          }`}>
                            <Calendar className="w-3 h-3" />
                            {formatDueDate(task.dueDate)}
                          </div>
                        )}
                      </div>
                      {task.priority && (
                        <span className={`text-xs px-2 py-1 rounded border ${getPriorityColor(task.priority)}`}>
                          {task.priority}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Add Task */}
              {newTaskColumn === column.id ? (
                <div className="bg-white rounded-lg p-3 border-2 border-blue-500 shadow-sm">
                  <input
                    type="text"
                    placeholder="Enter task title..."
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') addTask(column.id);
                      if (e.key === 'Escape') setNewTaskColumn(null);
                    }}
                    className="w-full text-sm outline-none mb-2"
                    autoFocus
                  />
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => addTask(column.id)}
                      className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded font-medium transition-colors"
                    >
                      Add
                    </button>
                    <button 
                      onClick={() => setNewTaskColumn(null)}
                      className="px-3 py-1.5 hover:bg-gray-100 text-gray-700 text-sm rounded font-medium transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button 
                  onClick={() => setNewTaskColumn(column.id)}
                  className="w-full flex items-center gap-2 px-3 py-2 text-gray-600 hover:bg-gray-200 rounded-lg transition-colors text-sm font-medium"
                >
                  <Plus className="w-4 h-4" />
                  Add task
                </button>
              )}
            </div>
          ))}

          {/* Add Column */}
          <div className="flex-shrink-0 w-80">
            <button className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-white hover:bg-gray-50 border-2 border-dashed border-gray-300 hover:border-gray-400 rounded-xl transition-colors text-gray-600 font-medium">
              <Plus className="w-5 h-5" />
              Add column
            </button>
          </div>
        </div>
      </div>

      {/* Invite Modal */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Invite Members</h2>
              <button 
                onClick={() => setShowInviteModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>
            <div className="p-6">
              <input
                type="email"
                placeholder="Enter email address..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
              <button className="w-full mt-4 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors">
                Send Invitation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Task Detail Modal */}
      {showTaskModal && selectedTask && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <input
                type="text"
                value={selectedTask.title}
                onChange={(e) => updateTask({ ...selectedTask, title: e.target.value })}
                className="text-xl font-semibold text-gray-900 outline-none w-full"
              />
              <button 
                onClick={() => setShowTaskModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors ml-4"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              {/* Assignees */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Assigned to</label>
                <div className="flex flex-wrap gap-2">
                  {teamMembers.map(member => (
                    <button
                      key={member.id}
                      onClick={() => {
                        const isAssigned = selectedTask.assignees.includes(member.id);
                        updateTask({
                          ...selectedTask,
                          assignees: isAssigned
                            ? selectedTask.assignees.filter(id => id !== member.id)
                            : [...selectedTask.assignees, member.id]
                        });
                      }}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg border-2 transition-all ${
                        selectedTask.assignees.includes(member.id)
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className={`w-6 h-6 rounded-full bg-gradient-to-br ${member.color} flex items-center justify-center text-white text-xs font-medium`}>
                        {member.avatar}
                      </div>
                      <span className="text-sm font-medium">{member.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Priority */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
                <div className="flex gap-2">
                  {priorities.map(priority => (
                    <button
                      key={priority}
                      onClick={() => updateTask({ ...selectedTask, priority })}
                      className={`px-4 py-2 rounded-lg border-2 text-sm font-medium transition-all ${
                        selectedTask.priority === priority
                          ? `${getPriorityColor(priority)} border-transparent`
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      {priority}
                    </button>
                  ))}
                </div>
              </div>

              {/* Due Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Due date</label>
                <input
                  type="date"
                  value={selectedTask.dueDate || ''}
                  onChange={(e) => updateTask({ ...selectedTask, dueDate: e.target.value })}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  value={selectedTask.description || ''}
                  onChange={(e) => updateTask({ ...selectedTask, description: e.target.value })}
                  placeholder="Add a description..."
                  rows={4}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
                />
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                <button 
                  onClick={() => {
                    deleteTask(selectedTask.columnId, selectedTask.id);
                    setShowTaskModal(false);
                  }}
                  className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg font-medium transition-colors"
                >
                  Delete Task
                </button>
                <button 
                  onClick={() => setShowTaskModal(false)}
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default KanbanBoard;