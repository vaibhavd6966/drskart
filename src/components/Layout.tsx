import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { Menu, X, ShoppingCart, User as UserIcon, LogOut, PackageSearch } from "lucide-react";

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) setUser(JSON.parse(savedUser));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    navigate("/");
    window.location.reload();
  };

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-[#4D8B7A] rounded-lg flex items-center justify-center text-white font-bold text-xl">M</div>
              <span className="font-sans font-bold text-xl tracking-tight text-[#2C4A41] hidden sm:block">MedMarket</span>
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            <Link to="/listings" className="text-slate-600 hover:text-[#4D8B7A] font-medium transition-colors">Marketplace</Link>
            <Link to="/service-request" className="text-slate-600 hover:text-[#4D8B7A] font-medium transition-colors">Service Request</Link>
            
            {user ? (
              <div className="flex items-center space-x-4">
                <Button variant="ghost" className="relative group hover:text-[#4D8B7A] hover:bg-[#E6F0ED]" onClick={() => navigate(user.role === "ADMIN" ? "/admin" : "/dashboard")}>
                  <UserIcon className="w-5 h-5 mr-2" />
                  {user.name}
                </Button>
                <Button variant="outline" size="sm" className="border-[#4D8B7A] text-[#4D8B7A] hover:bg-[#F0F5F3]" onClick={handleLogout}>
                  <LogOut className="w-4 h-4 mr-2" /> Logout
                </Button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Button variant="ghost" size="sm" className="text-slate-600 hover:text-[#4D8B7A]" onClick={() => navigate("/login")}>Login</Button>
                <Button variant="default" size="sm" className="bg-[#4D8B7A] hover:bg-[#3D7062] text-white shadow-sm" onClick={() => navigate("/register")}>Sell Equipment</Button>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button onClick={() => setIsOpen(!isOpen)} className="text-gray-600 p-2">
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-white border-t border-slate-100 p-4 space-y-2">
          <Link to="/listings" className="block px-3 py-2 text-slate-700 font-medium hover:bg-[#E6F0ED] rounded-md">Marketplace</Link>
          <Link to="/service-request" className="block px-3 py-2 text-slate-700 font-medium hover:bg-[#E6F0ED] rounded-md">Service Request</Link>
          {user ? (
            <>
              <Link to={user.role === "ADMIN" ? "/admin" : "/dashboard"} className="block px-3 py-2 text-[#4D8B7A] font-medium">Dashboard</Link>
              <button onClick={handleLogout} className="w-full text-left px-3 py-2 text-red-600 font-medium">Logout</button>
            </>
          ) : (
            <div className="flex flex-col space-y-2 pt-2 border-t border-slate-100">
              <Button onClick={() => navigate("/login")} variant="outline" className="border-[#4D8B7A] text-[#4D8B7A]">Login</Button>
              <Button onClick={() => navigate("/register")} className="bg-[#4D8B7A] hover:bg-[#3D7062]">Register</Button>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}

export function Footer() {
  return (
    <footer className="bg-gray-50 border-t border-gray-200 py-12 px-4 mt-20">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="space-y-4">
          <div className="flex items-center space-x-2">
             <div className="w-8 h-8 bg-[#4D8B7A] rounded-lg flex items-center justify-center text-white font-bold text-lg">M</div>
             <span className="font-bold text-lg text-[#2C4A41]">MedMarket</span>
          </div>
          <p className="text-slate-500 text-sm">Professional marketplace for buying and selling certified medical equipment worldwide.</p>
        </div>
        <div>
          <h4 className="font-bold mb-4 text-[#2C4A41]">Categories</h4>
          <ul className="space-y-2 text-sm text-slate-600">
            <li><Link to="/listings?category=Cathlab" className="hover:text-[#4D8B7A]">Cathlab</Link></li>
            <li><Link to="/listings?category=X-ray" className="hover:text-[#4D8B7A]">X-ray Machines</Link></li>
            <li><Link to="/listings?category=MRI" className="hover:text-[#4D8B7A]">MRI Scanners</Link></li>
            <li><Link to="/listings?category=Ventilator" className="hover:text-[#4D8B7A]">Ventilators</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold mb-4">Company</h4>
          <ul className="space-y-2 text-sm text-gray-600">
            <li><Link to="/">About Us</Link></li>
            <li><Link to="/">Contact</Link></li>
            <li><Link to="/service-request">Service Request</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold mb-4">Legal</h4>
          <ul className="space-y-2 text-sm text-gray-600">
            <li><Link to="/">Privacy Policy</Link></li>
            <li><Link to="/">Terms of Service</Link></li>
          </ul>
        </div>
      </div>
      <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-gray-200 text-center text-gray-500 text-sm">
        © {new Date().getFullYear()} MedEquip Marketplace. All rights reserved.
      </div>
    </footer>
  );
}
