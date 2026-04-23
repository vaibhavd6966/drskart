import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion } from "motion/react";
import { MapPin, Calendar, Tag, ShieldCheck, Mail, Phone, Lock, ChevronLeft, Package, User, Star, Heart, ArrowRight } from "lucide-react";
import { EquipmentCard } from "@/components/EquipmentCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { StatusAlert } from "@/components/StatusAlert";
import api from "@/lib/api";

export default function EquipmentDetail() {
  const { id } = useParams();
  const [equipment, setEquipment] = useState<any>(null);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [activeImage, setActiveImage] = useState(0);
  const [status, setStatus] = useState<{ message: string | null; type: "success" | "error" | null }>({
    message: null,
    type: null
  });
  const navigate = useNavigate();

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) setUser(JSON.parse(savedUser));

    const fetchData = async () => {
      try {
        const detailRes = await api.get(`/equipment/${id}`);
        setEquipment(detailRes.data);

        // Fetch recommendations
        const recsRes = await api.get(`/recommendations?categoryId=${detailRes.data.categoryId}&excludeId=${id}`);
        setRecommendations(recsRes.data);

        // Check if saved
        const token = localStorage.getItem("token");
        if (token) {
          const savedRes = await api.get("/saved-listings");
          setIsSaved(savedRes.data.some((s: any) => s.id === id));
        }
      } catch (err) {
        console.error(err);
        setStatus({ message: "Error loading equipment details", type: "error" });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
    window.scrollTo(0, 0);
  }, [id]);

  const toggleSave = async () => {
    if (!user) return navigate("/login");
    try {
      if (isSaved) {
        await api.delete(`/saved-listings/${id}`);
        setIsSaved(false);
        setStatus({ message: "Removed from saved items", type: "success" });
      } else {
        await api.post("/saved-listings", { equipmentId: id });
        setIsSaved(true);
        setStatus({ message: "Saved to your profile", type: "success" });
      }
      setTimeout(() => setStatus({ message: null, type: null }), 3000);
    } catch (err) {
      setStatus({ message: "Failed to update wishlist", type: "error" });
    }
  };

  if (loading) return (
    <div className="max-w-7xl mx-auto px-4 py-20 flex justify-center">
       <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent" />
    </div>
  );

  if (!equipment) return (
    <div className="max-w-7xl mx-auto px-4 py-20 text-center">
       <h1 className="text-2xl font-bold">Equipment not found</h1>
       <Button className="mt-4" onClick={() => navigate("/listings")}>Back to Marketplace</Button>
    </div>
  );

  const images = JSON.parse(equipment.imageUrls);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Button variant="ghost" className="mb-6 -ml-2 text-gray-500" onClick={() => navigate(-1)}>
        <ChevronLeft className="w-4 h-4 mr-1" /> Back
      </Button>

      <StatusAlert 
        message={status.message} 
        type={status.type} 
        onClose={() => setStatus({ message: null, type: null })} 
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Left: Images */}
        <div className="lg:col-span-2 space-y-6">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="aspect-[4/3] bg-gray-100 rounded-3xl overflow-hidden shadow-sm relative"
          >
            <img 
              src={images[activeImage] || "https://placehold.co/800x600/f8fafc/64748b?text=Medical+Equipment"} 
              alt={equipment.title}
              className="w-full h-full object-cover"
            />
            <Button 
                variant="ghost" 
                size="icon" 
                className={`absolute top-6 right-6 bg-white/90 backdrop-blur-sm rounded-full shadow-lg h-12 w-12 hover:bg-white transition-all ${isSaved ? 'text-rose-500' : 'text-slate-400'}`}
                onClick={toggleSave}
              >
                <Heart className={`w-6 h-6 ${isSaved ? 'fill-current' : ''}`} />
              </Button>
          </motion.div>
          
          <div className="flex gap-4 overflow-x-auto pb-2">
            {images.map((img: string, i: number) => (
              <button 
                key={i}
                onClick={() => setActiveImage(i)}
                className={`w-24 h-24 rounded-xl overflow-hidden border-2 transition-all flex-shrink-0 ${activeImage === i ? 'border-[#4D8B7A]' : 'border-transparent opacity-60 hover:opacity-100'}`}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>

          <div className="space-y-4">
             <h1 className="text-3xl font-bold tracking-tight text-[#2C4A41]">{equipment.title}</h1>
             <div className="flex flex-wrap gap-3">
                <Badge variant="secondary" className="bg-[#E6F0ED] text-[#2C4A41] px-3 py-1 border-none font-medium">{equipment.category?.name}</Badge>
                <Badge variant="outline" className="px-3 py-1 uppercase border-slate-200 text-slate-600">{equipment.condition}</Badge>
                <div className="flex items-center text-gray-500 text-sm ml-auto">
                   <Calendar className="w-4 h-4 mr-1" /> Listed on {new Date(equipment.createdAt).toLocaleDateString()}
                </div>
             </div>
             
             <Separator className="my-6" />
             
             <div className="space-y-4">
                <h3 className="text-xl font-bold">Description</h3>
                <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">{equipment.description}</p>
             </div>

             <div className="grid grid-cols-2 md:grid-cols-3 gap-6 pt-8">
                <div className="space-y-1">
                   <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Manufacturer</div>
                   <div className="font-medium text-slate-700">{equipment.manufacturer || "N/A"}</div>
                </div>
                <div className="space-y-1">
                   <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Model Number</div>
                   <div className="font-medium text-slate-700">{equipment.modelNumber || "N/A"}</div>
                </div>
                <div className="space-y-1">
                   <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Location</div>
                   <div className="flex items-center font-medium text-slate-700"><MapPin className="w-4 h-4 mr-2 text-[#4D8B7A]" /> {equipment.location}</div>
                </div>
                <div className="space-y-1">
                   <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Condition</div>
                   <div className="flex items-center font-medium text-slate-700"><Tag className="w-4 h-4 mr-2 text-[#4D8B7A]" /> {equipment.condition}</div>
                </div>
                <div className="space-y-1">
                   <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Certified</div>
                   <div className="flex items-center font-medium text-slate-700"><ShieldCheck className="w-4 h-4 mr-2 text-emerald-600" /> Certified Seller</div>
                </div>
             </div>
          </div>
        </div>

        {/* Right: Sidebar Action */}
        <div className="space-y-6">
           <Card className="shadow-xl border-slate-100 overflow-hidden bg-white">
              <CardContent className="p-8 space-y-6">
                 <div>
                    <div className="text-sm text-slate-400 font-medium mb-1">Asking Price</div>
                    <div className="text-4xl font-bold text-slate-900">${equipment.price.toLocaleString()}</div>
                 </div>

                 <Separator />

                 <div className="space-y-4">
                    <div className="flex items-center justify-between">
                       <h3 className="font-bold flex items-center text-[#2C4A41]"><User className="w-4 h-4 mr-2 text-[#4D8B7A]" /> Seller Info</h3>
                       <Link to={`/seller/${equipment.sellerId}`} className="text-xs font-bold text-[#4D8B7A] hover:underline flex items-center">
                         View Profile <ArrowRight className="w-3 h-3 ml-1" />
                       </Link>
                    </div>
                    <div className="flex items-center space-x-3">
                       <Link to={`/seller/${equipment.sellerId}`}>
                          <div className="w-12 h-12 bg-[#E6F0ED] rounded-full flex items-center justify-center font-bold text-[#4D8B7A] uppercase transition-transform hover:scale-105 border border-white">
                             {equipment.seller.name.charAt(0)}
                          </div>
                       </Link>
                       <div>
                          <Link to={`/seller/${equipment.sellerId}`} className="font-bold text-slate-800 hover:text-[#4D8B7A] transition-colors">{equipment.seller.name}</Link>
                          <div className="flex items-center text-amber-500">
                             <Star className="w-3.5 h-3.5 fill-current mr-1" />
                             <span className="text-xs font-bold text-slate-600">4.9/5.0</span>
                          </div>
                       </div>
                    </div>
                 </div>

                 {user ? (
                   <div className="space-y-4 pt-4">
                      <Button className="w-full bg-[#4D8B7A] hover:bg-[#3D7062] py-6 text-lg rounded-xl h-auto text-white shadow-md transition-all" onClick={() => window.open(`mailto:${equipment.seller.email}`)}>
                         <Mail className="w-5 h-5 mr-3" /> Contact via Email
                      </Button>
                      <div className="text-center">
                         <p className="text-xs text-slate-500 mt-2">Always follow safety guidelines when making transactions.</p>
                      </div>
                   </div>
                 ) : (
                    <div className="bg-[#F9FBFA] rounded-2xl p-6 text-center space-y-4 border border-dashed border-slate-200">
                       <div className="w-12 h-12 bg-white rounded-full shadow-sm flex items-center justify-center mx-auto mb-2">
                          <Lock className="w-6 h-6 text-slate-400" />
                       </div>
                       <div className="space-y-1">
                         <h4 className="font-bold text-slate-900">Contact details locked</h4>
                         <p className="text-xs text-slate-500">Please login to view the seller's contact information and inquire about this equipment.</p>
                       </div>
                       <Button className="w-full bg-[#4D8B7A] hover:bg-[#3D7062] rounded-xl" onClick={() => navigate("/login")}>Login to Unlock</Button>
                       <p className="text-[10px] text-slate-400">Don't have an account? <Link to="/register" className="text-[#4D8B7A] hover:underline">Register</Link></p>
                    </div>
                 )}
              </CardContent>
           </Card>

           <Card className="bg-[#E6F0ED]/50 border-none">
              <CardHeader className="pb-2">
                 <CardTitle className="text-lg flex items-center text-[#2C4A41]"><ShieldCheck className="w-5 h-5 mr-2 text-[#4D8B7A]" /> Buyer Protection</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-slate-600">
                 All sellers on MedMarket are verified for business registration and equipment certifications. 
                 <Link to="/" className="text-[#4D8B7A] font-medium block mt-2 hover:underline">Learn more about our process</Link>
              </CardContent>
           </Card>
        </div>
      </div>

      {/* Recommendations Section */}
      <section className="space-y-8 pt-10 border-t border-slate-100">
        <div className="flex items-center justify-between">
           <div className="space-y-1">
              <h2 className="text-2xl font-bold text-[#2C4A41]">You may also like</h2>
              <p className="text-slate-500">Similar items in {equipment.category?.name}</p>
           </div>
           <Button variant="ghost" className="text-[#4D8B7A] font-bold group" onClick={() => navigate("/listings")}>
              View All <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
           </Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {recommendations.map((item, idx) => (
             <EquipmentCard key={item.id} item={item} index={idx} />
          ))}
          {recommendations.length === 0 && (
             <div className="col-span-full py-12 text-center text-slate-400 italic">No similar equipment found at the moment.</div>
          )}
        </div>
      </section>
    </div>
  );
}
