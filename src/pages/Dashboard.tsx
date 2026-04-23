import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus, Package, MessageSquare, Edit2, Trash2, LayoutDashboard, Settings, ShoppingBag, Eye, MapPin, Tag, Heart, Star } from "lucide-react";
import { EquipmentCard } from "@/components/EquipmentCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import api from "@/lib/api";

export default function Dashboard() {
  const [user, setUser] = useState<any>(null);
  const [listings, setListings] = useState<any[]>([]);
  const [savedListings, setSavedListings] = useState<any[]>([]);
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState("overview");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: "", description: "", price: "", location: "", condition: "USED", manufacturer: "", modelNumber: "", categoryId: "", imageUrls: []
  });
  const navigate = useNavigate();

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (!savedUser) {
      navigate("/login");
      return;
    }
    const u = JSON.parse(savedUser);
    setUser(u);

    if (u.role === "ADMIN") {
      navigate("/admin");
      return;
    }

    const fetchData = async () => {
      try {
        const [cats, items, savedRes] = await Promise.all([
          api.get("/categories"),
          api.get("/admin/listings"), // We'll need a better endpoint for user-specific listings but for demo we reuse
          api.get("/saved-listings")
        ]);
        setCategories(cats.data);
        // Filter listings for this user
        setListings(items.data.filter((i: any) => i.sellerId === u.id));
        setSavedListings(savedRes.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchData();
  }, [navigate]);

  const toggleSave = async (equipmentId: string) => {
    try {
      await api.delete(`/saved-listings/${equipmentId}`);
      setSavedListings(prev => prev.filter(i => i.id !== equipmentId));
    } catch (err) {
      console.error("Failed to unsave item", err);
    }
  };

  const handleAddListing = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/equipment", formData);
      setIsAddModalOpen(false);
      window.location.reload();
    } catch (err) {
      console.error("Failed to add listing", err);
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div className="space-y-1">
           <h1 className="text-3xl font-bold tracking-tight text-[#2C4A41]">Howdy, {user.name}!</h1>
           <p className="text-slate-500">Manage your medical equipment marketplace profile.</p>
        </div>
        {user.role === "SELLER" && (
          <Button size="lg" className="bg-[#4D8B7A] hover:bg-[#3D7062] py-6 text-white shadow-md transition-all h-auto" onClick={() => setIsAddModalOpen(true)}>
             <Plus className="w-5 h-5 mr-2" /> List New Equipment
          </Button>
        )}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar Nav */}
        <aside className="lg:col-span-1 border-r border-slate-100 pr-8">
           <TabsList className="bg-transparent flex flex-col w-full h-auto space-y-2">
              <TabsTrigger value="overview" className="w-full justify-start text-slate-500 data-[state=active]:text-[#4D8B7A] data-[state=active]:bg-[#E6F0ED] data-[state=active]:font-semibold hover:bg-[#F9FBFA] px-4 py-3 rounded-xl transition-all border-none">
                 <LayoutDashboard className="w-5 h-5 mr-3" /> Overview
              </TabsTrigger>
              <TabsTrigger value="listings" className="w-full justify-start text-slate-500 data-[state=active]:text-[#4D8B7A] data-[state=active]:bg-[#E6F0ED] data-[state=active]:font-semibold hover:bg-[#F9FBFA] px-4 py-3 rounded-xl transition-all border-none">
                 <Package className="w-5 h-5 mr-3" /> {user.role === "SELLER" ? "My Listings" : "Purchased"}
              </TabsTrigger>
              <TabsTrigger value="saved" className="w-full justify-start text-slate-500 data-[state=active]:text-[#4D8B7A] data-[state=active]:bg-[#E6F0ED] data-[state=active]:font-semibold hover:bg-[#F9FBFA] px-4 py-3 rounded-xl transition-all border-none">
                 <Heart className="w-5 h-5 mr-3" /> Saved Items
              </TabsTrigger>
              <TabsTrigger value="inquiries" className="w-full justify-start text-slate-500 data-[state=active]:text-[#4D8B7A] data-[state=active]:bg-[#E6F0ED] data-[state=active]:font-semibold hover:bg-[#F9FBFA] px-4 py-3 rounded-xl transition-all border-none">
                 <MessageSquare className="w-5 h-5 mr-3" /> Inquiries
              </TabsTrigger>
              <TabsTrigger value="settings" className="w-full justify-start text-slate-500 data-[state=active]:text-[#4D8B7A] data-[state=active]:bg-[#E6F0ED] data-[state=active]:font-semibold hover:bg-[#F9FBFA] px-4 py-3 rounded-xl transition-all border-none">
                 <Settings className="w-5 h-5 mr-3" /> Settings
              </TabsTrigger>
           </TabsList>
        </aside>

        {/* Main Panel Content */}
        <div className="lg:col-span-3">
          <TabsContent value="overview" className="space-y-8 mt-0">
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="border-none shadow-sm bg-white rounded-2xl border-l-4 border-l-[#4D8B7A]">
                   <CardHeader className="pb-2">
                      <CardDescription>Total Listings</CardDescription>
                      <CardTitle className="text-3xl font-bold">{listings.length}</CardTitle>
                   </CardHeader>
                </Card>
                <Card className="border-none shadow-sm bg-white rounded-2xl border-l-4 border-l-amber-400">
                   <CardHeader className="pb-2">
                      <CardDescription>Active Inquiries</CardDescription>
                      <CardTitle className="text-3xl font-bold">0</CardTitle>
                   </CardHeader>
                </Card>
                <Card className="border-none shadow-sm bg-white rounded-2xl border-l-4 border-l-emerald-400">
                   <CardHeader className="pb-2">
                      <CardDescription>Average Rating</CardDescription>
                      <CardTitle className="text-3xl font-bold flex items-center">
                        <Star className="w-6 h-6 mr-1 fill-amber-400 text-amber-400" /> 4.9
                      </CardTitle>
                   </CardHeader>
                </Card>
             </div>

             {user.role === "SELLER" && (
               <Card className="border-slate-100 shadow-sm bg-white rounded-2xl overflow-hidden">
                  <CardHeader className="flex flex-row items-center justify-between border-b border-slate-50 py-6">
                     <div>
                        <CardTitle className="text-[#2C4A41] text-xl">Recent Equipment Listings</CardTitle>
                        <CardDescription className="text-slate-500">Overview of your items awaiting approval or active.</CardDescription>
                     </div>
                     <Button variant="ghost" className="text-[#4D8B7A] font-bold" onClick={() => setActiveTab("listings")}>View All</Button>
                  </CardHeader>
                  <CardContent className="p-0">
                     <Table>
                        <TableHeader>
                           <TableRow className="border-slate-100 bg-slate-50/50 hover:bg-slate-50/50">
                              <TableHead className="text-slate-500 font-bold px-6 py-4">Equipment</TableHead>
                              <TableHead className="text-slate-500 font-bold">Status</TableHead>
                              <TableHead className="text-right text-slate-500 font-bold px-6">Actions</TableHead>
                           </TableRow>
                        </TableHeader>
                        <TableBody>
                           {listings.slice(0, 5).map((item) => (
                              <TableRow key={item.id} className="border-slate-100 hover:bg-[#F9FBFA]">
                                 <TableCell className="font-medium px-6 py-4">
                                    <div className="flex items-center space-x-3">
                                       <div className="w-10 h-10 bg-slate-100 rounded-lg overflow-hidden border border-slate-200">
                                          <img src={JSON.parse(item.imageUrls)[0] || ""} alt="" className="w-full h-full object-cover" />
                                       </div>
                                       <span className="text-slate-800 font-semibold">{item.title}</span>
                                    </div>
                                 </TableCell>
                                 <TableCell>
                                    <Badge variant={item.status === 'APPROVED' ? 'default' : item.status === 'PENDING' ? 'secondary' : 'destructive'} className={item.status === 'APPROVED' ? 'bg-[#4D8B7A] text-white border-none' : item.status === 'PENDING' ? 'bg-[#E6F0ED] text-[#4D8B7A] border-none' : ''}>
                                       {item.status}
                                    </Badge>
                                 </TableCell>
                                 <TableCell className="text-right px-6">
                                    <Button variant="ghost" size="icon" className="hover:bg-[#E6F0ED] hover:text-[#4D8B7A]" onClick={() => navigate(`/equipment/${item.id}`)}>
                                       <Eye className="w-4 h-4" />
                                    </Button>
                                 </TableCell>
                              </TableRow>
                           ))}
                           {listings.length === 0 && (
                             <TableRow>
                               <TableCell colSpan={3} className="text-center py-10 text-slate-400 italic">No listings yet.</TableCell>
                             </TableRow>
                           )}
                        </TableBody>
                     </Table>
                  </CardContent>
               </Card>
             )}
          </TabsContent>

          <TabsContent value="listings" className="mt-0">
             <Card className="border-slate-100 shadow-sm bg-white rounded-3xl overflow-hidden">
                <CardHeader className="py-8 px-8 border-b border-slate-50">
                   <CardTitle className="text-2xl text-[#2C4A41]">Manage Listings</CardTitle>
                   <CardDescription>Full inventory of your listed medical equipment.</CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                   <Table>
                      <TableHeader>
                         <TableRow className="border-slate-100 bg-slate-50/50">
                            <TableHead className="text-slate-500 font-bold px-8 py-4">Equipment</TableHead>
                            <TableHead className="text-slate-500 font-bold">Category</TableHead>
                            <TableHead className="text-slate-500 font-bold">Price</TableHead>
                            <TableHead className="text-slate-500 font-bold">Status</TableHead>
                            <TableHead className="text-right text-slate-500 font-bold px-8">Actions</TableHead>
                         </TableRow>
                      </TableHeader>
                      <TableBody>
                         {listings.map((item) => (
                            <TableRow key={item.id} className="border-slate-100 hover:bg-[#F9FBFA]">
                               <TableCell className="font-medium px-8 py-4">
                                  <div className="flex items-center space-x-4">
                                     <div className="w-12 h-12 bg-slate-100 rounded-xl overflow-hidden border border-slate-100">
                                        <img src={JSON.parse(item.imageUrls)[0] || ""} alt="" className="w-full h-full object-cover" />
                                     </div>
                                     <span className="text-slate-800 font-semibold">{item.title}</span>
                                  </div>
                               </TableCell>
                               <TableCell className="text-slate-600">{item.category?.name}</TableCell>
                               <TableCell className="text-slate-900 font-mono font-medium">${item.price.toLocaleString()}</TableCell>
                               <TableCell>
                                  <Badge variant={item.status === 'APPROVED' ? 'default' : item.status === 'PENDING' ? 'secondary' : 'destructive'} className={item.status === 'APPROVED' ? 'bg-[#4D8B7A] text-white' : item.status === 'PENDING' ? 'bg-[#E6F0ED] text-[#4D8B7A]' : ''}>
                                     {item.status}
                                  </Badge>
                               </TableCell>
                               <TableCell className="text-right px-8">
                                  <div className="flex justify-end gap-2">
                                     <Button variant="ghost" size="icon" className="hover:bg-[#E6F0ED] hover:text-[#4D8B7A]" onClick={() => navigate(`/equipment/${item.id}`)}>
                                        <Eye className="w-4 h-4" />
                                     </Button>
                                     <Button variant="ghost" size="icon" className="hover:bg-slate-100 text-rose-500 hover:text-rose-600" onClick={async () => {
                                       try {
                                         await api.delete(`/admin/listings/${item.id}`); // Assuming a delete endpoint
                                         setListings(prev => prev.filter(l => l.id !== item.id));
                                       } catch (err) {
                                         console.error(err);
                                       }
                                     }}>
                                        <Trash2 className="w-4 h-4" />
                                     </Button>
                                  </div>
                               </TableCell>
                            </TableRow>
                         ))}
                         {listings.length === 0 && (
                           <TableRow>
                             <TableCell colSpan={5} className="text-center py-20 text-slate-400 italic bg-slate-50/20">You haven't listed any items yet.</TableCell>
                           </TableRow>
                         )}
                      </TableBody>
                   </Table>
                </CardContent>
             </Card>
          </TabsContent>

          <TabsContent value="saved" className="mt-0 space-y-6">
             <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {savedListings.map((item, idx) => (
                  <EquipmentCard 
                    key={item.id} 
                    item={item} 
                    index={idx} 
                    isSaved={true}
                    onToggleSave={() => toggleSave(item.id)}
                  />
                ))}
                {savedListings.length === 0 && (
                  <div className="col-span-full py-32 text-center bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
                    <Heart className="w-12 h-12 mx-auto text-slate-300 mb-4" />
                    <h3 className="text-xl font-bold text-slate-800">Your wishlist is empty</h3>
                    <p className="text-slate-500 mt-2">Start browsing the marketplace to save interesting equipment.</p>
                    <Button variant="outline" className="mt-6 border-[#4D8B7A] text-[#4D8B7A] hover:bg-[#E6F0ED]" onClick={() => navigate("/listings")}>Explore Marketplace</Button>
                  </div>
                )}
             </div>
          </TabsContent>

          <TabsContent value="inquiries" className="mt-0">
             <Card className="border-slate-100 shadow-sm bg-white rounded-3xl p-12 text-center">
                <MessageSquare className="w-16 h-16 text-slate-200 mx-auto mb-6" />
                <h3 className="text-2xl font-bold text-slate-800">Inquiry Center</h3>
                <p className="text-slate-500 max-w-md mx-auto mt-2">Messages from potential buyers or status updates on your inquiries will appear here.</p>
             </Card>
          </TabsContent>

          <TabsContent value="settings" className="mt-0">
             <Card className="border-slate-100 shadow-sm bg-white rounded-3xl p-12 text-center">
                <Settings className="w-16 h-16 text-slate-200 mx-auto mb-6" />
                <h3 className="text-2xl font-bold text-slate-800">Account Settings</h3>
                <p className="text-slate-500 max-w-md mx-auto mt-2">Update your contact profile and regional preferences.</p>
             </Card>
          </TabsContent>
        </div>
      </Tabs>

      {/* Add Listing Modal */}
      <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>List New Equipment</DialogTitle>
            <DialogDescription>Fill in the details below to list your medical device for sale. All listings are subject to admin approval.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddListing} className="space-y-6 py-4">
             <div className="space-y-2">
                <Label htmlFor="title">Equipment Title</Label>
                <Input id="title" placeholder="e.g. Philips iE33 xMatrix Echocardiography" required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
             </div>
             
             <div className="grid grid-cols-2 gap-4">
               <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select onValueChange={(val: string) => setFormData({...formData, categoryId: val})}>
                     <SelectTrigger>
                        <SelectValue placeholder="Select Category" />
                     </SelectTrigger>
                     <SelectContent>
                        {categories.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                     </SelectContent>
                  </Select>
               </div>
               <div className="space-y-2">
                  <Label htmlFor="condition">Condition</Label>
                  <Select onValueChange={(val: string) => setFormData({...formData, condition: val})} defaultValue="USED">
                     <SelectTrigger>
                        <SelectValue placeholder="Condition" />
                     </SelectTrigger>
                     <SelectContent>
                        <SelectItem value="NEW">Brand New</SelectItem>
                        <SelectItem value="USED">Used</SelectItem>
                        <SelectItem value="REFURBISHED">Refurbished</SelectItem>
                     </SelectContent>
                  </Select>
               </div>
             </div>

             <div className="grid grid-cols-2 gap-4">
               <div className="space-y-2">
                  <Label htmlFor="price">Price ($)</Label>
                  <Input id="price" type="number" placeholder="50000" required value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} />
               </div>
               <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <Input id="location" placeholder="City, Country" required value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} />
               </div>
             </div>

             <div className="grid grid-cols-2 gap-4">
               <div className="space-y-2">
                  <Label htmlFor="manufacturer">Manufacturer</Label>
                  <Input id="manufacturer" placeholder="e.g. GE Healthcare" value={formData.manufacturer} onChange={e => setFormData({...formData, manufacturer: e.target.value})} />
               </div>
               <div className="space-y-2">
                  <Label htmlFor="model">Model Number</Label>
                  <Input id="model" placeholder="e.g. Optima XR240amx" value={formData.modelNumber} onChange={e => setFormData({...formData, modelNumber: e.target.value})} />
               </div>
             </div>

             <div className="space-y-2">
                <Label htmlFor="desc">Full Description</Label>
                <Textarea id="desc" placeholder="Details about technical specs, years of use, warranty..." className="min-h-[100px]" required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
             </div>

             <DialogFooter>
                <Button variant="outline" type="button" onClick={() => setIsAddModalOpen(false)}>Cancel</Button>
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700">Submit Listing</Button>
             </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
