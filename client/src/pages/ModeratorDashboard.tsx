import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Shield,
  FileText,
  MessageSquare,
  Check,
  X,
  Eye,
  Clock,
  Star,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { Link } from "wouter";
import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { format } from "date-fns";
import { toast } from "sonner";

export default function ModeratorDashboard() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState("listings");
  const utils = trpc.useUtils();

  // Check if user is moderator or admin
  const isModerator = user?.role === "moderator" || user?.role === "admin";

  // Fetch pending listings
  const { data: pendingListings, isLoading: listingsLoading } = trpc.listings.pending.useQuery(
    { limit: 50, offset: 0 },
    { enabled: isAuthenticated && isModerator }
  );

  // Fetch pending reviews
  const { data: pendingReviews, isLoading: reviewsLoading } = trpc.admin.pendingReviews.useQuery(
    { limit: 50, offset: 0 },
    { enabled: isAuthenticated && isModerator }
  );

  // Mutations
  const approveListing = trpc.listings.approve.useMutation({
    onSuccess: () => {
      toast.success(language === "en" ? "Listing approved" : "Объявление одобрено");
      utils.listings.pending.invalidate();
    },
    onError: () => {
      toast.error(language === "en" ? "Failed to approve listing" : "Не удалось одобрить объявление");
    },
  });

  const rejectListing = trpc.listings.reject.useMutation({
    onSuccess: () => {
      toast.success(language === "en" ? "Listing rejected" : "Объявление отклонено");
      utils.listings.pending.invalidate();
    },
    onError: () => {
      toast.error(language === "en" ? "Failed to reject listing" : "Не удалось отклонить объявление");
    },
  });

  const approveReview = trpc.reviews.approve.useMutation({
    onSuccess: () => {
      toast.success(language === "en" ? "Review approved" : "Отзыв одобрен");
      utils.admin.pendingReviews.invalidate();
    },
    onError: () => {
      toast.error(language === "en" ? "Failed to approve review" : "Не удалось одобрить отзыв");
    },
  });

  const deleteReview = trpc.reviews.delete.useMutation({
    onSuccess: () => {
      toast.success(language === "en" ? "Review deleted" : "Отзыв удален");
      utils.admin.pendingReviews.invalidate();
    },
    onError: () => {
      toast.error(language === "en" ? "Failed to delete review" : "Не удалось удалить отзыв");
    },
  });

  // Redirect if not moderator
  if (!authLoading && (!isAuthenticated || !isModerator)) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <Card className="max-w-md">
            <CardContent className="p-6 text-center">
              <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h2 className="text-xl font-semibold mb-2">
                {language === "en" ? "Access Denied" : "Доступ запрещен"}
              </h2>
              <p className="text-muted-foreground">
                {language === "en"
                  ? "You need moderator privileges to view this page."
                  : "Для просмотра этой страницы требуются права модератора."}
              </p>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  const pendingListingsCount = pendingListings?.length || 0;
  const pendingReviewsCount = pendingReviews?.length || 0;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 bg-muted/30">
        <div className="container py-8">
          {/* Header */}
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <Shield className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold">
                {language === "en" ? "Moderator Dashboard" : "Панель модератора"}
              </h1>
              <p className="text-muted-foreground">
                {language === "en"
                  ? "Review and moderate content"
                  : "Просмотр и модерация контента"}
              </p>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center">
                    <FileText className="h-6 w-6 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      {language === "en" ? "Pending Listings" : "Ожидающие объявления"}
                    </p>
                    <p className="text-2xl font-bold">{pendingListingsCount}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                    <MessageSquare className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      {language === "en" ? "Pending Reviews" : "Ожидающие отзывы"}
                    </p>
                    <p className="text-2xl font-bold">{pendingReviewsCount}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                    <Check className="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      {language === "en" ? "Your Role" : "Ваша роль"}
                    </p>
                    <p className="text-2xl font-bold capitalize">{user?.role}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center">
                    <AlertCircle className="h-6 w-6 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      {language === "en" ? "Total Pending" : "Всего ожидает"}
                    </p>
                    <p className="text-2xl font-bold">{pendingListingsCount + pendingReviewsCount}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Tabs for Listings and Reviews */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-6">
              <TabsTrigger value="listings" className="gap-2">
                <FileText className="h-4 w-4" />
                {language === "en" ? "Pending Listings" : "Объявления"}
                {pendingListingsCount > 0 && (
                  <Badge variant="destructive" className="ml-1">{pendingListingsCount}</Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="reviews" className="gap-2">
                <MessageSquare className="h-4 w-4" />
                {language === "en" ? "Pending Reviews" : "Отзывы"}
                {pendingReviewsCount > 0 && (
                  <Badge variant="destructive" className="ml-1">{pendingReviewsCount}</Badge>
                )}
              </TabsTrigger>
            </TabsList>

            {/* Pending Listings Tab */}
            <TabsContent value="listings">
              <Card>
                <CardHeader>
                  <CardTitle>{language === "en" ? "Listings Awaiting Approval" : "Объявления, ожидающие одобрения"}</CardTitle>
                  <CardDescription>
                    {language === "en"
                      ? "Review and approve or reject business listings"
                      : "Просмотрите и одобрите или отклоните объявления"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {listingsLoading ? (
                    <div className="space-y-4">
                      {[...Array(3)].map((_, i) => (
                        <Skeleton key={i} className="h-16 w-full" />
                      ))}
                    </div>
                  ) : pendingListings && pendingListings.length > 0 ? (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>{language === "en" ? "Title" : "Название"}</TableHead>
                          <TableHead>{language === "en" ? "Category" : "Категория"}</TableHead>
                          <TableHead>{language === "en" ? "Submitted" : "Подано"}</TableHead>
                          <TableHead className="text-right">{language === "en" ? "Actions" : "Действия"}</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {pendingListings.map((listing) => (
                          <TableRow key={listing.id}>
                            <TableCell>
                              <div>
                                <p className="font-medium">{listing.title}</p>
                                <p className="text-sm text-muted-foreground truncate max-w-xs">
                                  {listing.description?.substring(0, 100)}...
                                </p>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">{listing.categoryId}</Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                <Clock className="h-3 w-3" />
                                {format(new Date(listing.createdAt), "MMM d, yyyy")}
                              </div>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center justify-end gap-2">
                                <Link href={`/listings/${listing.id}`}>
                                  <Button variant="ghost" size="sm">
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                </Link>
                                <Button
                                  variant="default"
                                  size="sm"
                                  onClick={() => approveListing.mutate({ id: listing.id })}
                                  disabled={approveListing.isPending}
                                >
                                  {approveListing.isPending ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                  ) : (
                                    <Check className="h-4 w-4" />
                                  )}
                                </Button>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={() => rejectListing.mutate({ id: listing.id })}
                                  disabled={rejectListing.isPending}
                                >
                                  {rejectListing.isPending ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                  ) : (
                                    <X className="h-4 w-4" />
                                  )}
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  ) : (
                    <div className="text-center py-12">
                      <Check className="h-12 w-12 text-green-500 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold mb-2">
                        {language === "en" ? "All Caught Up!" : "Всё проверено!"}
                      </h3>
                      <p className="text-muted-foreground">
                        {language === "en"
                          ? "No listings are waiting for approval."
                          : "Нет объявлений, ожидающих одобрения."}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Pending Reviews Tab */}
            <TabsContent value="reviews">
              <Card>
                <CardHeader>
                  <CardTitle>{language === "en" ? "Reviews Awaiting Approval" : "Отзывы, ожидающие одобрения"}</CardTitle>
                  <CardDescription>
                    {language === "en"
                      ? "Review and approve or delete user reviews"
                      : "Просмотрите и одобрите или удалите отзывы пользователей"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {reviewsLoading ? (
                    <div className="space-y-4">
                      {[...Array(3)].map((_, i) => (
                        <Skeleton key={i} className="h-16 w-full" />
                      ))}
                    </div>
                  ) : pendingReviews && pendingReviews.length > 0 ? (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>{language === "en" ? "Review" : "Отзыв"}</TableHead>
                          <TableHead>{language === "en" ? "Rating" : "Рейтинг"}</TableHead>
                          <TableHead>{language === "en" ? "Listing" : "Объявление"}</TableHead>
                          <TableHead>{language === "en" ? "Author" : "Автор"}</TableHead>
                          <TableHead className="text-right">{language === "en" ? "Actions" : "Действия"}</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {pendingReviews.map((review) => (
                          <TableRow key={review.id}>
                            <TableCell>
                              <p className="text-sm max-w-xs truncate">
                                {review.comment || (language === "en" ? "No comment" : "Без комментария")}
                              </p>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1">
                                {[...Array(5)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`h-4 w-4 ${i < review.rating ? "text-yellow-500 fill-yellow-500" : "text-gray-300"}`}
                                  />
                                ))}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Link href={`/listings/${review.listing.id}`} className="text-primary hover:underline">
                                {review.listing.title}
                              </Link>
                            </TableCell>
                            <TableCell>
                              <p className="text-sm">{review.user.name || review.user.email}</p>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center justify-end gap-2">
                                <Button
                                  variant="default"
                                  size="sm"
                                  onClick={() => approveReview.mutate({ id: review.id })}
                                  disabled={approveReview.isPending}
                                >
                                  {approveReview.isPending ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                  ) : (
                                    <Check className="h-4 w-4" />
                                  )}
                                </Button>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={() => deleteReview.mutate({ id: review.id })}
                                  disabled={deleteReview.isPending}
                                >
                                  {deleteReview.isPending ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                  ) : (
                                    <X className="h-4 w-4" />
                                  )}
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  ) : (
                    <div className="text-center py-12">
                      <Check className="h-12 w-12 text-green-500 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold mb-2">
                        {language === "en" ? "All Caught Up!" : "Всё проверено!"}
                      </h3>
                      <p className="text-muted-foreground">
                        {language === "en"
                          ? "No reviews are waiting for approval."
                          : "Нет отзывов, ожидающих одобрения."}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <Footer />
    </div>
  );
}
