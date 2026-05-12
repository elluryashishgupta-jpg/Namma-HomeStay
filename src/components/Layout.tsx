import React from 'react';
import { useAuth } from './FirebaseProvider';
import { LogIn, LogOut, Home, PlusCircle, User as UserIcon, Star, Inbox } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

export function Layout({ children, onNavigate }: { children: React.ReactNode, onNavigate: (page: string) => void }) {
  const { user, signInWithGoogle, logout } = useAuth();

  return (
    <div className="min-h-screen bg-natural-bg font-sans text-natural-text">
      {/* Texture Overlay */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] mix-blend-multiply bg-[url('https://www.transparenttextures.com/patterns/natural-paper.png')] z-[-1]"></div>

      <nav className="sticky top-0 z-50 bg-natural-bg/80 backdrop-blur-md border-b border-natural-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            <div 
              className="flex items-center gap-3 cursor-pointer group"
              onClick={() => onNavigate('home')}
            >
              <div className="bg-natural-primary p-2 rounded-full shadow-sm group-hover:scale-105 transition-transform">
                <Home className="text-white size-6" />
              </div>
              <span className="text-2xl font-serif font-bold text-natural-heading tracking-tight">Namma <span className="text-natural-primary">HomeStay</span></span>
            </div>

            <div className="flex items-center gap-8">
              <div className="hidden md:flex items-center gap-6 text-sm font-sans uppercase tracking-widest font-semibold text-natural-muted">
                <button 
                  onClick={() => onNavigate('list')}
                  className="hover:text-natural-primary transition-colors cursor-pointer"
                >
                  Explore
                </button>
                {user && (
                  <>
                    <button 
                      onClick={() => onNavigate('inbox')}
                      className="hover:text-natural-primary transition-colors cursor-pointer"
                    >
                      Inquiry Box
                    </button>
                    <button 
                      onClick={() => onNavigate('add')}
                      className="hover:text-natural-primary transition-colors cursor-pointer"
                    >
                      Add Property
                    </button>
                  </>
                )}
              </div>
              
              {user ? (
                <div className="flex items-center gap-4 pl-6 border-l border-natural-border">
                  <div className="flex items-center gap-2">
                    <img 
                      src={user.photoURL || ''} 
                      alt={user.displayName || 'User'} 
                      className="size-8 rounded-full ring-2 ring-natural-border"
                    />
                    <span className="hidden lg:inline text-sm font-medium text-natural-muted truncate max-w-[100px]">{user.displayName}</span>
                  </div>
                  <button 
                    onClick={logout}
                    className="p-2 text-natural-muted hover:text-natural-primary transition-colors"
                    title="Logout"
                  >
                    <LogOut className="size-5" />
                  </button>
                </div>
              ) : (
                <button 
                  onClick={signInWithGoogle}
                  className="flex items-center gap-2 bg-natural-primary text-white px-6 py-2.5 rounded-full font-sans text-sm font-semibold hover:bg-natural-primary/90 transition-all active:scale-95 shadow-lg shadow-natural-primary/20"
                >
                  <LogIn className="size-4" />
                  Host Login
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Bottom Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-xl border-t border-natural-border px-6 py-3 pb-8 flex justify-between items-center text-natural-muted shadow-[0_-8px_30px_rgb(0,0,0,0.04)]">
        <button 
          onClick={() => onNavigate('home')}
          className="flex flex-col items-center gap-1 group"
        >
          <Home className="size-6 group-active:scale-90 transition-transform" />
          <span className="text-[10px] font-bold uppercase tracking-wider">Home</span>
        </button>
        <button 
          onClick={() => onNavigate('list')}
          className="flex flex-col items-center gap-1 group"
        >
          <div className="relative">
            <PlusCircle className="size-6 rotate-45 group-active:scale-90 transition-transform" />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider">Explore</span>
        </button>
        <button 
          onClick={() => onNavigate('inbox')}
          className="flex flex-col items-center gap-1 group"
        >
          <div className="relative">
            <Inbox className="size-6 group-active:scale-90 transition-transform" />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider">Messages</span>
        </button>
        <button 
          onClick={() => onNavigate('add')}
          className="flex flex-col items-center gap-1 group"
        >
          <div className="bg-natural-primary text-white p-2 rounded-xl -mt-8 shadow-xl shadow-natural-primary/30">
            <PlusCircle className="size-6" />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-natural-primary">Host</span>
        </button>
        <div className="flex flex-col items-center gap-1 opacity-40 grayscale cursor-not-allowed">
          <Star className="size-6" />
          <span className="text-[10px] font-bold uppercase tracking-wider">Saved</span>
        </div>
        <button 
          onClick={() => user ? logout() : signInWithGoogle()}
          className="flex flex-col items-center gap-1 group"
        >
          {user ? (
            <img src={user.photoURL || ''} className="size-6 rounded-full border border-natural-border" alt="Profile" />
          ) : (
            <UserIcon className="size-6" />
          )}
          <span className="text-[10px] font-bold uppercase tracking-wider">{user ? 'Logout' : 'Login'}</span>
        </button>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 pb-32 md:pb-10">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          {children}
        </motion.div>
      </main>

      <footer className="bg-natural-heading text-natural-sidebar/60 py-16 mt-20 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            <div className="md:col-span-2">
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-natural-primary/20 p-2 rounded-full">
                  <Home className="text-natural-primary size-6" />
                </div>
                <span className="text-white text-2xl font-serif font-bold">Namma HomeStay</span>
              </div>
              <p className="text-lg leading-relaxed max-w-sm">
                Authentic local experiences through the warmth of traditional homestays.
              </p>
            </div>
            <div>
              <h4 className="text-white font-serif text-lg font-bold mb-6">Quick Links</h4>
              <ul className="space-y-3 text-sm font-sans uppercase tracking-wider font-medium">
                <li><button onClick={() => onNavigate('home')} className="hover:text-natural-primary transition-colors">Home</button></li>
                <li><button onClick={() => onNavigate('list')} className="hover:text-natural-primary transition-colors">Explore</button></li>
                <li><button onClick={() => onNavigate('add')} className="hover:text-natural-primary transition-colors">Host a Stay</button></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-serif text-lg font-bold mb-6">Contact</h4>
              <p className="text-sm">hello@nammahomestay.com</p>
              <div className="mt-8 text-xs font-sans text-natural-sidebar/40">
                © 2026 Namma HomeStay. <br/>Experience the nature.
              </div>
            </div>
          </div>
        </div>
        {/* Abstract background element */}
        <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-natural-primary/5 rounded-full blur-3xl"></div>
      </footer>
    </div>
  );
}
