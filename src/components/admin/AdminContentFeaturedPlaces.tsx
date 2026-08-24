import React, { useState, useEffect } from 'react';
import {
  Layers,
  Search,
  Plus,
  Edit2,
  Trash2,
  Eye,
  CheckCircle2,
  Sparkles,
  ExternalLink,
  X,
  Bookmark,
} from 'lucide-react';
import { FeaturedContentItem } from '../../types';
import {
  getAdminFeaturedContent,
  saveFeaturedContentItem,
  deleteFeaturedContentItem,
} from '../../services/adminService';

interface AdminContentFeaturedPlacesProps {
  content?: any[];
  onRefresh?: (retryAttempt?: number) => Promise<void>;
}

export const AdminContentFeaturedPlaces: React.FC<AdminContentFeaturedPlacesProps> = () => {
  const [contentItems, setContentItems] = useState<FeaturedContentItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState<Partial<FeaturedContentItem> | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    getAdminFeaturedContent().then(setContentItems);
  }, []);

  const filteredItems = contentItems.filter((i) => {
    const matchesSearch =
      i.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (i.subtitle || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (i.description || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = selectedType === 'all' || i.type === selectedType;
    return matchesSearch && matchesType;
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentItem?.title) return;

    const itemToSave: FeaturedContentItem = {
      id: currentItem.id || 'feat-' + Date.now(),
      type: currentItem.type || 'lodge',
      title: currentItem.title || 'Featured Story',
      subtitle: currentItem.subtitle || 'Botswana Highlight',
      description: currentItem.description || '',
      imageUrl: currentItem.imageUrl || 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=600&q=80',
      actionUrl: currentItem.actionUrl || '#',
      badgeText: currentItem.badgeText || 'Featured',
      active: currentItem.active !== false,
      priority: currentItem.priority || 1,
      publishDate: currentItem.publishDate || new Date().toISOString(),
    };

    const updated = await saveFeaturedContentItem(itemToSave);
    setContentItems(updated);
    setEditModalOpen(false);
    setCurrentItem(null);
    setToastMessage('Homepage content item updated.');
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to remove this featured item?')) return;
    const updated = await deleteFeaturedContentItem(id);
    setContentItems(updated);
    setToastMessage('Item removed from featured list.');
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleToggleActive = async (item: FeaturedContentItem) => {
    const updated = await saveFeaturedContentItem({ ...item, active: !item.active });
    setContentItems(updated);
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-orange-50 text-orange-700 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" />
              Module 15
            </span>
            <span className="text-xs text-stone-500 font-semibold">• Homepage CMS & Editorial</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-1">
            Featured Places, Articles & Homepage CMS
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Curate hero billboard banners, destination guides, lodge spotlights, and safari story articles.
          </p>
        </div>

        <button
          onClick={() => {
            setCurrentItem({
              type: 'lodge',
              title: '',
              subtitle: '',
              description: '',
              imageUrl: '',
              actionUrl: '',
              badgeText: 'Featured',
              active: true,
            });
            setEditModalOpen(true);
          }}
          className="py-2.5 px-4 bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5 transition-colors"
        >
          <Plus className="w-3.5 h-3.5" /> Create Featured Item
        </button>
      </div>

      {toastMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-semibold flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          {toastMessage}
        </div>
      )}

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl p-4 border border-stone-200 shadow-xs flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search featured content by title, subtitle, or text..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>

        <select
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value)}
          className="px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-700 font-medium focus:outline-none w-full md:w-auto"
        >
          <option value="all">All Content Types</option>
          <option value="LodgeSpotlight">Lodge Spotlight</option>
          <option value="DestinationGuide">Destination Guide</option>
          <option value="SafariArticle">Safari Article</option>
          <option value="SeasonalAlert">Seasonal Alert</option>
        </select>
      </div>

      {/* Content Items Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredItems.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-3xl overflow-hidden border border-stone-200 shadow-xs hover:border-amber-400 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="relative h-44 bg-stone-100">
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-3 left-3 bg-stone-900/80 backdrop-blur-xs text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
                  {item.type}
                </div>
                {item.badgeText && (
                  <div className="absolute bottom-3 right-3 bg-amber-500 text-stone-950 font-black text-[10px] px-2 py-0.5 rounded-lg shadow-sm">
                    {item.badgeText}
                  </div>
                )}
              </div>

              <div className="p-5 space-y-2">
                <span className="text-[10px] font-black uppercase text-amber-700 tracking-wider block">
                  {item.subtitle}
                </span>
                <h3 className="font-bold text-stone-900 text-base">{item.title}</h3>
                <p className="text-xs text-stone-500 line-clamp-3">{item.description}</p>
              </div>
            </div>

            <div className="p-4 pt-0 border-t border-stone-100 flex items-center justify-between">
              <button
                onClick={() => handleToggleActive(item)}
                className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full ${
                  item.active ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-200 text-stone-600'
                }`}
              >
                {item.active ? 'Live on Homepage' : 'Draft / Inactive'}
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    setCurrentItem(item);
                    setEditModalOpen(true);
                  }}
                  className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700"
                  title="Edit Content"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(item.id)}
                  className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700"
                  title="Delete Item"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Edit Modal */}
      {editModalOpen && currentItem && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 border border-stone-200 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-orange-600" />
                <h3 className="font-bold text-stone-900 text-lg">
                  {currentItem.id ? 'Edit Featured Item' : 'New Homepage Content'}
                </h3>
              </div>
              <button
                onClick={() => setEditModalOpen(false)}
                className="p-1.5 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-stone-800 block mb-1">Content Type:</label>
                <select
                  value={currentItem.type || 'LodgeSpotlight'}
                  onChange={(e) => setCurrentItem({ ...currentItem, type: e.target.value as any })}
                  className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-amber-500"
                >
                  <option value="LodgeSpotlight">Lodge Spotlight</option>
                  <option value="DestinationGuide">Destination Guide</option>
                  <option value="SafariArticle">Safari Article</option>
                  <option value="SeasonalAlert">Seasonal Alert</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-stone-800 block mb-1">Title / Headline:</label>
                <input
                  type="text"
                  required
                  value={currentItem.title || ''}
                  onChange={(e) => setCurrentItem({ ...currentItem, title: e.target.value })}
                  className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="font-bold text-stone-800 block mb-1">Subtitle / Category Tag:</label>
                <input
                  type="text"
                  value={currentItem.subtitle || ''}
                  onChange={(e) => setCurrentItem({ ...currentItem, subtitle: e.target.value })}
                  className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="font-bold text-stone-800 block mb-1">Description / Summary:</label>
                <textarea
                  rows={3}
                  value={currentItem.description || ''}
                  onChange={(e) => setCurrentItem({ ...currentItem, description: e.target.value })}
                  className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="font-bold text-stone-800 block mb-1">Image URL:</label>
                <input
                  type="text"
                  value={currentItem.imageUrl || ''}
                  onChange={(e) => setCurrentItem({ ...currentItem, imageUrl: e.target.value })}
                  className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-xl text-xs focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  className="py-2 px-4 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="py-2 px-5 bg-stone-900 hover:bg-stone-800 text-white font-bold rounded-xl shadow-xs"
                >
                  Publish Content
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
