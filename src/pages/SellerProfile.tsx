import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Star, MapPin, Package, Calendar, User as UserIcon, MessageSquare } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EquipmentCard } from "@/components/EquipmentCard";
import { StatusAlert } from "@/components/StatusAlert";
import api from "@/lib/api";

export default function SellerProfile() {
  const { id } = useParams();
  const [seller, setSeller] = useState<any>(null);
  const [listings, setListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [status, setStatus] = useState<{ message: string | null; type: "success" | "error" | null }>({
    message: null,
    type: null
  });
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [sellerRes, listingsRes] = await Promise.all([
          api.get(`/sellers/${id}`),
          api.get(`/equipment?sellerId=${id}`) // Assuming the backend can filter by sellerId or I'll just fetch all and filter
        ]);
        
        // I need to ensure the backend supports sellerId filter in listings. 
        // My server.ts doesn't explicitly filter by sellerId in /api/equipment yet. 
        // Let's go back and add that to server.ts.
        
        setSeller(sellerRes.data);
        // Filter listings manually if backend doesn't support it (but I will add it)
        setListings(listingsRes.data.filter((l: any) => l.sellerId === id));
        
        const token = localStorage.getItem("token");
        if (token) {
          const savedRes = await api.get("/saved-listings");
          setSavedIds(savedRes.data.map((s: any) => s.id));
        }
      } catch (err) {
        console.error(err);
        setStatus({ message: "Failed to load seller profile", type: "error" });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const toggleSave = async (equipmentId: string) => {
    const token = localStorage.getItem("token");
    if (!token) return navigate("/login");

    try {
      if (savedIds.includes(equipmentId)) {
        await api.delete(`/saved-listings/${equipmentId}`);
        setSavedIds(prev => prev.filter(id => id !== equipmentId));
        setStatus({ message: "Removed from saved listings", type: "success" });
      } else {
        await api.post("/saved-listings", { equipmentId });
        setSavedIds(prev => [...prev, equipmentId]);
        setStatus({ message: "Added to saved listings", type: "success" });
      }
      setTimeout(() => setStatus({ message: null, type: null }), 3000);
    } catch (err) {
      setStatus({ message: "Failed to update saved listings", type: "error" });
    }
  };

  if (loading) return <div className="p-20 text-center animate-pulse text-[#4D8B7A]">Loading Seller Profile...</div>;
  if (!seller) return <div className="p-20 text-center">Seller not found</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <StatusAlert 
        message={status.message} 
        type={status.type} 
        onClose={() => setStatus({ message: null, type: null })} 
      />
      {/* Header Profile */}
      <div className="relative isolate overflow-hidden bg-[#2C4A41] rounded-3xl p-8 md:p-12 text-white shadow-2xl">
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
          <Avatar className="h-32 w-32 border-4 border-white/20 shadow-xl">
            <AvatarFallback className="bg-[#4D8B7A] text-white text-4xl">
              {seller.name.charAt(0)}
            </AvatarFallback>
          </Avatar>
          <div className="space-y-4 text-center md:text-left flex-grow">
            <div className="space-y-1">
              <h1 className="text-4xl font-bold tracking-tight">{seller.name}</h1>
              <div className="flex items-center justify-center md:justify-start gap-4 text-white/80">
                <div className="flex items-center text-amber-400">
                  <Star className="w-5 h-5 fill-current mr-1" />
                  <span className="font-bold text-lg text-white">{seller.avgRating.toFixed(1)}</span>
                  <span className="text-sm ml-1 text-white/60">({seller.reviewsReceived.length} reviews)</span>
                </div>
                <div className="h-4 w-px bg-white/20" />
                <div className="flex items-center">
                  <Package className="w-4 h-4 mr-1" />
                  <span>{listings.length} Listings</span>
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
              <Badge className="bg-white/10 hover:bg-white/20 border-white/20 text-white rounded-full px-4 py-1">Verified Seller</Badge>
              <Badge className="bg-white/10 hover:bg-white/20 border-white/20 text-white rounded-full px-4 py-1">Avg response time: 2h</Badge>
            </div>
          </div>
          <div className="flex flex-col gap-3 w-full md:w-auto">
            <Button className="bg-[#4D8B7A] hover:bg-[#3D7062] text-white font-bold h-12 px-8 rounded-xl shadow-xl border-none">
              <MessageSquare className="w-5 h-5 mr-2" /> Message Seller
            </Button>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#4D8B7A] rounded-full blur-3xl opacity-20 -mr-32 -mt-32" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#4D8B7A] rounded-full blur-3xl opacity-20 -ml-32 -mb-32" />
      </div>

      <Tabs defaultValue="listings" className="w-full">
        <TabsList className="bg-transparent border-b border-slate-100 w-full justify-start rounded-none h-auto p-0 mb-8">
          <TabsTrigger value="listings" className="data-[state=active]:border-[#4D8B7A] data-[state=active]:text-[#2C4A41] data-[state=active]:bg-transparent border-b-2 border-transparent rounded-none px-8 py-4 font-bold text-lg transition-all">Listings</TabsTrigger>
          <TabsTrigger value="reviews" className="data-[state=active]:border-[#4D8B7A] data-[state=active]:text-[#2C4A41] data-[state=active]:bg-transparent border-b-2 border-transparent rounded-none px-8 py-4 font-bold text-lg transition-all">Reviews ({seller.reviewsReceived.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="listings">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {listings.map((item, idx) => (
              <EquipmentCard 
                key={item.id} 
                item={item} 
                index={idx} 
                isSaved={savedIds.includes(item.id)}
                onToggleSave={() => toggleSave(item.id)}
              />
            ))}
            {listings.length === 0 && (
              <div className="col-span-full py-20 text-center text-slate-500 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
                <Package className="w-12 h-12 mx-auto text-slate-300 mb-4" />
                <p className="text-xl">No active listings from this seller</p>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="reviews">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="md:col-span-2 border-none shadow-sm bg-white rounded-3xl">
              <CardHeader className="border-b border-slate-50">
                <CardTitle className="text-2xl text-[#2C4A41]">Recent Customer Experience</CardTitle>
                <CardDescription>What people are saying about their transactions with {seller.name}.</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-slate-50">
                  {seller.reviewsReceived.map((review: any) => (
                    <div key={review.id} className="p-8 space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-10 w-10 border-2 border-[#E6F0ED]">
                            <AvatarFallback className="bg-slate-100 text-[#4D8B7A] font-bold">
                              {review.buyer.name.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-bold text-slate-800">{review.buyer.name}</div>
                            <div className="text-xs text-slate-400">{new Date(review.createdAt).toLocaleDateString()}</div>
                          </div>
                        </div>
                        <div className="flex items-center text-amber-400">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className={`w-4 h-4 ${i < review.rating ? 'fill-current' : 'text-slate-200'}`} />
                          ))}
                        </div>
                      </div>
                      <p className="text-slate-600 leading-relaxed italic">"{review.comment}"</p>
                    </div>
                  ))}
                  {seller.reviewsReceived.length === 0 && (
                    <div className="p-12 text-center text-slate-400 italic">No reviews yet. Be the first to rate!</div>
                  )}
                </div>
              </CardContent>
            </Card>

            <div className="space-y-6">
              <Card className="border-none shadow-xl bg-[#F9FBFA] rounded-3xl border border-slate-100">
                <CardHeader>
                  <CardTitle className="text-[#2C4A41]">Seller Score</CardTitle>
                </CardHeader>
                <CardContent className="space-y-8">
                  <div className="text-center space-y-2">
                    <div className="text-6xl font-bold text-[#4D8B7A] tracking-tighter">{seller.avgRating.toFixed(1)}</div>
                    <div className="flex justify-center text-amber-400 mb-1">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={`w-6 h-6 ${i < Math.round(seller.avgRating) ? 'fill-current' : 'text-slate-200'}`} />
                      ))}
                    </div>
                    <div className="text-sm font-medium text-slate-500 uppercase tracking-widest">Global Marketplace Rating</div>
                  </div>

                  <div className="space-y-4 pt-6 border-t border-slate-100">
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between text-slate-600">
                        <span>Communication</span>
                        <span className="font-bold">4.9</span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-[#4D8B7A] rounded-full" style={{ width: '98%' }} />
                      </div>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between text-slate-600">
                        <span>Shipping Speed</span>
                        <span className="font-bold">4.7</span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-[#4D8B7A] rounded-full" style={{ width: '94%' }} />
                      </div>
                    </div>
                    <div className="space-y-2 text-sm">
                       <div className="flex justify-between text-slate-600">
                        <span>Item Accuracy</span>
                        <span className="font-bold">4.8</span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-[#4D8B7A] rounded-full" style={{ width: '96%' }} />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
