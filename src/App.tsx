import React, { useState, useEffect } from 'react';
import { FirebaseProvider, useAuth } from './components/FirebaseProvider';
import { Layout } from './components/Layout';
import { db, auth, storage } from './lib/firebase';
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
  onSnapshot,
  Timestamp,
  serverTimestamp
} from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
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
  PlusCircle,
  Upload,
  CheckCircle2,
  Trash2,
  ShieldCheck,
  Zap,
  Map,
  Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';

const DEFAULT_IMAGES = [
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=1000',
  'https://images.unsplash.com/photo-1449156001431-ca59702ba0a2?auto=format&fit=crop&q=80&w=1000',
  'https://images.unsplash.com/photo-1542718610-a1d656d1884c?auto=format&fit=crop&q=80&w=1000',
  'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&q=80&w=1000'
];

function getRandomDefaultImage() {
  return DEFAULT_IMAGES[Math.floor(Math.random() * DEFAULT_IMAGES.length)];
}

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

// --- Views ---

function InquiryBoxView({ onNavigate }: { onNavigate: (page: string, id?: string) => void }) {
  const { user } = useAuth();
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [homestays, setHomestays] = useState<Homestay[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    // Fetch user's homestays to filter inquiries
    const qHs = query(collection(db, 'homestays'), where('hostId', '==', user.uid));
    const unsubscribeHs = onSnapshot(qHs, (snapshot) => {
      const hsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Homestay));
      setHomestays(hsData);
      
      const hsIds = hsData.map(h => h.id);
      if (hsIds.length === 0) {
        setInquiries([]);
        setLoading(false);
        return;
      }

      // Fetch inquiries for these homestays
      const qInq = query(collection(db, 'inquiries'), where('homestayId', 'in', hsIds), orderBy('createdAt', 'desc'));
      const unsubscribeInq = onSnapshot(qInq, (inqSnapshot) => {
        setInquiries(inqSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Inquiry)));
        setLoading(false);
      }, (error) => {
        handleFirestoreError(error, OperationType.GET, 'inquiries');
        setLoading(false);
      });

      return () => unsubscribeInq();
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'homestays');
      setLoading(false);
    });

    return () => unsubscribeHs();
  }, [user]);

  if (loading) return (
    <div className="flex items-center justify-center min-h-[400px]">
      <Loader2 className="animate-spin text-natural-primary size-10" />
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div className="space-y-4">
          <h2 className="text-xs font-sans uppercase tracking-[0.3em] font-bold text-natural-primary">Host Management</h2>
          <h1 className="text-6xl font-serif font-bold text-natural-heading">Inquiry Box</h1>
        </div>
        <div className="bg-natural-accent px-6 py-3 rounded-full flex items-center gap-3 border border-natural-primary/10">
          <div className="size-2 bg-natural-primary rounded-full animate-pulse" />
          <span className="text-sm font-bold text-natural-heading">{inquiries.length} Active Requests</span>
        </div>
      </div>

      {inquiries.length === 0 ? (
        <div className="bg-white p-20 rounded-[3rem] border border-natural-border text-center shadow-sm">
          <div className="bg-natural-sidebar size-20 rounded-full flex items-center justify-center mx-auto mb-6">
            <MessageSquare className="text-natural-muted size-8" />
          </div>
          <h3 className="text-2xl font-serif font-bold text-natural-heading mb-2">Silence is Golden</h3>
          <p className="text-natural-muted font-sans">Wait for travelers to reach out. Your stories will attract them soon!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {inquiries.map((inq) => {
            const hs = homestays.find(h => h.id === inq.homestayId);
            return (
              <motion.div 
                key={inq.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white p-8 rounded-[2.5rem] border border-natural-border shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group"
              >
                <div className="flex justify-between items-start mb-6">
                  <div className="bg-natural-sidebar px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest text-natural-primary border border-natural-primary/10">
                    {hs?.name || 'My Property'}
                  </div>
                  <span className="text-[10px] text-natural-muted font-bold uppercase tracking-tighter">
                    {inq.createdAt?.toDate().toLocaleDateString() || 'Today'}
                  </span>
                </div>
                
                <h3 className="text-2xl font-serif font-bold text-natural-heading mb-2">{inq.name}</h3>
                <p className="text-natural-muted text-sm font-sans mb-8 italic leading-relaxed line-clamp-4">
                  "{inq.message}"
                </p>

                <div className="flex gap-3 pt-6 border-t border-natural-border">
                  <a 
                    href={`tel:${inq.phone || ''}`}
                    className="flex-1 flex items-center justify-center gap-2 bg-natural-primary text-white py-4 rounded-2xl font-sans font-bold hover:bg-natural-primary/90 transition-all text-xs uppercase tracking-widest"
                  >
                    <Phone className="size-4" />
                    Call
                  </a>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// --- Views ---

function HomeView({ onTranslate, onNavigate }: { onTranslate?: () => void, onNavigate: (page: string, id?: string) => void }) {
  const { user } = useAuth();

  const categories = [
    { name: 'Heritage', icon: '🏛️', tag: 'heritage' },
    { name: 'Nature', icon: '🌲', tag: 'nature' },
    { name: 'Budget', icon: '💰', tag: 'budget' },
    { name: 'Luxury', icon: '✨', tag: 'luxury' },
    { name: 'Traditional', icon: '🍛', tag: 'food' },
    { name: 'Remote', icon: '⛰️', tag: 'remote' },
  ];

  return (
    <div className="space-y-12">
      {/* Mobile Welcome */}
      {user && (
        <div className="md:hidden flex items-center gap-4 bg-natural-sidebar p-6 rounded-[2rem] border border-natural-border shadow-sm">
          <img src={user.photoURL || ''} className="size-12 rounded-full border-2 border-white ring-1 ring-natural-border" alt="Profile" />
          <div>
            <h2 className="text-xl font-serif font-bold text-natural-heading">Namaste, {user.displayName?.split(' ')[0]}!</h2>
            <p className="text-xs font-sans font-bold text-natural-primary uppercase tracking-widest">Ready for a stay?</p>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="relative h-[450px] md:h-[600px] rounded-[3rem] overflow-hidden shadow-2xl">
        <img 
          src="https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=2070" 
          alt="Beautiful Homestay"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-natural-heading/30 backdrop-contrast-125 flex items-center justify-center text-center p-6">
          <div className="max-w-3xl">
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl md:text-7xl font-serif font-bold text-white mb-6 leading-tight"
            >
              The Heart of <br/> <span className="text-natural-accent">Authentic</span> Living
            </motion.h1>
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

      {/* Category Bubbles - Pratham Chikitse Style */}
      <section className="space-y-8">
        <div className="relative max-w-2xl mx-auto md:-mt-16 z-20 px-2">
          <div className="bg-white rounded-[2.5rem] p-4 shadow-2xl border border-natural-border flex items-center gap-4">
            <div className="bg-natural-accent p-3 rounded-2xl text-natural-primary">
              <Search className="size-6" />
            </div>
            <input 
              type="text" 
              placeholder="Search for homestays, locations or amenities..."
              className="flex-1 bg-transparent border-none outline-none font-sans font-medium text-natural-heading placeholder:text-natural-muted/40"
              onFocus={() => onNavigate('list')}
            />
          </div>
        </div>

        <div className="flex items-center justify-between px-2">
          <h3 className="text-lg font-serif font-bold text-natural-heading">Browse Categories</h3>
          <button onClick={() => onNavigate('list')} className="text-xs font-sans font-bold text-natural-primary uppercase tracking-widest hover:underline">View All</button>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide px-2">
          {categories.map((cat) => (
            <button 
              key={cat.name}
              onClick={() => onNavigate('list')}
              className="flex-shrink-0 flex flex-col items-center gap-3 group"
            >
              <div className="size-20 bg-white rounded-[2rem] border border-natural-border shadow-sm flex items-center justify-center text-3xl group-active:scale-90 transition-all group-hover:border-natural-primary group-hover:shadow-lg">
                {cat.icon}
              </div>
              <span className="text-[11px] font-sans font-bold uppercase tracking-widest text-natural-muted group-hover:text-natural-primary transition-colors">
                {cat.name}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Values Section */}
      <section className="bg-natural-sidebar rounded-[4rem] p-12 md:p-20 border border-natural-border">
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
              <div className="relative h-72 overflow-hidden bg-natural-sidebar">
                <img 
                  src={hs.imageUrl || DEFAULT_IMAGES[1]} 
                  alt={hs.name}
                  referrerPolicy="no-referrer"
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
                <h3 className="text-2xl font-serif font-bold mb-3 text-natural-heading group-hover:text-natural-primary transition-colors tracking-tight">{hs.name}</h3>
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
  const [inquiryPhone, setInquiryPhone] = useState('');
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
          const data = docSnap.id ? { id: docSnap.id, ...docSnap.data() } as Homestay : null;
          setHs(data);
          setNewMenu(docSnap.data().todayMenu || '');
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
        phone: inquiryPhone,
        message: inquiryMessage,
        createdAt: serverTimestamp()
      });
      setSuccess(true);
      setInquiryName('');
      setInquiryPhone('');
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
        todayMenu: newMenu,
        updatedAt: serverTimestamp()
      });
      setHs({ ...hs, todayMenu: newMenu });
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

  const gallery = [
    { label: 'Cover', url: hs.imageUrl },
    { label: 'Bedroom', url: hs.roomImageUrl },
    { label: 'Toilet/Washroom', url: hs.toiletImageUrl },
    { label: 'Farm/Garden', url: hs.farmImageUrl }
  ].filter(img => img.url);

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
          <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-8 pb-6 border-b border-natural-border">
            <div className="space-y-4 flex-1">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 text-natural-primary font-sans font-bold uppercase tracking-[0.25em] text-sm">
                  <MapPin className="size-4" />
                  <span>{hs.location || 'Natural Haven'}</span>
                </div>
                {hs.isVerified && (
                  <div className="flex items-center gap-1 bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border border-emerald-100">
                    <ShieldCheck className="size-3" />
                    Verified Stay
                  </div>
                )}
              </div>
              <h1 className="text-7xl md:text-9xl font-serif font-black text-natural-heading leading-[0.95] tracking-tighter mb-8 max-w-4xl">
                {hs.name}
              </h1>
              <div className="flex flex-wrap items-center gap-8 text-stone-500 font-sans font-semibold">
                <div className="flex items-center gap-1.5">
                  <Star className="size-5 text-[#A68A64] fill-[#A68A64]" />
                  <span className="font-bold text-natural-heading">4.9</span>
                </div>
                <div className="hidden sm:block w-1.5 h-1.5 bg-natural-border rounded-full" />
                <div className="flex items-center gap-1.5">
                  <Clock className="size-5" />
                  <span>Host responds in 1 hour</span>
                </div>
              </div>
            </div>
            <div className="bg-natural-sidebar px-10 py-8 rounded-[2.5rem] border border-natural-border text-center flex flex-col items-center justify-center min-w-[200px] shadow-sm self-start md:self-end">
              <div className="text-4xl font-serif font-bold text-natural-heading">₹{hs.price}</div>
              <div className="text-xs font-sans font-bold text-natural-primary uppercase tracking-[0.2em] mt-2">per guest night</div>
            </div>
          </div>

          {/* Photo Gallery */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 h-[500px]">
             <div className="col-span-2 row-span-2 relative rounded-[3rem] overflow-hidden shadow-2xl bg-natural-sidebar">
                <img 
                  src={hs.imageUrl || DEFAULT_IMAGES[1]}
                  alt="Main"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
             </div>
             {gallery.slice(1).map((img, idx) => (
                <div key={idx} className="relative rounded-[2rem] overflow-hidden shadow-lg bg-natural-sidebar">
                  <img src={img.url} alt={img.label} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                  <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-lg text-[10px] text-white font-bold uppercase tracking-widest">
                    {img.label}
                  </div>
                </div>
             ))}
             {gallery.length < 4 && Array.from({ length: 4 - gallery.length }).map((_, idx) => (
                <div key={`empty-${idx}`} className="bg-natural-sidebar rounded-[2rem] border-2 border-dashed border-natural-border flex items-center justify-center text-natural-muted">
                   <div className="text-center">
                    <Camera className="size-6 mx-auto mb-2 opacity-20" />
                    <span className="text-[10px] font-bold uppercase tracking-tighter opacity-40">Photo Pending</span>
                   </div>
                </div>
             ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="font-serif">
              <h3 className="text-2xl font-bold mb-6 text-natural-heading">The Experience</h3>
              <p className="text-natural-text text-lg leading-relaxed whitespace-pre-line font-sans opacity-80 mb-8">
                {hs.description}
              </p>

              {hs.secretSpots && (
                <div className="bg-natural-sidebar p-8 rounded-[2.5rem] border border-natural-border">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="bg-[#EBE7DF] p-2 rounded-xl text-natural-heading">
                      <Map className="size-5" />
                    </div>
                    <h4 className="text-sm font-sans font-bold uppercase tracking-widest text-natural-heading">Nearby Secret Spots</h4>
                  </div>
                  <p className="text-natural-muted font-sans leading-relaxed whitespace-pre-line text-sm">
                    {hs.secretSpots}
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-8">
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
                      <h3 className="text-3xl font-serif font-bold text-natural-heading">Today's Menu</h3>
                    </div>
                    {isOwner && (
                      <button 
                        onClick={() => setShowMenuForm(!showMenuForm)}
                        className="text-natural-primary hover:underline text-xs font-sans font-bold uppercase tracking-widest"
                      >
                        {showMenuForm ? 'Cancel' : 'Update'}
                      </button>
                    )}
                  </div>
                  
                  {showMenuForm ? (
                    <div className="space-y-4">
                      <textarea 
                        value={newMenu}
                        onChange={(e) => setNewMenu(e.target.value)}
                        className="w-full p-6 font-sans rounded-3xl border border-natural-border bg-white focus:ring-2 focus:ring-natural-primary focus:border-natural-primary outline-none min-h-[120px] shadow-inner text-sm"
                        placeholder="What's special today? e.g. Akki Rotti..."
                      />
                      <button 
                        onClick={handleUpdateMenu}
                        disabled={submitting}
                        className="w-full bg-natural-primary text-white py-4 rounded-2xl font-sans font-bold hover:bg-natural-primary/90 disabled:opacity-50 transition-all font-bold uppercase tracking-widest text-xs"
                      >
                        {submitting ? 'Updating...' : 'Post Daily Menu'}
                      </button>
                    </div>
                  ) : (
                    <div className="bg-white/50 backdrop-blur-sm p-8 rounded-[2rem] border border-natural-border/50">
                      <p className="text-natural-text text-xl font-medium whitespace-pre-line leading-relaxed italic opacity-90">
                        {hs.todayMenu || "Ask us what's cooking today!"}
                      </p>
                      <div className="mt-8 flex items-center gap-2">
                        <span className="w-2 h-2 bg-natural-primary rounded-full animate-pulse" />
                        <span className="text-[10px] font-sans font-bold text-natural-primary uppercase tracking-[0.2em]">Authentic Coastal Cuisine</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {hs.verificationChecklist && (
                <div className="bg-white rounded-[2.5rem] p-8 border border-natural-border shadow-sm">
                   <h4 className="text-xs font-sans font-bold uppercase tracking-widest text-natural-muted mb-6">Home Verification</h4>
                   <div className="space-y-4">
                      {[
                        { label: 'Cleanliness Standards', checked: hs.verificationChecklist.cleanliness },
                        { label: 'Basic Amenities', checked: hs.verificationChecklist.basicAmenities },
                        { label: 'Local Hospitality', checked: hs.verificationChecklist.hospitality }
                      ].map((item, idx) => (
                        <div key={idx} className="flex items-center justify-between">
                           <span className="text-sm font-sans font-medium text-natural-heading">{item.label}</span>
                           <div className={cn("size-6 rounded-full flex items-center justify-center", item.checked ? "bg-emerald-100 text-emerald-600" : "bg-stone-100 text-stone-400")}>
                             {item.checked ? <Check className="size-4" /> : <Clock className="size-3" />}
                           </div>
                        </div>
                      ))}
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
              <label className="text-xs font-sans uppercase tracking-widest font-bold text-natural-muted ml-1">Your Name</label>
              <input 
                type="text" required
                value={inquiryName}
                onChange={(e) => setInquiryName(e.target.value)}
                className="w-full p-4 bg-natural-sidebar border border-natural-border rounded-2xl focus:ring-2 focus:ring-natural-primary focus:bg-white outline-none font-sans"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-sans uppercase tracking-widest font-bold text-natural-muted ml-1">Contact Number</label>
              <input 
                type="tel" required
                value={inquiryPhone}
                onChange={(e) => setInquiryPhone(e.target.value)}
                className="w-full p-4 bg-natural-sidebar border border-natural-border rounded-2xl focus:ring-2 focus:ring-natural-primary focus:bg-white outline-none font-sans"
                placeholder="+91 00000 00000"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-sans uppercase tracking-widest font-bold text-natural-muted ml-1">Message</label>
              <textarea 
                required
                value={inquiryMessage}
                onChange={(e) => setInquiryMessage(e.target.value)}
                className="w-full p-4 bg-natural-sidebar border border-natural-border rounded-2xl focus:ring-2 focus:ring-natural-primary focus:bg-white outline-none font-sans min-h-[120px]"
                placeholder="What would you like to know?"
              />
            </div>
            <button 
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-3 bg-natural-primary text-white p-5 rounded-2xl font-sans font-bold hover:bg-natural-primary/90 active:scale-[0.98] transition-all disabled:opacity-50 shadow-xl shadow-natural-primary/20"
            >
              {submitting ? <Loader2 className="animate-spin size-5" /> : <MessageSquare className="size-5" />}
              Send Message
            </button>
          </form>

          {isOwner && (
             <div className="mt-8 pt-8 border-t border-natural-border">
                <button 
                  onClick={() => onNavigate('edit', id)}
                  className="w-full flex items-center justify-center gap-3 bg-white text-natural-heading p-5 rounded-2xl font-sans font-bold hover:bg-natural-sidebar border border-natural-border transition-all"
                >
                  <Zap className="size-5 text-natural-primary" />
                  Manage Property
                </button>
             </div>
          )}

          {success && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-6 p-4 bg-natural-accent text-natural-primary rounded-2xl flex items-center gap-3 text-sm font-bold border border-natural-primary/20">
              <CheckCircle2 className="size-5" />
              Sent successfully!
            </motion.div>
          )}

          <div className="mt-10 pt-10 border-t border-natural-border">
            <h4 className="text-xs font-sans uppercase tracking-widest font-bold text-natural-muted mb-6">Insta-Call Host</h4>
            <a 
              href={`tel:${hs.phone || ''}`}
              className="flex items-center gap-4 p-5 border-2 border-natural-primary text-natural-primary rounded-2xl hover:bg-natural-primary hover:text-white transition-all font-sans font-bold group"
            >
              <div className="bg-natural-accent p-2 rounded-xl group-hover:bg-white/20 transition-colors">
                <Phone className="size-5" />
              </div>
              <span className="flex-1">Call {hs.phone || ''}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Mobile Fixed Action Bar */}
      <div className="lg:hidden fixed bottom-[90px] left-4 right-4 z-[45]">
        <div className="bg-natural-heading/95 backdrop-blur-md rounded-3xl p-4 flex items-center justify-between shadow-2xl border border-white/10">
          <div className="flex flex-col ml-2">
            <span className="text-white/60 text-[10px] font-bold uppercase tracking-widest">Pricing</span>
            <span className="text-white text-xl font-serif font-bold">₹{hs.price} <span className="text-[10px] font-sans opacity-60">/nt</span></span>
          </div>
          <div className="flex gap-2">
             <a 
              href={`tel:${hs.phone || ''}`}
              className="bg-white/10 text-white p-3 rounded-2xl hover:bg-white/20 transition-all border border-white/5"
            >
              <Phone className="size-5" />
            </a>
            <button 
              onClick={() => {
                const form = document.querySelector('form');
                form?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="bg-natural-primary text-white px-6 py-3 rounded-2xl font-sans font-bold text-sm shadow-lg shadow-natural-primary/20"
            >
              Inquire Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function AddEditView({ id, onNavigate }: { id?: string, onNavigate: (page: string, id?: string) => void }) {
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [roomImageUrl, setRoomImageUrl] = useState('');
  const [toiletImageUrl, setToiletImageUrl] = useState('');
  const [farmImageUrl, setFarmImageUrl] = useState('');
  const [todayMenu, setTodayMenu] = useState('');
  const [secretSpots, setSecretSpots] = useState('');
  const [location, setLocation] = useState('');
  const [phone, setPhone] = useState('');
  const [verificationChecklist, setVerificationChecklist] = useState({
    cleanliness: false,
    basicAmenities: false,
    hospitality: false
  });
  
  const [submitting, setSubmitting] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [loading, setLoading] = useState(!!id);
  const [error, setError] = useState('');

  useEffect(() => {
    if (id) {
      const fetchHs = async () => {
        try {
          const docRef = doc(db, 'homestays', id);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            const data = docSnap.data() as Homestay;
            setName(data.name);
            setPrice(data.price);
            setDescription(data.description);
            setImageUrl(data.imageUrl || '');
            setRoomImageUrl(data.roomImageUrl || '');
            setToiletImageUrl(data.toiletImageUrl || '');
            setFarmImageUrl(data.farmImageUrl || '');
            setTodayMenu(data.todayMenu || '');
            setSecretSpots(data.secretSpots || '');
            setLocation(data.location || '');
            setPhone(data.phone || '');
            if (data.verificationChecklist) {
              setVerificationChecklist(data.verificationChecklist);
            }
          }
        } catch (err) {
          console.error(err);
          setError('Failed to load homestay details.');
        } finally {
          setLoading(false);
        }
      };
      fetchHs();
    }
  }, [id]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: string) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    if (file.size > 5 * 1024 * 1024) {
      setError('Photo is too large (max 5MB).');
      return;
    }

    setUploadingField(field);
    setUploadProgress(0);
    setError('');

    try {
      const storageRef = ref(storage, `homestays/${user.uid}/${Date.now()}_${field}_${file.name}`);
      const uploadTask = uploadBytesResumable(storageRef, file);

      const url = await new Promise<string>((resolve, reject) => {
        // Safety timeout for the upload process
        const timer = setTimeout(() => {
          uploadTask.cancel();
          reject(new Error("Upload timed out (30s). Please check your connection and Storage rules."));
        }, 30000);

        uploadTask.on('state_changed', 
          (snapshot) => {
            const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            setUploadProgress(Math.round(progress));
          }, 
          (err) => {
            clearTimeout(timer);
            console.error('Firebase Storage Error:', err);
            reject(err);
          }, 
          async () => {
            clearTimeout(timer);
            try {
              const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
              resolve(downloadUrl);
            } catch (err) {
              reject(err);
            }
          }
        );
      });

      if (field === 'cover') setImageUrl(url);
      else if (field === 'room') setRoomImageUrl(url);
      else if (field === 'toilet') setToiletImageUrl(url);
      else if (field === 'farm') setFarmImageUrl(url);
      
    } catch (err: any) {
      console.error('Upload failed detail:', err);
      setError(`Upload failed: ${err.message || 'Unknown error'}. Tip: Ensure Firebase Storage is enabled in Console.`);
    } finally {
      setUploadingField(null);
      setUploadProgress(0);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSubmitting(true);
    setError('');

    const isVerified = Object.values(verificationChecklist).every(v => v);

    const data = {
      name,
      price,
      description,
      imageUrl: imageUrl || getRandomDefaultImage(),
      roomImageUrl,
      toiletImageUrl,
      farmImageUrl,
      todayMenu,
      secretSpots,
      location,
      phone,
      isVerified,
      verificationChecklist,
      hostId: user.uid,
      updatedAt: serverTimestamp()
    };

    try {
      if (id) {
        const docRef = doc(db, 'homestays', id);
        await updateDoc(docRef, data);
        onNavigate('details', id);
      } else {
        const docRef = await addDoc(collection(db, 'homestays'), data);
        onNavigate('details', docRef.id);
      }
    } catch (err: any) {
      setError('Operation failed. Please try again.');
      handleFirestoreError(err, id ? OperationType.UPDATE : OperationType.CREATE, id ? `homestays/${id}` : 'homestays');
    } finally {
      setSubmitting(false);
    }
  };

  const UploadField = ({ label, field, currentUrl }: { label: string, field: string, currentUrl: string }) => (
    <div className="space-y-3">
      <label className="text-xs font-sans font-bold text-natural-muted uppercase tracking-widest ml-1">{label}</label>
      <div className={cn(
        "relative h-40 rounded-3xl border-2 border-dashed transition-all flex items-center justify-center overflow-hidden bg-natural-sidebar",
        currentUrl ? "border-natural-primary border-solid" : "border-natural-border hover:border-natural-primary"
      )}>
        {currentUrl ? (
          <>
            <img src={currentUrl} alt="Preview" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
            <label className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity cursor-pointer">
              <Upload className="size-5 text-white" />
              <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, field)} />
            </label>
          </>
        ) : (
          <label className="cursor-pointer w-full h-full flex flex-col items-center justify-center gap-2">
            {uploadingField === field ? (
              <div className="text-center px-4">
                <Loader2 className="animate-spin size-6 mx-auto mb-2 text-natural-primary" />
                <span className="text-[10px] font-bold text-natural-primary">{uploadProgress}%</span>
              </div>
            ) : (
              <>
                <Camera className="size-6 text-natural-muted" />
                <span className="text-[10px] font-bold text-natural-muted uppercase tracking-widest">Add Photo</span>
              </>
            )}
            <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, field)} disabled={!!uploadingField} />
          </label>
        )}
      </div>
    </div>
  );

  if (!user) return <div className="text-center py-40">Please login to host.</div>;
  if (loading) return <div className="flex items-center justify-center min-h-[400px]"><Loader2 className="animate-spin text-natural-primary size-10" /></div>;

  return (
    <div className="max-w-4xl mx-auto pb-20">
      <div className="mb-12 text-center">
        <h2 className="text-xs font-sans uppercase tracking-[0.3em] font-bold text-natural-primary mb-4">Digital Host Portal</h2>
        <h1 className="text-5xl font-serif font-bold text-natural-heading">{id ? 'Update Property' : 'List Your Home'}</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-10">
        <div className="bg-white p-10 rounded-[3.5rem] border border-natural-border shadow-2xl space-y-12">
          {/* Section: Basic Info */}
          <div className="space-y-8">
            <div className="flex items-center gap-3 text-natural-primary border-b border-natural-border pb-4">
               <Zap className="size-5" />
               <h3 className="font-sans font-bold uppercase tracking-widest text-sm">Quick Details</h3>
            </div>
            <div className="space-y-6">
              <input 
                type="text" required
                value={name} onChange={(e) => setName(e.target.value)}
                className="w-full text-4xl md:text-5xl font-serif font-bold bg-transparent border-none focus:ring-0 focus:outline-none placeholder:text-natural-muted/20 text-natural-heading p-0"
                placeholder="Stay Name"
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <input 
                  type="text" required
                  value={price} onChange={(e) => setPrice(e.target.value)}
                  className="w-full p-5 bg-natural-sidebar border border-natural-border rounded-3xl outline-none font-sans"
                  placeholder="Rate per night (₹)"
                />
                <input 
                  type="text" required
                  value={location} onChange={(e) => setLocation(e.target.value)}
                  className="w-full p-5 bg-natural-sidebar border border-natural-border rounded-3xl outline-none font-sans"
                  placeholder="Location (e.g. Banglore)"
                />
              </div>
              <input 
                type="tel" required
                value={phone} onChange={(e) => setPhone(e.target.value)}
                className="w-full p-5 bg-natural-sidebar border border-natural-border rounded-3xl outline-none font-sans"
                placeholder="Host Call Button Phone #"
              />
            </div>
          </div>

          {/* Section: Verification Checklist */}
          <div className="space-y-8">
            <div className="flex items-center gap-3 text-natural-primary border-b border-natural-border pb-4">
               <ShieldCheck className="size-5" />
               <h3 className="font-sans font-bold uppercase tracking-widest text-sm">Verification Checklist</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
               {[
                 { key: 'cleanliness', label: 'Cleanliness' },
                 { key: 'basicAmenities', label: 'Basic Amenities' },
                 { key: 'hospitality', label: 'Local Hospitality' }
               ].map((item) => (
                 <label key={item.key} className="flex items-center gap-3 p-4 rounded-2xl border border-natural-border hover:bg-natural-sidebar cursor-pointer transition-colors">
                   <input 
                     type="checkbox" 
                     className="size-5 rounded border-natural-muted text-natural-primary focus:ring-natural-primary"
                     checked={(verificationChecklist as any)[item.key]}
                     onChange={(e) => setVerificationChecklist({ ...verificationChecklist, [item.key]: e.target.checked })}
                   />
                   <span className="text-sm font-bold text-natural-heading font-sans uppercase tracking-widest">{item.label}</span>
                 </label>
               ))}
            </div>
          </div>

          {/* Section: Photos */}
          <div className="space-y-8">
            <div className="flex items-center gap-3 text-natural-primary border-b border-natural-border pb-4">
               <Camera className="size-5" />
               <h3 className="font-sans font-bold uppercase tracking-widest text-sm">Property Gallery</h3>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <UploadField label="Main Cover" field="cover" currentUrl={imageUrl} />
              <UploadField label="The Room" field="room" currentUrl={roomImageUrl} />
              <UploadField label="Washroom" field="toilet" currentUrl={toiletImageUrl} />
              <UploadField label="Farm/Site" field="farm" currentUrl={farmImageUrl} />
            </div>
          </div>

          {/* Section: Today's Menu & Description */}
          <div className="space-y-8">
            <div className="flex items-center gap-3 text-natural-primary border-b border-natural-border pb-4">
               <Utensils className="size-5" />
               <h3 className="font-sans font-bold uppercase tracking-widest text-sm">Local Experience</h3>
            </div>
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase text-natural-muted tracking-widest ml-1">Today's Menu (Update Daily)</label>
                <textarea 
                  value={todayMenu} onChange={(e) => setTodayMenu(e.target.value)}
                  className="w-full p-5 bg-natural-sidebar border border-natural-border rounded-3xl outline-none font-sans min-h-[100px]"
                  placeholder="e.g. Akki Rotti with coconut chutney, Bamboo shoot curry..."
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase text-natural-muted tracking-widest ml-1">Nearby Secret Spots</label>
                <textarea 
                  value={secretSpots} onChange={(e) => setSecretSpots(e.target.value)}
                  className="w-full p-5 bg-natural-sidebar border border-natural-border rounded-3xl outline-none font-sans min-h-[100px]"
                  placeholder="List waterfalls, viewpoints or trekking paths only locals know..."
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase text-natural-muted tracking-widest ml-1">Full Description</label>
                <textarea 
                  required
                  value={description} onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-5 bg-natural-sidebar border border-natural-border rounded-3xl outline-none font-sans min-h-[150px]"
                  placeholder="History, architecture, family stories..."
                />
              </div>
            </div>
          </div>

          {error && (
            <div className="p-4 bg-red-50 text-red-600 rounded-2xl flex items-center gap-3 text-sm font-bold border border-red-100">
              <AlertCircle className="size-5" />
              {error}
            </div>
          )}

          <div className="flex gap-4">
            <button 
              type="submit"
              disabled={submitting || !!uploadingField}
              className="flex-1 bg-natural-primary text-white py-6 rounded-[2rem] font-sans font-bold text-lg hover:bg-natural-primary/90 disabled:opacity-50 shadow-xl shadow-natural-primary/20 transition-all flex items-center justify-center gap-3"
            >
              {submitting && <Loader2 className="animate-spin size-6" />}
              {id ? 'Update Digital Portal' : 'Launch Digital Portal'}
            </button>
            <button 
              type="button"
              onClick={() => id ? onNavigate('details', id) : onNavigate('home')}
              className="px-10 py-6 bg-white border border-natural-border rounded-[2rem] font-sans font-bold text-natural-muted hover:bg-natural-sidebar transition-all"
            >
              Cancel
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

// --- Main App ---

type Page = 'home' | 'list' | 'add' | 'edit' | 'details' | 'inbox';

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
          {page === 'edit' && selectedHsId && (
            <motion.div key="edit" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <AddEditView id={selectedHsId} onNavigate={navigate} />
            </motion.div>
          )}
          {page === 'inbox' && (
            <motion.div key="inbox" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <InquiryBoxView onNavigate={navigate} />
            </motion.div>
          )}
        </AnimatePresence>
      </Layout>
    </FirebaseProvider>
  );
}
