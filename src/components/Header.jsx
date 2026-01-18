import React, { useState } from 'react';
import { Menu, Search, Bell, Plus, ChevronDown, MoreVertical, Clock, Users, CheckCircle, Circle, ArrowRight, Briefcase, Settings, LogOut, User } from 'lucide-react';
import { useAuth } from '../context/auth.context.jsx';
import { useToast } from '../context/toast.context.jsx';
import Cookies from 'js-cookie';
import axios from 'axios';
import { useNavigate } from 'react-router-dom'; 
const Header = () => {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [showInviteDropdown, setShowInviteDropdown] = useState(false);
    const [invites, setInvites] = useState([]);
    const { auth, setAuth } = useAuth();
    const toast = useToast();

    const getInvites = async () => {
      try {
        const res = await axios.get(
          `${import.meta.env.VITE_BACKEND_URL}/api/v1/board/get-invites`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("accessToken")}`
            }
          }
        );
        setInvites(res.data.data || []);
      } catch (error) {
        console.error("Failed to fetch invites", error);
      }
    };
    React.useEffect(() => {
      getInvites();
    }, []);
  
    const handleAcceptInvite = async (inviteId) => {
      try {
        await axios.post(
          `${import.meta.env.VITE_BACKEND_URL}/api/v1/board/respond-invite`,
          { inviteId, response: "accepted" },
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("accessToken")}`
            }
          }
        );
    
        toast.success("Invitation accepted");
        setInvites(prev => prev.filter(inv => inv._id !== inviteId));
      } catch (error) {
        toast.error("Failed to accept invitation");
      }
    };
    
    const handleRejectInvite = async (inviteId) => {
      try {
        await axios.post(
          `${import.meta.env.VITE_BACKEND_URL}/api/v1/board/reject`,
          { inviteId, response: "declined" },
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("accessToken")}`
            }
          }
        );
    
        toast.success("Invitation rejected");
        setInvites(prev => prev.filter(inv => inv._id !== inviteId));
      } catch (error) {
        toast.error("Failed to reject invitation");
      }
    };
    

    const navigate = useNavigate();
    const handleLogout = async () => {
        try {
            const response = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/v1/auth/logout`,{}, {
              headers: {
                Authorization: `Bearer ${localStorage.getItem('accessToken')}`
              }
            });
            if(response.data.success) {
                localStorage.removeItem('accessToken');
                localStorage.removeItem('refreshToken');
                setAuth(null);
                toast.success('Logged out successfully');
                navigate('/login');
            } else {
                const errorMessage = response.data.message || 'Logout failed. Please try again.';
                toast.error(errorMessage);
            }
        } catch (error) {
            console.error('Logout error:', error);
            // Even if logout fails on server, clear local storage
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            setAuth(null);
            const errorMessage = error.response?.data?.message || error.message || 'An error occurred during logout.';
            toast.error(errorMessage);
            navigate('/login');
        }
    }

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Left side */}
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2 hover:bg-gray-100 rounded-lg lg:hidden"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-semibold text-gray-900 hidden sm:block">TaskFlow</span>
              </div>
            </div>

            

            {/* Right side */}
            <div className="flex items-center gap-2">
            <div className="relative hidden sm:block">
  <button
    onClick={() => setShowInviteDropdown(prev => !prev)}
    className="p-2 hover:bg-gray-100 rounded-lg relative"
  >
    <Bell className="w-5 h-5 text-gray-600" />

    {invites.length > 0 && (
      <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full px-1.5">
        {invites.length}
      </span>
    )}
  </button>

  {showInviteDropdown && (
    <div className="absolute right-0 mt-2 w-96 bg-white border border-gray-200 rounded-xl shadow-lg z-50">
      <div className="p-4 border-b font-semibold text-gray-900">
        Invitations
      </div>

      {invites.length > 0 ? (
        invites.map(invite => (
          <div
            key={invite._id}
            className="p-4 border-b last:border-b-0 hover:bg-gray-50"
          >
            <p className="text-sm font-medium text-gray-900">
              {invite.boardId?.name || "Unknown Board"}
            </p>
            <p className="text-xs text-gray-500 mb-3">
              {invite.companyId?.name || "Company"} • Role: {invite.role}
            </p>

            <div className="flex gap-2">
              <button
                onClick={() => handleAcceptInvite(invite._id)}
                className="px-3 py-1.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700"
              >
                Accept
              </button>
              <button
                onClick={() => handleRejectInvite(invite._id)}
                className="px-3 py-1.5 bg-gray-100 text-gray-700 text-sm rounded-lg hover:bg-gray-200"
              >
                Reject
              </button>
            </div>
          </div>
        ))
      ) : (
        <div className="p-4 text-center text-sm text-gray-500">
          No pending invitations
        </div>
      )}
    </div>
  )}
</div>

              
              <div className="relative">
                <button 
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 p-1 hover:bg-gray-100 rounded-lg"
                >
                  <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center text-white font-medium text-sm">
                    {auth.name.split(' ')[0].charAt(0)}{auth.name.split(' ')[1]?.charAt(0)}
                  </div>
                </button>
                
                {showUserMenu && (
                  <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-2">
                    <div className="px-4 py-3 border-b border-gray-200">
                      <div className="text-sm font-medium text-gray-900">{auth.name}</div>
                      <div className="text-xs text-gray-500">{auth.email}</div>
                    </div>
                    <button className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2">
                      <User className="w-4 h-4" />
                      Profile
                    </button>
                    <button className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2">
                      <Settings className="w-4 h-4" />
                      Settings
                    </button>
                    <div className="border-t border-gray-200 my-2"></div>
                    <button onClick={handleLogout} className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2 text-red-600">
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>
  );
};

export default Header;