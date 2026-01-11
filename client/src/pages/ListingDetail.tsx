import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ListingCard from "@/components/ListingCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Heart,
  MapPin,
  Calendar,
  Eye,
  Phone,
  Mail,
  Globe,
  Share2,
  ChevronLeft,
  ChevronRight,
  MessageSquare,
  Star,
} from "lucide-react";
import { Link, useParams } from "wouter";
import { useState } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function ListingDetail() {
  const { t, language } = useLanguage();
  const { isAuthenticated } = useAuth();
  const params = useParams<{ id: string }>();
  const listingId = parseInt(params.id || "0", 10);

  const [contactForm, setContactForm] = useState({
    senderName: "",
    senderEmail: "",
    senderPhone: "",
    message: "",
  });
  const [contactDialogOpen, setContactDialogOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Fetch data
  const { data: listing, isLoading } = trpc.listings.byId.useQuery(
    { id: listingId },
    { enabled: listingId > 0 }
  );
  const { data: categories } = trpc.categories.list.useQuery();
  const { data: states } = trpc.states.list.useQuery();
  const { data: favoriteIds } = trpc.favorites.ids.useQuery();
  const { data: recentListings } = trpc.listings.recent.useQuery({ limit: 4 });

  const utils = trpc.useUtils();

  const addFavorite = trpc.favorites.add.useMutation({
    onSuccess: () => {
      utils.favorites.ids.invalidate();
      toast.success(language === "en" ? "Added to favorites" : "Добавлено в избранное");
    },
  });

  const removeFavorite = trpc.favorites.remove.useMutation({
    onSuccess: () => {
      utils.favorites.ids.invalidate();
      toast.success(language === "en" ? "Removed from favorites" : "Удалено из избранного");
    },
  });

  const sendContact = trpc.contact.send.useMutation({
    onSuccess: () => {
      toast.success(t("contact.success"));
      setContactDialogOpen(false);
      setContactForm({ senderName: "", senderEmail: "", senderPhone: "", message: "" });
    },
    onError: () => {
      toast.error(t("common.error"));
    },
  });

  const favoriteSet = new Set(favoriteIds || []);
  const isFavorited = listing ? favoriteSet.has(listing.id) : false;

  const category = categories?.find((c) => c.id === listing?.categoryId);
  const state = states?.find((s) => s.id === listing?.stateId);

  const images = listing?.images ? JSON.parse(listing.images) : [];

  const handleFavoriteClick = () => {
    if (!isAuthenticated) {
      toast.error(language === "en" ? "Please sign in to save listings" : "Войдите, чтобы сохранять объявления");
      return;
    }
    if (!listing) return;
    if (isFavorited) {
      removeFavorite.mutate({ listingId: listing.id });
    } else {
      addFavorite.mutate({ listingId: listing.id });
    }
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!listing) return;
    sendContact.mutate({
      listingId: listing.id,
      ...contactForm,
    });
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: listing?.title,
          url: window.location.href,
        });
      } catch (err) {
        // User cancelled
      }
    } else {
      await navigator.clipboard.writeText(window.location.href);
      toast.success(language === "en" ? "Link copied!" : "Ссылка скопирована!");
    }
  };

  const formatPrice = () => {
    if (!listing) return "";
    if (!listing.price && listing.priceType !== "free") {
      return t("listings.negotiable");
    }
    if (listing.priceType === "free") {
      return t("listings.free");
    }
    if (listing.priceType === "contact") {
      return t("listings.contact");
    }
    return `$${Number(listing.price).toLocaleString()}`;
  };

  const formatDate = (date: Date) => {
    const d = new Date(date);
    return d.toLocaleDateString(language === "en" ? "en-US" : "ru-RU", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 bg-muted/30">
          <div className="container py-8">
            <Skeleton className="h-8 w-48 mb-4" />
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <Skeleton className="aspect-video rounded-xl" />
                <Skeleton className="h-32 rounded-xl" />
              </div>
              <div>
                <Skeleton className="h-64 rounded-xl" />
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 bg-muted/30 flex items-center justify-center">
          <Card className="p-8 text-center">
            <p className="text-muted-foreground mb-4">
              {language === "en" ? "Listing not found" : "Объявление не найдено"}
            </p>
            <Link href="/listings">
              <Button>{t("common.back")}</Button>
            </Link>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 bg-muted/30">
        <div className="container py-8">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
            <Link href="/" className="hover:text-foreground">
              {t("nav.home")}
            </Link>
            <ChevronRight className="h-4 w-4" />
            <Link href="/listings" className="hover:text-foreground">
              {t("nav.listings")}
            </Link>
            {category && (
              <>
                <ChevronRight className="h-4 w-4" />
                <Link href={`/listings?category=${category.slug}`} className="hover:text-foreground">
                  {language === "en" ? category.nameEn : category.nameRu}
                </Link>
              </>
            )}
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Image Gallery */}
              <Card className="overflow-hidden">
                <div className="relative aspect-video bg-muted">
                  {images.length > 0 ? (
                    <>
                      <img
                        src={images[currentImageIndex]}
                        alt={listing.title}
                        className="w-full h-full object-cover"
                      />
                      {images.length > 1 && (
                        <>
                          <Button
                            variant="secondary"
                            size="icon"
                            className="absolute left-4 top-1/2 -translate-y-1/2"
                            onClick={() => setCurrentImageIndex((i) => (i === 0 ? images.length - 1 : i - 1))}
                          >
                            <ChevronLeft className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="secondary"
                            size="icon"
                            className="absolute right-4 top-1/2 -translate-y-1/2"
                            onClick={() => setCurrentImageIndex((i) => (i === images.length - 1 ? 0 : i + 1))}
                          >
                            <ChevronRight className="h-4 w-4" />
                          </Button>
                          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                            {images.map((_: string, i: number) => (
                              <button
                                key={i}
                                className={cn(
                                  "w-2 h-2 rounded-full transition-colors",
                                  i === currentImageIndex ? "bg-white" : "bg-white/50"
                                )}
                                onClick={() => setCurrentImageIndex(i)}
                              />
                            ))}
                          </div>
                        </>
                      )}
                    </>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                      <Eye className="h-16 w-16" />
                    </div>
                  )}

                  {/* Badges */}
                  <div className="absolute top-4 left-4 flex gap-2">
                    {listing.listingType === "premium" && (
                      <Badge className="badge-premium">{t("listings.premium")}</Badge>
                    )}
                    {listing.listingType === "priority" && (
                      <Badge className="badge-priority">{t("listings.priority")}</Badge>
                    )}
                    {category && (
                      <Badge variant="secondary">
                        {language === "en" ? category.nameEn : category.nameRu}
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Thumbnails */}
                {images.length > 1 && (
                  <div className="p-4 flex gap-2 overflow-x-auto">
                    {images.map((img: string, i: number) => (
                      <button
                        key={i}
                        className={cn(
                          "w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 border-2 transition-colors",
                          i === currentImageIndex ? "border-primary" : "border-transparent"
                        )}
                        onClick={() => setCurrentImageIndex(i)}
                      >
                        <img src={img} alt="" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </Card>

              {/* Title & Actions */}
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div>
                      <h1 className="text-2xl font-bold mb-2">{listing.title}</h1>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        {state && (
                          <span className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            {listing.address ? `${listing.address}, ` : ""}
                            {state.name}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {formatDate(listing.createdAt)}
                        </span>
                        <span className="flex items-center gap-1">
                          <Eye className="h-4 w-4" />
                          {listing.viewCount} {t("listings.views")}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-primary">{formatPrice()}</p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      className={cn("gap-2", isFavorited && "text-red-500")}
                      onClick={handleFavoriteClick}
                    >
                      <Heart className={cn("h-4 w-4", isFavorited && "fill-current")} />
                      {isFavorited ? t("listings.saved") : t("listings.save")}
                    </Button>
                    <Button variant="outline" className="gap-2" onClick={handleShare}>
                      <Share2 className="h-4 w-4" />
                      {t("listings.share")}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Description */}
              {listing.description && (
                <Card>
                  <CardHeader>
                    <CardTitle>{t("listing.description")}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="whitespace-pre-wrap">{listing.description}</p>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Contact Card */}
              <Card>
                <CardHeader>
                  <CardTitle>{t("listing.contact")}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {listing.phone && (
                    <a
                      href={`tel:${listing.phone}`}
                      className="flex items-center gap-3 p-3 rounded-lg bg-muted hover:bg-muted/80 transition-colors"
                    >
                      <Phone className="h-5 w-5 text-primary" />
                      <span className="font-medium">{listing.phone}</span>
                    </a>
                  )}
                  {listing.email && (
                    <a
                      href={`mailto:${listing.email}`}
                      className="flex items-center gap-3 p-3 rounded-lg bg-muted hover:bg-muted/80 transition-colors"
                    >
                      <Mail className="h-5 w-5 text-primary" />
                      <span className="font-medium truncate">{listing.email}</span>
                    </a>
                  )}
                  {listing.website && (
                    <a
                      href={listing.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 p-3 rounded-lg bg-muted hover:bg-muted/80 transition-colors"
                    >
                      <Globe className="h-5 w-5 text-primary" />
                      <span className="font-medium truncate">
                        {language === "en" ? "Visit Website" : "Посетить сайт"}
                      </span>
                    </a>
                  )}

                  <Dialog open={contactDialogOpen} onOpenChange={setContactDialogOpen}>
                    <DialogTrigger asChild>
                      <Button className="w-full gap-2">
                        <MessageSquare className="h-4 w-4" />
                        {t("listing.sendMessage")}
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>{t("contact.title")}</DialogTitle>
                      </DialogHeader>
                      <form onSubmit={handleContactSubmit} className="space-y-4">
                        <div>
                          <label className="text-sm font-medium mb-1 block">
                            {t("contact.name")} *
                          </label>
                          <Input
                            required
                            value={contactForm.senderName}
                            onChange={(e) =>
                              setContactForm((f) => ({ ...f, senderName: e.target.value }))
                            }
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium mb-1 block">
                            {t("contact.email")} *
                          </label>
                          <Input
                            type="email"
                            required
                            value={contactForm.senderEmail}
                            onChange={(e) =>
                              setContactForm((f) => ({ ...f, senderEmail: e.target.value }))
                            }
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium mb-1 block">
                            {t("contact.phone")}
                          </label>
                          <Input
                            value={contactForm.senderPhone}
                            onChange={(e) =>
                              setContactForm((f) => ({ ...f, senderPhone: e.target.value }))
                            }
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium mb-1 block">
                            {t("contact.message")} *
                          </label>
                          <Textarea
                            required
                            rows={4}
                            value={contactForm.message}
                            onChange={(e) =>
                              setContactForm((f) => ({ ...f, message: e.target.value }))
                            }
                          />
                        </div>
                        <Button type="submit" className="w-full" disabled={sendContact.isPending}>
                          {sendContact.isPending
                            ? t("common.loading")
                            : t("contact.send")}
                        </Button>
                      </form>
                    </DialogContent>
                  </Dialog>
                </CardContent>
              </Card>

              {/* Location */}
              {(listing.address || state) && (
                <Card>
                  <CardHeader>
                    <CardTitle>{t("listing.location")}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-start gap-3">
                      <MapPin className="h-5 w-5 text-primary mt-0.5" />
                      <div>
                        {listing.address && <p>{listing.address}</p>}
                        {state && <p>{state.name}</p>}
                        {listing.zipCode && <p>{listing.zipCode}</p>}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>

          {/* Similar Listings */}
          {recentListings && recentListings.length > 0 && (
            <section className="mt-12">
              <h2 className="text-xl font-bold mb-6">{t("listing.similarListings")}</h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {recentListings
                  .filter((l) => l.id !== listing.id)
                  .slice(0, 4)
                  .map((l) => (
                    <ListingCard
                      key={l.id}
                      listing={l}
                      isFavorited={favoriteSet.has(l.id)}
                    />
                  ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
