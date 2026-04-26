import React, { useState, useEffect } from 'react';
import { FirebaseProvider, useAuth } from './components/FirebaseProvider';
import { Layout } from './components/Layout';
import { db, auth } from './lib/firebase';
import { 
  collection, 
  addDoc, 
  getDocs, 
  doc, 
  getDoc, 
  updateDoc, 
  query, 
  where, 
  orderBy, 
  Timestamp,
  serverTimestamp
} from 'firebase/firestore';
import { Homestay, Inquiry, OperationType, FirestoreErrorInfo } from './types';
import { 
  Search, 
  MapPin, 
  Utensils, 
  Phone, 
  MessageSquare, 
  ChevronRight, 
  Star,
  Camera,
  Loader2,
  AlertCircle,
  Clock,
  ArrowLeft,
  PlusCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';

// Error Handler
function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// --- Components ---

function HomeView({ onNavigate }: { onNavigate: (page: string, id?: string) => void }) {
  return (
    <div className="space-y-20">
      {/* Hero Section */}
      <section className="relative h-[600px] rounded-3xl overflow-hidden shadow-2xl">
        <img 
          src="https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=2070" 
          alt="Beautiful Homestay"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-natural-heading/30 backdrop-contrast-125 flex items-center justify-center text-center p-6">
          <div className="max-w-3xl">
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-5xl md:text-7xl font-serif font-bold text-white mb-6 leading-tight"
            >
              The Heart of <br/> <span className="text-natural-accent">Authentic</span> Living
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-xl text-white/90 mb-10 font-sans max-w-xl mx-auto leading-relaxed"
            >
              Nestled in nature. Surrounded by heritage. Find your home away from home in the most serene landscapes.
            </motion.p>
            <motion.button 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              onClick={() => onNavigate('list')}
              className="bg-natural-primary hover:bg-natural-primary/90 text-white px-10 py-4 rounded-full text-lg font-sans font-bold transition-all shadow-xl shadow-natural-primary/30"
            >
              Explore Stays
            </motion.button>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section>
        <div className="flex flex-col items-center text-center mb-16">
          <h2 className="text-xs font-sans uppercase tracking-[0.2em] font-bold text-natural-primary mb-3">Our Core Values</h2>
          <h3 className="text-4xl md:text-5xl font-serif font-bold text-natural-heading">Experience Rural Luxury</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {[
            { 
              title: "Home-Grown Goodness", 
              desc: "From farm-to-table traditional recipes prepared with estate-grown ingredients.", 
              icon: Utensils,
              color: "bg-natural-accent text-natural-primary" 
            },
            { 
              title: "Architectural Heritage", 
              desc: "Stay in ancestral homes built with timber, clay, and centuries of stories.", 
              icon: MapPin,
              color: "bg-[#EBE7DF] text-natural-text" 
            },
            { 
              title: "Serene Landscapes", 
              desc: "Wake up to bird songs and the aroma of fresh coffee plantations.", 
              icon: Star,
              color: "bg-[#A68A64]/20 text-[#A68A64]" 
            }
          ].map((item, idx) => (
            <div key={idx} className="bg-white p-10 rounded-[2.5rem] border border-natural-border shadow-sm hover:shadow-xl transition-all group">
              <div className={cn("size-16 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform", item.color)}>
                <item.icon className="size-8" />
              </div>
              <h3 className="text-2xl font-serif font-bold mb-4 text-natural-heading">{item.title}</h3>
              <p className="text-natural-muted font-sans leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function ListView({ onNavigate }: { onNavigate: (page: string, id?: string) => void }) {
  const [homestays, setHomestays] = useState<Homestay[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHomestays = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, 'homestays'));
        const list = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Homestay));
        setHomestays(list);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'homestays');
      } finally {
        setLoading(false);
      }
    };
    fetchHomestays();
  }, []);

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
      <Loader2 className="animate-spin text-natural-primary size-10" />
      <p className="text-natural-muted font-sans uppercase tracking-widest text-xs font-bold">Discovering your path...</p>
    </div>
  );

  return (
    <div className="space-y-12">
      <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-6">
        <div>
          <h2 className="text-xs font-sans uppercase tracking-[0.2em] font-bold text-natural-primary mb-3">The Selection</h2>
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-natural-heading">Homestays</h1>
        </div>
        <div className="text-sm font-sans font-bold text-natural-primary bg-natural-accent/50 px-4 py-2 rounded-full border border-natural-accent">
          {homestays.length} CURATED STAYS
        </div>
      </div>

      {homestays.length === 0 ? (
        <div className="bg-natural-sidebar border-2 border-dashed border-natural-border rounded-[2.5rem] p-20 text-center">
          <div className="bg-white size-20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
            <Search className="text-natural-muted size-8" />
          </div>
          <h3 className="text-2xl font-serif font-bold text-natural-heading mb-3">A quiet season</h3>
          <p className="text-natural-muted mb-8 max-w-sm mx-auto">We're waiting for hosts to open their doors. Why not list your property today?</p>
          <button 
            onClick={() => onNavigate('add')}
            className="bg-natural-primary text-white px-8 py-3 rounded-full font-sans font-bold hover:bg-natural-primary/90 shadow-lg shadow-natural-primary/20 transition-all"
          >
            Host your HomeStay
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {homestays.map((hs) => (
            <motion.div 
              key={hs.id}
              layoutId={hs.id}
              onClick={() => onNavigate('details', hs.id)}
              className="bg-white rounded-[2.5rem] overflow-hidden border border-natural-border shadow-sm hover:shadow-2xl transition-all cursor-pointer group"
            >
              <div className="relative h-72 overflow-hidden">
                <img 
                  src={hs.imageUrl || 'https://images.unsplash.com/photo-1449156001431-ca59702ba0a2?auto=format&fit=crop&q=80&w=1000'} 
                  alt={hs.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute top-6 right-6 bg-white shadow-xl px-4 py-2 rounded-2xl text-natural-heading font-serif font-bold text-lg ring-1 ring-black/5">
                  ₹{hs.price}<span className="text-xs font-sans font-semibold text-natural-muted uppercase ml-1">nt</span>
                </div>
              </div>
              <div className="p-8">
                <div className="flex items-center gap-2 text-natural-primary mb-4">
                  <MapPin className="size-4" />
                  <span className="text-xs font-sans font-bold uppercase tracking-widest">{hs.location || 'Local Region'}</span>
                </div>
                <h3 className="text-2xl font-serif font-bold mb-3 text-natural-heading group-hover:text-natural-primary transition-colors">{hs.name}</h3>
                <p className="text-natural-muted font-sans text-sm line-clamp-2 mb-6 leading-relaxed">
                  {hs.description}
                </p>
                <div className="flex items-center justify-between pt-6 border-t border-natural-border">
                  <div className="flex items-center gap-2 text-natural-primary">
                    <Utensils className="size-4" />
                    <span className="text-xs font-sans font-bold uppercase tracking-wider">Traditional Menu</span>
                  </div>
                  <div className="size-10 rounded-full bg-natural-sidebar flex items-center justify-center group-hover:bg-natural-primary group-hover:text-white transition-colors">
                    <ChevronRight className="size-5 transition-all group-hover:translate-x-0.5" />
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

function DetailsView({ id, onNavigate }: { id: string, onNavigate: (page: string, id?: string) => void }) {
  const { user } = useAuth();
  const [hs, setHs] = useState<Homestay | null>(null);
  const [loading, setLoading] = useState(true);
  const [inquiryName, setInquiryName] = useState('');
  const [inquiryMessage, setInquiryMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [showMenuForm, setShowMenuForm] = useState(false);
  const [newMenu, setNewMenu] = useState('');

  useEffect(() => {
    const fetchHs = async () => {
      try {
        const docRef = doc(db, 'homestays', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setHs({ id: docSnap.id, ...docSnap.data() } as Homestay);
          setNewMenu(docSnap.data().menu || '');
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `homestays/${id}`);
      } finally {
        setLoading(false);
      }
    };
    fetchHs();
  }, [id]);

  const handleInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquiryName || !inquiryMessage) return;
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'inquiries'), {
        homestayId: id,
        name: inquiryName,
        message: inquiryMessage,
        createdAt: serverTimestamp()
      });
      setSuccess(true);
      setInquiryName('');
      setInquiryMessage('');
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'inquiries');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateMenu = async () => {
    if (!hs) return;
    setSubmitting(true);
    try {
      const docRef = doc(db, 'homestays', id);
      await updateDoc(docRef, { 
        menu: newMenu,
        updatedAt: serverTimestamp()
      });
      setHs({ ...hs, menu: newMenu });
      setShowMenuForm(false);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `homestays/${id}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[400px]">
      <Loader2 className="animate-spin text-natural-primary size-10" />
    </div>
  );

  if (!hs) return <div className="text-center py-20 font-serif text-2xl">Property not found.</div>;

  const isOwner = user?.uid === hs.hostId;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
      <div className="lg:col-span-2 space-y-12">
        <button 
          onClick={() => onNavigate('list')}
          className="group flex items-center gap-2 text-natural-muted hover:text-natural-primary transition-colors font-sans text-sm font-bold uppercase tracking-widest"
        >
          <ArrowLeft className="size-4 group-hover:-translate-x-1 transition-transform" />
          Browse Selection
        </button>

        <section className="space-y-10">
          <div className="relative h-[500px] rounded-[3rem] overflow-hidden shadow-2xl">
            <img 
              src={hs.imageUrl || 'https://images.unsplash.com/photo-1449156001431-ca59702ba0a2?auto=format&fit=crop&q=80&w=1000'}
              alt={hs.name}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-8">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-natural-primary font-sans font-bold uppercase tracking-[0.2em] text-xs">
                <MapPin className="size-4" />
                <span>{hs.location || 'Natural Haven'}</span>
              </div>
              <h1 className="text-5xl md:text-6xl font-serif font-bold text-natural-heading">{hs.name}</h1>
              <div className="flex items-center gap-6 text-natural-muted font-sans font-medium">
                <div className="flex items-center gap-1.5">
                  <Star className="size-5 text-[#A68A64] fill-[#A68A64]" />
                  <span className="font-bold text-natural-heading">4.92</span>
                  <span className="text-sm opacity-60">(42 Reviews)</span>
                </div>
                <div className="w-1 h-1 bg-natural-border rounded-full" />
                <div className="flex items-center gap-1.5">
                  <Clock className="size-5" />
                  <span>24h Support</span>
                </div>
              </div>
            </div>
            <div className="bg-natural-sidebar px-10 py-6 rounded-[2rem] border border-natural-border text-center flex flex-col items-center justify-center min-w-[180px]">
              <div className="text-3xl font-serif font-bold text-natural-heading">₹{hs.price}</div>
              <div className="text-xs font-sans font-bold text-natural-primary uppercase tracking-widest mt-1">per night</div>
            </div>
          </div>

          <div className="font-serif">
            <h3 className="text-2xl font-bold mb-6 text-natural-heading">The Experience</h3>
            <p className="text-natural-text text-lg leading-relaxed whitespace-pre-line font-sans opacity-80">
              {hs.description}
            </p>
          </div>

          <div className="bg-[#F2F0E9] rounded-[3rem] p-10 border border-natural-border relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-[0.05] group-hover:scale-110 transition-transform">
               <Utensils className="size-48 text-natural-heading" />
            </div>
            <div className="relative z-10 space-y-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="bg-natural-primary p-3 rounded-full text-white shadow-lg">
                    <Utensils className="size-6" />
                  </div>
                  <h3 className="text-3xl font-serif font-bold text-natural-heading">Today's Daily Menu</h3>
                </div>
                {isOwner && (
                  <button 
                    onClick={() => setShowMenuForm(!showMenuForm)}
                    className="text-natural-primary hover:underline text-sm font-sans font-bold uppercase tracking-[0.2em] decoration-2 underline-offset-4"
                  >
                    Update
                  </button>
                )}
              </div>
              
              {showMenuForm ? (
                <div className="space-y-4">
                  <textarea 
                    value={newMenu}
                    onChange={(e) => setNewMenu(e.target.value)}
                    className="w-full p-6 font-sans rounded-3xl border border-natural-border bg-white focus:ring-2 focus:ring-natural-primary focus:border-natural-primary outline-none min-h-[150px] shadow-inner"
                    placeholder="Enter today's local delicacies..."
                  />
                  <div className="flex gap-4">
                    <button 
                      onClick={handleUpdateMenu}
                      disabled={submitting}
                      className="bg-natural-primary text-white px-8 py-3 rounded-full font-sans font-bold hover:bg-natural-primary/90 disabled:opacity-50 transition-all shadow-lg shadow-natural-primary/20"
                    >
                      {submitting ? 'Updating...' : 'Save Changes'}
                    </button>
                    <button 
                      onClick={() => setShowMenuForm(false)}
                      className="bg-white text-natural-muted px-8 py-3 rounded-full font-sans font-bold hover:text-natural-heading transition-colors border border-natural-border"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-white/50 backdrop-blur-sm p-8 rounded-[2rem] border border-natural-border/50">
                  <p className="text-natural-text text-xl font-medium whitespace-pre-line leading-relaxed italic opacity-90">
                    {hs.menu || "Fresh seasonal ingredients are being prepared. Inquire to get today's special!"}
                  </p>
                  <div className="mt-8 flex items-center gap-2">
                    <span className="w-2 h-2 bg-natural-primary rounded-full animate-pulse" />
                    <span className="text-xs font-sans font-bold text-natural-primary uppercase tracking-[0.2em]">Verified Organic</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

      <div className="space-y-8">
        <div className="bg-white p-10 rounded-[3rem] border border-natural-border shadow-xl sticky top-32">
          <h3 className="text-2xl font-serif font-bold mb-8 text-natural-heading">Inquire Now</h3>
          <form onSubmit={handleInquiry} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-sans uppercase tracking-widest font-bold text-natural-muted ml-1">Guest Name</label>
              <input 
                type="text" 
                required
                value={inquiryName}
                onChange={(e) => setInquiryName(e.target.value)}
                className="w-full p-4 bg-natural-sidebar border border-natural-border rounded-2xl focus:ring-2 focus:ring-natural-primary focus:bg-white outline-none font-sans transition-all"
                placeholder="How shall we address you?"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-sans uppercase tracking-widest font-bold text-natural-muted ml-1">Your Message</label>
              <textarea 
                required
                value={inquiryMessage}
                onChange={(e) => setInquiryMessage(e.target.value)}
                className="w-full p-4 bg-natural-sidebar border border-natural-border rounded-2xl focus:ring-2 focus:ring-natural-primary focus:bg-white outline-none font-sans min-h-[140px] transition-all"
                placeholder="Preferred dates, food allergies, or any requests..."
              />
            </div>
            <button 
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-3 bg-natural-primary text-white p-5 rounded-2xl font-sans font-bold hover:bg-natural-primary/90 active:scale-[0.98] transition-all disabled:opacity-50 shadow-xl shadow-natural-primary/20"
            >
              {submitting ? <Loader2 className="animate-spin size-5" /> : <MessageSquare className="size-5" />}
              Send Inquiry
            </button>
          </form>

          {success && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 p-4 bg-natural-accent text-natural-primary rounded-2xl flex items-center gap-3 text-sm font-bold border border-natural-primary/20"
            >
              <PlusCircle className="size-5" />
              Your message is on the way!
            </motion.div>
          )}

          <div className="mt-10 pt-10 border-t border-natural-border">
            <h4 className="text-xs font-sans uppercase tracking-widest font-bold text-natural-muted mb-6">Direct Connect</h4>
            <a 
              href={`tel:${hs.phone || ''}`}
              className="flex items-center gap-4 p-5 border-2 border-natural-primary text-natural-primary rounded-2xl hover:bg-natural-primary hover:text-white transition-all font-sans font-bold group"
            >
              <div className="bg-natural-accent p-2 rounded-xl group-hover:bg-white/20 transition-colors">
                <Phone className="size-5" />
              </div>
              <span className="flex-1">{hs.phone || 'Call Host'}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

function AddEditView({ onNavigate }: { onNavigate: (page: string, id?: string) => void }) {
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [location, setLocation] = useState('');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSubmitting(true);
    setError('');

    try {
      const docRef = await addDoc(collection(db, 'homestays'), {
        name,
        price,
        description,
        imageUrl: imageUrl || 'https://images.unsplash.com/photo-1449156001431-ca59702ba0a2?auto=format&fit=crop&q=80&w=1000',
        location,
        phone,
        hostId: user.uid,
        menu: 'Not updated yet',
        updatedAt: serverTimestamp()
      });
      onNavigate('details', docRef.id);
    } catch (err: any) {
      console.error(err);
      setError('Registration failed. Please check your connection and try again.');
      handleFirestoreError(err, OperationType.CREATE, 'homestays');
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) return (
    <div className="text-center py-40 bg-white rounded-[3rem] border border-natural-border shadow-sm">
      <div className="bg-natural-accent size-24 rounded-full flex items-center justify-center mx-auto mb-8">
        <Home className="text-natural-primary size-10" />
      </div>
      <h2 className="text-3xl font-serif font-bold text-natural-heading mb-4">Join our Community</h2>
      <p className="text-natural-muted font-sans max-w-sm mx-auto mb-8 leading-relaxed">Sign in with your account to start hosting travelers from around the world.</p>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-12 text-center">
        <h2 className="text-xs font-sans uppercase tracking-[0.3em] font-bold text-natural-primary mb-4">Host Program</h2>
        <h1 className="text-5xl font-serif font-bold text-natural-heading">List Your Home</h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-12 rounded-[3.5rem] border border-natural-border shadow-2xl space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="space-y-3">
            <label className="text-sm font-sans font-bold text-natural-heading uppercase tracking-widest ml-1">Homestay Name</label>
            <input 
              type="text" required
              value={name} onChange={(e) => setName(e.target.value)}
              className="w-full p-5 bg-natural-sidebar border border-natural-border rounded-3xl focus:ring-2 focus:ring-natural-primary focus:bg-white outline-none font-sans transition-all"
              placeholder="e.g. Malnad Heritage Lodge"
            />
          </div>
          <div className="space-y-3">
            <label className="text-sm font-sans font-bold text-natural-heading uppercase tracking-widest ml-1">Price per Night (₹)</label>
            <input 
              type="text" required
              value={price} onChange={(e) => setPrice(e.target.value)}
              className="w-full p-5 bg-natural-sidebar border border-natural-border rounded-3xl focus:ring-2 focus:ring-natural-primary focus:bg-white outline-none font-sans transition-all"
              placeholder="e.g. 2500"
            />
          </div>
        </div>

        <div className="space-y-3">
          <label className="text-sm font-sans font-bold text-natural-heading uppercase tracking-widest ml-1">Property Description</label>
          <textarea 
            required
            value={description} onChange={(e) => setDescription(e.target.value)}
            className="w-full p-5 bg-natural-sidebar border border-natural-border rounded-3xl focus:ring-2 focus:ring-natural-primary focus:bg-white outline-none font-sans min-h-[180px] transition-all leading-relaxed"
            placeholder="Share the history, architecture, and the surrounding nature..."
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="space-y-3">
            <label className="text-sm font-sans font-bold text-natural-heading uppercase tracking-widest ml-1">Location Selection</label>
            <div className="relative">
              <MapPin className="absolute left-5 top-5 text-natural-muted size-5" />
              <input 
                type="text" required
                value={location} onChange={(e) => setLocation(e.target.value)}
                className="w-full p-5 pl-12 bg-natural-sidebar border border-natural-border rounded-3xl focus:ring-2 focus:ring-natural-primary focus:bg-white outline-none font-sans transition-all"
                placeholder="e.g. Coorg, Karnataka"
              />
            </div>
          </div>
          <div className="space-y-3">
            <label className="text-sm font-sans font-bold text-natural-heading uppercase tracking-widest ml-1">Direct Contact</label>
            <div className="relative">
              <Phone className="absolute left-5 top-5 text-natural-muted size-5" />
              <input 
                type="tel" required
                value={phone} onChange={(e) => setPhone(e.target.value)}
                className="w-full p-5 pl-12 bg-natural-sidebar border border-natural-border rounded-3xl focus:ring-2 focus:ring-natural-primary focus:bg-white outline-none font-sans transition-all"
                placeholder="+91 00000 00000"
              />
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <label className="text-sm font-sans font-bold text-natural-heading uppercase tracking-widest ml-1">Cover Photography URL</label>
          <div className="bg-natural-sidebar border-2 border-dashed border-natural-border rounded-[2rem] p-6 flex items-center gap-4 group hover:bg-natural-accent/20 transition-all">
            <Camera className="text-natural-muted size-8 group-hover:scale-110 transition-transform" />
            <input 
              type="url"
              value={imageUrl} onChange={(e) => setImageUrl(e.target.value)}
              className="flex-1 bg-transparent border-none outline-none font-sans text-sm italic"
              placeholder="Paste a direct image link (Unsplash or Pinterest)"
            />
          </div>
        </div>

        {error && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-5 bg-red-50 text-red-700 rounded-3xl border border-red-200 flex items-start gap-3">
            <AlertCircle className="size-5 shrink-0 mt-0.5" />
            <p className="text-sm font-bold font-sans uppercase tracking-tight">{error}</p>
          </motion.div>
        )}

        <div className="flex flex-col sm:flex-row gap-6 pt-6">
          <button 
            type="submit"
            disabled={submitting}
            className="flex-[2] bg-natural-primary text-white p-5 rounded-[2rem] font-sans font-bold text-lg hover:bg-natural-primary/90 transition-all disabled:opacity-50 flex items-center justify-center gap-3 shadow-2xl shadow-natural-primary/20"
          >
            {submitting ? <Loader2 className="animate-spin size-6" /> : null}
            Publish Property
          </button>
          <button 
            type="button"
            onClick={() => onNavigate('home')}
            className="flex-1 px-8 py-5 bg-white text-natural-muted rounded-[2rem] font-sans font-bold uppercase tracking-widest hover:text-natural-heading hover:bg-natural-sidebar border border-natural-border transition-all"
          >
            Go Back
          </button>
        </div>
      </form>
    </div>
  );
}

// --- Main App ---

type Page = 'home' | 'list' | 'add' | 'details';

export default function App() {
  const [page, setPage] = useState<Page>('home');
  const [selectedHsId, setSelectedHsId] = useState<string | null>(null);

  const navigate = (newPage: string, id?: string) => {
    setPage(newPage as Page);
    if (id) setSelectedHsId(id);
    window.scrollTo(0, 0);
  };

  return (
    <FirebaseProvider>
      <Layout onNavigate={navigate}>
        <AnimatePresence mode="wait">
          {page === 'home' && (
            <motion.div key="home" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <HomeView onNavigate={navigate} />
            </motion.div>
          )}
          {page === 'list' && (
            <motion.div key="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <ListView onNavigate={navigate} />
            </motion.div>
          )}
          {page === 'details' && selectedHsId && (
            <motion.div key="details" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <DetailsView id={selectedHsId} onNavigate={navigate} />
            </motion.div>
          )}
          {page === 'add' && (
            <motion.div key="add" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <AddEditView onNavigate={navigate} />
            </motion.div>
          )}
        </AnimatePresence>
      </Layout>
    </FirebaseProvider>
  );
}
