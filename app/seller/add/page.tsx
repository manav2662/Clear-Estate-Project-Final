"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  PlusCircle, 
  MapPin, 
  Building2, 
  Home, 
  Camera, 
  CheckCircle2, 
  ArrowRight, 
  ArrowLeft,
  IndianRupee,
  Bed,
  Bath,
  Maximize2,
  Info
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { useToast } from "@/components/ui/use-toast"
import { useRouter } from "next/navigation"
import ImageUpload from "@/components/seller/ImageUpload"

const API_BASE = 'http://localhost:3002/api/seller';

const steps = [
  { id: 1, title: "Basic Details", icon: Home },
  { id: 2, title: "Location", icon: MapPin },
  { id: 3, title: "Property Specs", icon: Maximize2 },
  { id: 4, title: "Media & Info", icon: Camera },
]

export default function AddProperty() {
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [files, setFiles] = useState<File[]>([])
  const { toast } = useToast()
  const router = useRouter()
  
  const [formData, setFormData] = useState({
    title: "",
    price: "",
    location_city: "",
    location_state: "",
    beds: 1,
    baths: 1,
    sqft: "",
    description: "",
    amenities: "",
    seller_id: "u-seller-1", // Mock
  })

  const nextStep = () => {
    // Basic validation for each step
    if (step === 1 && (!formData.title || !formData.price)) {
      toast({ title: "Validation Error", description: "Please fill in title and price.", variant: "destructive" });
      return;
    }
    if (step === 2 && (!formData.location_city || !formData.location_state)) {
      toast({ title: "Validation Error", description: "Please fill in city and state.", variant: "destructive" });
      return;
    }
    if (step === 3 && (!formData.beds || !formData.baths || !formData.sqft)) {
      toast({ title: "Validation Error", description: "Please fill in beds, baths, and area.", variant: "destructive" });
      return;
    }
    setStep(s => Math.min(s + 1, 4))
  }
  const prevStep = () => setStep(s => Math.max(s - 1, 1))

  const handleSubmit = async (submitStatus: 'draft' | 'published') => {
    if (files.length === 0) {
      toast({ title: "Validation Error", description: "Minimum 1 image required.", variant: "destructive" });
      return;
    }
    if (!formData.description) {
      toast({ title: "Validation Error", description: "Description is required.", variant: "destructive" });
      return;
    }

    setLoading(true)
    try {
      const data = new FormData();
      
      // Append files
      files.forEach(file => {
        data.append('images', file);
      });

      // Append project details
      data.append('title', formData.title);
      data.append('numericPrice', formData.price.replace(/[^0-9]/g, ''));
      data.append('price', `₹${Number(formData.price).toLocaleString('en-IN')}`);
      data.append('location', JSON.stringify({
        city: formData.location_city,
        state: formData.location_state
      }));
      data.append('beds', formData.beds.toString());
      data.append('baths', formData.baths.toString());
      data.append('sqft', formData.sqft);
      data.append('description', formData.description);
      data.append('amenities', JSON.stringify(formData.amenities.split(',').map(s => s.trim()).filter(s => s !== "")));
      data.append('seller_id', formData.seller_id);
      data.append('status', submitStatus);

      const res = await fetch(`${API_BASE}/properties`, {
        method: 'POST',
        body: data,
      })
      
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to add property");
      }
      
      toast({
        title: submitStatus === 'published' ? "✨ Property Published!" : "💾 Draft Saved",
        description: submitStatus === 'published' ? "Your listing is now live and visible to buyers." : "Your property has been saved successfully.",
      })
      router.push("/seller/listings")
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to create listing. Please try again.",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6 max-w-4xl mx-auto items-center justify-center flex flex-col min-h-full">
      <div className="w-full mb-10 text-center">
        <h1 className="text-4xl font-extrabold text-white mb-2">List Your Property</h1>
        <p className="text-muted-foreground uppercase tracking-widest text-xs font-bold">Premium Seller Portal</p>
      </div>

      {/* Progress Stepper */}
      <div className="w-full flex justify-between mb-12 relative">
        <div className="absolute top-1/2 left-0 w-full h-0.5 bg-border/30 -translate-y-1/2 z-0" />
        {steps.map((s) => (
          <div key={s.id} className="relative z-10 flex flex-col items-center">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 ${
              step >= s.id ? "gradient-primary text-white shadow-lg" : "bg-card border border-border text-muted-foreground"
            }`}>
              <s.icon className="w-5 h-5" />
            </div>
            <span className={`text-[10px] mt-2 font-bold uppercase tracking-wider ${step >= s.id ? "text-primary" : "text-muted-foreground"}`}>
              {s.title}
            </span>
          </div>
        ))}
      </div>

      <Card className="w-full glass-card border-border/50 overflow-hidden shadow-2xl">
        <CardContent className="p-8">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div 
                key="step1" 
                initial={{ opacity: 0, x: 20 }} 
                animate={{ opacity: 1, x: 0 }} 
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="space-y-2">
                  <Label className="text-white font-bold tracking-wide uppercase text-xs">Property Title</Label>
                  <Input 
                    placeholder="e.g. Modern Luxury Villa in South Delhi" 
                    className="h-12 bg-background/50 border-border/50 rounded-xl px-4 text-white hover:border-orange-500/50 focus:border-orange-500 transition-colors"
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-white font-bold tracking-wide uppercase text-xs">Expected Price (INR)</Label>
                  <div className="relative">
                    <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input 
                      type="number"
                      placeholder="e.g. 15000000" 
                      className="h-12 bg-background/50 border-border/50 rounded-xl pl-10 text-white font-mono text-lg hover:border-orange-500/50 focus:border-orange-500 transition-colors"
                      value={formData.price}
                      onChange={(e) => setFormData({...formData, price: e.target.value})}
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div 
                key="step2" 
                initial={{ opacity: 0, x: 20 }} 
                animate={{ opacity: 1, x: 0 }} 
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-white font-bold tracking-wide uppercase text-xs">City</Label>
                    <Input 
                      placeholder="e.g. Gurgaon" 
                      className="h-12 bg-background/50 border-border/50 rounded-xl px-4 text-white hover:border-orange-500/50 focus:border-orange-500 transition-colors"
                      value={formData.location_city}
                      onChange={(e) => setFormData({...formData, location_city: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-white font-bold tracking-wide uppercase text-xs">State</Label>
                    <Input 
                      placeholder="e.g. Haryana" 
                      className="h-12 bg-background/50 border-border/50 rounded-xl px-4 text-white hover:border-orange-500/50 focus:border-orange-500 transition-colors"
                      value={formData.location_state}
                      onChange={(e) => setFormData({...formData, location_state: e.target.value})}
                    />
                  </div>
                </div>
                <div className="p-4 bg-primary/5 border border-primary/20 rounded-xl flex gap-4">
                  <Info className="w-5 h-5 text-primary shrink-0 mt-1" />
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Make sure to provide an accurate location to help buyers find your property.
                  </p>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div 
                key="step3" 
                initial={{ opacity: 0, x: 20 }} 
                animate={{ opacity: 1, x: 0 }} 
                exit={{ opacity: 0, x: -20 }}
                className="grid grid-cols-2 gap-6"
              >
                <div className="space-y-2">
                  <Label className="text-white font-bold tracking-wide uppercase text-xs">Bedrooms</Label>
                  <div className="relative">
                    <Bed className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input 
                      type="number"
                      className="h-12 bg-background/50 border-border/50 rounded-xl pl-10 text-white hover:border-orange-500/50 focus:border-orange-500 transition-colors"
                      value={formData.beds}
                      onChange={(e) => setFormData({...formData, beds: Number(e.target.value)})}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-white font-bold tracking-wide uppercase text-xs">Bathrooms</Label>
                  <div className="relative">
                    <Bath className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input 
                      type="number"
                      className="h-12 bg-background/50 border-border/50 rounded-xl pl-10 text-white hover:border-orange-500/50 focus:border-orange-500 transition-colors"
                      value={formData.baths}
                      onChange={(e) => setFormData({...formData, baths: Number(e.target.value)})}
                    />
                  </div>
                </div>
                <div className="col-span-2 space-y-2">
                  <Label className="text-white font-bold tracking-wide uppercase text-xs">Total Area (sqft)</Label>
                  <div className="relative">
                    <Maximize2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input 
                      placeholder="e.g. 2400" 
                      className="h-12 bg-background/50 border-border/50 rounded-xl pl-10 text-white hover:border-orange-500/50 focus:border-orange-500 transition-colors"
                      value={formData.sqft}
                      onChange={(e) => setFormData({...formData, sqft: e.target.value})}
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div 
                key="step4" 
                initial={{ opacity: 0, x: 20 }} 
                animate={{ opacity: 1, x: 0 }} 
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="space-y-2">
                  <Label className="text-white font-bold tracking-wide uppercase text-xs">Description</Label>
                  <div className="relative">
                    <Textarea 
                      placeholder="Describe your property's unique features, neighborhood, and highlights..." 
                      className="min-h-[120px] bg-background/50 border-border/50 rounded-xl px-4 text-white text-sm leading-relaxed hover:border-orange-500/50 focus:border-orange-500 transition-colors"
                      value={formData.description}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-white font-bold tracking-wide uppercase text-xs">Amenities (Comma separated)</Label>
                  <Input 
                    placeholder="e.g. Pool, Gym, Gated Security, Parking, Solar" 
                    className="h-12 bg-background/50 border-border/50 rounded-xl px-4 text-white hover:border-orange-500/50 focus:border-orange-500 transition-colors"
                    value={formData.amenities}
                    onChange={(e) => setFormData({...formData, amenities: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-white font-bold tracking-wide uppercase text-xs">Property Images (1-10)</Label>
                  <ImageUpload files={files} setFiles={setFiles} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-center justify-between mt-10 pt-6 border-t border-border/30">
            <Button 
              variant="outline" 
              onClick={prevStep} 
              disabled={step === 1 || loading}
              className="rounded-xl border-border/50 font-bold tracking-wide uppercase text-[10px]"
            >
              <ArrowLeft className="w-4 h-4 mr-2" /> Back
            </Button>
            
            {step < 4 ? (
              <Button 
                onClick={nextStep}
                className="gradient-primary text-white rounded-xl px-8 h-11 shadow-lg gradient-glow uppercase text-[10px] font-extrabold tracking-widest"
              >
                Next Step <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <div className="flex gap-4">
                <Button 
                  onClick={() => handleSubmit('draft')}
                  disabled={loading}
                  variant="outline"
                  className="rounded-xl px-8 h-11 uppercase text-[10px] font-extrabold tracking-widest border-orange-500/50 text-orange-500 hover:bg-orange-500/10"
                >
                  Save as Draft
                </Button>
                <Button 
                  onClick={() => handleSubmit('published')}
                  disabled={loading}
                  className="bg-green-600 hover:bg-green-500 text-white rounded-xl px-10 h-11 shadow-[0_0_20px_rgba(34,197,94,0.3)] transition-all uppercase text-[10px] font-extrabold tracking-widest"
                >
                  {loading ? "Publishing..." : "Publish Live"}
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
      
      <p className="mt-8 text-xs text-muted-foreground opacity-50 font-medium">Step {step} of 4 • Draft saved automatically</p>
    </div>
  )
}
