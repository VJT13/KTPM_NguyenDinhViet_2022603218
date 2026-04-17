"use client";

import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Star,
  Sparkles,
  Zap,
  Clock,
  Music,
  Crown,
  Gift,
  ShoppingBag,
  Check,
  Lock,
  Gem,
  Palette,
  Volume2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useUser } from "@/contexts/UserContext";
import { songPackApi, songsApi, type SongPack, type Song } from "@/lib/api";
import { toast } from "sonner";

export default function ShopPage() {
  const { t } = useLanguage();
  const { stats, purchasePack, purchaseSong, purchasedPackIds, unlockedSongIds, isSongUnlocked } = useUser();
  const [packs, setPacks] = useState<SongPack[]>([]);
  const [songs, setSongs] = useState<Song[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const iconMap: Record<string, any> = {
    music: Music,
    gift: Gift,
    crown: Crown,
    gem: Gem,
    palette: Palette,
    volume: Volume2,
    sparkles: Sparkles,
    zap: Zap,
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [packsData, songsData] = await Promise.all([
          songPackApi.getAll(),
          songsApi.getAll()
        ]);
        setPacks(packsData);
        setSongs(songsData);
      } catch (err) {
        console.error('Failed to fetch shop data:', err);
        toast.error("Không thể tải danh sách cửa hàng");
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const categories = [
    { id: "all", label: t('category.all'), icon: ShoppingBag },
    { id: "songs", label: "Gói nhạc", icon: Music },
    { id: "individual", label: "Bài hát lẻ", icon: Sparkles },
    { id: "bundles", label: t('category.bundles'), icon: Gift },
  ];

  const [selectedCategory, setSelectedCategory] = useState("all");
  const [purchasedItem, setPurchasedItem] = useState<string | null>(null);
  const [showConfirm, setShowConfirm] = useState<string | null>(null);

  const filteredPacks =
    selectedCategory === "all"
      ? packs
      : packs.filter((item) => item.category === selectedCategory);

  const filteredSongs = selectedCategory === "individual" ? songs : (selectedCategory === "all" ? [] : []);
  // If "all", we show packs first, then songs section? Or just packs. 
  // User said "có thêm 1 tab là các bài hát để mua", so let's keep it separate or mixed.
  // I'll mix them in "all" but filteredSongs will be empty if not "individual" or "all".
  const displaySongs = selectedCategory === "individual" || selectedCategory === "all";

  const handlePurchase = async (item: SongPack) => {
    if (stats.totalStars < item.price) {
        toast.error(`Bạn cần thêm ${item.price - stats.totalStars} Sao để mua gói này`);
        return;
    }

    const success = await purchasePack(item._id);
    if (success) {
      setPurchasedItem(item._id);
      setShowConfirm(null);
      toast.success(`Đã mở khóa: ${item.name}`);
      setTimeout(() => setPurchasedItem(null), 2000);
    } else {
      toast.error("Giao dịch thất bại. Vui lòng thử lại sau.");
    }
  };

  const handleSongPurchase = async (song: Song) => {
    const price = song.unlockPrice || 50;
    if (stats.totalStars < price) {
        toast.error(`Bạn cần thêm ${price - stats.totalStars} Sao để mở khóa bài hát này`);
        return;
    }

    const success = await purchaseSong(song._id);
    if (success) {
      setPurchasedItem(song._id);
      setShowConfirm(null);
      toast.success(`Đã mở khóa: ${song.title}`);
      setTimeout(() => setPurchasedItem(null), 2000);
    } else {
      toast.error("Giao dịch thất bại. Vui lòng thử lại sau.");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="pt-28 pb-16 px-4">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">
                {t('shop.title')}
              </h1>
              <p className="text-muted-foreground">
                {t('shop.subtitle')}
              </p>
            </div>
            <div className="flex items-center gap-3 bg-card border border-border rounded-2xl px-6 py-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-yellow-500 flex items-center justify-center">
                <Star className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{t('shop.balance')}</p>
                <p className="text-2xl font-bold text-foreground">
                  {stats.totalStars.toLocaleString()}
                </p>
              </div>
            </div>
          </div>

          {/* Categories */}
          <div className="flex gap-2 overflow-x-auto pb-4 mb-8 scrollbar-hide">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl whitespace-nowrap transition-all ${selectedCategory === cat.id
                  ? "bg-primary text-primary-foreground"
                  : "bg-card border border-border text-muted-foreground hover:text-foreground"
                  }`}
              >
                <cat.icon className="w-4 h-4" />
                {cat.label}
              </button>
            ))}
          </div>

          {/* Items Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-64 bg-card border border-border rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="space-y-12">
              {/* Packs Grid */}
              {filteredPacks.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {filteredPacks.map((item) => {
                    const isOwned = purchasedPackIds.has(item._id);
                    const totalPrice = item.price;
                    const canAfford = stats.totalStars >= totalPrice;
                    const justPurchased = purchasedItem === item._id;
                    const IconComponent = iconMap[item.icon] || Music;

                    return (
                      <motion.div
                        key={item._id}
                        layout
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className={`relative bg-card border rounded-2xl overflow-hidden ${isOwned ? "border-primary/50" : "border-border"
                          }`}
                      >
                        {item.popular && !isOwned && (
                          <div className="absolute top-3 right-3 z-10">
                            <Badge className="bg-primary text-primary-foreground">
                              {t('shop.popular')}
                            </Badge>
                          </div>
                        )}

                        {isOwned && (
                          <div className="absolute top-3 right-3 z-10">
                            <Badge
                              variant="outline"
                              className="border-primary text-primary"
                            >
                              <Check className="w-3 h-3 mr-1" />
                              {t('shop.owned')}
                            </Badge>
                          </div>
                        )}

                        {/* Icon */}
                        <div className="p-6 pb-4">
                          <div
                            className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${item.color} flex items-center justify-center mb-4 ${isOwned ? "opacity-50" : ""
                              }`}
                          >
                            <IconComponent className="w-8 h-8 text-white" />
                          </div>

                          <h3
                            className={`font-semibold text-lg mb-1 ${isOwned ? "text-muted-foreground" : "text-foreground"}`}
                          >
                            {item.name}
                          </h3>
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {item.description}
                          </p>

                          {(item.songCount > 0) && (
                            <p className="text-xs text-emerald-400 font-medium mt-2">
                              {item.songCount} {t('shop.songsIncluded')}
                            </p>
                          )}
                        </div>

                        {/* Price & Action */}
                        <div className="px-6 pb-6">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Star className="w-5 h-5 text-amber-500" />
                              <span
                                className={`font-bold text-lg ${isOwned ? "text-muted-foreground line-through" : "text-foreground"}`}
                              >
                                {totalPrice.toLocaleString()}
                              </span>
                            </div>

                            {isOwned ? (
                              <Button size="sm" disabled variant="outline">
                                {t('shop.owned')}
                              </Button>
                            ) : showConfirm === item._id ? (
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => setShowConfirm(null)}
                                >
                                  {t('shop.cancel')}
                                </Button>
                                <Button
                                  size="sm"
                                  onClick={() => handlePurchase(item)}
                                  disabled={!canAfford}
                                >
                                  {t('shop.confirm')}
                                </Button>
                              </div>
                            ) : (
                              <Button
                                size="sm"
                                onClick={() => setShowConfirm(item._id)}
                                disabled={!canAfford}
                                className={!canAfford ? "opacity-50" : ""}
                              >
                                {canAfford ? (
                                  t('shop.buy')
                                ) : (
                                  <>
                                    <Lock className="w-3 h-3 mr-1" />
                                    {item.price - stats.totalStars} {t('shop.moreStars')}
                                  </>
                                )}
                              </Button>
                            )}
                          </div>
                        </div>

                        {/* Purchase Animation */}
                        <AnimatePresence>
                          {justPurchased && (
                            <motion.div
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              className="absolute inset-0 bg-primary/20 backdrop-blur-sm flex items-center justify-center"
                            >
                              <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                className="w-16 h-16 rounded-full bg-primary flex items-center justify-center"
                              >
                                <Check className="w-8 h-8 text-primary-foreground" />
                              </motion.div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    );
                  })}
                </div>
              )}

              {/* Individual Songs Grid */}
              {filteredSongs.length > 0 && (
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="h-px flex-1 bg-border" />
                    <h2 className="text-xl font-bold flex items-center gap-2">
                       <Music className="w-5 h-5 text-primary" />
                       Bài hát lẻ
                    </h2>
                    <div className="h-px flex-1 bg-border" />
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                      {filteredSongs.map((song) => {
                        const isPermanentlyFree = song.isFree;
                        const isBought = unlockedSongIds.has(song._id);
                        const isOwned = isPermanentlyFree || isBought;
                        const isTrial = song.isFreeOfWeek && !isBought;
                        const price = song.unlockPrice || 50;
                      const canAfford = stats.totalStars >= price;
                      const justPurchased = purchasedItem === song._id;

                      return (
                        <motion.div
                          key={song._id}
                          layout
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className={`relative bg-card border rounded-2xl overflow-hidden ${isOwned ? "border-primary/50" : "border-border"}`}
                        >
                          {isOwned && (
                            <div className="absolute top-3 right-3 z-10">
                              <Badge variant="outline" className="border-primary text-primary bg-background/80 backdrop-blur-sm">
                                <Check className="w-3 h-3 mr-1" />
                                {t('shop.owned')}
                              </Badge>
                            </div>
                          )}

                          {isTrial && (
                            <div className="absolute top-3 right-3 z-10">
                              <Badge className="bg-amber-500 text-white border-none shadow-lg">
                                {t('shop.trial') || 'Dùng thử'}
                              </Badge>
                            </div>
                          )}

                          {/* YouTube Thumbnail */}
                          <div className="aspect-video relative group">
                            <img
                              src={`https://img.youtube.com/vi/${song.youtubeId}/mqdefault.jpg`}
                              alt={song.title}
                              className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${isOwned ? "opacity-50" : ""}`}
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                          </div>

                          <div className="p-4">
                            <h3 className={`font-semibold truncate mb-1 ${isOwned ? "text-muted-foreground" : "text-foreground"}`}>
                              {song.title}
                            </h3>
                            <p className="text-xs text-muted-foreground truncate mb-4">{song.artist}</p>

                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1.5">
                                <Star className="w-4 h-4 text-amber-500" />
                                <span className={`font-bold ${isOwned ? "text-muted-foreground line-through" : "text-foreground"}`}>
                                  {price.toLocaleString()}
                                </span>
                              </div>

                              {isOwned ? (
                                <Button size="sm" disabled variant="outline" className="h-8">
                                  {t('shop.owned')}
                                </Button>
                              ) : showConfirm === song._id ? (
                                <div className="flex gap-1">
                                  <Button size="sm" variant="outline" className="h-8 px-2" onClick={() => setShowConfirm(null)}>
                                    Hủy
                                  </Button>
                                  <Button size="sm" className="h-8 px-2" onClick={() => handleSongPurchase(song)} disabled={!canAfford}>
                                    Mua
                                  </Button>
                                </div>
                              ) : (
                                <Button
                                  size="sm"
                                  onClick={() => setShowConfirm(song._id)}
                                  disabled={!canAfford}
                                  className={`h-8 ${!canAfford ? "opacity-50" : ""}`}
                                >
                                  {canAfford ? t('shop.buy') : `${price - stats.totalStars} Sao`}
                                </Button>
                              )}
                            </div>
                          </div>

                          {/* Purchase Animation */}
                          <AnimatePresence>
                            {justPurchased && (
                              <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="absolute inset-0 bg-primary/20 backdrop-blur-sm flex items-center justify-center z-30"
                              >
                                <motion.div
                                  initial={{ scale: 0 }}
                                  animate={{ scale: 1 }}
                                  className="w-16 h-16 rounded-full bg-primary flex items-center justify-center"
                                >
                                  <Check className="w-8 h-8 text-primary-foreground" />
                                </motion.div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Get More Stars */}
          <div className="mt-12 bg-gradient-to-r from-primary/20 to-accent/20 border border-primary/30 rounded-2xl p-8 text-center">
            <h3 className="text-xl font-bold text-foreground mb-2">
              {t('shop.needMore')}
            </h3>
            <p className="text-muted-foreground mb-6">
              {t('shop.needMoreDesc')}
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Button variant="outline" asChild>
                <a href="/quests">{t('shop.viewQuests')}</a>
              </Button>
              <Button asChild>
                <a href="/browse">{t('shop.practice')}</a>
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
