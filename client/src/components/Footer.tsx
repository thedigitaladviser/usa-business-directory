import { useLanguage } from "@/contexts/LanguageContext";
import { Link } from "wouter";

export default function Footer() {
  const { t, language } = useLanguage();

  return (
    <footer className="border-t bg-muted/30">
      <div className="container py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg gradient-primary">
                <span className="text-lg font-bold text-white">B</span>
              </div>
              <span className="font-semibold text-lg">
                {language === "en" ? "BizDirectory" : "БизКаталог"}
              </span>
            </Link>
            <p className="text-sm text-muted-foreground">
              {language === "en"
                ? "Your trusted nationwide business directory for finding services across all 50 states."
                : "Ваш надежный бизнес-каталог для поиска услуг во всех 50 штатах."}
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold mb-4">
              {language === "en" ? "Quick Links" : "Быстрые ссылки"}
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/listings" className="text-muted-foreground hover:text-foreground transition-colors">
                  {t("nav.listings")}
                </Link>
              </li>
              <li>
                <Link href="/listings?category=jobs" className="text-muted-foreground hover:text-foreground transition-colors">
                  {t("nav.jobs")}
                </Link>
              </li>
              <li>
                <Link href="/listings?category=real-estate" className="text-muted-foreground hover:text-foreground transition-colors">
                  {t("nav.housing")}
                </Link>
              </li>
              <li>
                <Link href="/listings?category=healthcare" className="text-muted-foreground hover:text-foreground transition-colors">
                  {t("nav.healthcare")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="font-semibold mb-4">
              {language === "en" ? "Categories" : "Категории"}
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/listings?category=legal" className="text-muted-foreground hover:text-foreground transition-colors">
                  {t("nav.lawyers")}
                </Link>
              </li>
              <li>
                <Link href="/listings?category=insurance" className="text-muted-foreground hover:text-foreground transition-colors">
                  {t("nav.insurance")}
                </Link>
              </li>
              <li>
                <Link href="/listings?category=services" className="text-muted-foreground hover:text-foreground transition-colors">
                  {language === "en" ? "Services" : "Услуги"}
                </Link>
              </li>
              <li>
                <Link href="/listings?category=automotive" className="text-muted-foreground hover:text-foreground transition-colors">
                  {language === "en" ? "Automotive" : "Автомобили"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="font-semibold mb-4">
              {language === "en" ? "Legal" : "Правовая информация"}
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/terms" className="text-muted-foreground hover:text-foreground transition-colors">
                  {t("footer.terms")}
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-muted-foreground hover:text-foreground transition-colors">
                  {t("footer.privacy")}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-muted-foreground hover:text-foreground transition-colors">
                  {t("footer.contact")}
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-muted-foreground hover:text-foreground transition-colors">
                  {t("footer.about")}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t mt-8 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-sm text-muted-foreground">
            {t("footer.copyright")}
          </p>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">
              {language === "en" ? "Made with ❤️ in USA" : "Сделано с ❤️ в США"}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
