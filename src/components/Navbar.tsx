import { Link, useNavigate } from "react-router-dom";
import { Database, BarChart3, Brain, Search, Globe, LogIn, LogOut, User, HardDrive, Trash2, Play, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { useData } from "@/contexts/DataContext";
import { supabase } from "@/integrations/supabase/client";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import * as XLSX from 'xlsx';

export const Navbar = () => {
  const { language, toggleLanguage, t } = useLanguage();
  const { setWorkingData, setDatasetName } = useData();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [datasets, setDatasets] = useState<any[]>([]);
  const [loadingDatasetId, setLoadingDatasetId] = useState<string | null>(null);
  
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        loadDatasets(session.user.id);
      }
    });
    
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        loadDatasets(session.user.id);
      } else {
        setDatasets([]);
      }
    });
    
    return () => subscription.unsubscribe();
  }, []);

  const loadDatasets = async (userId: string) => {
    const { data, error } = await supabase
      .from('datasets')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    
    if (!error && data) {
      setDatasets(data);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  const handleUseDataset = async (dataset: any) => {
    if (loadingDatasetId) return;
    setLoadingDatasetId(dataset.id);

    try {
      toast({
        title: "جاري تحميل البيانات...",
        description: "يرجى الانتظار، جاري معالجة الملف...",
      });

      await new Promise(resolve => setTimeout(resolve, 50)); // Give UI time to update

      // Download file from Supabase
      const { data: fileBlob, error: downloadError } = await supabase.storage
        .from('datasets')
        .download(dataset.file_path);

      if (downloadError) throw downloadError;

      if (!fileBlob) throw new Error("File not found");

      await new Promise(resolve => setTimeout(resolve, 0)); // Unblock main thread before heavy parsing

      let parsedData: any[] = [];

      // Parse based on file type
      if (dataset.file_type === 'application/json' || dataset.name.toLowerCase().endsWith('.json')) {
        const text = await fileBlob.text();
        parsedData = JSON.parse(text);
      } else {
        // Use XLSX for CSV/Excel
        const arrayBuffer = await fileBlob.arrayBuffer();
        const workbook = XLSX.read(arrayBuffer, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        parsedData = XLSX.utils.sheet_to_json(worksheet);
      }

      if (!Array.isArray(parsedData)) {
        parsedData = [parsedData];
      }

      if (!parsedData || parsedData.length === 0) {
        throw new Error("No data found in file");
      }
      
      setWorkingData(parsedData);
      setDatasetName(dataset.name);
      
      toast({
        title: "✅ تم تحميل البيانات",
        description: `${dataset.name} - ${parsedData.length} صف`,
      });
      
      navigate('/engineering', { state: { newLoad: true } });
    } catch (error: any) {
      console.error('Error loading dataset:', error);
      toast({
        title: "خطأ",
        description: "فشل في تحميل البيانات: " + (error.message || "خطأ غير معروف"),
        variant: "destructive",
      });
    } finally {
      setLoadingDatasetId(null);
    }
  };

  const handleDeleteDataset = async (datasetId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    try {
      const { error } = await supabase
        .from('datasets')
        .delete()
        .eq('id', datasetId);
      
      if (error) throw error;
      
      setDatasets(prev => prev.filter(d => d.id !== datasetId));
      
      toast({
        title: "✅ تم الحذف",
        description: "تم حذف البيانات بنجاح",
      });
    } catch (error) {
      console.error('Error deleting dataset:', error);
      toast({
        title: "خطأ",
        description: "فشل في حذف البيانات",
        variant: "destructive",
      });
    }
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border/50 backdrop-blur-xl bg-background/80">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-cyber rounded-lg blur-lg opacity-75 group-hover:opacity-100 transition-opacity"></div>
              <div className="relative px-4 py-2 bg-card rounded-lg border border-primary/30">
                <span className="text-2xl font-bold bg-gradient-cyber bg-clip-text text-transparent">
                  {t('nav.siteNameAr')}
                </span>
              </div>
            </div>
          </Link>

          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
              <span className="hidden sm:inline">{t('nav.home')}</span>
            </Link>
            <Link to="/engineering" className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors">
              <Database className="w-4 h-4" />
              <span className="hidden sm:inline">{t('nav.engineering')}</span>
            </Link>
            <Link to="/analytics" className="flex items-center gap-2 text-muted-foreground hover:text-secondary transition-colors">
              <BarChart3 className="w-4 h-4" />
              <span className="hidden sm:inline">{t('nav.analytics')}</span>
            </Link>
            <Link to="/science" className="flex items-center gap-2 text-muted-foreground hover:text-accent transition-colors">
              <Brain className="w-4 h-4" />
              <span className="hidden sm:inline">{t('nav.science')}</span>
            </Link>
            <Link to="/search" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
              <Search className="w-4 h-4" />
              <span className="hidden sm:inline">{t('nav.search')}</span>
            </Link>

            {user && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="gap-2">
                    <HardDrive className="w-4 h-4" />
                    <span className="hidden sm:inline">{t('common.myDatasets')}</span>
                    {datasets.length > 0 && <span className="text-xs bg-primary/20 px-1.5 py-0.5 rounded">{datasets.length}</span>}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-72 bg-background border border-border shadow-lg">
                  <DropdownMenuLabel className="flex items-center gap-2">
                    <HardDrive className="w-4 h-4" />
                    {t('common.myDatasets')}
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {datasets.length === 0 && (
                    <div className="p-4 text-center text-sm text-muted-foreground">لا توجد ملفات محفوظة</div>
                  )}
                  {datasets.map((dataset) => (
                    <DropdownMenuItem
                      key={dataset.id}
                      className="cursor-pointer p-0"
                    >
                      <div className="flex items-center justify-between w-full p-2">
                        <div 
                          className="flex-1 cursor-pointer"
                          onClick={() => handleUseDataset(dataset)}
                        >
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{dataset.name}</span>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <span>{new Date(dataset.created_at).toLocaleDateString('ar-EG')}</span>
                            <span>•</span>
                            <span>{dataset.status || 'جاهز'}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-primary hover:bg-primary/20"
                            onClick={() => handleUseDataset(dataset)}
                            disabled={loadingDatasetId === dataset.id}
                          >
                            {loadingDatasetId === dataset.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:bg-destructive/20"
                            onClick={(e) => handleDeleteDataset(dataset.id, e)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
            
            <Button 
              variant="neon" 
              size="sm"
              onClick={toggleLanguage}
              className="gap-2"
            >
              <Globe className="w-4 h-4" />
              {language === 'en' ? 'العربية' : 'English'}
            </Button>
            
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="gap-2">
                    <User className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="bg-background border border-border shadow-lg">
                  <DropdownMenuLabel>{user.email}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer">
                    <LogOut className="w-4 h-4 mr-2" />
                    {t('common.signOut')}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button 
                variant="hero" 
                size="sm" 
                onClick={() => navigate('/auth')}
                className="gap-2"
              >
                <LogIn className="w-4 h-4" />
                {t('common.signIn')}
              </Button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};