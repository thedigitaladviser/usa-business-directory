import { useLanguage } from "@/contexts/LanguageContext";
import { trpc } from "@/lib/trpc";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ListingCard from "@/components/ListingCard";
import CategoryIcon from "@/components/CategoryIcon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Search,
  ChevronRight,
  ChevronLeft,
  Megaphone,
  Target,
  Zap,
  ArrowRight,
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { useState, useRef, useEffect } from "react";

export default function Home() {
  const { t, language } = useLanguage();
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedState, setSelectedState] = useState<string>("");
  const featuredScrollRef = useRef<HTMLDivElement>(null);

  // Fetch data
  const { data: categories, isLoading: categoriesLoading } = trpc.categories.withCounts.useQuery();
  const { data: states } = trpc.states.list.useQuery();
  const { data: featuredListings, isLoading: featuredLoading } = trpc.listings.featured.useQuery({ limit: 12 });
  const { data: recentListings, isLoading: recentLoading } = trpc.listings.recent.useQuery({ limit: 8 });
  const { data: favoriteIds } = trpc.favorites.ids.useQuery();

  const favoriteSet = new Set(favoriteIds || []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery) params.set("search", searchQuery);
    if (selectedCategory) params.set("category", selectedCategory);
    if (selectedState) params.set("state", selectedState);
    setLocation(`/listings?${params.toString()}`);
  };

  const scrollFeatured = (direction: "left" | "right") => {
    if (featuredScrollRef.current) {
      const scrollAmount = 320;
      featuredScrollRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      });
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative gradient-hero text-white py-16 md:py-24">
          <div className="container">
            <div className="max-w-3xl mx-auto text-center mb-10">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4 text-balance">
                {t("hero.title")}
              </h1>
              <p className="text-lg md:text-xl text-white/90 mb-8">
                {t("hero.subtitle")}
              </p>
            </div>

            {/* Search Form */}
            <form onSubmit={handleSearch} className="max-w-4xl mx-auto">
              <Card className="shadow-xl">
                <CardContent className="p-4">
                  <div className="flex flex-col md:flex-row gap-3">
                    <div className="flex-1">
                      <Input
                        placeholder={t("hero.searchPlaceholder")}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="h-12"
                      />
                    </div>
                    <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                      <SelectTrigger className="w-full md:w-[180px] h-12">
                        <SelectValue placeholder={t("hero.allCategories")} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">{t("hero.allCategories")}</SelectItem>
                        {categories?.map((cat) => (
                          <SelectItem key={cat.id} value={cat.slug}>
                            {language === "en" ? cat.nameEn : cat.nameRu}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Select value={selectedState} onValueChange={setSelectedState}>
                      <SelectTrigger className="w-full md:w-[180px] h-12">
                        <SelectValue placeholder={t("hero.selectState")} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">{t("common.all")}</SelectItem>
                        {states?.map((state) => (
                          <SelectItem key={state.id} value={String(state.id)}>
                            {state.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button type="submit" size="lg" className="h-12 px-8">
                      <Search className="h-5 w-5 mr-2" />
                      {t("hero.search")}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </form>
          </div>

          {/* Decorative elements */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute -top-1/2 -right-1/4 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
            <div className="absolute -bottom-1/2 -left-1/4 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
          </div>
        </section>

        {/* Categories Section */}
        <section className="py-16 bg-muted/30">
          <div className="container">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl md:text-3xl font-bold">{t("categories.title")}</h2>
              <Link href="/categories">
                <Button variant="ghost" className="gap-1">
                  {t("categories.viewAll")}
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>

            {categoriesLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-8 gap-4">
                {Array.from({ length: 8 }).map((_, i) => (
                  <Skeleton key={i} className="h-28 rounded-xl" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-8 gap-4">
                {categories?.slice(0, 16).map((category) => (
                  <Link key={category.id} href={`/listings?category=${category.slug}`}>
                    <Card className="card-hover h-full cursor-pointer group">
                      <CardContent className="p-4 flex flex-col items-center text-center">
                        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-3 group-hover:bg-primary/20 transition-colors">
                          <CategoryIcon icon={category.icon} className="h-6 w-6 text-primary" />
                        </div>
                        <h3 className="font-medium text-sm line-clamp-2">
                          {language === "en" ? category.nameEn : category.nameRu}
                        </h3>
                        <span className="text-xs text-muted-foreground mt-1">
                          ({category.listingCount})
                        </span>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Featured Listings Section */}
        <section className="py-16">
          <div className="container">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl md:text-3xl font-bold">{t("listings.featured")}</h2>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => scrollFeatured("left")}
                  className="hidden md:flex"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => scrollFeatured("right")}
                  className="hidden md:flex"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <Link href="/listings?featured=true">
                  <Button variant="ghost" className="gap-1">
                    {t("listings.viewAll")}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>

            {featuredLoading ? (
              <div className="flex gap-6 overflow-x-auto pb-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex-shrink-0 w-[300px]">
                    <Skeleton className="h-[320px] rounded-xl" />
                  </div>
                ))}
              </div>
            ) : featuredListings && featuredListings.length > 0 ? (
              <div
                ref={featuredScrollRef}
                className="flex gap-6 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-hide"
                style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
              >
                {featuredListings.map((listing) => (
                  <div key={listing.id} className="flex-shrink-0 w-[300px] snap-start">
                    <ListingCard
                      listing={listing}
                      isFavorited={favoriteSet.has(listing.id)}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <Card className="p-12 text-center">
                <p className="text-muted-foreground">{t("listings.noResults")}</p>
              </Card>
            )}
          </div>
        </section>

        {/* Benefits Section */}
        <section className="py-16 bg-muted/30">
          <div className="container">
            <h2 className="text-2xl md:text-3xl font-bold text-center mb-12">
              {t("benefits.title")}
            </h2>
            <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              <Card className="text-center p-6">
                <CardContent className="pt-6">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <Megaphone className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{t("benefits.free")}</h3>
                  <p className="text-muted-foreground text-sm">{t("benefits.freeDesc")}</p>
                </CardContent>
              </Card>
              <Card className="text-center p-6">
                <CardContent className="pt-6">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <Zap className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{t("benefits.promote")}</h3>
                  <p className="text-muted-foreground text-sm">{t("benefits.promoteDesc")}</p>
                </CardContent>
              </Card>
              <Card className="text-center p-6">
                <CardContent className="pt-6">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <Target className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{t("benefits.audience")}</h3>
                  <p className="text-muted-foreground text-sm">{t("benefits.audienceDesc")}</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Recent Listings Section */}
        <section className="py-16">
          <div className="container">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl md:text-3xl font-bold">{t("listings.recent")}</h2>
              <Link href="/listings">
                <Button variant="ghost" className="gap-1">
                  {t("listings.viewAll")}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>

            {recentLoading ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {Array.from({ length: 8 }).map((_, i) => (
                  <Skeleton key={i} className="h-[320px] rounded-xl" />
                ))}
              </div>
            ) : recentListings && recentListings.length > 0 ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {recentListings.map((listing) => (
                  <ListingCard
                    key={listing.id}
                    listing={listing}
                    isFavorited={favoriteSet.has(listing.id)}
                  />
                ))}
              </div>
            ) : (
              <Card className="p-12 text-center">
                <p className="text-muted-foreground">{t("listings.noResults")}</p>
              </Card>
            )}
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 gradient-primary text-white">
          <div className="container text-center">
            <h2 className="text-2xl md:text-3xl font-bold mb-4">
              {language === "en"
                ? "Ready to grow your business?"
                : "Готовы развивать свой бизнес?"}
            </h2>
            <p className="text-lg text-white/90 mb-8 max-w-2xl mx-auto">
              {language === "en"
                ? "Join thousands of businesses already listed on our platform. Create your free listing today!"
                : "Присоединяйтесь к тысячам компаний на нашей платформе. Создайте бесплатное объявление сегодня!"}
            </p>
            <Link href="/listings/create">
              <Button size="lg" variant="secondary" className="gap-2">
                {t("nav.addListing")}
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
