import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { Search, ChevronRight, MapPin, Gauge, Package, ArrowRight, Heart } from "lucide-react";
import { EquipmentCard } from "@/components/EquipmentCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import api from "@/lib/api";

export default function Home() {
  const [categories, setCategories] = useState<any[]>([]);
  const [featured, setFeatured] = useState<any[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [cats, items] = await Promise.all([
          api.get("/categories"),
          api.get("/equipment?limit=8"),
        ]);
        setCategories(cats.data);
        setFeatured(items.data);

        const token = localStorage.getItem("token");
        if (token) {
          const savedRes = await api.get("/saved-listings");
          setSavedIds(savedRes.data.map((s: any) => s.id));
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchData();
  }, []);

  const toggleSave = async (equipmentId: string) => {
    const token = localStorage.getItem("token");
    if (!token) return navigate("/login");

    try {
      if (savedIds.includes(equipmentId)) {
        await api.delete(`/saved-listings/${equipmentId}`);
        setSavedIds(prev => prev.filter(id => id !== equipmentId));
      } else {
        await api.post("/saved-listings", { equipmentId });
        setSavedIds(prev => [...prev, equipmentId]);
      }
    } catch (err) {
      console.error("Error updating wishlist", err);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/listings?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <div className="space-y-20">
      {/* Hero Section */}
      <section className="relative h-[600px] flex items-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-[#2C4A41] to-[#4D8B7A] z-0" />
        <div className="absolute -right-20 top-0 w-1/2 h-full opacity-10 blur-3xl rounded-full bg-[#E6F0ED] z-0 animate-pulse" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full text-white">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-2xl space-y-6"
          >
            <h1 className="text-5xl md:text-7xl font-sans font-bold leading-[1.1] tracking-tight">
              Buy & Sell Quality <span className="text-[#DCE6E2]">Medical Equipment</span> Globally
            </h1>
            <p className="text-xl text-[#E6F0ED]/80 font-light max-w-lg">
              The professional marketplace for certified medical devices. Trusted by clinics and hospitals nationwide.
            </p>
            
            <form onSubmit={handleSearch} className="flex p-1 bg-white rounded-xl shadow-2xl max-w-xl group focus-within:ring-4 focus-within:ring-[#4D8B7A]/20 transition-all">
              <div className="flex-1 flex items-center px-4">
                <Search className="w-5 h-5 text-slate-400" />
                <Input 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Cathlab, MRI, X-ray..." 
                  className="border-none focus-visible:ring-0 text-slate-800 placeholder:text-slate-400 text-lg"
                />
              </div>
              <Button type="submit" size="lg" className="rounded-lg px-8 bg-[#4D8B7A] hover:bg-[#3D7062]">Search</Button>
            </form>

            <div className="flex items-center space-x-6 pt-4 text-sm font-medium text-[#DCE6E2]">
               <div className="flex items-center"><ChevronRight className="w-4 h-4 mr-1 text-[#DCE6E2]" /> 1k+ Listings</div>
               <div className="flex items-center"><ChevronRight className="w-4 h-4 mr-1 text-[#DCE6E2]" /> Verified Sellers</div>
               <div className="flex items-center"><ChevronRight className="w-4 h-4 mr-1 text-[#DCE6E2]" /> Secure Payments</div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Categories Horizontal Scroll */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-sans font-bold tracking-tight text-[#2C4A41]">Browse by Category</h2>
          <Link to="/listings" className="text-[#4D8B7A] font-semibold flex items-center hover:underline">View All <ArrowRight className="w-4 h-4 ml-1" /></Link>
        </div>
        
        <div className="flex overflow-x-auto pb-4 gap-4 no-scrollbar">
          {categories.map((cat, i) => (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Link to={`/listings?category=${cat.id}`}>
                <Card className="min-w-[200px] hover:shadow-lg transition-all border-none bg-[#E6F0ED] hover:bg-[#4D8B7A] hover:text-white group">
                  <CardContent className="p-8 text-center flex flex-col items-center space-y-4">
                    <div className="p-4 rounded-full bg-white group-hover:bg-[#E6F0ED] transition-colors">
                       <Package className="w-8 h-8 text-[#4D8B7A] group-hover:text-[#4D8B7A]" />
                    </div>
                    <span className="font-bold text-lg">{cat.name}</span>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Featured Listings */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 bg-gray-50/50 py-20 rounded-3xl">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-4xl font-sans font-bold tracking-tight">Recent Listings</h2>
          <p className="text-gray-500 max-w-2xl mx-auto">Explore the latest medical equipment added to our platform by verified sellers.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {featured.map((item, i) => (
            <EquipmentCard 
              key={item.id} 
              item={item} 
              index={i} 
              isSaved={savedIds.includes(item.id)}
              onToggleSave={() => toggleSave(item.id)}
            />
          ))}
        </div>
      </section>

      {/* Service Request CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-20">
        <div className="bg-[#2C4A41] rounded-3xl p-12 relative overflow-hidden flex flex-col md:flex-row items-center justify-between">
           <div className="space-y-4 relative z-10 text-white max-w-xl">
             <h3 className="text-3xl font-bold">Need assistance with equipment?</h3>
             <p className="text-[#E6F0ED]">Submit a service request and our technical experts will get back to you within 24 hours.</p>
             <Button onClick={() => navigate("/service-request")} variant="secondary" size="lg" className="rounded-full mt-4 bg-[#4D8B7A] text-white hover:bg-[#3D7062] border-none">
                Submit Request
             </Button>
           </div>
           <div className="mt-8 md:mt-0 relative z-10">
              <div className="w-64 h-64 bg-white/10 rounded-full flex items-center justify-center border border-white/20">
                <Gauge className="w-32 h-32 text-[#E6F0ED]" />
              </div>
           </div>
           <div className="absolute -left-20 -bottom-20 w-80 h-80 bg-[#4D8B7A] rounded-full blur-3xl opacity-30" />
        </div>
      </section>
    </div>
  );
}
