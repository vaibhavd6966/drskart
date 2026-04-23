import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { motion } from "motion/react";
import { Search, MapPin, Filter, X, ChevronDown, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import api from "@/lib/api";

export default function Listings() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [equipment, setEquipment] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [filters, setFilters] = useState({
    search: searchParams.get("search") || "",
    category: searchParams.get("category") || "",
    location: searchParams.get("location") || "",
    condition: searchParams.get("condition") || "all"
  });

  useEffect(() => {
    const fetchCats = async () => {
      const res = await api.get("/categories");
      setCategories(res.data);
    };
    fetchCats();
  }, []);

  useEffect(() => {
    const fetchItems = async () => {
      setLoading(true);
      try {
        const queryParams = new URLSearchParams();
        if (filters.search) queryParams.set("search", filters.search);
        if (filters.category && filters.category !== "all") queryParams.set("category", filters.category);
        if (filters.condition && filters.condition !== "all") queryParams.set("condition", filters.condition);
        if (filters.location) queryParams.set("location", filters.location);

        const res = await api.get(`/equipment?${queryParams.toString()}`);
        setEquipment(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchItems();
  }, [filters]);

  const updateFilter = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    const newParams = new URLSearchParams(searchParams);
    if (value && value !== "all") newParams.set(key, value);
    else newParams.delete(key);
    setSearchParams(newParams);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div className="space-y-1">
          <h1 className="text-4xl font-sans font-bold tracking-tight text-[#2C4A41]">Equipment Marketplace</h1>
          <p className="text-slate-500">Explore over {equipment.length} certified medical devices available for purchase.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input 
              placeholder="Search equipment..." 
              value={filters.search}
              onChange={(e) => updateFilter("search", e.target.value)}
              className="pl-10 h-10 border-gray-200"
            />
          </div>
          <Button variant="outline" className="md:hidden">
            <Filter className="w-4 h-4 mr-2" /> Filters
          </Button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Filters */}
        <aside className="w-full lg:w-64 space-y-8 hidden md:block">
          <div>
            <h3 className="font-bold text-sm uppercase tracking-wider text-gray-400 mb-4 flex items-center">
              <Package className="w-4 h-4 mr-2" /> Categories
            </h3>
            <div className="space-y-2">
              <button 
                onClick={() => updateFilter("category", "all")}
                className={`w-full text-left px-3 py-2 rounded-md text-sm font-medium transition-colors ${filters.category === "all" || !filters.category ? 'bg-[#4D8B7A] text-white shadow-md' : 'text-slate-600 hover:bg-[#E6F0ED] hover:text-[#2C4A41]'}`}
              >
                All Categories
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => updateFilter("category", cat.id)}
                  className={`w-full text-left px-3 py-2 rounded-md text-sm font-medium transition-colors ${filters.category === cat.id ? 'bg-[#4D8B7A] text-white shadow-md' : 'text-slate-600 hover:bg-[#E6F0ED] hover:text-[#2C4A41]'}`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          <div>
             <h3 className="font-bold text-sm uppercase tracking-wider text-gray-400 mb-4">Location</h3>
             <Input 
                placeholder="City or state..." 
                value={filters.location}
                onChange={(e) => updateFilter("location", e.target.value)}
                className="border-gray-200 h-10"
             />
          </div>

          <div>
             <h3 className="font-bold text-sm uppercase tracking-wider text-gray-400 mb-4">Condition</h3>
             <Select value={filters.condition} onValueChange={(val) => updateFilter("condition", val)}>
                <SelectTrigger className="w-full border-gray-200">
                  <SelectValue placeholder="All Conditions" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Conditions</SelectItem>
                  <SelectItem value="NEW">Brand New</SelectItem>
                  <SelectItem value="USED">Used</SelectItem>
                  <SelectItem value="REFURBISHED">Refurbished</SelectItem>
                </SelectContent>
             </Select>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1">
          {loading ? (
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                   <div key={i} className="h-[400px] bg-gray-100 animate-pulse rounded-2xl" />
                ))}
             </div>
          ) : equipment.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {equipment.map((item, i) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link to={`/equipment/${item.id}`}>
                    <Card className="overflow-hidden group hover:shadow-xl transition-all border border-slate-200">
                      <div className="aspect-[4/3] bg-slate-50 relative overflow-hidden">
                        <img 
                          src={JSON.parse(item.imageUrls)[0] || "https://placehold.co/400x300/f8fafc/64748b?text=Medical+Equipment"} 
                          alt={item.title}
                          className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute top-4 left-4 flex gap-2">
                          <span className="bg-white/90 backdrop-blur-sm text-[#4D8B7A] text-[10px] font-bold px-2 py-1 rounded uppercase tracking-widest">{item.condition}</span>
                        </div>
                      </div>
                      <CardContent className="p-5 space-y-4">
                        <div className="space-y-1">
                          <div className="text-[10px] uppercase font-bold text-[#4D8B7A] tracking-wider">
                            {item.manufacturer ? `${item.manufacturer} • ` : ""}{item.category?.name}
                          </div>
                          <h3 className="font-bold text-base text-slate-800 group-hover:text-[#4D8B7A] transition-colors line-clamp-1">{item.title}</h3>
                        </div>
                        
                        <div className="flex items-center text-xs text-slate-500">
                           <MapPin className="w-3.5 h-3.5 mr-1 text-slate-400" /> {item.location}
                        </div>

                        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                           <span className="text-xl font-bold text-slate-900">${item.price.toLocaleString()}</span>
                           <Button size="sm" variant="ghost" className="rounded-full text-[#4D8B7A] hover:text-[#2C4A41] hover:bg-[#E6F0ED]">View Details</Button>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-gray-50 rounded-3xl">
               <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                 <Search className="w-8 h-8 text-gray-400" />
               </div>
               <h3 className="text-xl font-bold text-gray-900">No equipment found</h3>
               <p className="text-gray-500 mt-2">Try adjusting your filters or search terms.</p>
               <Button variant="link" className="mt-4" onClick={() => setFilters({search:"", category:"", location:"", condition:"all"})}>Clear All Filters</Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
