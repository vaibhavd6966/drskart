import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Users, Package, MessageSquare, Check, X as Close, PieChart, BarChart3, TrendingUp, History, Activity, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LineChart, Line, AreaChart, Area } from "recharts";
import { StatusAlert } from "@/components/StatusAlert";
import api from "@/lib/api";

const COLORS = ["#4D8B7A", "#2C4A41", "#8EBBAE", "#D4E2DD", "#5A8C7E", "#1B3322"];

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [listings, setListings] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const navigate = useNavigate();

  // Mock trend data for visualization
  const trendData = [
    { name: 'Mon', sales: 400, inquiries: 240, views: 2400 },
    { name: 'Tue', sales: 300, inquiries: 139, views: 2210 },
    { name: 'Wed', sales: 200, inquiries: 980, views: 2290 },
    { name: 'Thu', sales: 278, inquiries: 390, views: 2000 },
    { name: 'Fri', sales: 189, inquiries: 480, views: 2181 },
    { name: 'Sat', sales: 239, inquiries: 380, views: 2500 },
    { name: 'Sun', sales: 349, inquiries: 430, views: 2100 },
  ];

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (!savedUser) {
      navigate("/login");
      return;
    }
    const u = JSON.parse(savedUser);
    if (u.role !== "ADMIN") {
      navigate("/dashboard");
      return;
    }
    setUser(u);

    const fetchData = async () => {
      try {
        const [statRes, listRes] = await Promise.all([
          api.get("/admin/stats"),
          api.get("/admin/listings"),
        ]);
        setStats(statRes.data);
        setListings(listRes.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchData();
  }, [navigate]);

  const handleStatusUpdate = async (id: string, status: string) => {
    try {
      await api.patch(`/admin/listings/${id}/status`, { status });
      setListings(prev => prev.map(item => item.id === id ? { ...item, status } : item));
      setStatusMsg(`Listing ${status.toLowerCase()} successfully`);
      setTimeout(() => setStatusMsg(null), 3000);
    } catch (err) {
      console.error("Failed to update status", err);
    }
  };

  if (!stats) return <div className="p-20 text-center animate-pulse">Loading Admin Insights...</div>;

  const chartData = stats.categoryStats.map((s: any) => {
     // Ideally we'd have names here, but for now we find them locally if possible
     // Just a mock display for demo logic
     return { name: "Category " + s.categoryId.substring(0,4), count: s._count.id };
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
           <h1 className="text-3xl font-bold tracking-tight text-[#2C4A41]">Admin Control Center</h1>
           <p className="text-slate-500">Global insights and marketplace moderation.</p>
        </div>
        <div className="flex bg-[#E6F0ED] px-4 py-2 rounded-full text-[#4D8B7A] text-sm font-bold items-center border border-[#DCE6E2]">
           <Activity className="w-4 h-4 mr-2" /> Live System Health: Optimal
        </div>
      </div>

      <StatusAlert 
        message={statusMsg} 
        type="success" 
        onClose={() => setStatusMsg(null)} 
      />

      {/* Hero Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
         {[
           { label: "Total Users", value: stats.totalUsers, icon: Users, color: "text-slate-600", bg: "bg-slate-50" },
           { label: "Total Listings", value: stats.totalListings, icon: Package, color: "text-[#4D8B7A]", bg: "bg-[#E6F0ED]" },
           { label: "Active Inquiries", value: stats.totalInquiries, icon: MessageSquare, color: "text-amber-600", bg: "bg-amber-50" },
           { label: "Service Requests", value: stats.totalServiceRequests, icon: TrendingUp, color: "text-[#2C4A41]", bg: "bg-slate-100" },
         ].map((stat, i) => (
           <Card key={i} className="border-none shadow-sm shadow-slate-100 bg-white">
              <CardContent className="p-6 flex items-center space-x-4">
                 <div className={`p-4 rounded-2xl ${stat.bg} ${stat.color}`}>
                    <stat.icon className="w-6 h-6" />
                 </div>
                 <div>
                    <div className="text-sm font-medium text-slate-400">{stat.label}</div>
                    <div className="text-3xl font-bold text-slate-800">{stat.value}</div>
                 </div>
              </CardContent>
           </Card>
         ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Marketplace Performance */}
        <Card className="border-slate-100 shadow-xl bg-white">
           <CardHeader>
              <CardTitle className="flex items-center text-[#2C4A41]"><Activity className="w-5 h-5 mr-3 text-[#4D8B7A]" /> Market Activity Trends</CardTitle>
              <CardDescription>Daily breakdown of sales, inquiries, and platform traffic.</CardDescription>
           </CardHeader>
           <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                 <AreaChart data={trendData}>
                    <defs>
                       <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#4D8B7A" stopOpacity={0.1}/>
                          <stop offset="95%" stopColor="#4D8B7A" stopOpacity={0}/>
                       </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                    <Tooltip 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', background: '#fff' }}
                    />
                    <Area type="monotone" dataKey="views" stroke="#4D8B7A" fillOpacity={1} fill="url(#colorViews)" />
                    <Line type="monotone" dataKey="sales" stroke="#2C4A41" strokeWidth={3} dot={{ r: 4, fill: '#2C4A41' }} />
                    <Line type="monotone" dataKey="inquiries" stroke="#8EBBAE" strokeWidth={2} strokeDasharray="5 5" />
                 </AreaChart>
              </ResponsiveContainer>
           </CardContent>
        </Card>

        {/* Global Insight Card */}
        <Card className="bg-[#2C4A41] text-white border-none overflow-hidden relative shadow-2xl">
           <CardHeader>
              <CardTitle className="text-white flex items-center"><TrendingUp className="w-5 h-5 mr-2 text-[#E6F0ED]" /> Global Insights</CardTitle>
           </CardHeader>
           <CardContent className="space-y-6 relative z-10">
              <div className="space-y-2">
                 <div className="text-[#DCE6E2] text-sm">Trending Product Category</div>
                 <div className="text-2xl font-bold">Refurbished Cathlabs</div>
                 <div className="text-xs text-[#8EBBAE]">+24% increase in searches this week</div>
              </div>
              <div className="space-y-2">
                 <div className="text-[#DCE6E2] text-sm">High Demand Location</div>
                 <div className="text-2xl font-bold">New York, USA</div>
                 <div className="text-xs text-[#8EBBAE]">Supply-Demand gap identified (8 listings / 45 searches)</div>
              </div>
              <Button variant="secondary" className="w-full mt-4 bg-white text-[#2C4A41] hover:bg-[#F9FBFA] font-bold h-12 shadow-inner border-none transition-all">
                 Generate Full Report
              </Button>
           </CardContent>
           <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-[#4D8B7A] rounded-full blur-3xl opacity-20" />
        </Card>

        {/* Category Distribution */}
        <Card className="border-slate-100 shadow-xl bg-white col-span-1 lg:col-span-2">
           <CardHeader>
              <CardTitle className="flex items-center text-[#2C4A41]"><BarChart3 className="w-5 h-5 mr-3 text-[#4D8B7A]" /> Category Inventory</CardTitle>
              <CardDescription>Number of products listed per equipment category.</CardDescription>
           </CardHeader>
           <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                    <Tooltip 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', background: '#fff' }}
                    />
                    <Bar dataKey="count" radius={[8, 8, 0, 0]} barSize={40}>
                       {chartData.map((_:any, index:number) => (
                          <Cell key={`cell-v-${index}`} fill={COLORS[index % COLORS.length]} />
                       ))}
                    </Bar>
                 </BarChart>
              </ResponsiveContainer>
           </CardContent>
        </Card>
      </div>

      {/* Listing Moderation Table */}
      <div className="space-y-6">
         <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold tracking-tight">Marketplace Moderation</h2>
            <div className="flex gap-2">
               <Badge variant="outline" className="px-3 py-1">Overall approval rate: 87%</Badge>
            </div>
         </div>

         <Tabs defaultValue="all" className="w-full">
            <TabsList className="bg-transparent border-b border-slate-100 w-full justify-start rounded-none h-auto p-0 mb-6">
               <TabsTrigger value="all" className="data-[state=active]:border-[#4D8B7A] data-[state=active]:text-[#2C4A41] data-[state=active]:bg-transparent border-b-2 border-transparent rounded-none px-6 py-3 font-bold transition-all">All Listings</TabsTrigger>
               <TabsTrigger value="PENDING" className="data-[state=active]:border-[#4D8B7A] data-[state=active]:text-[#2C4A41] data-[state=active]:bg-transparent border-b-2 border-transparent rounded-none px-6 py-3 font-bold transition-all">Pending <Badge className="ml-2 bg-[#E6F0ED] text-[#4D8B7A] shadow-none border-none">{listings.filter(l => l.status === 'PENDING').length}</Badge></TabsTrigger>
               <TabsTrigger value="APPROVED" className="data-[state=active]:border-[#4D8B7A] data-[state=active]:text-[#2C4A41] data-[state=active]:bg-transparent border-b-2 border-transparent rounded-none px-6 py-3 font-bold transition-all">Approved</TabsTrigger>
               <TabsTrigger value="REJECTED" className="data-[state=active]:border-[#4D8B7A] data-[state=active]:text-[#2C4A41] data-[state=active]:bg-transparent border-b-2 border-transparent rounded-none px-6 py-3 font-bold transition-all">Rejected</TabsTrigger>
            </TabsList>

            {["all", "PENDING", "APPROVED", "REJECTED"].map(tabStatus => (
               <TabsContent key={tabStatus} value={tabStatus}>
                  <Card className="border-slate-100 shadow-sm overflow-hidden bg-white">
                     <Table>
                        <TableHeader className="bg-slate-50/50">
                           <TableRow className="border-slate-100">
                              <TableHead className="w-[300px] text-slate-500 font-bold px-6">Equipment</TableHead>
                              <TableHead className="text-slate-500 font-bold">Seller</TableHead>
                              <TableHead className="text-slate-500 font-bold">Category</TableHead>
                              <TableHead className="text-slate-500 font-bold">Price</TableHead>
                              <TableHead className="text-slate-500 font-bold">Status</TableHead>
                              <TableHead className="text-right text-slate-500 font-bold px-6">Action</TableHead>
                           </TableRow>
                        </TableHeader>
                        <TableBody>
                           {listings
                              .filter(l => tabStatus === 'all' ? true : l.status === tabStatus)
                              .map((item) => (
                              <TableRow key={item.id} className="hover:bg-slate-50/30 transition-colors border-slate-100">
                                 <TableCell className="px-6">
                                    <div className="flex items-center space-x-3">
                                       <div className="w-12 h-12 rounded-xl bg-slate-100 overflow-hidden flex-shrink-0 border border-slate-200">
                                          <img src={JSON.parse(item.imageUrls)[0] || ""} alt="" className="w-full h-full object-cover" />
                                       </div>
                                       <div>
                                          <div className="font-bold text-slate-800">{item.title}</div>
                                          <div className="text-xs text-slate-400">{item.location}</div>
                                       </div>
                                    </div>
                                 </TableCell>
                                 <TableCell>
                                    <div className="text-sm font-medium text-slate-700">{item.seller.name}</div>
                                    <div className="text-[10px] text-slate-400 font-mono tracking-tight">{item.seller.email}</div>
                                 </TableCell>
                                 <TableCell>
                                    <Badge variant="outline" className="text-[11px] uppercase tracking-tight text-slate-500 border-slate-200">{item.category?.name}</Badge>
                                 </TableCell>
                                 <TableCell className="font-bold text-slate-900 font-mono">${item.price.toLocaleString()}</TableCell>
                                 <TableCell>
                                    <Badge variant={item.status === 'APPROVED' ? 'default' : item.status === 'PENDING' ? 'secondary' : 'destructive'} 
                                           className={`rounded-full px-3 ${item.status === 'APPROVED' ? 'bg-emerald-600 text-white' : item.status === 'PENDING' ? 'bg-[#E6F0ED] text-[#4D8B7A]' : ''} border-none shadow-none`}>
                                       {item.status}
                                    </Badge>
                                 </TableCell>
                                 <TableCell className="text-right px-6">
                                    <div className="flex justify-end gap-2">
                                       {item.status === 'PENDING' && (
                                          <>
                                             <Button 
                                                onClick={() => handleStatusUpdate(item.id, 'APPROVED')} 
                                                size="sm" className="bg-emerald-600 hover:bg-emerald-700 h-9 w-9 p-0 rounded-full text-white shadow-md"
                                             >
                                                <Check className="w-4 h-4" />
                                             </Button>
                                             <Button 
                                                onClick={() => handleStatusUpdate(item.id, 'REJECTED')} 
                                                size="sm" variant="destructive" className="h-9 w-9 p-0 rounded-full bg-rose-500 hover:bg-rose-600 shadow-md border-none"
                                             >
                                                <Close className="w-4 h-4" x-label="Reject" />
                                             </Button>
                                          </>
                                       )}
                                       <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full hover:bg-[#E6F0ED] hover:text-[#4D8B7A]" onClick={() => navigate(`/equipment/${item.id}`)}>
                                          <Eye className="w-4 h-4" />
                                       </Button>
                                    </div>
                                 </TableCell>
                              </TableRow>
                           ))}
                           {listings.length === 0 && (
                              <TableRow>
                                 <TableCell colSpan={6} className="text-center py-24 text-slate-400 italic bg-slate-50/20">No listings found in this category.</TableCell>
                              </TableRow>
                           )}
                        </TableBody>
                     </Table>
                  </Card>
               </TabsContent>
            ))}
         </Tabs>
      </div>
    </div>
  );
}
