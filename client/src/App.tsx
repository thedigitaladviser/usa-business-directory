import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { LanguageProvider } from "./contexts/LanguageContext";
import Home from "./pages/Home";
import Listings from "./pages/Listings";
import ListingDetail from "./pages/ListingDetail";
import CreateListing from "./pages/CreateListing";
import Dashboard from "./pages/Dashboard";
import DashboardListings from "./pages/DashboardListings";
import DashboardFavorites from "./pages/DashboardFavorites";
import Admin from "./pages/Admin";
import AdminUserManagement from "./pages/AdminUserManagement";
import AdminActivityLog from "./pages/AdminActivityLog";
import ModeratorDashboard from "./pages/ModeratorDashboard";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/listings" component={Listings} />
      <Route path="/listings/create" component={CreateListing} />
      <Route path="/listings/:id" component={ListingDetail} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/dashboard/listings" component={DashboardListings} />
      <Route path="/dashboard/favorites" component={DashboardFavorites} />
      <Route path="/admin" component={Admin} />
      <Route path="/admin/users" component={AdminUserManagement} />
      <Route path="/admin/activity" component={AdminActivityLog} />
      <Route path="/moderator" component={ModeratorDashboard} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <LanguageProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </LanguageProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
