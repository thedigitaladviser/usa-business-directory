import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import {
  ArrowLeft,
  Activity,
  UserCog,
  FileCheck,
  FileX,
  Star,
  StarOff,
  Trash2,
  CheckCircle,
  Shield,
  Clock,
  User,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Link } from "wouter";
import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { format } from "date-fns";

const ITEMS_PER_PAGE = 20;

// Action type display configuration
const actionConfig: Record<string, { icon: React.ReactNode; label: string; labelRu: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  user_role_changed: { icon: <UserCog className="h-4 w-4" />, label: "Role Changed", labelRu: "Роль изменена", variant: "default" },
  user_deleted: { icon: <Trash2 className="h-4 w-4" />, label: "User Deleted", labelRu: "Пользователь удален", variant: "destructive" },
  listing_approved: { icon: <FileCheck className="h-4 w-4" />, label: "Listing Approved", labelRu: "Объявление одобрено", variant: "default" },
  listing_rejected: { icon: <FileX className="h-4 w-4" />, label: "Listing Rejected", labelRu: "Объявление отклонено", variant: "destructive" },
  listing_deleted: { icon: <Trash2 className="h-4 w-4" />, label: "Listing Deleted", labelRu: "Объявление удалено", variant: "destructive" },
  listing_featured: { icon: <Star className="h-4 w-4" />, label: "Listing Featured", labelRu: "Объявление выделено", variant: "secondary" },
  listing_unfeatured: { icon: <StarOff className="h-4 w-4" />, label: "Listing Unfeatured", labelRu: "Выделение снято", variant: "outline" },
  review_approved: { icon: <CheckCircle className="h-4 w-4" />, label: "Review Approved", labelRu: "Отзыв одобрен", variant: "default" },
  review_deleted: { icon: <Trash2 className="h-4 w-4" />, label: "Review Deleted", labelRu: "Отзыв удален", variant: "destructive" },
  category_created: { icon: <Shield className="h-4 w-4" />, label: "Category Created", labelRu: "Категория создана", variant: "secondary" },
  category_updated: { icon: <Shield className="h-4 w-4" />, label: "Category Updated", labelRu: "Категория обновлена", variant: "outline" },
  category_deleted: { icon: <Trash2 className="h-4 w-4" />, label: "Category Deleted", labelRu: "Категория удалена", variant: "destructive" },
};

export default function AdminActivityLog() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const { language } = useLanguage();
  const [page, setPage] = useState(0);

  const { data: logs, isLoading } = trpc.admin.activityLogs.useQuery(
    { limit: ITEMS_PER_PAGE, offset: page * ITEMS_PER_PAGE },
    { enabled: isAuthenticated && user?.role === "admin" }
  );

  const { data: totalCount } = trpc.admin.activityLogsCount.useQuery(
    undefined,
    { enabled: isAuthenticated && user?.role === "admin" }
  );

  const totalPages = Math.ceil((totalCount || 0) / ITEMS_PER_PAGE);

  // Redirect if not admin
  if (!authLoading && (!isAuthenticated || user?.role !== "admin")) {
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
                  ? "You need administrator privileges to view this page."
                  : "Для просмотра этой страницы требуются права администратора."}
              </p>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  const formatDetails = (actionType: string, details: Record<string, unknown> | null) => {
    if (!details) return null;

    switch (actionType) {
      case "user_role_changed":
        return (
          <span className="text-sm text-muted-foreground">
            {details.targetUserName as string} ({details.targetUserEmail as string}):{" "}
            <Badge variant="outline" className="mx-1">{details.oldRole as string}</Badge>
            →
            <Badge variant="default" className="mx-1">{details.newRole as string}</Badge>
          </span>
        );
      case "user_deleted":
        return (
          <span className="text-sm text-muted-foreground">
            {details.deletedUserName as string} ({details.deletedUserEmail as string}) - {details.deletedUserRole as string}
          </span>
        );
      case "listing_approved":
      case "listing_rejected":
      case "listing_featured":
      case "listing_unfeatured":
        return (
          <span className="text-sm text-muted-foreground">
            {details.listingTitle as string}
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 bg-muted/30">
        <div className="container py-8">
          {/* Back button and title */}
          <div className="flex items-center gap-4 mb-6">
            <Link href="/admin">
              <Button variant="ghost" size="sm" className="gap-2">
                <ArrowLeft className="h-4 w-4" />
                {language === "en" ? "Back to Admin" : "Назад к админке"}
              </Button>
            </Link>
          </div>

          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <Activity className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold">
                {language === "en" ? "Activity Log" : "Журнал активности"}
              </h1>
              <p className="text-muted-foreground">
                {language === "en"
                  ? "Track all admin and moderator actions"
                  : "Отслеживание всех действий администраторов и модераторов"}
              </p>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>{language === "en" ? "Recent Activity" : "Недавняя активность"}</span>
                {totalCount !== undefined && (
                  <Badge variant="secondary">
                    {totalCount} {language === "en" ? "total actions" : "всего действий"}
                  </Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-4">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="flex items-center gap-4">
                      <Skeleton className="h-10 w-10 rounded-full" />
                      <div className="space-y-2 flex-1">
                        <Skeleton className="h-4 w-1/3" />
                        <Skeleton className="h-3 w-1/2" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : logs && logs.length > 0 ? (
                <>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{language === "en" ? "Action" : "Действие"}</TableHead>
                        <TableHead>{language === "en" ? "Performed By" : "Выполнил"}</TableHead>
                        <TableHead>{language === "en" ? "Details" : "Детали"}</TableHead>
                        <TableHead>{language === "en" ? "Time" : "Время"}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {logs.map((log) => {
                        const config = actionConfig[log.actionType] || {
                          icon: <Activity className="h-4 w-4" />,
                          label: log.actionType,
                          labelRu: log.actionType,
                          variant: "outline" as const,
                        };
                        return (
                          <TableRow key={log.id}>
                            <TableCell>
                              <Badge variant={config.variant} className="gap-1">
                                {config.icon}
                                {language === "en" ? config.label : config.labelRu}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                                  <User className="h-4 w-4 text-muted-foreground" />
                                </div>
                                <div>
                                  <p className="font-medium text-sm">{log.user.name || "Unknown"}</p>
                                  <p className="text-xs text-muted-foreground">{log.user.email}</p>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              {formatDetails(log.actionType, log.details)}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                <Clock className="h-3 w-3" />
                                {format(new Date(log.createdAt), "MMM d, yyyy HH:mm")}
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="flex items-center justify-between mt-6">
                      <p className="text-sm text-muted-foreground">
                        {language === "en"
                          ? `Page ${page + 1} of ${totalPages}`
                          : `Страница ${page + 1} из ${totalPages}`}
                      </p>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setPage((p) => Math.max(0, p - 1))}
                          disabled={page === 0}
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                          disabled={page >= totalPages - 1}
                        >
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-12">
                  <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">
                    {language === "en" ? "No Activity Yet" : "Пока нет активности"}
                  </h3>
                  <p className="text-muted-foreground">
                    {language === "en"
                      ? "Admin and moderator actions will appear here."
                      : "Действия администраторов и модераторов будут отображаться здесь."}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}
