import { useState } from "react";
import { motion } from "motion/react";
import { Wrench, CheckCircle2, Phone, User, Activity, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { StatusAlert } from "@/components/StatusAlert";
import api from "@/lib/api";

export default function ServiceRequestPage() {
  const [formData, setFormData] = useState({
    name: "",
    contactNumber: "",
    equipmentType: "",
    description: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await api.post("/service-requests", formData);
      setSubmitted(true);
    } catch (err) {
      setError("Failed to submit request. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6 text-emerald-600">
             <CheckCircle2 className="w-12 h-12" />
          </div>
          <h1 className="text-4xl font-bold mb-4 text-[#2C4A41]">Request Submitted!</h1>
          <p className="text-slate-500 max-w-md mx-auto mb-8">Your service request for {formData.equipmentType} has been received. Our support team will contact you at {formData.contactNumber} within 24 hours.</p>
          <Button className="bg-[#4D8B7A] hover:bg-[#3D7062]" onClick={() => window.location.href = "/"}>Return to Home</Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
      <div className="space-y-8">
        <div className="inline-flex items-center px-4 py-1 rounded-full bg-[#E6F0ED] text-[#4D8B7A] text-sm font-bold tracking-wide border border-[#DCE6E2]">
           <Wrench className="w-4 h-4 mr-2" /> TECHNICAL SERVICES
        </div>
        <h1 className="text-5xl font-sans font-bold leading-tight tracking-tight text-[#2C4A41]">Expert Maintenance for Your <span className="text-[#4D8B7A]">Medical Equipment</span></h1>
        <p className="text-xl text-slate-500 font-light leading-relaxed">
          Whether it's a routine check-up, calibration, or specialized repair, our network of certified biomedical engineers is ready to help.
        </p>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-10">
           <div className="flex items-start space-x-4">
              <div className="p-3 rounded-xl bg-slate-50 text-[#4D8B7A] border border-slate-100 shadow-sm"><HelpCircle className="w-6 h-6" /></div>
              <div>
                <h4 className="font-bold text-slate-800">24/7 Support</h4>
                <p className="text-sm text-slate-500">Round the clock emergency technical assistance.</p>
              </div>
           </div>
           <div className="flex items-start space-x-4">
              <div className="p-3 rounded-xl bg-slate-50 text-[#4D8B7A] border border-slate-100 shadow-sm"><Activity className="w-6 h-6" /></div>
              <div>
                <h4 className="font-bold text-slate-800">Original Spares</h4>
                <p className="text-sm text-slate-500">We only use genuine manufacturer recommended parts.</p>
              </div>
           </div>
        </div>
      </div>

      <Card className="shadow-2xl border-slate-100 overflow-hidden rounded-3xl bg-white">
         <CardContent className="p-10 space-y-8">
            <div className="space-y-2">
               <h3 className="text-2xl font-bold text-[#2C4A41]">Request a Service</h3>
               <p className="text-slate-500 text-sm">Tell us about the issue and we'll connect you with a specialist.</p>
            </div>

            <StatusAlert 
               message={error} 
               type="error" 
               onClose={() => setError(null)} 
            />

            <form onSubmit={handleSubmit} className="space-y-6">
               <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-slate-700">Your Name</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <Input id="name" required placeholder="Dr. Smith" className="pl-10 h-12 bg-slate-50 border-slate-200" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone" className="text-slate-700">Contact Number</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <Input id="phone" type="tel" required placeholder="+1 234 567 890" className="pl-10 h-12 bg-slate-50 border-slate-200" value={formData.contactNumber} onChange={e => setFormData({...formData, contactNumber: e.target.value})} />
                    </div>
                  </div>
               </div>

               <div className="space-y-2">
                  <Label htmlFor="type" className="text-slate-700">Equipment Type</Label>
                  <Input id="type" required placeholder="e.g. GE Discovery MRI, Philips Cathlab" className="h-12 bg-slate-50 border-slate-200" value={formData.equipmentType} onChange={e => setFormData({...formData, equipmentType: e.target.value})} />
               </div>

               <div className="space-y-2">
                  <Label htmlFor="desc" className="text-slate-700">Describe the Issue</Label>
                  <Textarea id="desc" required placeholder="Briefly explain the problem or service required..." className="min-h-[120px] pt-3 bg-slate-50 border-slate-200" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
               </div>

               <Button type="submit" className="w-full bg-[#4D8B7A] hover:bg-[#3D7062] h-14 text-lg font-bold text-white shadow-xl transition-all" disabled={loading}>
                  {loading ? "Submitting..." : "Submit Service Request"}
               </Button>
            </form>
         </CardContent>
      </Card>
    </div>
  );
}
