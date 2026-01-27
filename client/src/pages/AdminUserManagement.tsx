import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Shield,
  ShieldCheck,
  ShieldAlert,
  Users,
  UserPlus,
  Search,
  Trash2,
  Loader2,
  ArrowLeft,
  Crown,
  UserCog,
  User,
} from "lucide-react";
import { Link } from "wouter";
import { useState } from "react";
import { toast } from "sonner";

type UserRole = "user" | "moderator" | "admin";

interface UserData {
  id: number;
  name: string | null;
  email: string | null;
  role: UserRole;
  createdAt: Date;
  lastSignedIn: Date;
}

export default function AdminUserManagement() {
  const { language } = useLanguage();
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<UserData[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [addUserDialogOpen, setAddUserDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<UserData | null>(null);
  const [selectedUser, setSelectedUser] = useState<UserData | null>(null);
  const [selectedRole, setSelectedRole] = useState<UserRole>("moderator");

  const utils = trpc.useUtils();

  // Fetch admins and moderators
  const { data: staffUsers, isLoading: staffLoading } = trpc.admin.adminsAndModerators.useQuery(
    undefined,
    { enabled: isAuthenticated && user?.role === "admin" }
  );

  // Fetch role counts
  const { data: roleCounts } = trpc.admin.userRoleCounts.useQuery(
    undefined,
    { enabled: isAuthenticated && user?.role === "admin" }
  );

  // Search users query
  const searchUsers = trpc.admin.searchUsers.useQuery(
    { query: searchQuery },
    { 
      enabled: searchQuery.length >= 2 && addUserDialogOpen,
    }
  );

  // Update user role mutation
  const updateUserRole = trpc.admin.updateUserRole.useMutation({
    onSuccess: () => {
      toast.success(
        language === "en" 
          ? "User role updated successfully" 
          : "Роль пользователя успешно обновлена"
      );
      utils.admin.adminsAndModerators.invalidate();
      utils.admin.userRoleCounts.invalidate();
      setAddUserDialogOpen(false);
      setSelectedUser(null);
      setSearchQuery("");
    },
    onError: (error) => {
      toast.error(error.message || (language === "en" ? "Failed to update role" : "Не удалось обновить роль"));
    },
  });

  // Delete user mutation
  const deleteUser = trpc.admin.deleteUser.useMutation({
    onSuccess: () => {
      toast.success(
        language === "en" 
          ? "User removed successfully" 
          : "Пользователь успешно удален"
      );
      utils.admin.adminsAndModerators.invalidate();
      utils.admin.userRoleCounts.invalidate();
      setDeleteDialogOpen(false);
      setUserToDelete(null);
    },
    onError: (error) => {
      toast.error(error.message || (language === "en" ? "Failed to remove user" : "Не удалось удалить пользователя"));
    },
  });

  const handleAddUser = () => {
    if (selectedUser) {
      updateUserRole.mutate({
        userId: selectedUser.id,
        role: selectedRole,
      });
    }
  };

  const handleChangeRole = (userId: number, newRole: UserRole) => {
    updateUserRole.mutate({ userId, role: newRole });
  };

  const handleDeleteUser = () => {
    if (userToDelete) {
      deleteUser.mutate({ userId: userToDelete.id });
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

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case "admin":
        return (
          <Badge className="bg-purple-100 text-purple-700 hover:bg-purple-100 gap-1">
            <Crown className="h-3 w-3" />
            {language === "en" ? "Admin" : "Админ"}
          </Badge>
        );
      case "moderator":
        return (
          <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 gap-1">
            <ShieldCheck className="h-3 w-3" />
            {language === "en" ? "Moderator" : "Модератор"}
          </Badge>
        );
      default:
        return (
          <Badge variant="secondary" className="gap-1">
            <User className="h-3 w-3" />
            {language === "en" ? "User" : "Пользователь"}
          </Badge>
        );
    }
  };

  const getRoleIcon = (role: UserRole) => {
    switch (role) {
      case "admin":
        return <Crown className="h-5 w-5 text-purple-600" />;
      case "moderator":
        return <ShieldCheck className="h-5 w-5 text-blue-600" />;
      default:
        return <User className="h-5 w-5 text-gray-600" />;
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
                  ? "You don't have permission to access this page"
                  : "У вас нет прав доступа к этой странице"}
              </p>
              <Link href="/">
                <Button>{language === "en" ? "Go Home" : "На главную"}</Button>
              </Link>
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
            <Link href="/admin">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold">
                {language === "en" ? "User Management" : "Управление пользователями"}
              </h1>
              <p className="text-muted-foreground">
                {language === "en" 
                  ? "Manage administrators and moderators" 
                  : "Управление администраторами и модераторами"}
              </p>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid sm:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center">
                    <Crown className="h-6 w-6 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      {language === "en" ? "Administrators" : "Администраторы"}
                    </p>
                    <p className="text-2xl font-bold">{roleCounts?.admins || 0}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                    <ShieldCheck className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      {language === "en" ? "Moderators" : "Модераторы"}
                    </p>
                    <p className="text-2xl font-bold">{roleCounts?.moderators || 0}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center">
                    <Users className="h-6 w-6 text-gray-600" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      {language === "en" ? "Regular Users" : "Обычные пользователи"}
                    </p>
                    <p className="text-2xl font-bold">{roleCounts?.users || 0}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Staff List */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>
                  {language === "en" ? "Staff Members" : "Сотрудники"}
                </CardTitle>
                <CardDescription>
                  {language === "en" 
                    ? "All administrators and moderators" 
                    : "Все администраторы и модераторы"}
                </CardDescription>
              </div>
              <Button onClick={() => setAddUserDialogOpen(true)} className="gap-2">
                <UserPlus className="h-4 w-4" />
                {language === "en" ? "Add Staff" : "Добавить"}
              </Button>
            </CardHeader>
            <CardContent>
              {staffLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : staffUsers && staffUsers.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{language === "en" ? "User" : "Пользователь"}</TableHead>
                      <TableHead>{language === "en" ? "Email" : "Email"}</TableHead>
                      <TableHead>{language === "en" ? "Role" : "Роль"}</TableHead>
                      <TableHead>{language === "en" ? "Joined" : "Присоединился"}</TableHead>
                      <TableHead>{language === "en" ? "Last Active" : "Последняя активность"}</TableHead>
                      <TableHead className="text-right">{language === "en" ? "Actions" : "Действия"}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {staffUsers.map((staffUser) => (
                      <TableRow key={staffUser.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                              {getRoleIcon(staffUser.role as UserRole)}
                            </div>
                            <span className="font-medium">
                              {staffUser.name || (language === "en" ? "Unknown" : "Неизвестно")}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {staffUser.email || "-"}
                        </TableCell>
                        <TableCell>
                          {getRoleBadge(staffUser.role as UserRole)}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {formatDate(staffUser.createdAt)}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {formatDate(staffUser.lastSignedIn)}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            {staffUser.id !== user?.id && (
                              <>
                                <Select
                                  value={staffUser.role}
                                  onValueChange={(value) => handleChangeRole(staffUser.id, value as UserRole)}
                                >
                                  <SelectTrigger className="w-32">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="admin">
                                      {language === "en" ? "Admin" : "Админ"}
                                    </SelectItem>
                                    <SelectItem value="moderator">
                                      {language === "en" ? "Moderator" : "Модератор"}
                                    </SelectItem>
                                    <SelectItem value="user">
                                      {language === "en" ? "User" : "Пользователь"}
                                    </SelectItem>
                                  </SelectContent>
                                </Select>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="text-destructive hover:text-destructive"
                                  onClick={() => {
                                    setUserToDelete(staffUser as UserData);
                                    setDeleteDialogOpen(true);
                                  }}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </>
                            )}
                            {staffUser.id === user?.id && (
                              <Badge variant="outline">
                                {language === "en" ? "You" : "Вы"}
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <Shield className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>{language === "en" ? "No staff members found" : "Сотрудники не найдены"}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />

      {/* Add Staff Dialog */}
      <Dialog open={addUserDialogOpen} onOpenChange={setAddUserDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {language === "en" ? "Add Staff Member" : "Добавить сотрудника"}
            </DialogTitle>
            <DialogDescription>
              {language === "en" 
                ? "Search for a user and assign them a role" 
                : "Найдите пользователя и назначьте ему роль"}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={language === "en" ? "Search by name or email..." : "Поиск по имени или email..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Search Results */}
            {searchQuery.length >= 2 && (
              <div className="border rounded-lg max-h-60 overflow-y-auto">
                {searchUsers.isLoading ? (
                  <div className="p-4 text-center">
                    <Loader2 className="h-5 w-5 animate-spin mx-auto" />
                  </div>
                ) : searchUsers.data && searchUsers.data.length > 0 ? (
                  <div className="divide-y">
                    {searchUsers.data.map((result) => (
                      <button
                        key={result.id}
                        className={`w-full p-3 text-left hover:bg-muted transition-colors flex items-center justify-between ${
                          selectedUser?.id === result.id ? "bg-primary/10" : ""
                        }`}
                        onClick={() => setSelectedUser(result as UserData)}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                            {getRoleIcon(result.role as UserRole)}
                          </div>
                          <div>
                            <p className="font-medium">{result.name || "Unknown"}</p>
                            <p className="text-sm text-muted-foreground">{result.email}</p>
                          </div>
                        </div>
                        {getRoleBadge(result.role as UserRole)}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 text-center text-muted-foreground">
                    {language === "en" ? "No users found" : "Пользователи не найдены"}
                  </div>
                )}
              </div>
            )}

            {/* Selected User */}
            {selectedUser && (
              <Card className="bg-primary/5 border-primary/20">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <UserCog className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">{selectedUser.name || "Unknown"}</p>
                        <p className="text-sm text-muted-foreground">{selectedUser.email}</p>
                      </div>
                    </div>
                    <Select value={selectedRole} onValueChange={(v) => setSelectedRole(v as UserRole)}>
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">
                          {language === "en" ? "Admin" : "Админ"}
                        </SelectItem>
                        <SelectItem value="moderator">
                          {language === "en" ? "Moderator" : "Модератор"}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setAddUserDialogOpen(false);
              setSelectedUser(null);
              setSearchQuery("");
            }}>
              {language === "en" ? "Cancel" : "Отмена"}
            </Button>
            <Button 
              onClick={handleAddUser} 
              disabled={!selectedUser || updateUserRole.isPending}
            >
              {updateUserRole.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                language === "en" ? "Add Staff" : "Добавить"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {language === "en" ? "Remove Staff Member?" : "Удалить сотрудника?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {language === "en"
                ? `Are you sure you want to remove ${userToDelete?.name || "this user"} from staff? They will be demoted to a regular user.`
                : `Вы уверены, что хотите удалить ${userToDelete?.name || "этого пользователя"} из сотрудников? Он будет понижен до обычного пользователя.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              {language === "en" ? "Cancel" : "Отмена"}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (userToDelete) {
                  updateUserRole.mutate({ userId: userToDelete.id, role: "user" });
                  setDeleteDialogOpen(false);
                  setUserToDelete(null);
                }
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {updateUserRole.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                language === "en" ? "Remove" : "Удалить"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
