"use client";

import { useState } from "react";
import { Plus, Camera, Trash2, Edit2, Save, X, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import IngredientCombobox from "./IngredientCombobox";

export interface PantryItem {
    id: string;
    name: string;
    quantity: number;
    unit: string;
    expires_at?: string;
}

const COMMON_UNITS = [
    "piece(s)",
    "g",
    "kg",
    "ml",
    "l",
    "cup(s)",
    "tbsp",
    "tsp",
    "oz",
    "lb"
];

export default function PantrySection({ initialItems }: { initialItems: PantryItem[] }) {
    const router = useRouter();
    const [items, setItems] = useState<PantryItem[]>(initialItems);

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [loadingId, setLoadingId] = useState<string | null>(null);
    const [isIngredientValid, setIsIngredientValid] = useState<boolean>(false);

    const [formData, setFormData] = useState({
        name: "",
        quantity: "1",
        unit: "piece(s)",
        expires_at: ""
    });

    const openAddModal = () => {
        setFormData({ name: "", quantity: "1", unit: "piece(s)", expires_at: "" });
        setIsIngredientValid(false);
        setEditingId(null);
        setIsModalOpen(true);
    };

    const openEditModal = (item: PantryItem) => {
        setFormData({
            name: item.name,
            quantity: item.quantity.toString(),
            unit: item.unit,
            expires_at: item.expires_at || ""
        });
        setIsIngredientValid(true);
        setEditingId(item.id);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingId(null);
        setIsIngredientValid(false);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!isIngredientValid) {
            alert("Please select a verified ingredient from the list.");
            return;
        }

        setLoadingId("submit");

        try {
            const url = editingId ? `/api/pantry/${editingId}` : "/api/pantry";
            const method = editingId ? "PATCH" : "POST";

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: formData.name.trim().toLowerCase(),
                    quantity: parseFloat(formData.quantity),
                    unit: formData.unit,
                    expires_at: formData.expires_at || null
                })
            });
            if (res.ok) {
                const returnedItem = await res.json();
                if (editingId) {
                    setItems(items.map(i => i.id === editingId ? returnedItem : i));
                } else {
                    setItems([...items, returnedItem]);
                }
                closeModal();
                router.refresh();
            } else {
                const errData = await res.json().catch(() => ({}));
                alert(errData.error || "Failed to save item. Please try again.");
            }
        } finally {
            setLoadingId(null);
        }
    };

    const handleDelete = async (id: string) => {
        setLoadingId(id);
        try {
            const res = await fetch(`/api/pantry/${id}`, {
                method: "DELETE"
            });
            if (res.ok) {
                setItems(items.filter(i => i.id !== id));
                router.refresh();
            }
        } finally {
            setLoadingId(null);
        }
    };

    return (
        <div className="xl:col-span-4 flex flex-col gap-sm overflow-hidden h-[500px] xl:h-auto">
            <div className="flex justify-between items-center mb-2">
                <div>
                    <h3 className="font-headline-lg text-headline-lg text-on-surface">Your Pantry</h3>
                    <p className="font-body-md text-body-md text-on-surface-variant mt-1">{items.length} items tracked</p>
                </div>
                <button aria-label="Scan groceries" title="Scan groceries" className="bg-surface-container-highest text-on-surface border border-outline-variant p-2 flex items-center justify-center hover:bg-surface-container-high transition-colors btn-press h-10 w-10 rounded-lg shrink-0">
                    <Camera className="w-5 h-5 text-primary" />
                </button>
            </div>

            <div className="bg-surface-container-lowest shadow-ambient border border-outline-variant/30 flex-1 overflow-y-auto p-2 rounded-xl flex flex-col">
                <div className="flex flex-col gap-1 flex-1">
                    {items.length === 0 && (
                        <div className="flex flex-col items-center justify-center p-8 text-center h-full">
                            <p className="text-on-surface-variant font-body-lg">Your pantry is empty.</p>
                            <p className="text-on-surface-variant font-body-sm mt-1">Add ingredients to get started.</p>
                        </div>
                    )}

                    {items.map(item => (
                        <div key={item.id} className="flex items-center justify-between p-sm border-b border-outline-variant/30 last:border-0 hover:bg-surface-container-high transition-colors group rounded-xl">
                            <div className="flex items-center gap-sm">
                                <div className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-xl overflow-hidden shrink-0">
                                    <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(item.name)}&background=random&rounded=true`} className="w-full h-full object-cover" alt="" />
                                </div>
                                <div>
                                    <p className="font-label-md text-label-md text-on-surface line-clamp-1">{item.name}</p>
                                    <p className="font-caption text-caption text-on-surface-variant">{item.quantity} {item.unit}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 lg:opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => openEditModal(item)} className="p-2 text-on-surface-variant hover:text-primary transition-colors">
                                    <Edit2 className="w-4 h-4" />
                                </button>
                                <button onClick={() => handleDelete(item.id)} disabled={loadingId === item.id} className="p-2 text-on-surface-variant hover:text-red-500 transition-colors">
                                    {loadingId === item.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                <div onClick={openAddModal} className="flex items-center justify-center p-sm hover:bg-surface-container-high transition-colors cursor-pointer rounded-xl text-primary font-label-md text-label-md gap-2 mt-2 shrink-0">
                    <Plus className="w-4 h-4" />
                    Manually Add Item
                </div>
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-surface/80 backdrop-blur-md animate-in fade-in duration-200">
                    <div className="bg-surface-container-lowest shadow-ambient border border-outline-variant/30 rounded-3xl w-full max-w-3xl p-6 animate-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="font-headline-md text-on-surface">{editingId ? "Edit Ingredient" : "Add Ingredient"}</h2>
                            <button onClick={closeModal} className="text-on-surface-variant hover:bg-surface-container p-2 rounded-full transition-colors">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                            <div>
                                <label className="block font-label-md text-on-surface-variant mb-2 flex items-center justify-between">
                                    <span>Ingredient Name</span>
                                    <span className="text-xs text-on-surface-variant/70 font-normal">
                                        Must be selected from list
                                    </span>
                                </label>
                                <IngredientCombobox
                                    value={formData.name}
                                    onChange={val => setFormData({ ...formData, name: val })}
                                    onValidityChange={valid => setIsIngredientValid(valid)}
                                    autoFocus
                                />
                            </div>

                            <div className="flex gap-4">
                                <div className="flex-1">
                                    <label className="block font-label-md text-on-surface-variant mb-2">Quantity</label>
                                    <input
                                        required
                                        type="number"
                                        step="0.1"
                                        min="0"
                                        value={formData.quantity}
                                        onChange={e => setFormData({ ...formData, quantity: e.target.value })}
                                        className="w-full bg-surface-container-highest border border-outline-variant/50 focus:border-primary focus:ring-primary py-3 px-4 rounded-xl text-on-surface"
                                    />
                                </div>
                                <div className="flex-1">
                                    <label className="block font-label-md text-on-surface-variant mb-2">Unit</label>
                                    <select
                                        required
                                        value={formData.unit}
                                        onChange={e => setFormData({ ...formData, unit: e.target.value })}
                                        className="w-full bg-surface-container-highest border border-outline-variant/50 focus:border-primary focus:ring-primary py-3 px-4 rounded-xl text-on-surface"
                                    >
                                        <option value="" disabled>Select unit</option>
                                        {COMMON_UNITS.map(u => (
                                            <option key={u} value={u}>{u}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block font-label-md text-on-surface-variant mb-2">Expiry Date <span className="text-xs font-normal opacity-70">(Optional)</span></label>
                                <input
                                    type="date"
                                    value={formData.expires_at}
                                    onChange={e => setFormData({ ...formData, expires_at: e.target.value })}
                                    className="w-full bg-surface-container-highest border border-outline-variant/50 focus:border-primary focus:ring-primary py-3 px-4 rounded-xl text-on-surface"
                                />
                            </div>

                            <div className="flex justify-end gap-3 mt-4">
                                <button type="button" onClick={closeModal} className="px-5 py-3 font-label-md text-on-surface-variant hover:bg-surface-container-high rounded-xl transition-colors">
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={loadingId === "submit" || !isIngredientValid}
                                    title={!isIngredientValid ? "You must choose an approved ingredient from the list" : undefined}
                                    className="bg-primary text-on-primary px-6 py-3 rounded-xl font-label-md flex items-center gap-2 hover:bg-primary-container hover:text-on-primary-container transition-colors shadow-sm disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                                >
                                    {loadingId === "submit" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                                    {editingId ? "Save Changes" : "Add Ingredient"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
