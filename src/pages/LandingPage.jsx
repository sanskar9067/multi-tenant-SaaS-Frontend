import React, { useState, useEffect } from 'react';
import {Link} from 'react-router-dom';
import { CheckCircle, Users, Zap, Shield, Layout, GitBranch, ArrowRight, Menu, X } from 'lucide-react';

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  console.log(import.meta.env.VITE_BACKEND_URL);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-white text-gray-900">
      {/* Navigation */}
      <nav className={`fixed w-full z-50 transition-all duration-300 ${scrolled ? 'bg-white/95 backdrop-blur-lg shadow-sm' : 'bg-transparent'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-lg flex items-center justify-center">
                <Layout className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-indigo-800 bg-clip-text text-transparent">TaskFlow</span>
            </div>
            
            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-gray-600 hover:text-indigo-600 transition-colors font-medium">Features</a>
              <a href="#how-it-works" className="text-gray-600 hover:text-indigo-600 transition-colors font-medium">How It Works</a>
              <a href="#security" className="text-gray-600 hover:text-indigo-600 transition-colors font-medium">Security</a>
              <button className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all font-medium shadow-sm hover:shadow-md">
                Get Started Free
              </button>
            </div>

            <button className="md:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-gray-100">
            <div className="px-4 py-4 space-y-3">
              <a href="#features" className="block text-gray-600 hover:text-indigo-600 transition-colors font-medium">Features</a>
              <a href="#how-it-works" className="block text-gray-600 hover:text-indigo-600 transition-colors font-medium">How It Works</a>
              <a href="#security" className="block text-gray-600 hover:text-indigo-600 transition-colors font-medium">Security</a>
              <button className="w-full px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all font-medium">
                Get Started Free
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-indigo-50/50 to-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-100 text-indigo-700 rounded-full text-sm font-medium mb-6 animate-fade-in">
              <Zap className="w-4 h-4" />
              Real-Time Collaboration
            </div>
            
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold mb-6 leading-tight animate-slide-up">
              Collaborate on Tasks
              <span className="block bg-gradient-to-r from-indigo-600 to-indigo-800 bg-clip-text text-transparent">in Real Time</span>
            </h1>
            
            <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto animate-slide-up-delay">
              Instant updates, seamless coordination, and powerful task management for modern teams. No page refreshes. Just pure productivity.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up-delay-2">
              <Link to="/login" className="px-8 py-4 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all font-semibold text-lg shadow-lg hover:shadow-xl hover:scale-105 transform">
                Get Started Free
              </Link>
              <button className="px-8 py-4 bg-white text-indigo-600 rounded-lg hover:bg-gray-50 transition-all font-semibold text-lg border-2 border-indigo-200 hover:border-indigo-300 flex items-center justify-center gap-2">
                GitHub
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>

            {/* Hero Illustration */}
            <div className="mt-16 relative">
              <div className="bg-gradient-to-br from-indigo-100 to-indigo-50 rounded-2xl p-8 shadow-2xl border border-indigo-100">
                <div className="grid grid-cols-3 gap-4">
                  {['To Do', 'In Progress', 'Done'].map((status, i) => (
                    <div key={status} className="bg-white rounded-lg p-4 shadow-sm animate-float" style={{ animationDelay: `${i * 0.2}s` }}>
                      <div className="text-sm font-semibold text-gray-700 mb-3">{status}</div>
                      <div className="space-y-2">
                        {[1, 2].map(j => (
                          <div key={j} className="bg-gradient-to-br from-gray-50 to-gray-100 rounded p-3 text-xs text-gray-600 hover:shadow-md transition-shadow">
                            Task {j}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="absolute -top-4 -right-4 w-24 h-24 bg-indigo-200 rounded-full blur-3xl opacity-50"></div>
              <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-purple-200 rounded-full blur-3xl opacity-50"></div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-bold mb-4">How It Works</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">Get started in minutes with our intuitive workflow</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { step: '01', title: 'Create Workspace', desc: 'Set up your organization and customize your environment', icon: Layout },
              { step: '02', title: 'Invite Your Team', desc: 'Add members with role-based permissions and access control', icon: Users },
              { step: '03', title: 'Create Boards', desc: 'Build task boards with custom columns and workflows', icon: GitBranch },
              { step: '04', title: 'Collaborate Live', desc: 'See updates instantly as your team works together', icon: Zap }
            ].map((item, i) => {
              const Icon = item.icon;
              return (
                <div key={i} className="relative group">
                  <div className="bg-gradient-to-br from-indigo-50 to-white rounded-xl p-6 hover:shadow-xl transition-all duration-300 border border-indigo-100 h-full">
                    <div className="text-5xl font-bold text-indigo-200 mb-4">{item.step}</div>
                    <div className="w-12 h-12 bg-indigo-600 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-xl font-bold mb-2">{item.title}</h3>
                    <p className="text-gray-600">{item.desc}</p>
                  </div>
                  {i < 3 && (
                    <div className="hidden lg:block absolute top-1/2 -right-4 w-8 h-0.5 bg-indigo-200"></div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Key Features */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-bold mb-4">Powerful Features</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">Everything you need for seamless team collaboration</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { 
                title: 'Real-Time Updates', 
                desc: 'See changes instantly with WebSocket technology. No page refreshes needed.',
                icon: Zap,
                gradient: 'from-indigo-500 to-purple-500'
              },
              { 
                title: 'Role-Based Access', 
                desc: 'Control permissions with Owner, Manager, and Member roles for secure collaboration.',
                icon: Shield,
                gradient: 'from-purple-500 to-pink-500'
              },
              { 
                title: 'Drag & Drop', 
                desc: 'Intuitive task management with smooth drag-and-drop across columns.',
                icon: Layout,
                gradient: 'from-pink-500 to-red-500'
              },
              { 
                title: 'Secure Authentication', 
                desc: 'Enterprise-grade security with encrypted data and secure login.',
                icon: CheckCircle,
                gradient: 'from-red-500 to-orange-500'
              },
              { 
                title: 'Team Collaboration', 
                desc: 'Work together seamlessly with your entire team in real time.',
                icon: Users,
                gradient: 'from-orange-500 to-yellow-500'
              },
              { 
                title: 'Scalable Architecture', 
                desc: 'Built to grow with your team, from startup to enterprise.',
                icon: GitBranch,
                gradient: 'from-yellow-500 to-green-500'
              }
            ].map((feature, i) => {
              const Icon = feature.icon;
              return (
                <div key={i} className="bg-white rounded-xl p-8 hover:shadow-xl transition-all duration-300 border border-gray-100 group">
                  <div className={`w-14 h-14 bg-gradient-to-br ${feature.gradient} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{feature.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Teams Love It */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-bold mb-4">Why Teams Love TaskFlow</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">Built for the way modern teams work</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {[
              { title: 'Faster Collaboration', desc: 'Real-time updates mean no waiting. See what your team is doing as it happens.' },
              { title: 'No Page Refreshes', desc: 'Smooth, instant updates without interrupting your workflow or losing context.' },
              { title: 'Clear Task Ownership', desc: 'Know exactly who\'s responsible for what with clear assignments and tracking.' },
              { title: 'Built for Modern Teams', desc: 'Designed for remote, distributed, and agile teams that move fast.' }
            ].map((item, i) => (
              <div key={i} className="flex gap-4 p-6 rounded-xl hover:bg-indigo-50 transition-colors">
                <div className="flex-shrink-0">
                  <CheckCircle className="w-8 h-8 text-indigo-600" />
                </div>
                <div>
                  <h3 className="text-xl font-bold mb-2">{item.title}</h3>
                  <p className="text-gray-600">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Technology & Security */}
      <section id="security" className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-indigo-900 to-indigo-800 text-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-bold mb-4">Enterprise-Grade Security</h2>
            <p className="text-xl text-indigo-200 max-w-2xl mx-auto">Built with security and scalability at the core</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { title: 'Secure Backend', desc: 'Military-grade encryption and secure data storage protect your information.' },
              { title: 'Real-Time Architecture', desc: 'WebSocket connections with automatic reconnection and state synchronization.' },
              { title: 'Scalable Infrastructure', desc: 'Cloud-native architecture that grows with your team, from 5 to 5,000 users.' }
            ].map((item, i) => (
              <div key={i} className="bg-white/10 backdrop-blur-sm rounded-xl p-8 border border-white/20 hover:bg-white/15 transition-colors">
                <Shield className="w-12 h-12 text-indigo-300 mb-4" />
                <h3 className="text-xl font-bold mb-3">{item.title}</h3>
                <p className="text-indigo-200">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-indigo-50 to-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl sm:text-5xl font-bold mb-6">Start Collaborating in Real Time</h2>
          <p className="text-xl text-gray-600 mb-10">Join thousands of teams already working smarter with TaskFlow</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="px-8 py-4 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all font-semibold text-lg shadow-lg hover:shadow-xl hover:scale-105 transform">
              Get Started Free
            </button>
            <button className="px-8 py-4 bg-white text-indigo-600 rounded-lg hover:bg-gray-50 transition-all font-semibold text-lg border-2 border-indigo-200">
              Contact Sales
            </button>
          </div>
          <p className="text-gray-500 mt-6">No credit card required • Free forever plan available</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-lg flex items-center justify-center">
                  <Layout className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold text-white">TaskFlow</span>
              </div>
              <p className="text-sm">Real-time collaborative task management for modern teams.</p>
            </div>
            
            <div>
              <h4 className="text-white font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Pricing</a></li>
                <li><a href="#security" className="hover:text-white transition-colors">Security</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Updates</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-white font-semibold mb-4">Resources</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">Documentation</a></li>
                <li><a href="#" className="hover:text-white transition-colors">API Reference</a></li>
                <li><a href="#" className="hover:text-white transition-colors">GitHub</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Community</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-white font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">About</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm">
            <p>© 2024 TaskFlow. All rights reserved.</p>
            <div className="flex gap-6">
              <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
              <a href="#" className="hover:text-white transition-colors">Cookie Policy</a>
            </div>
          </div>
        </div>
      </footer>

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes slide-up {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes float {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-10px);
          }
        }

        .animate-fade-in {
          animation: fade-in 0.6s ease-out;
        }

        .animate-slide-up {
          animation: slide-up 0.6s ease-out;
        }

        .animate-slide-up-delay {
          animation: slide-up 0.6s ease-out 0.2s both;
        }

        .animate-slide-up-delay-2 {
          animation: slide-up 0.6s ease-out 0.4s both;
        }

        .animate-float {
          animation: float 3s ease-in-out infinite;
        }

        html {
          scroll-behavior: smooth;
        }
      `}</style>
    </div>
  );
}