import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ListingCard from "@/components/ListingCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronLeft, Loader2, Search } from "lucide-react";
import { Link } from "wouter";

export default function DashboardFavorites() {
  const { t, language } = useLanguage();
  const { isAuthenticated, loading: authLoading } = useAuth();

  const { data: favorites, isLoading } = trpc.favorites.list.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  const { data: favoriteIds } = trpc.favorites.ids.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  const favoriteSet = new Set(favoriteIds || []);

  if (authLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </main>
        <Footer />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center bg-muted/30">
          <Card className="max-w-md w-full mx-4">
            <CardContent className="p-8 text-center">
              <h2 className="text-xl font-semibold mb-4">
                {language === "en" ? "Sign in required" : "Требуется вход"}
              </h2>
              <p className="text-muted-foreground mb-6">
                {language === "en"
                  ? "Please sign in to view your saved listings"
                  : "Войдите, чтобы просмотреть сохраненные объявления"}
              </p>
              <Button asChild>
                <a href={getLoginUrl()}>{t("nav.login")}</a>
              </Button>
            </CardContent>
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
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <Link href="/dashboard">
              <Button variant="ghost" size="icon">
                <ChevronLeft className="h-5 w-5" />
              </Button>
            </Link>
            <h1 className="text-2xl md:text-3xl font-bold">{t("dashboard.favorites")}</h1>
          </div>

          {/* Favorites Grid */}
          {isLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-[320px] rounded-xl" />
              ))}
            </div>
          ) : favorites && favorites.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {favorites.map((listing) => (
                <ListingCard
                  key={listing.favoriteId}
                  listing={listing}
                  isFavorited={favoriteSet.has(listing.id)}
                />
              ))}
            </div>
          ) : (
            <Card className="p-12 text-center">
              <p className="text-muted-foreground mb-4">
                {language === "en"
                  ? "You haven't saved any listings yet"
                  : "Вы еще не сохранили ни одного объявления"}
              </p>
              <Link href="/listings">
                <Button className="gap-2">
                  <Search className="h-4 w-4" />
                  {language === "en" ? "Browse Listings" : "Смотреть объявления"}
                </Button>
              </Link>
            </Card>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
