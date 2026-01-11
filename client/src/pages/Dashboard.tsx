import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  FileText,
  Heart,
  Plus,
  Eye,
  TrendingUp,
  Loader2,
} from "lucide-react";
import { Link } from "wouter";

export default function Dashboard() {
  const { t, language } = useLanguage();
  const { user, isAuthenticated, loading: authLoading } = useAuth();

  // Fetch user's listings
  const { data: myListings, isLoading: listingsLoading } = trpc.listings.myListings.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  // Fetch user's favorites
  const { data: favorites, isLoading: favoritesLoading } = trpc.favorites.list.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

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
                  ? "Please sign in to access your dashboard"
                  : "Войдите, чтобы получить доступ к личному кабинету"}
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

  const totalViews = myListings?.reduce((sum, l) => sum + (l.viewCount || 0), 0) || 0;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 bg-muted/30">
        <div className="container py-8">
          {/* Welcome Section */}
          <div className="mb-8">
            <h1 className="text-2xl md:text-3xl font-bold mb-2">
              {language === "en"
                ? `Welcome, ${user?.name || "User"}!`
                : `Добро пожаловать, ${user?.name || "Пользователь"}!`}
            </h1>
            <p className="text-muted-foreground">
              {language === "en"
                ? "Manage your listings and favorites from your dashboard"
                : "Управляйте своими объявлениями и избранным из личного кабинета"}
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <FileText className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      {language === "en" ? "My Listings" : "Мои объявления"}
                    </p>
                    {listingsLoading ? (
                      <Skeleton className="h-8 w-12" />
                    ) : (
                      <p className="text-2xl font-bold">{myListings?.length || 0}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                    <Heart className="h-6 w-6 text-red-500" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      {language === "en" ? "Saved" : "Сохранено"}
                    </p>
                    {favoritesLoading ? (
                      <Skeleton className="h-8 w-12" />
                    ) : (
                      <p className="text-2xl font-bold">{favorites?.length || 0}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                    <Eye className="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      {language === "en" ? "Total Views" : "Всего просмотров"}
                    </p>
                    {listingsLoading ? (
                      <Skeleton className="h-8 w-12" />
                    ) : (
                      <p className="text-2xl font-bold">{totalViews}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center">
                    <TrendingUp className="h-6 w-6 text-amber-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      {language === "en" ? "Active" : "Активных"}
                    </p>
                    {listingsLoading ? (
                      <Skeleton className="h-8 w-12" />
                    ) : (
                      <p className="text-2xl font-bold">
                        {myListings?.filter((l) => l.status === "active").length || 0}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <Card>
              <CardHeader>
                <CardTitle>{t("dashboard.myListings")}</CardTitle>
              </CardHeader>
              <CardContent>
                {listingsLoading ? (
                  <div className="space-y-3">
                    <Skeleton className="h-12" />
                    <Skeleton className="h-12" />
                  </div>
                ) : myListings && myListings.length > 0 ? (
                  <div className="space-y-3">
                    {myListings.slice(0, 3).map((listing) => (
                      <Link key={listing.id} href={`/listings/${listing.id}`}>
                        <div className="flex items-center justify-between p-3 rounded-lg bg-muted hover:bg-muted/80 transition-colors cursor-pointer">
                          <div className="flex-1 min-w-0">
                            <p className="font-medium truncate">{listing.title}</p>
                            <p className="text-sm text-muted-foreground">
                              {listing.viewCount} {t("listings.views")}
                            </p>
                          </div>
                          <span
                            className={`text-xs px-2 py-1 rounded-full ${
                              listing.status === "active"
                                ? "bg-green-100 text-green-700"
                                : listing.status === "pending"
                                ? "bg-amber-100 text-amber-700"
                                : "bg-gray-100 text-gray-700"
                            }`}
                          >
                            {listing.status}
                          </span>
                        </div>
                      </Link>
                    ))}
                    <Link href="/dashboard/listings">
                      <Button variant="outline" className="w-full">
                        {t("listings.viewAll")}
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <p className="text-muted-foreground mb-4">{t("dashboard.noListings")}</p>
                    <Link href="/listings/create">
                      <Button className="gap-2">
                        <Plus className="h-4 w-4" />
                        {t("dashboard.createFirst")}
                      </Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{t("dashboard.favorites")}</CardTitle>
              </CardHeader>
              <CardContent>
                {favoritesLoading ? (
                  <div className="space-y-3">
                    <Skeleton className="h-12" />
                    <Skeleton className="h-12" />
                  </div>
                ) : favorites && favorites.length > 0 ? (
                  <div className="space-y-3">
                    {favorites.slice(0, 3).map((fav) => (
                      <Link key={fav.favoriteId} href={`/listings/${fav.id}`}>
                        <div className="flex items-center gap-3 p-3 rounded-lg bg-muted hover:bg-muted/80 transition-colors cursor-pointer">
                          <Heart className="h-4 w-4 text-red-500 fill-current flex-shrink-0" />
                          <p className="font-medium truncate">
                            {fav.title}
                          </p>
                        </div>
                      </Link>
                    ))}
                    <Link href="/dashboard/favorites">
                      <Button variant="outline" className="w-full">
                        {t("listings.viewAll")}
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <p className="text-muted-foreground mb-4">
                      {language === "en"
                        ? "No saved listings yet"
                        : "Нет сохраненных объявлений"}
                    </p>
                    <Link href="/listings">
                      <Button variant="outline">
                        {language === "en" ? "Browse Listings" : "Смотреть объявления"}
                      </Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Create Listing CTA */}
          <Card className="gradient-primary text-white">
            <CardContent className="p-8 flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                <h3 className="text-xl font-bold mb-2">
                  {language === "en"
                    ? "Ready to post a new listing?"
                    : "Готовы создать новое объявление?"}
                </h3>
                <p className="text-white/90">
                  {language === "en"
                    ? "Reach thousands of potential customers across the USA"
                    : "Охватите тысячи потенциальных клиентов по всей Америке"}
                </p>
              </div>
              <Link href="/listings/create">
                <Button size="lg" variant="secondary" className="gap-2">
                  <Plus className="h-5 w-5" />
                  {t("nav.addListing")}
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}
