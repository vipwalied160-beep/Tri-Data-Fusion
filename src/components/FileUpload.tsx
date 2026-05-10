import { useState, useEffect } from "react";
import { Upload, FileCheck, AlertCircle, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";
import { useNavigate } from "react-router-dom";
import { Progress } from "@/components/ui/progress";

interface FileUploadProps {
  onUploadSuccess?: (datasetId: string, fileName: string) => void;
}

export const FileUpload = ({ onUploadSuccess }: FileUploadProps) => {
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { toast } = useToast();
  const { t } = useLanguage();
  const navigate = useNavigate();

  // Check authentication status
  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setIsAuthenticated(!!session);
    };
    checkAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setIsAuthenticated(!!session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setErrorMessage(null);
    
    if (file) {
      // Validate file type
      const validTypes = [
        'text/csv',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/json',
        'text/plain',
        'application/sql'
      ];
      
      // Also check extension for better compatibility
      const validExtensions = ['.csv', '.xlsx', '.xls', '.json', '.txt', '.sql'];
      const hasValidExtension = validExtensions.some(ext => 
        file.name.toLowerCase().endsWith(ext)
      );
      
      if (!validTypes.includes(file.type) && !hasValidExtension) {
        setErrorMessage("عذراً، نوع الملف غير مدعوم. الصيغ المسموحة هي: CSV, Excel, JSON, SQL, TXT");
        toast({
          title: t('common.error'),
          description: "نوع الملف غير مدعوم",
          variant: "destructive",
        });
        return;
      }

      // Validate file size (100MB max)
      if (file.size > 104857600) {
        setErrorMessage("حجم الملف كبير جداً (الحد الأقصى 100MB)");
        toast({
          title: t('common.error'),
          description: t('eng.fileSizeError'),
          variant: "destructive",
        });
        return;
      }

      setSelectedFile(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    // Check authentication first
    if (!isAuthenticated) {
      toast({
        title: "⚠️ يجب تسجيل الدخول",
        description: "الرجاء تسجيل الدخول لرفع الملفات",
        variant: "destructive",
      });
      navigate('/auth');
      return;
    }

    setUploading(true);
    setUploadProgress(10);
    setErrorMessage(null);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        setErrorMessage("يجب تسجيل الدخول لرفع الملفات");
        toast({
          title: t('common.error'),
          description: t('common.signInRequired'),
          variant: "destructive",
        });
        navigate('/auth');
        return;
      }

      setUploadProgress(30);

      // Upload to storage with user-specific path
      const filePath = `${user.id}/${Date.now()}_${selectedFile.name}`;
      const { error: uploadError } = await supabase.storage
        .from('datasets')
        .upload(filePath, selectedFile, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) {
        console.error('Storage upload error:', uploadError);
        if (uploadError.message.includes('row-level security')) {
          setErrorMessage("خطأ في الصلاحيات. تأكد من تسجيل الدخول بشكل صحيح.");
        } else if (uploadError.message.includes('already exists')) {
          setErrorMessage("الملف موجود بالفعل. جرب إعادة تسمية الملف.");
        } else {
          setErrorMessage(`خطأ في الرفع: ${uploadError.message}`);
        }
        throw uploadError;
      }

      setUploadProgress(60);

      // Save metadata to database
      const { data: insertedData, error: dbError } = await supabase
        .from('datasets')
        .insert({
          user_id: user.id,
          name: selectedFile.name,
          file_path: filePath,
          file_type: selectedFile.type || 'application/octet-stream',
          file_size: selectedFile.size,
          status: 'uploaded'
        })
        .select('id, name')
        .single();

      if (dbError) {
        console.error('Database insert error:', dbError);
        setErrorMessage(`خطأ في حفظ البيانات: ${dbError.message}`);
        throw dbError;
      }

      setUploadProgress(100);

      toast({
        title: "✅ " + t('common.success'),
        description: `تم رفع ${selectedFile.name} بنجاح!`,
      });

      // Notify parent component immediately
      if (onUploadSuccess && insertedData) {
        onUploadSuccess(insertedData.id, insertedData.name);
      }

      setSelectedFile(null);
      setUploadProgress(0);
      
      // Reset file input
      const fileInput = document.getElementById('file-upload') as HTMLInputElement;
      if (fileInput) fileInput.value = '';

    } catch (error) {
      console.error('Upload error:', error);
      if (!errorMessage) {
        setErrorMessage(error instanceof Error ? error.message : "فشل في رفع الملف");
      }
      toast({
        title: t('common.error'),
        description: errorMessage || "فشل في رفع الملف",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  // Show login prompt if not authenticated
  if (isAuthenticated === false) {
    return (
      <Card className="p-8 bg-card/50 backdrop-blur-sm border-accent/30 shadow-glow-orange">
        <div className="flex flex-col items-center gap-6">
          <div className="p-6 bg-accent/10 rounded-full border-2 border-accent">
            <LogIn className="w-12 h-12 text-accent" />
          </div>
          
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-semibold">تسجيل الدخول مطلوب</h2>
            <p className="text-muted-foreground">
              يجب تسجيل الدخول لرفع الملفات ومعالجة البيانات
            </p>
          </div>

          <Button
            variant="hero"
            size="lg"
            className="gap-2"
            onClick={() => navigate('/auth')}
          >
            <LogIn className="w-5 h-5" />
            تسجيل الدخول
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-8 bg-card/50 backdrop-blur-sm border-primary/30 shadow-glow-blue">
      <div className="flex flex-col items-center gap-6">
        <div className="p-6 bg-primary/10 rounded-full border-2 border-primary animate-pulse-glow">
          {selectedFile ? (
            <FileCheck className="w-12 h-12 text-primary" />
          ) : (
            <Upload className="w-12 h-12 text-primary" />
          )}
        </div>
        
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-semibold">{t('eng.upload')}</h2>
          <p className="text-muted-foreground">
            {t('eng.uploadDesc')}
          </p>
          {selectedFile && (
            <div className="flex items-center gap-2 text-sm text-primary">
              <FileCheck className="w-4 h-4" />
              <span>{selectedFile.name} ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)</span>
            </div>
          )}
        </div>

        {/* Upload Progress */}
        {uploading && (
          <div className="w-full max-w-md space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">جاري الرفع...</span>
              <span className="font-semibold">{uploadProgress}%</span>
            </div>
            <Progress value={uploadProgress} className="h-2" />
          </div>
        )}

        {/* Error Message */}
        {errorMessage && (
          <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 p-3 rounded-lg max-w-md">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="flex gap-4">
          <input
            id="file-upload"
            type="file"
            onChange={handleFileSelect}
            accept=".csv,.xlsx,.xls,.json,.txt,.sql"
            className="hidden"
          />
          <Button
            variant="hero"
            size="lg"
            className="gap-2"
            onClick={() => document.getElementById('file-upload')?.click()}
            disabled={uploading}
          >
            <Upload className="w-5 h-5" />
            {t('eng.chooseFiles')}
          </Button>
          
          {selectedFile && (
            <Button
              variant="neon"
              size="lg"
              onClick={handleUpload}
              disabled={uploading}
            >
              {uploading ? t('common.loading') : t('common.upload')}
            </Button>
          )}
        </div>

        <div className="flex items-start gap-2 text-sm text-muted-foreground max-w-md">
          <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <p>{t('eng.fileInfo')}</p>
        </div>
      </div>
    </Card>
  );
};
