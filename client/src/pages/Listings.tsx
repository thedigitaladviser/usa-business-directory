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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Search,
  Filter,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Link, useLocation, useSearch } from "wouter";
import { useState, useEffect, useMemo } from "react";

export default function Listings() {
  const { t, language } = useLanguage();
  const [, setLocation] = useLocation();
  const searchParams = useSearch();
  const params = new URLSearchParams(searchParams);

  // Parse URL params
  const initialSearch = params.get("search") || "";
  const initialCategory = params.get("category") || "";
  const initialState = params.get("state") || "";
  const initialSort = params.get("sort") || "newest";
  const initialPage = parseInt(params.get("page") || "1", 10);

  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedState, setSelectedState] = useState(initialState);
  const [sortBy, setSortBy] = useState(initialSort);
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const limit = 12;

  // Fetch data
  const { data: categories } = trpc.categories.withCounts.useQuery();
  const { data: states } = trpc.states.list.useQuery();
  const { data: favoriteIds } = trpc.favorites.ids.useQuery();

  // Find category ID from slug
  const categoryId = useMemo(() => {
    if (!selectedCategory || selectedCategory === "all") return undefined;
    const cat = categories?.find((c) => c.slug === selectedCategory);
    return cat?.id;
  }, [selectedCategory, categories]);

  const stateId = selectedState && selectedState !== "all" ? parseInt(selectedState, 10) : undefined;

  const { data: listingsData, isLoading } = trpc.listings.list.useQuery({
    categoryId,
    stateId,
    search: searchQuery || undefined,
    orderBy: sortBy as any,
    limit,
    offset: (currentPage - 1) * limit,
  });

  const favoriteSet = new Set(favoriteIds || []);

  const totalPages = listingsData ? Math.ceil(listingsData.total / limit) : 0;

  // Update URL when filters change
  useEffect(() => {
    const newParams = new URLSearchParams();
    if (searchQuery) newParams.set("search", searchQuery);
    if (selectedCategory && selectedCategory !== "all") newParams.set("category", selectedCategory);
    if (selectedState && selectedState !== "all") newParams.set("state", selectedState);
    if (sortBy !== "newest") newParams.set("sort", sortBy);
    if (currentPage > 1) newParams.set("page", String(currentPage));
    
    const newSearch = newParams.toString();
    const currentSearch = searchParams;
    if (newSearch !== currentSearch) {
      setLocation(`/listings${newSearch ? `?${newSearch}` : ""}`, { replace: true });
    }
  }, [searchQuery, selectedCategory, selectedState, sortBy, currentPage]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("");
    setSelectedState("");
    setSortBy("newest");
    setCurrentPage(1);
  };

  const hasActiveFilters = searchQuery || selectedCategory || selectedState || sortBy !== "newest";

  const selectedCategoryData = categories?.find((c) => c.slug === selectedCategory);

  const FilterContent = () => (
    <div className="space-y-6">
      {/* Search */}
      <div>
        <label className="text-sm font-medium mb-2 block">
          {t("hero.searchPlaceholder")}
        </label>
        <form onSubmit={handleSearch} className="flex gap-2">
          <Input
            placeholder={t("hero.searchPlaceholder")}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <Button type="submit" size="icon">
            <Search className="h-4 w-4" />
          </Button>
        </form>
      </div>

      {/* Category */}
      <div>
        <label className="text-sm font-medium mb-2 block">
          {t("create.category")}
        </label>
        <Select value={selectedCategory} onValueChange={(v) => { setSelectedCategory(v); setCurrentPage(1); }}>
          <SelectTrigger>
            <SelectValue placeholder={t("hero.allCategories")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("hero.allCategories")}</SelectItem>
            {categories?.map((cat) => (
              <SelectItem key={cat.id} value={cat.slug}>
                {language === "en" ? cat.nameEn : cat.nameRu} ({cat.listingCount})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* State */}
      <div>
        <label className="text-sm font-medium mb-2 block">
          {t("create.state")}
        </label>
        <Select value={selectedState} onValueChange={(v) => { setSelectedState(v); setCurrentPage(1); }}>
          <SelectTrigger>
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
      </div>

      {/* Sort */}
      <div>
        <label className="text-sm font-medium mb-2 block">
          {t("common.sort")}
        </label>
        <Select value={sortBy} onValueChange={(v) => { setSortBy(v); setCurrentPage(1); }}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">{t("common.newest")}</SelectItem>
            <SelectItem value="oldest">{t("common.oldest")}</SelectItem>
            <SelectItem value="price_asc">{t("common.priceAsc")}</SelectItem>
            <SelectItem value="price_desc">{t("common.priceDesc")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Clear Filters */}
      {hasActiveFilters && (
        <Button variant="outline" className="w-full" onClick={clearFilters}>
          <X className="h-4 w-4 mr-2" />
          {language === "en" ? "Clear Filters" : "Сбросить фильтры"}
        </Button>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 bg-muted/30">
        <div className="container py-8">
          {/* Breadcrumb & Title */}
          <div className="mb-6">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
              <Link href="/" className="hover:text-foreground">
                {t("nav.home")}
              </Link>
              <ChevronRight className="h-4 w-4" />
              <span className="text-foreground">{t("nav.listings")}</span>
              {selectedCategoryData && (
                <>
                  <ChevronRight className="h-4 w-4" />
                  <span className="text-foreground">
                    {language === "en" ? selectedCategoryData.nameEn : selectedCategoryData.nameRu}
                  </span>
                </>
              )}
            </div>
            <div className="flex items-center justify-between">
              <h1 className="text-2xl md:text-3xl font-bold">
                {selectedCategoryData
                  ? language === "en"
                    ? selectedCategoryData.nameEn
                    : selectedCategoryData.nameRu
                  : t("nav.listings")}
              </h1>
              <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
                <SheetTrigger asChild>
                  <Button variant="outline" className="lg:hidden gap-2">
                    <Filter className="h-4 w-4" />
                    {t("common.filter")}
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-[300px]">
                  <SheetHeader>
                    <SheetTitle>{t("common.filter")}</SheetTitle>
                  </SheetHeader>
                  <div className="mt-6">
                    <FilterContent />
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>

          <div className="flex gap-8">
            {/* Sidebar Filters - Desktop */}
            <aside className="hidden lg:block w-[280px] flex-shrink-0">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">{t("common.filter")}</CardTitle>
                </CardHeader>
                <CardContent>
                  <FilterContent />
                </CardContent>
              </Card>
            </aside>

            {/* Listings Grid */}
            <div className="flex-1">
              {/* Active Filters */}
              {hasActiveFilters && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {searchQuery && (
                    <Badge variant="secondary" className="gap-1">
                      {searchQuery}
                      <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={() => setSearchQuery("")}
                      />
                    </Badge>
                  )}
                  {selectedCategoryData && (
                    <Badge variant="secondary" className="gap-1">
                      {language === "en" ? selectedCategoryData.nameEn : selectedCategoryData.nameRu}
                      <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={() => setSelectedCategory("")}
                      />
                    </Badge>
                  )}
                  {selectedState && selectedState !== "all" && (
                    <Badge variant="secondary" className="gap-1">
                      {states?.find((s) => String(s.id) === selectedState)?.name}
                      <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={() => setSelectedState("")}
                      />
                    </Badge>
                  )}
                </div>
              )}

              {/* Results count */}
              <p className="text-sm text-muted-foreground mb-4">
                {listingsData
                  ? language === "en"
                    ? `${listingsData.total} listings found`
                    : `Найдено ${listingsData.total} объявлений`
                  : ""}
              </p>

              {/* Listings */}
              {isLoading ? (
                <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <Skeleton key={i} className="h-[320px] rounded-xl" />
                  ))}
                </div>
              ) : listingsData && listingsData.listings.length > 0 ? (
                <>
                  <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
                    {listingsData.listings.map((listing) => (
                      <ListingCard
                        key={listing.id}
                        listing={listing}
                        isFavorited={favoriteSet.has(listing.id)}
                      />
                    ))}
                  </div>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="flex items-center justify-center gap-2 mt-8">
                      <Button
                        variant="outline"
                        size="icon"
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage((p) => p - 1)}
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </Button>
                      <div className="flex items-center gap-1">
                        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                          let page: number;
                          if (totalPages <= 5) {
                            page = i + 1;
                          } else if (currentPage <= 3) {
                            page = i + 1;
                          } else if (currentPage >= totalPages - 2) {
                            page = totalPages - 4 + i;
                          } else {
                            page = currentPage - 2 + i;
                          }
                          return (
                            <Button
                              key={page}
                              variant={currentPage === page ? "default" : "outline"}
                              size="icon"
                              onClick={() => setCurrentPage(page)}
                            >
                              {page}
                            </Button>
                          );
                        })}
                      </div>
                      <Button
                        variant="outline"
                        size="icon"
                        disabled={currentPage === totalPages}
                        onClick={() => setCurrentPage((p) => p + 1)}
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </>
              ) : (
                <Card className="p-12 text-center">
                  <p className="text-muted-foreground mb-4">{t("listings.noResults")}</p>
                  <Button variant="outline" onClick={clearFilters}>
                    {language === "en" ? "Clear Filters" : "Сбросить фильтры"}
                  </Button>
                </Card>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
