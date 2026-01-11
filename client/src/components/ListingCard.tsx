import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Heart, MapPin, Calendar, Eye, Phone } from "lucide-react";
import { Link } from "wouter";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface ListingCardProps {
  listing: {
    id: number;
    title: string;
    description?: string | null;
    price?: string | null;
    priceType?: string | null;
    images?: string | null;
    listingType: string;
    viewCount?: number | null;
    phone?: string | null;
    createdAt: Date;
    categoryId: number;
    stateId?: number | null;
    cityId?: number | null;
  };
  category?: { nameEn: string; nameRu: string } | null;
  state?: { name: string; abbreviation: string } | null;
  city?: { name: string } | null;
  isFavorited?: boolean;
  compact?: boolean;
}

export default function ListingCard({
  listing,
  category,
  state,
  city,
  isFavorited = false,
  compact = false,
}: ListingCardProps) {
  const { t, language } = useLanguage();
  const { isAuthenticated } = useAuth();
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

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      toast.error(language === "en" ? "Please sign in to save listings" : "Войдите, чтобы сохранять объявления");
      return;
    }
    if (isFavorited) {
      removeFavorite.mutate({ listingId: listing.id });
    } else {
      addFavorite.mutate({ listingId: listing.id });
    }
  };

  const formatPrice = () => {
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
      month: "short",
      year: "numeric",
    });
  };

  const getListingTypeBadge = () => {
    switch (listing.listingType) {
      case "premium":
        return <Badge className="badge-premium text-xs">{t("listings.premium")}</Badge>;
      case "priority":
        return <Badge className="badge-priority text-xs">{t("listings.priority")}</Badge>;
      default:
        return null;
    }
  };

  const images = listing.images ? JSON.parse(listing.images) : [];
  const mainImage = images[0] || null;

  const locationText = [city?.name, state?.abbreviation].filter(Boolean).join(", ");

  if (compact) {
    return (
      <Link href={`/listings/${listing.id}`}>
        <Card className="card-hover overflow-hidden cursor-pointer">
          <div className="flex gap-3 p-3">
            <div className="relative w-20 h-20 flex-shrink-0 rounded-md overflow-hidden bg-muted">
              {mainImage ? (
                <img src={mainImage} alt={listing.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                  <Eye className="h-6 w-6" />
                </div>
              )}
              {getListingTypeBadge() && (
                <div className="absolute top-1 left-1">{getListingTypeBadge()}</div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-medium text-sm line-clamp-1">{listing.title}</h4>
              {locationText && (
                <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {locationText}
                </p>
              )}
              <p className="text-sm font-semibold text-primary mt-1">{formatPrice()}</p>
            </div>
          </div>
        </Card>
      </Link>
    );
  }

  return (
    <Link href={`/listings/${listing.id}`}>
      <Card className="card-hover overflow-hidden cursor-pointer group h-full">
        {/* Image */}
        <div className="relative aspect-[4/3] bg-muted overflow-hidden">
          {mainImage ? (
            <img
              src={mainImage}
              alt={listing.title}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
              <Eye className="h-12 w-12" />
            </div>
          )}
          
          {/* Badges */}
          <div className="absolute top-3 left-3 flex gap-2">
            {getListingTypeBadge()}
          </div>

          {/* Favorite Button */}
          <Button
            variant="secondary"
            size="icon"
            className={cn(
              "absolute top-3 right-3 h-8 w-8 rounded-full bg-white/90 hover:bg-white shadow-sm",
              isFavorited && "text-red-500"
            )}
            onClick={handleFavoriteClick}
          >
            <Heart className={cn("h-4 w-4", isFavorited && "fill-current")} />
          </Button>

          {/* Category Badge */}
          {category && (
            <div className="absolute bottom-3 left-3">
              <Badge variant="secondary" className="bg-white/90 text-foreground">
                {language === "en" ? category.nameEn : category.nameRu}
              </Badge>
            </div>
          )}
        </div>

        <CardContent className="p-4">
          {/* Title */}
          <h3 className="font-semibold line-clamp-2 mb-2 group-hover:text-primary transition-colors">
            {listing.title}
          </h3>

          {/* Location & Date */}
          <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
            {locationText && (
              <span className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {locationText}
              </span>
            )}
            <span className="flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              {formatDate(listing.createdAt)}
            </span>
          </div>

          {/* Price & Phone */}
          <div className="flex items-center justify-between">
            <span className="text-lg font-bold text-primary">{formatPrice()}</span>
            {listing.phone && (
              <span className="text-sm text-muted-foreground flex items-center gap-1">
                <Phone className="h-3.5 w-3.5" />
                {listing.phone}
              </span>
            )}
          </div>

          {/* Views */}
          {listing.viewCount != null && listing.viewCount > 0 && (
            <div className="mt-2 text-xs text-muted-foreground flex items-center gap-1">
              <Eye className="h-3 w-3" />
              {listing.viewCount} {t("listings.views")}
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
