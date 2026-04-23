import React from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { MapPin, Heart } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface EquipmentCardProps {
  item: any;
  index?: number;
  isSaved?: boolean;
  onToggleSave?: (e: React.MouseEvent) => void;
}

export function EquipmentCard({ item, index = 0, isSaved = false, onToggleSave }: EquipmentCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.05 }}
      className="h-full"
    >
      <div className="h-full relative isolate">
        <Link to={`/equipment/${item.id}`} className="block h-full">
          <Card className="overflow-hidden group hover:shadow-xl transition-all border border-slate-200 h-full flex flex-col bg-white">
            <div className="aspect-[4/3] bg-slate-50 relative overflow-hidden flex-shrink-0">
              <img 
                src={JSON.parse(item.imageUrls || "[]")[0] || "https://placehold.co/400x300/f8fafc/64748b?text=Medical+Equipment"} 
                alt={item.title}
                className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute top-4 left-4 flex gap-2">
                <span className="bg-white/90 backdrop-blur-sm text-[#4D8B7A] text-[10px] font-bold px-2 py-1 rounded uppercase tracking-widest">{item.condition}</span>
              </div>
            </div>
            <CardContent className="p-5 flex-grow flex flex-col space-y-4">
              <div className="space-y-1">
                <div className="text-[10px] uppercase font-bold text-[#4D8B7A] tracking-wider">
                  {item.manufacturer ? `${item.manufacturer} • ` : ""}{item.category?.name}
                </div>
                <h3 className="font-bold text-base text-slate-800 group-hover:text-[#4D8B7A] transition-colors line-clamp-1">{item.title}</h3>
              </div>
              
              <div className="flex items-center text-xs text-slate-500">
                 <MapPin className="w-3.5 h-3.5 mr-1 text-slate-400 font-bold" /> {item.location}
              </div>

              <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between">
                 <span className="text-xl font-bold text-slate-900">${item.price.toLocaleString()}</span>
                 <span className="text-xs text-[#4D8B7A] font-bold hover:text-[#2C4A41] transition-colors">View Details</span>
              </div>
            </CardContent>
          </Card>
        </Link>
        {onToggleSave && (
          <Button
            variant="ghost"
            size="icon"
            className={`absolute top-4 right-4 z-20 bg-white/90 backdrop-blur-sm rounded-full shadow-sm hover:bg-white transition-colors h-8 w-8 ${isSaved ? 'text-rose-500' : 'text-slate-400'}`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onToggleSave(e);
            }}
          >
            <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
          </Button>
        )}
      </div>
    </motion.div>
  );
}
