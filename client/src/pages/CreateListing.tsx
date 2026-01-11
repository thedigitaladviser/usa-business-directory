import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Upload, X, Loader2 } from "lucide-react";
import { useLocation } from "wouter";
import { useState, useRef } from "react";
import { toast } from "sonner";

export default function CreateListing() {
  const { t, language } = useLanguage();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    categoryId: "",
    price: "",
    priceType: "fixed",
    stateId: "",
    city: "",
    address: "",
    zipCode: "",
    phone: "",
    email: "",
    website: "",
  });
  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch data
  const { data: categories } = trpc.categories.list.useQuery();
  const { data: states } = trpc.states.list.useQuery();

  const createListing = trpc.listings.create.useMutation({
    onSuccess: (data) => {
      toast.success(language === "en" ? "Listing created successfully!" : "Объявление создано!");
      setLocation(`/listings/${data.id}`);
    },
    onError: (error) => {
      toast.error(error.message || t("common.error"));
    },
  });

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      // For now, we'll use placeholder URLs
      // In production, you'd upload to S3 using storagePut
      const newImages: string[] = [];
      for (const file of Array.from(files)) {
        // Create a local preview URL
        const url = URL.createObjectURL(file);
        newImages.push(url);
      }
      setImages((prev) => [...prev, ...newImages].slice(0, 10));
      toast.success(language === "en" ? "Images uploaded" : "Изображения загружены");
    } catch (error) {
      toast.error(language === "en" ? "Failed to upload images" : "Ошибка загрузки изображений");
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title || !formData.categoryId) {
      toast.error(language === "en" ? "Please fill in required fields" : "Заполните обязательные поля");
      return;
    }

    createListing.mutate({
      title: formData.title,
      description: formData.description || undefined,
      categoryId: parseInt(formData.categoryId, 10),
      price: formData.price ? parseFloat(formData.price) : undefined,
      priceType: formData.priceType as any,
      stateId: formData.stateId ? parseInt(formData.stateId, 10) : undefined,
      
      address: formData.address || undefined,
      zipCode: formData.zipCode || undefined,
      phone: formData.phone || undefined,
      email: formData.email || undefined,
      website: formData.website || undefined,
      images: images.length > 0 ? images : undefined,
    });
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
                  ? "Please sign in to create a listing"
                  : "Войдите, чтобы создать объявление"}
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
          <h1 className="text-2xl md:text-3xl font-bold mb-8">{t("create.title")}</h1>

          <form onSubmit={handleSubmit} className="max-w-3xl space-y-8">
            {/* Basic Information */}
            <Card>
              <CardHeader>
                <CardTitle>{t("create.basicInfo")}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="title">{t("create.listingTitle")} *</Label>
                  <Input
                    id="title"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData((f) => ({ ...f, title: e.target.value }))}
                    placeholder={language === "en" ? "Enter listing title" : "Введите заголовок"}
                  />
                </div>

                <div>
                  <Label htmlFor="category">{t("create.category")} *</Label>
                  <Select
                    value={formData.categoryId}
                    onValueChange={(v) => setFormData((f) => ({ ...f, categoryId: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t("hero.allCategories")} />
                    </SelectTrigger>
                    <SelectContent>
                      {categories?.map((cat) => (
                        <SelectItem key={cat.id} value={String(cat.id)}>
                          {language === "en" ? cat.nameEn : cat.nameRu}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="description">{t("create.description")}</Label>
                  <Textarea
                    id="description"
                    rows={5}
                    value={formData.description}
                    onChange={(e) => setFormData((f) => ({ ...f, description: e.target.value }))}
                    placeholder={language === "en" ? "Describe your listing..." : "Опишите ваше объявление..."}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Pricing */}
            <Card>
              <CardHeader>
                <CardTitle>{t("create.pricing")}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>{t("create.priceType")}</Label>
                  <RadioGroup
                    value={formData.priceType}
                    onValueChange={(v) => setFormData((f) => ({ ...f, priceType: v }))}
                    className="flex flex-wrap gap-4 mt-2"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="fixed" id="fixed" />
                      <Label htmlFor="fixed" className="cursor-pointer">
                        {language === "en" ? "Fixed Price" : "Фиксированная цена"}
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="negotiable" id="negotiable" />
                      <Label htmlFor="negotiable" className="cursor-pointer">
                        {t("listings.negotiable")}
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="free" id="free" />
                      <Label htmlFor="free" className="cursor-pointer">
                        {t("listings.free")}
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="contact" id="contact" />
                      <Label htmlFor="contact" className="cursor-pointer">
                        {t("listings.contact")}
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                {(formData.priceType === "fixed" || formData.priceType === "negotiable") && (
                  <div>
                    <Label htmlFor="price">{t("create.price")}</Label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                        $
                      </span>
                      <Input
                        id="price"
                        type="number"
                        min="0"
                        step="0.01"
                        className="pl-7"
                        value={formData.price}
                        onChange={(e) => setFormData((f) => ({ ...f, price: e.target.value }))}
                        placeholder="0.00"
                      />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Location */}
            <Card>
              <CardHeader>
                <CardTitle>{t("create.location")}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="state">{t("create.state")}</Label>
                    <Select
                      value={formData.stateId}
                      onValueChange={(v) => setFormData((f) => ({ ...f, stateId: v }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={t("hero.selectState")} />
                      </SelectTrigger>
                      <SelectContent>
                        {states?.map((state) => (
                          <SelectItem key={state.id} value={String(state.id)}>
                            {state.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="city">{t("create.city")}</Label>
                    <Input
                      id="city"
                      value={formData.city}
                      onChange={(e) => setFormData((f) => ({ ...f, city: e.target.value }))}
                      placeholder={language === "en" ? "Enter city" : "Введите город"}
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="address">{t("create.address")}</Label>
                  <Input
                    id="address"
                    value={formData.address}
                    onChange={(e) => setFormData((f) => ({ ...f, address: e.target.value }))}
                    placeholder={language === "en" ? "Street address" : "Адрес"}
                  />
                </div>
                <div className="w-32">
                  <Label htmlFor="zipCode">{t("create.zipCode")}</Label>
                  <Input
                    id="zipCode"
                    value={formData.zipCode}
                    onChange={(e) => setFormData((f) => ({ ...f, zipCode: e.target.value }))}
                    placeholder="12345"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Contact Information */}
            <Card>
              <CardHeader>
                <CardTitle>{t("create.contactInfo")}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="phone">{t("create.phone")}</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData((f) => ({ ...f, phone: e.target.value }))}
                      placeholder="(555) 123-4567"
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">{t("create.email")}</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData((f) => ({ ...f, email: e.target.value }))}
                      placeholder="email@example.com"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="website">{t("create.website")}</Label>
                  <Input
                    id="website"
                    type="url"
                    value={formData.website}
                    onChange={(e) => setFormData((f) => ({ ...f, website: e.target.value }))}
                    placeholder="https://example.com"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Images */}
            <Card>
              <CardHeader>
                <CardTitle>{t("create.images")}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={handleImageUpload}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    className="gap-2"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading || images.length >= 10}
                  >
                    {uploading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="h-4 w-4" />
                    )}
                    {t("create.uploadImages")}
                  </Button>
                  <p className="text-sm text-muted-foreground">
                    {language === "en"
                      ? `${images.length}/10 images uploaded`
                      : `${images.length}/10 изображений загружено`}
                  </p>

                  {images.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      {images.map((img, i) => (
                        <div key={i} className="relative aspect-square rounded-lg overflow-hidden bg-muted">
                          <img src={img} alt="" className="w-full h-full object-cover" />
                          <Button
                            type="button"
                            variant="destructive"
                            size="icon"
                            className="absolute top-2 right-2 h-6 w-6"
                            onClick={() => removeImage(i)}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Submit */}
            <div className="flex gap-4">
              <Button
                type="submit"
                size="lg"
                disabled={createListing.isPending}
              >
                {createListing.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    {t("common.loading")}
                  </>
                ) : (
                  t("create.publish")
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => setLocation("/listings")}
              >
                {t("common.cancel")}
              </Button>
            </div>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
}
