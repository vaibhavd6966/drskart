import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { Mail, Lock, User as UserIcon, ArrowRight, ShieldCheck, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatusAlert } from "@/components/StatusAlert";
import api from "@/lib/api";

export function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ message: string | null; type: "success" | "error" | null }>({
    message: null,
    type: null
  });
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ message: null, type: null });
    try {
      const res = await api.post("/auth/login", { email, password });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      setStatus({ message: "Welcome back!", type: "success" });
      setTimeout(() => {
        navigate(res.data.user.role === "ADMIN" ? "/admin" : "/dashboard");
        window.location.reload();
      }, 1000);
    } catch (err: any) {
      setStatus({ 
        message: err.response?.data?.error || "Login failed", 
        type: "error" 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center space-y-2">
           <div className="w-12 h-12 bg-[#4D8B7A] rounded-xl flex items-center justify-center text-white font-bold text-2xl mx-auto mb-4 italic shadow-lg">M</div>
           <h1 className="text-3xl font-bold tracking-tight text-[#2C4A41]">Login to your account</h1>
           <p className="text-slate-500">Welcome back to MedMarket</p>
        </motion.div>

        <Card className="shadow-xl border-gray-100">
           <CardContent className="pt-8 space-y-6">
              <StatusAlert 
                message={status.message} 
                type={status.type} 
                onClose={() => setStatus({ message: null, type: null })} 
              />
              <form onSubmit={handleLogin} className="space-y-4">
                 <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <div className="relative">
                       <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                       <Input id="email" type="email" placeholder="name@company.com" className="pl-10" required value={email} onChange={e => setEmail(e.target.value)} />
                    </div>
                 </div>
                 <div className="space-y-2">
                    <div className="flex justify-between items-center">
                       <Label htmlFor="password">Password</Label>
                       <Link to="/" className="text-xs text-[#4D8B7A] hover:underline">Forgot password?</Link>
                    </div>
                    <div className="relative">
                       <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                       <Input id="password" type="password" className="pl-10" required value={password} onChange={e => setPassword(e.target.value)} />
                    </div>
                 </div>
                 <Button type="submit" className="w-full bg-[#4D8B7A] hover:bg-[#3D7062] py-6 text-lg text-white" disabled={loading}>
                    {loading ? "Authenticating..." : "Sign In"}
                 </Button>
              </form>
           </CardContent>
        </Card>
        
        <p className="text-center text-sm text-slate-500">
          New to MedMarket? <Link to="/register" className="text-[#4D8B7A] font-semibold hover:underline">Create an account</Link>
        </p>
      </div>
    </div>
  );
}

export function Register() {
  const [formData, setFormData] = useState({ name: "", email: "", password: "", role: "BUYER" });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ message: string | null; type: "success" | "error" | null }>({
    message: null,
    type: null
  });
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ message: null, type: null });
    try {
      const res = await api.post("/auth/register", formData);
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      setStatus({ message: "Account created successfully!", type: "success" });
      setTimeout(() => {
        navigate("/dashboard");
        window.location.reload();
      }, 1000);
    } catch (err: any) {
      setStatus({ 
        message: err.response?.data?.error || "Registration failed", 
        type: "error" 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-xl space-y-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center space-y-2">
           <h1 className="text-4xl font-bold tracking-tight text-[#2C4A41]">Join the Marketplace</h1>
           <p className="text-slate-500">Select your role and start your journey</p>
        </motion.div>

        <Card className="shadow-2xl border-gray-100 overflow-hidden">
           <CardContent className="p-0">
               <Tabs defaultValue="BUYER" onValueChange={val => setFormData({...formData, role: val})} className="w-full">
                 <TabsList className="w-full h-16 grid grid-cols-2 rounded-none bg-slate-50/50">
                    <TabsTrigger value="BUYER" className="data-[state=active]:bg-white data-[state=active]:text-[#2C4A41] data-[state=active]:shadow-none py-4 font-bold flex items-center">
                       <ShoppingBag className="w-4 h-4 mr-2" /> I'm a Buyer
                    </TabsTrigger>
                    <TabsTrigger value="SELLER" className="data-[state=active]:bg-white data-[state=active]:text-[#2C4A41] data-[state=active]:shadow-none py-4 font-bold flex items-center">
                       <ShieldCheck className="w-4 h-4 mr-2" /> I'm a Seller
                    </TabsTrigger>
                 </TabsList>
                 <div className="p-8 space-y-6">
                    <StatusAlert 
                      message={status.message} 
                      type={status.type} 
                      onClose={() => setStatus({ message: null, type: null })} 
                    />
                    <form onSubmit={handleRegister} className="space-y-5">
                       <div className="space-y-2">
                          <Label htmlFor="name">Full Name</Label>
                          <div className="relative">
                             <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                             <Input id="name" placeholder="John Doe" className="pl-10 h-12" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                          </div>
                       </div>
                       <div className="space-y-2">
                          <Label htmlFor="email">Work Email</Label>
                          <div className="relative">
                             <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                             <Input id="email" type="email" placeholder="name@company.com" className="pl-10 h-12" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                          </div>
                       </div>
                       <div className="space-y-2">
                          <Label htmlFor="password">Create Password</Label>
                          <div className="relative">
                             <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                             <Input id="password" type="password" className="pl-10 h-12" required value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} />
                          </div>
                       </div>
                       
                       <div className="bg-[#F9FBFA] rounded-xl p-4 text-xs text-slate-500 space-y-2 leading-relaxed border border-slate-100">
                          {formData.role === "SELLER" ? (
                             <p>As a seller, you'll be able to list equipment, manage your inventory, and receive inquiries from verified buyers directly.</p>
                          ) : (
                             <p>As a buyer, you can browse listings, view seller contact details after logging in, and send inquiries for specialized equipment.</p>
                          )}
                          <p>By registering, you agree to our <Link to="/" className="text-[#4D8B7A]">Merchant Terms</Link> and <Link to="/" className="text-[#4D8B7A]">Privacy Policy</Link>.</p>
                       </div>

                       <Button type="submit" className="w-full bg-[#4D8B7A] hover:bg-[#3D7062] h-14 text-lg font-bold text-white shadow-md transition-all" disabled={loading}>
                          {loading ? "Creating Account..." : "Create Account"} <ArrowRight className="ml-2 w-5 h-5" />
                       </Button>
                    </form>
                 </div>
              </Tabs>
           </CardContent>
        </Card>

        <p className="text-center text-sm text-slate-500">
           Already have an account? <Link to="/login" className="text-[#4D8B7A] font-semibold hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
