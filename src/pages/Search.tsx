import { Navbar } from "@/components/Navbar";
import { Search as SearchIcon, Globe, Database, FileSearch, TrendingUp } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DatasetSearchResults } from "@/components/DatasetSearchResults";
import { ThreeDBackground } from "@/components/ThreeDBackground";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";

// Valid search keywords and categories
const VALID_KEYWORDS = [
  // English keywords
  'sales', 'data', 'dataset', 'analysis', 'statistics', 'report', 'financial', 'medical',
  'healthcare', 'sports', 'weather', 'climate', 'social', 'media', 'ecommerce', 'commerce',
  'transport', 'transportation', 'energy', 'education', 'real estate', 'realestate', 'agriculture',
  'stock', 'market', 'covid', 'corona', 'population', 'census', 'crime', 'housing', 'income',
  'employment', 'jobs', 'food', 'nutrition', 'environment', 'pollution', 'traffic', 'accidents',
  'customers', 'products', 'orders', 'inventory', 'employees', 'hr', 'human resources',
  'machine learning', 'ml', 'ai', 'artificial intelligence', 'prediction', 'classification',
  'regression', 'clustering', 'time series', 'forecasting', 'sentiment', 'nlp', 'text',
  'image', 'video', 'audio', 'iot', 'sensor', 'gps', 'location', 'geographic', 'geospatial',
  // Arabic keywords
  'مبيعات', 'بيانات', 'تحليل', 'إحصائيات', 'تقرير', 'مالي', 'طبي', 'صحي', 'رياضة',
  'طقس', 'مناخ', 'اجتماعي', 'تجارة', 'نقل', 'مواصلات', 'طاقة', 'تعليم', 'عقارات',
  'زراعة', 'أسهم', 'سوق', 'كورونا', 'سكان', 'جرائم', 'إسكان', 'دخل', 'وظائف',
  'غذاء', 'تغذية', 'بيئة', 'تلوث', 'مرور', 'حوادث', 'عملاء', 'منتجات', 'طلبات',
  'مخزون', 'موظفين', 'موارد بشرية', 'ذكاء اصطناعي', 'تنبؤ', 'تصنيف', 'تجميع'
];

// Check if query is valid (contains at least one valid keyword)
const isValidSearchQuery = (query: string): boolean => {
  const normalizedQuery = query.toLowerCase().trim();
  
  // Check if empty or too short
  if (normalizedQuery.length < 2) return false;
  
  // Check if query contains at least one valid keyword
  return VALID_KEYWORDS.some(keyword => 
    normalizedQuery.includes(keyword.toLowerCase())
  );
};

// Check if query is gibberish (random characters)
const isGibberish = (query: string): boolean => {
  const normalizedQuery = query.trim();
  
  // Check for random character patterns
  const hasNoVowels = !/[aeiouأإآاوي]/i.test(normalizedQuery);
  const hasOnlyConsonants = /^[bcdfghjklmnpqrstvwxyz]+$/i.test(normalizedQuery);
  const hasRandomPattern = /(.)\1{3,}/.test(normalizedQuery); // repeated chars like "aaaa"
  const isTooShort = normalizedQuery.length < 3;
  const hasOnlyNumbers = /^\d+$/.test(normalizedQuery);
  const hasSpecialCharsOnly = /^[^a-zA-Z\u0600-\u06FF\d\s]+$/.test(normalizedQuery);
  
  return hasOnlyConsonants || hasRandomPattern || hasSpecialCharsOnly || 
         (hasNoVowels && normalizedQuery.length > 4);
};

const Search = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { t } = useLanguage();

  const handleSearch = async (source?: string, customQuery?: string) => {
    const query = customQuery || searchQuery;
    
    if (!query.trim()) {
      toast({
        title: "⚠️ خطأ",
        description: "الرجاء إدخال كلمة للبحث",
        variant: "destructive",
      });
      return;
    }

    // Check for gibberish input
    if (isGibberish(query)) {
      toast({
        title: "⚠️ استعلام غير صالح",
        description: "الرجاء إدخال كلمات بحث صحيحة ومفهومة",
        variant: "destructive",
      });
      setSearchResults([]);
      return;
    }

    // Check if query contains valid keywords
    if (!isValidSearchQuery(query)) {
      toast({
        title: "⚠️ لا توجد نتائج",
        description: "لم يتم العثور على بيانات مطابقة. جرب البحث بكلمات مثل: مبيعات، طبي، مالي، تعليم، رياضة",
        variant: "destructive",
      });
      setSearchResults([]);
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('search-datasets', {
        body: { query, source }
      });

      if (error) throw error;

      setSearchResults(data.results || []);
      
      if (data.results.length === 0) {
        toast({
          title: "لا توجد نتائج",
          description: "لم يتم العثور على مجموعات بيانات مطابقة",
        });
      } else {
        toast({
          title: "✅ تم البحث",
          description: `تم العثور على ${data.results.length} مجموعة بيانات`,
        });
      }
    } catch (error) {
      console.error('Search error:', error);
      toast({
        title: t('common.error'),
        description: "فشل البحث. الرجاء المحاولة مرة أخرى.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background relative">
      <ThreeDBackground />
      <Navbar />
      
      <main className="container mx-auto px-4 pt-24 pb-16 relative z-10">
        <div className="space-y-8">
          {/* Header */}
          <div className="text-center space-y-4 animate-slide-in">
            <h1 className="text-5xl font-bold bg-gradient-cyber bg-clip-text text-transparent">
              {t('search.title')}
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              {t('search.subtitle')}
            </p>
          </div>

          {/* Search Bar */}
          <Card className="p-8 bg-card/50 backdrop-blur-sm border-primary/30 shadow-glow-blue">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <SearchIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input 
                  placeholder={t('search.placeholder')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  className="pl-12 h-14 text-lg bg-input border-border/50 focus:border-primary"
                />
              </div>
              <Button 
                variant="hero" 
                size="lg" 
                className="h-14 px-8"
                onClick={() => handleSearch()}
                disabled={loading}
              >
                {loading ? t('common.loading') : t('search.button')}
              </Button>
            </div>
          </Card>

          {/* Search Results */}
          <DatasetSearchResults results={searchResults} loading={loading} />

          {/* Data Sources */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card 
              className="p-6 bg-card/50 backdrop-blur-sm border-primary/20 hover:border-primary/50 transition-all hover:shadow-glow-blue group cursor-pointer"
              onClick={() => handleSearch('kaggle')}
            >
              <div className="space-y-4">
                <div className="p-4 bg-primary/10 rounded-lg w-fit group-hover:scale-110 transition-transform">
                  <Database className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">{t('search.kaggle')}</h3>
                <p className="text-sm text-muted-foreground">
                  {t('search.kaggleDesc')}
                </p>
              </div>
            </Card>

            <Card 
              className="p-6 bg-card/50 backdrop-blur-sm border-secondary/20 hover:border-secondary/50 transition-all hover:shadow-glow-green group cursor-pointer"
              onClick={() => handleSearch('datagov')}
            >
              <div className="space-y-4">
                <div className="p-4 bg-secondary/10 rounded-lg w-fit group-hover:scale-110 transition-transform">
                  <Globe className="w-8 h-8 text-secondary" />
                </div>
                <h3 className="text-xl font-semibold">{t('search.datagov')}</h3>
                <p className="text-sm text-muted-foreground">
                  {t('search.datagovDesc')}
                </p>
              </div>
            </Card>

            <Card 
              className="p-6 bg-card/50 backdrop-blur-sm border-accent/20 hover:border-accent/50 transition-all hover:shadow-glow-orange group cursor-pointer"
              onClick={() => handleSearch('google')}
            >
              <div className="space-y-4">
                <div className="p-4 bg-accent/10 rounded-lg w-fit group-hover:scale-110 transition-transform">
                  <FileSearch className="w-8 h-8 text-accent" />
                </div>
                <h3 className="text-xl font-semibold">{t('search.google')}</h3>
                <p className="text-sm text-muted-foreground">
                  {t('search.googleDesc')}
                </p>
              </div>
            </Card>

            <Card 
              className="p-6 bg-card/50 backdrop-blur-sm border-primary/20 hover:border-primary/50 transition-all hover:shadow-glow-blue group cursor-pointer"
              onClick={() => handleSearch('uci')}
            >
              <div className="space-y-4">
                <div className="p-4 bg-primary/10 rounded-lg w-fit group-hover:scale-110 transition-transform">
                  <TrendingUp className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">{t('search.uci')}</h3>
                <p className="text-sm text-muted-foreground">
                  {t('search.uciDesc')}
                </p>
              </div>
            </Card>
          </div>

          {/* Popular Categories */}
          <Card className="p-8 bg-card/30 backdrop-blur-sm border-border/50">
            <h2 className="text-2xl font-semibold mb-6">{t('search.categories')}</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {[
                { key: "cat.medical", label: t('cat.medical') },
                { key: "cat.financial", label: t('cat.financial') },
                { key: "cat.sports", label: t('cat.sports') },
                { key: "cat.weather", label: t('cat.weather') },
                { key: "cat.social", label: t('cat.social') },
                { key: "cat.ecommerce", label: t('cat.ecommerce') },
                { key: "cat.transport", label: t('cat.transport') },
                { key: "cat.energy", label: t('cat.energy') },
                { key: "cat.education", label: t('cat.education') },
                { key: "cat.healthcare", label: t('cat.healthcare') },
                { key: "cat.realestate", label: t('cat.realestate') },
                { key: "cat.agriculture", label: t('cat.agriculture') }
              ].map((category) => (
                <Button
                  key={category.key}
                  variant="outline"
                  className="border-primary/20 hover:border-primary hover:bg-primary/10"
                  onClick={() => {
                    setSearchQuery(category.label);
                    handleSearch(undefined, category.label);
                  }}
                >
                  {category.label}
                </Button>
              ))}
            </div>
          </Card>

          {/* Search Tips */}
          <Card className="p-8 bg-card/30 backdrop-blur-sm border-border/50">
            <h2 className="text-2xl font-semibold mb-4">{t('search.tips')}</h2>
            <div className="space-y-2 text-muted-foreground">
              <p>• {t('search.tip1')}</p>
              <p>• {t('search.tip2')}</p>
              <p>• {t('search.tip3')}</p>
              <p>• {t('search.tip4')}</p>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default Search;
