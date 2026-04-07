import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { 
  Plus, Settings, BedDouble, Sparkles, Trash2, Edit2, 
  Save, X, Info, DollarSign, Users, Tag, Coffee, 
  Car, Utensils, Wifi, Clock, Plane, MapPin
} from "lucide-react";
import { toast } from "sonner";

const categoryIcons: Record<string, any> = {
  'F&B': Coffee,
  'Wellness': Sparkles,
  'Transport': Car,
  'Facility': Wifi,
  'Concierge': MapPin,
  'Dining': Utensils,
  'Other': Tag
};

const PropertySettings = () => {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<"rooms" | "services">("rooms");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editData, setEditData] = useState<any>({});
  const [isAdding, setIsAdding] = useState(false);

  // Queries
  const { data: roomTypes, isLoading: loadingRooms } = useQuery({
    queryKey: ["roomTypes"],
    queryFn: api.getRoomTypes,
  });

  const { data: services, isLoading: loadingServices } = useQuery({
    queryKey: ["propertyServices"],
    queryFn: api.getPropertyServices,
  });

  // Mutations
  const upsertRoomMutation = useMutation({
    mutationFn: api.upsertRoomType,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["roomTypes"] });
      setEditingId(null);
      setIsAdding(false);
      toast.success("Room type updated successfully");
    },
  });

  const deleteRoomMutation = useMutation({
    mutationFn: api.deleteRoomType,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["roomTypes"] });
      toast.success("Room type deleted");
    },
  });

  const upsertServiceMutation = useMutation({
    mutationFn: api.upsertPropertyService,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["propertyServices"] });
      setEditingId(null);
      setIsAdding(false);
      toast.success("Service updated successfully");
    },
  });

  const deleteServiceMutation = useMutation({
    mutationFn: api.deletePropertyService,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["propertyServices"] });
      toast.success("Service deleted");
    },
  });

  const startEdit = (item: any) => {
    setEditingId(item.id);
    setEditData({ ...item });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setIsAdding(false);
    setEditData({});
  };

  const handleSaveRoom = () => {
    if (!editData.name || !editData.basePrice) {
      toast.error("Name and price are required");
      return;
    }
    upsertRoomMutation.mutate(editData);
  };

  const handleSaveService = () => {
    if (!editData.name || !editData.price) {
      toast.error("Name and price are required");
      return;
    }
    upsertServiceMutation.mutate(editData);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h2 className="text-2xl font-heading font-bold text-foreground">Property Command Center</h2>
          <p className="text-sm text-muted-foreground">Manage your room inventory, service menu, and dynamic pricing strategies</p>
        </div>
        <button 
          onClick={() => {
            setIsAdding(true);
            setEditData(activeTab === 'rooms' ? { name: "", basePrice: "0.00", capacity: 2, description: "" } : { name: "", category: "F&B", price: "0.00", description: "", isActive: 1 });
          }}
          className="flex items-center gap-2 rounded-full bg-gold px-4 py-2 text-sm font-bold text-foreground hover:bg-gold-light transition-all shadow-lg shadow-gold/20"
        >
          <Plus className="h-4 w-4" />
          Add New {activeTab === 'rooms' ? 'Room Category' : 'Ancillary Service'}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-xl bg-muted/30 w-fit mb-6">
        <button 
          onClick={() => { setActiveTab("rooms"); cancelEdit(); }}
          className={`flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-semibold transition-all ${activeTab === 'rooms' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
        >
          <BedDouble className="h-4 w-4" />
          Room Inventory
        </button>
        <button 
          onClick={() => { setActiveTab("services"); cancelEdit(); }}
          className={`flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-semibold transition-all ${activeTab === 'services' ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
        >
          <Sparkles className="h-4 w-4" />
          Ancillary Services
        </button>
      </div>

      {isAdding && (
        <div className="rounded-xl border border-gold/30 bg-gold-light/5 p-6 mb-6 animate-in slide-in-from-top duration-300">
           <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <Plus className="text-gold h-5 w-5" />
                New {activeTab === 'rooms' ? 'Room Category' : 'Property Service'}
              </h3>
              <button onClick={cancelEdit} className="p-2 hover:bg-muted rounded-full transition-colors"><X className="h-5 w-5" /></button>
           </div>
           
           <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Name</label>
                <input 
                  value={editData.name}
                  onChange={(e) => setEditData({...editData, name: e.target.value})}
                  className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-gold/50"
                  placeholder={activeTab === 'rooms' ? "e.g. Presidential Suite" : "e.g. Airport VIP Pick-up"}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Price ($)</label>
                <input 
                  type="number"
                  value={editData.basePrice || editData.price}
                  onChange={(e) => setEditData({...editData, [activeTab === 'rooms' ? 'basePrice' : 'price']: e.target.value})}
                  className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-gold/50"
                />
              </div>
              {activeTab === 'rooms' ? (
                <div className="space-y-1">
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Capacity</label>
                  <input 
                    type="number"
                    value={editData.capacity}
                    onChange={(e) => setEditData({...editData, capacity: parseInt(e.target.value)})}
                    className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-gold/50"
                  />
                </div>
              ) : (
                <div className="space-y-1">
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Category</label>
                  <select 
                    value={editData.category}
                    onChange={(e) => setEditData({...editData, category: e.target.value})}
                    className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-gold/50"
                  >
                    <option value="F&B">F&B</option>
                    <option value="Wellness">Wellness</option>
                    <option value="Transport">Transport</option>
                    <option value="Facility">Facility</option>
                    <option value="Dining">Dining</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              )}
              <div className="flex items-end gap-2">
                <button 
                  onClick={activeTab === 'rooms' ? handleSaveRoom : handleSaveService}
                  className="flex-1 bg-gold text-foreground font-bold py-2 rounded-lg h-[38px] flex items-center justify-center gap-2 hover:bg-gold-light transition-all"
                >
                  <Save className="h-4 w-4" />
                  Save
                </button>
              </div>
           </div>
        </div>
      )}

      {activeTab === 'rooms' ? (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {roomTypes?.map((type: any) => {
            const isEditing = editingId === type.id;
            return (
              <div key={type.id} className={`rounded-xl bg-card border p-5 shadow-card transition-all ${isEditing ? 'border-gold ring-2 ring-gold/20 scale-[1.02]' : 'border-border'}`}>
                <div className="flex items-center justify-between mb-3">
                  <div className="h-10 w-10 rounded-lg gradient-gold flex items-center justify-center text-foreground">
                    <BedDouble className="h-5 w-5" />
                  </div>
                  {!isEditing ? (
                    <div className="flex gap-2">
                      <button onClick={() => startEdit(type)} className="p-1.5 hover:bg-muted rounded-lg text-muted-foreground hover:text-foreground transition-colors"><Edit2 className="h-4 w-4" /></button>
                      <button onClick={() => deleteRoomMutation.mutate(type.id)} className="p-1.5 hover:bg-error/10 rounded-lg text-muted-foreground hover:text-error transition-colors"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  ) : (
                    <button onClick={cancelEdit} className="p-1.5 hover:bg-muted rounded-lg text-muted-foreground hover:text-foreground transition-colors"><X className="h-4 w-4" /></button>
                  )
                  }
                </div>
                
                {isEditing ? (
                  <div className="space-y-4">
                    <div>
                      <label className="text-[10px] font-bold text-muted-foreground uppercase">Room Name</label>
                      <input value={editData.name} onChange={(e) => setEditData({...editData, name: e.target.value})} className="w-full bg-background border-b border-border py-1 text-sm font-bold outline-none" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                       <div>
                        <label className="text-[10px] font-bold text-muted-foreground uppercase">Price ($)</label>
                        <input value={editData.basePrice} type="number" onChange={(e) => setEditData({...editData, basePrice: e.target.value})} className="w-full bg-background border-b border-border py-1 text-sm font-bold outline-none text-success" />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-muted-foreground uppercase">Capacity</label>
                        <input value={editData.capacity} type="number" onChange={(e) => setEditData({...editData, capacity: parseInt(e.target.value)})} className="w-full bg-background border-b border-border py-1 text-sm font-bold outline-none" />
                      </div>
                    </div>
                    <button onClick={handleSaveRoom} className="w-full bg-gold py-2 rounded-lg text-xs font-bold text-foreground">Save Changes</button>
                  </div>
                ) : (
                  <>
                    <h3 className="text-lg font-heading font-bold text-foreground mb-1">{type.name}</h3>
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-2 h-10">{type.description || 'Standard hotel room configuration with full amenities.'}</p>
                    <div className="flex items-center gap-4 py-3 border-t border-border">
                      <div className="flex items-center gap-1.5">
                        <DollarSign className="h-4 w-4 text-success" />
                        <span className="text-sm font-bold text-foreground">${type.basePrice}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Users className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm font-medium text-muted-foreground">{type.capacity} Guests</span>
                      </div>
                    </div>
                  </>
                )}
              </div>
            );
          })}
          {(!roomTypes || roomTypes.length === 0) && !loadingRooms && (
             <div className="col-span-full py-12 text-center border-2 border-dashed border-border rounded-2xl">
                <Info className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No room categories defined yet. Start by adding your first one!</p>
             </div>
          )}
        </div>
      ) : (
        <div className="rounded-2xl bg-card border border-border shadow-card overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-muted/50 border-b border-border">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-muted-foreground uppercase">Service Name</th>
                <th className="px-6 py-4 text-xs font-bold text-muted-foreground uppercase">Category</th>
                <th className="px-6 py-4 text-xs font-bold text-muted-foreground uppercase">Price</th>
                <th className="px-6 py-4 text-xs font-bold text-muted-foreground uppercase text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {services?.map((service: any) => {
                const isEditing = editingId === service.id;
                const Icon = categoryIcons[service.category] || Tag;
                return (
                  <tr key={service.id} className={`transition-all ${isEditing ? 'bg-gold-light/20' : 'hover:bg-muted/30'}`}>
                    <td className="px-6 py-4">
                      {isEditing ? (
                        <input value={editData.name} onChange={(e) => setEditData({...editData, name: e.target.value})} className="bg-background border border-border rounded-lg px-2 py-1 text-sm outline-none" />
                      ) : (
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                            <Icon className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-foreground">{service.name}</p>
                            <p className="text-[10px] text-muted-foreground">{service.description || 'Property premium service'}</p>
                          </div>
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                       {isEditing ? (
                        <select value={editData.category} onChange={(e) => setEditData({...editData, category: e.target.value})} className="bg-background border border-border rounded-lg px-2 py-1 text-sm outline-none">
                            <option value="F&B">F&B</option>
                            <option value="Wellness">Wellness</option>
                            <option value="Transport">Transport</option>
                            <option value="Facility">Facility</option>
                            <option value="Other">Other</option>
                        </select>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                          {service.category}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {isEditing ? (
                        <input value={editData.price} type="number" onChange={(e) => setEditData({...editData, price: e.target.value})} className="bg-background border border-border rounded-lg px-2 py-1 text-sm outline-none w-24" />
                      ) : (
                        <span className="text-sm font-bold text-success">${service.price}</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                       <div className="flex justify-end gap-2">
                        {isEditing ? (
                           <button onClick={handleSaveService} className="p-2 bg-gold/20 hover:bg-gold/40 rounded-lg text-gold transition-colors"><Save className="h-4 w-4" /></button>
                        ) : (
                           <button onClick={() => startEdit(service)} className="p-2 hover:bg-muted rounded-lg text-muted-foreground hover:text-foreground transition-colors"><Edit2 className="h-4 w-4" /></button>
                        )}
                        <button onClick={() => deleteServiceMutation.mutate(service.id)} className="p-2 hover:bg-error/10 rounded-lg text-muted-foreground hover:text-error transition-colors"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {(!services || services.length === 0) && !loadingServices && (
             <div className="py-12 text-center">
                <Info className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No ancilary services added. Define your service menu here.</p>
             </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PropertySettings;
