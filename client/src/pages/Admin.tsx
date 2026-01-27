import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  LayoutDashboard,
  FileText,
  Users,
  FolderTree,
  MoreVertical,
  Eye,
  Check,
  X,
  Trash2,
  Loader2,
  ShieldAlert,
  UserCog,
  Crown,
  ShieldCheck,
  Activity,
  Shield,
} from "lucide-react";
import { Link } from "wouter";
import { useState } from "react";
import { toast } from "sonner";

export default function Admin() {
  const { t, language } = useLanguage();
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [listingToDelete, setListingToDelete] = useState<number | null>(null);

  const utils = trpc.useUtils();

  // Fetch admin data
  const { data: allListings, isLoading: listingsLoading } = trpc.admin.allListings.useQuery(
    undefined,
    { enabled: isAuthenticated && user?.role === "admin" }
  );

  const { data: pendingListings, isLoading: pendingLoading } = trpc.admin.pendingListings.useQuery(
    undefined,
    { enabled: isAuthenticated && user?.role === "admin" }
  );

  const { data: categories } = trpc.categories.withCounts.useQuery();

  const approveListing = trpc.admin.approveListing.useMutation({
    onSuccess: () => {
      toast.success(language === "en" ? "Listing approved" : "Объявление одобрено");
      utils.admin.allListings.invalidate();
      utils.admin.pendingListings.invalidate();
    },
    onError: () => {
      toast.error(t("common.error"));
    },
  });

  const rejectListing = trpc.admin.rejectListing.useMutation({
    onSuccess: () => {
      toast.success(language === "en" ? "Listing rejected" : "Объявление отклонено");
      utils.admin.allListings.invalidate();
      utils.admin.pendingListings.invalidate();
    },
    onError: () => {
      toast.error(t("common.error"));
    },
  });

  const deleteListing = trpc.listings.delete.useMutation({
    onSuccess: () => {
      toast.success(language === "en" ? "Listing deleted" : "Объявление удалено");
      utils.admin.allListings.invalidate();
      utils.admin.pendingListings.invalidate();
      setDeleteDialogOpen(false);
      setListingToDelete(null);
    },
    onError: () => {
      toast.error(t("common.error"));
    },
  });

  const handleDelete = () => {
    if (listingToDelete) {
      deleteListing.mutate({ id: listingToDelete });
    }
  };

  const formatDate = (date: Date) => {
    const d = new Date(date);
    return d.toLocaleDateString(language === "en" ? "en-US" : "ru-RU", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="bg-green-100 text-green-700 hover:bg-green-100">Active</Badge>;
      case "pending":
        return <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100">Pending</Badge>;
      case "draft":
        return <Badge variant="secondary">Draft</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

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

  if (!isAuthenticated || user?.role !== "admin") {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center bg-muted/30">
          <Card className="max-w-md w-full mx-4">
            <CardContent className="p-8 text-center">
              <ShieldAlert className="h-16 w-16 text-destructive mx-auto mb-4" />
              <h2 className="text-xl font-semibold mb-4">
                {language === "en" ? "Access Denied" : "Доступ запрещен"}
              </h2>
              <p className="text-muted-foreground mb-6">
                {language === "en"
                  ? "You don't have permission to access the admin panel"
                  : "У вас нет прав доступа к панели администратора"}
              </p>
              <Link href="/">
                <Button>{t("nav.home")}</Button>
              </Link>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  const totalListings = allListings?.length || 0;
  const activeListings = allListings?.filter((l: { status: string }) => l.status === "active").length || 0;
  const pendingCount = pendingListings?.length || 0;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 bg-muted/30">
        <div className="container py-8">
          <h1 className="text-2xl md:text-3xl font-bold mb-8">{t("admin.title")}</h1>

          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-6">
              <TabsTrigger value="overview" className="gap-2">
                <LayoutDashboard className="h-4 w-4" />
                {t("admin.overview")}
              </TabsTrigger>
              <TabsTrigger value="listings" className="gap-2">
                <FileText className="h-4 w-4" />
                {t("admin.listings")}
              </TabsTrigger>
              <TabsTrigger value="pending" className="gap-2">
                <Users className="h-4 w-4" />
                {t("admin.pending")}
                {pendingCount > 0 && (
                  <Badge variant="destructive" className="ml-1">
                    {pendingCount}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="categories" className="gap-2">
                <FolderTree className="h-4 w-4" />
                {t("admin.categories")}
              </TabsTrigger>
              <TabsTrigger value="users" className="gap-2">
                <UserCog className="h-4 w-4" />
                {language === "en" ? "Staff" : "Сотрудники"}
              </TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview">
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                        <FileText className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">
                          {language === "en" ? "Total Listings" : "Всего объявлений"}
                        </p>
                        <p className="text-2xl font-bold">{totalListings}</p>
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
                          {language === "en" ? "Active" : "Активных"}
                        </p>
                        <p className="text-2xl font-bold">{activeListings}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center">
                        <Users className="h-6 w-6 text-amber-600" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">
                          {language === "en" ? "Pending" : "На модерации"}
                        </p>
                        <p className="text-2xl font-bold">{pendingCount}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center">
                        <FolderTree className="h-6 w-6 text-purple-600" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">
                          {language === "en" ? "Categories" : "Категорий"}
                        </p>
                        <p className="text-2xl font-bold">{categories?.length || 0}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Quick Actions */}
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                <Link href="/admin/users">
                  <Card className="hover:bg-muted/50 transition-colors cursor-pointer h-full">
                    <CardContent className="p-4 flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                        <UserCog className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium">{language === "en" ? "Staff Management" : "Управление персоналом"}</p>
                        <p className="text-sm text-muted-foreground">{language === "en" ? "Manage admins & moderators" : "Управление админами и модераторами"}</p>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
                <Link href="/admin/activity">
                  <Card className="hover:bg-muted/50 transition-colors cursor-pointer h-full">
                    <CardContent className="p-4 flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                        <Activity className="h-5 w-5 text-green-600" />
                      </div>
                      <div>
                        <p className="font-medium">{language === "en" ? "Activity Log" : "Журнал активности"}</p>
                        <p className="text-sm text-muted-foreground">{language === "en" ? "View all admin actions" : "Просмотр всех действий"}</p>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
                <Link href="/moderator">
                  <Card className="hover:bg-muted/50 transition-colors cursor-pointer h-full">
                    <CardContent className="p-4 flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                        <Shield className="h-5 w-5 text-purple-600" />
                      </div>
                      <div>
                        <p className="font-medium">{language === "en" ? "Moderator Dashboard" : "Панель модератора"}</p>
                        <p className="text-sm text-muted-foreground">{language === "en" ? "Quick moderation tools" : "Быстрые инструменты модерации"}</p>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </div>

              {/* Recent Pending */}
              {pendingCount > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>{t("admin.pending")}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {pendingListings?.slice(0, 5).map((listing: any) => (
                        <div
                          key={listing.id}
                          className="flex items-center justify-between p-3 rounded-lg bg-muted"
                        >
                          <div>
                            <p className="font-medium">{listing.title}</p>
                            <p className="text-sm text-muted-foreground">
                              {formatDate(listing.createdAt)}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              className="gap-1"
                              onClick={() => approveListing.mutate({ id: listing.id })}
                            >
                              <Check className="h-4 w-4" />
                              {t("admin.approve")}
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="gap-1 text-destructive"
                              onClick={() => rejectListing.mutate({ id: listing.id })}
                            >
                              <X className="h-4 w-4" />
                              {t("admin.reject")}
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            {/* Listings Tab */}
            <TabsContent value="listings">
              <Card>
                <CardContent className="p-0">
                  {listingsLoading ? (
                    <div className="p-6 space-y-4">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Skeleton key={i} className="h-12" />
                      ))}
                    </div>
                  ) : allListings && allListings.length > 0 ? (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>{t("create.listingTitle")}</TableHead>
                          <TableHead>{language === "en" ? "Status" : "Статус"}</TableHead>
                          <TableHead>{language === "en" ? "Views" : "Просмотры"}</TableHead>
                          <TableHead>{language === "en" ? "Date" : "Дата"}</TableHead>
                          <TableHead className="w-[50px]"></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {allListings.map((listing: any) => (
                          <TableRow key={listing.id}>
                            <TableCell className="font-medium">
                              <Link href={`/listings/${listing.id}`} className="hover:text-primary">
                                {listing.title}
                              </Link>
                            </TableCell>
                            <TableCell>{getStatusBadge(listing.status)}</TableCell>
                            <TableCell>{listing.viewCount}</TableCell>
                            <TableCell>{formatDate(listing.createdAt)}</TableCell>
                            <TableCell>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon">
                                    <MoreVertical className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem asChild>
                                    <Link href={`/listings/${listing.id}`} className="flex items-center gap-2 cursor-pointer">
                                      <Eye className="h-4 w-4" />
                                      {t("common.view")}
                                    </Link>
                                  </DropdownMenuItem>
                                  {listing.status === "pending" && (
                                    <>
                                      <DropdownMenuItem
                                        onClick={() => approveListing.mutate({ id: listing.id })}
                                      >
                                        <Check className="h-4 w-4 mr-2" />
                                        {t("admin.approve")}
                                      </DropdownMenuItem>
                                      <DropdownMenuItem
                                        onClick={() => rejectListing.mutate({ id: listing.id })}
                                      >
                                        <X className="h-4 w-4 mr-2" />
                                        {t("admin.reject")}
                                      </DropdownMenuItem>
                                    </>
                                  )}
                                  <DropdownMenuItem
                                    className="text-destructive focus:text-destructive"
                                    onClick={() => {
                                      setListingToDelete(listing.id);
                                      setDeleteDialogOpen(true);
                                    }}
                                  >
                                    <Trash2 className="h-4 w-4 mr-2" />
                                    {t("common.delete")}
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  ) : (
                    <div className="p-12 text-center text-muted-foreground">
                      {t("listings.noResults")}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Pending Tab */}
            <TabsContent value="pending">
              <Card>
                <CardContent className="p-0">
                  {pendingLoading ? (
                    <div className="p-6 space-y-4">
                      {Array.from({ length: 3 }).map((_, i) => (
                        <Skeleton key={i} className="h-12" />
                      ))}
                    </div>
                  ) : pendingListings && pendingListings.length > 0 ? (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>{t("create.listingTitle")}</TableHead>
                          <TableHead>{language === "en" ? "Date" : "Дата"}</TableHead>
                          <TableHead className="text-right">{language === "en" ? "Actions" : "Действия"}</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {pendingListings.map((listing: any) => (
                          <TableRow key={listing.id}>
                            <TableCell className="font-medium">
                              <Link href={`/listings/${listing.id}`} className="hover:text-primary">
                                {listing.title}
                              </Link>
                            </TableCell>
                            <TableCell>{formatDate(listing.createdAt)}</TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="gap-1"
                                  onClick={() => approveListing.mutate({ id: listing.id })}
                                  disabled={approveListing.isPending}
                                >
                                  <Check className="h-4 w-4" />
                                  {t("admin.approve")}
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="gap-1 text-destructive"
                                  onClick={() => rejectListing.mutate({ id: listing.id })}
                                  disabled={rejectListing.isPending}
                                >
                                  <X className="h-4 w-4" />
                                  {t("admin.reject")}
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  ) : (
                    <div className="p-12 text-center text-muted-foreground">
                      {language === "en"
                        ? "No pending listings"
                        : "Нет объявлений на модерации"}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Categories Tab */}
            <TabsContent value="categories">
              <Card>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{language === "en" ? "Name (EN)" : "Название (EN)"}</TableHead>
                        <TableHead>{language === "en" ? "Name (RU)" : "Название (RU)"}</TableHead>
                        <TableHead>{language === "en" ? "Listings" : "Объявлений"}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {categories?.map((cat) => (
                        <TableRow key={cat.id}>
                          <TableCell className="font-medium">{cat.nameEn}</TableCell>
                          <TableCell>{cat.nameRu}</TableCell>
                          <TableCell>{cat.listingCount}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Users/Staff Tab */}
            <TabsContent value="users">
              <Card>
                <CardHeader>
                  <CardTitle>
                    {language === "en" ? "Staff Management" : "Управление сотрудниками"}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <UserCog className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">
                      {language === "en" ? "Manage Administrators & Moderators" : "Управление администраторами и модераторами"}
                    </h3>
                    <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                      {language === "en" 
                        ? "Add, edit, or remove staff members. Assign admin or moderator roles to users."
                        : "Добавляйте, редактируйте или удаляйте сотрудников. Назначайте роли администратора или модератора."}
                    </p>
                    <Link href="/admin/users">
                      <Button className="gap-2">
                        <UserCog className="h-4 w-4" />
                        {language === "en" ? "Open User Management" : "Открыть управление пользователями"}
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <Footer />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {language === "en" ? "Delete Listing?" : "Удалить объявление?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {language === "en"
                ? "This action cannot be undone. This will permanently delete the listing."
                : "Это действие нельзя отменить. Объявление будет удалено навсегда."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteListing.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                t("common.delete")
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
