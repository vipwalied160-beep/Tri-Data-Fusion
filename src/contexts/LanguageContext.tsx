import { createContext, useContext, useState, ReactNode } from 'react';

type Language = 'en' | 'ar';

interface Translations {
  [key: string]: {
    en: string;
    ar: string;
  };
}

const translations: Translations = {
  'nav.siteNameAr': { en: 'Tri Data Fusion', ar: 'الانصهار الثلاثي للبيانات' },
  'nav.home': { en: 'Home', ar: 'الرئيسية' },
  'nav.engineering': { en: 'Engineering', ar: 'هندسة البيانات' },
  'nav.analytics': { en: 'Analytics', ar: 'تحليل البيانات' },
  'nav.science': { en: 'Science', ar: 'علوم البيانات' },
  'nav.search': { en: 'Search', ar: 'البحث' },
  
  // Common
  'common.loading': { en: 'Loading...', ar: 'جاري التحميل...' },
  'common.error': { en: 'Error', ar: 'خطأ' },
  'common.success': { en: 'Success', ar: 'نجح' },
  'common.search': { en: 'Search', ar: 'بحث' },
  'common.upload': { en: 'Upload', ar: 'رفع' },
  'common.previous': { en: 'Previous', ar: 'السابق' },
  'common.next': { en: 'Next', ar: 'التالي' },
  'common.process': { en: 'Process', ar: 'معالجة' },
  'common.processing': { en: 'Processing...', ar: 'جاري المعالجة...' },
  'common.signInRequired': { en: 'Please sign in to upload files', ar: 'يرجى تسجيل الدخول لرفع الملفات' },
  'common.myDatasets': { en: 'My Datasets', ar: 'مجموعات البيانات' },
  'common.signOut': { en: 'Sign Out', ar: 'تسجيل الخروج' },
  'common.signIn': { en: 'Sign In', ar: 'تسجيل الدخول' },
  
  // Auth
  'auth.welcome': { en: 'Welcome to DataPulse', ar: 'مرحباً بك في DataPulse' },
  'auth.subtitle': { en: 'Sign in to start your data journey', ar: 'سجل الدخول لبدء رحلة البيانات' },
  'auth.signIn': { en: 'Sign In', ar: 'تسجيل الدخول' },
  'auth.signUp': { en: 'Sign Up', ar: 'إنشاء حساب' },
  'auth.email': { en: 'Email', ar: 'البريد الإلكتروني' },
  'auth.password': { en: 'Password', ar: 'كلمة المرور' },
  'auth.name': { en: 'Name', ar: 'الاسم' },
  'auth.emailPlaceholder': { en: 'your@email.com', ar: 'your@email.com' },
  'auth.passwordPlaceholder': { en: 'Enter your password', ar: 'أدخل كلمة المرور' },
  'auth.namePlaceholder': { en: 'Enter your name', ar: 'أدخل اسمك' },
  'auth.signInSuccess': { en: 'Signed in successfully!', ar: 'تم تسجيل الدخول بنجاح!' },
  'auth.signUpSuccess': { en: 'Account created successfully!', ar: 'تم إنشاء الحساب بنجاح!' },
  'auth.signInError': { en: 'Failed to sign in', ar: 'فشل تسجيل الدخول' },
  'auth.signUpError': { en: 'Failed to create account', ar: 'فشل إنشاء الحساب' },
  
  // Home Page
  'home.title': { en: 'Transform Data into Intelligence', ar: 'حوّل البيانات إلى ذكاء' },
  'home.subtitle': { en: 'Unified platform for Data Engineering, Analytics & AI-powered Science', ar: 'منصة موحدة لهندسة البيانات، التحليل والعلوم المدعومة بالذكاء الاصطناعي' },
  'home.getStarted': { en: 'Get Started', ar: 'ابدأ الآن' },
  'home.learnMore': { en: 'Learn More', ar: 'اعرف المزيد' },
  
  // Engineering
  'eng.title': { en: 'Data Engineering Hub', ar: 'مركز هندسة البيانات' },
  'eng.subtitle': { en: 'Transform raw data into structured, clean datasets ready for analysis', ar: 'حوّل البيانات الخام إلى مجموعات بيانات منظمة ونظيفة جاهزة للتحليل' },
  'eng.upload': { en: 'Upload Your Dataset', ar: 'ارفع مجموعة البيانات' },
  'eng.uploadDesc': { en: 'Supports CSV, Excel, SQL, JSON, and more', ar: 'يدعم CSV، Excel، SQL، JSON وأكثر' },
  'eng.chooseFiles': { en: 'Choose Files', ar: 'اختر الملفات' },
  'eng.validation': { en: 'Data Validation', ar: 'التحقق من البيانات' },
  'eng.validationDesc': { en: 'Automatic error detection and validation rules', ar: 'كشف الأخطاء التلقائي وقواعد التحقق' },
  'eng.cleaning': { en: 'Auto Cleaning', ar: 'التنظيف التلقائي' },
  'eng.cleaningDesc': { en: 'Remove duplicates, handle missing values, normalize data', ar: 'إزالة التكرارات، معالجة القيم المفقودة، تطبيع البيانات' },
  'eng.filtering': { en: 'Data Filtering', ar: 'تصفية البيانات' },
  'eng.filteringDesc': { en: 'Advanced filtering and transformation tools', ar: 'أدوات التصفية والتحويل المتقدمة' },
  'eng.schema': { en: 'Schema Design', ar: 'تصميم المخطط' },
  'eng.schemaDesc': { en: 'Optimize structure and relationships automatically', ar: 'تحسين البنية والعلاقات تلقائياً' },
  'eng.pipeline': { en: 'Engineering Pipeline', ar: 'خط أنابيب الهندسة' },
  'eng.ingest': { en: 'Ingest', ar: 'الإدخال' },
  'eng.ingestDesc': { en: 'Upload and parse data', ar: 'رفع وتحليل البيانات' },
  'eng.transform': { en: 'Transform', ar: 'التحويل' },
  'eng.transformDesc': { en: 'Clean and structure', ar: 'التنظيف والهيكلة' },
  'eng.validate': { en: 'Validate', ar: 'التحقق' },
  'eng.validateDesc': { en: 'Ensure accuracy', ar: 'ضمان الدقة' },
  
  // Analytics
  'analytics.title': { en: 'Data Analytics Studio', ar: 'استوديو تحليل البيانات' },
  'analytics.subtitle': { en: 'Generate interactive dashboards and insights from your data', ar: 'إنشاء لوحات تحكم تفاعلية ورؤى من بياناتك' },
  'analytics.visualize': { en: 'Visualize Data', ar: 'تصور البيانات' },
  'analytics.visualizeDesc': { en: 'Create stunning charts and graphs automatically', ar: 'إنشاء رسوم بيانية ورسوم بيانية مذهلة تلقائياً' },
  'analytics.realtime': { en: 'Real-time Updates', ar: 'تحديثات فورية' },
  'analytics.realtimeDesc': { en: 'Live dashboards that update as data changes', ar: 'لوحات تحكم حية تتحدث مع تغير البيانات' },
  'analytics.interactive': { en: 'Interactive Reports', ar: 'تقارير تفاعلية' },
  'analytics.interactiveDesc': { en: 'Drill down and explore your data deeply', ar: 'تعمق واستكشف بياناتك بعمق' },
  'analytics.export': { en: 'Export & Share', ar: 'تصدير ومشاركة' },
  'analytics.exportDesc': { en: 'Share insights with stakeholders easily', ar: 'شارك الرؤى مع أصحاب المصلحة بسهولة' },
  'analytics.process': { en: 'Analytics Process', ar: 'عملية التحليل' },
  'analytics.explore': { en: 'Explore', ar: 'استكشف' },
  'analytics.exploreDesc': { en: 'Understand your data', ar: 'افهم بياناتك' },
  'analytics.analyze': { en: 'Analyze', ar: 'حلل' },
  'analytics.analyzeDesc': { en: 'Find patterns', ar: 'ابحث عن الأنماط' },
  'analytics.report': { en: 'Report', ar: 'أبلغ' },
  'analytics.reportDesc': { en: 'Share findings', ar: 'شارك النتائج' },
  
  // Science
  'science.title': { en: 'Data Science Lab', ar: 'مختبر علوم البيانات' },
  'science.subtitle': { en: 'Build AI models and generate predictions with machine learning', ar: 'بناء نماذج الذكاء الاصطناعي وإنشاء التوقعات بالتعلم الآلي' },
  'science.ml': { en: 'ML Model Builder', ar: 'بناء نماذج التعلم الآلي' },
  'science.mlDesc': { en: 'Automated machine learning model generation', ar: 'إنشاء نماذج التعلم الآلي التلقائي' },
  'science.predictions': { en: 'Predictions', ar: 'التوقعات' },
  'science.predictionsDesc': { en: 'Accurate forecasting and trend analysis', ar: 'التوقعات الدقيقة وتحليل الاتجاهات' },
  'science.features': { en: 'Feature Engineering', ar: 'هندسة الميزات' },
  'science.featuresDesc': { en: 'Smart feature selection and optimization', ar: 'اختيار الميزات الذكية والتحسين' },
  'science.deployment': { en: 'Model Deployment', ar: 'نشر النموذج' },
  'science.deploymentDesc': { en: 'Deploy models to production instantly', ar: 'نشر النماذج للإنتاج على الفور' },
  'science.workflow': { en: 'ML Workflow', ar: 'سير عمل التعلم الآلي' },
  'science.train': { en: 'Train', ar: 'تدريب' },
  'science.trainDesc': { en: 'Build AI models', ar: 'بناء نماذج الذكاء الاصطناعي' },
  'science.evaluate': { en: 'Evaluate', ar: 'تقييم' },
  'science.evaluateDesc': { en: 'Test accuracy', ar: 'اختبار الدقة' },
  'science.predict': { en: 'Predict', ar: 'توقع' },
  'science.predictDesc': { en: 'Generate insights', ar: 'إنشاء رؤى' },
  
  // Engineering - Additional
  'eng.goToAnalytics': { en: 'Go to Analytics', ar: 'الانتقال إلى التحليلات' },
  
  // Search
  'search.title': { en: 'Dataset Discovery', ar: 'اكتشاف مجموعات البيانات' },
  'search.subtitle': { en: 'Search and download datasets from global repositories', ar: 'ابحث وحمّل مجموعات البيانات من المستودعات العالمية' },
  'search.placeholder': { en: 'Search datasets: medical, financial, sports, weather...', ar: 'ابحث عن مجموعات البيانات: طبية، مالية، رياضية، طقس...' },
  'search.button': { en: 'Search', ar: 'بحث' },
  'search.kaggle': { en: 'Kaggle', ar: 'كاجل' },
  'search.kaggleDesc': { en: '1M+ datasets from data science competitions', ar: 'أكثر من مليون مجموعة بيانات من مسابقات علوم البيانات' },
  'search.datagov': { en: 'Data.gov', ar: 'Data.gov' },
  'search.datagovDesc': { en: 'Government open data across all sectors', ar: 'بيانات حكومية مفتوحة عبر جميع القطاعات' },
  'search.google': { en: 'Google Dataset', ar: 'Google Dataset' },
  'search.googleDesc': { en: 'Search engine for scientific datasets', ar: 'محرك بحث لمجموعات البيانات العلمية' },
  'search.uci': { en: 'UCI ML', ar: 'UCI ML' },
  'search.uciDesc': { en: 'Machine learning repository datasets', ar: 'مجموعات بيانات مستودع التعلم الآلي' },
  'search.categories': { en: 'Popular Categories', ar: 'الفئات الشائعة' },
  'search.tips': { en: 'Search Tips', ar: 'نصائح البحث' },
  'search.tip1': { en: 'Use specific keywords for better results (e.g., "heart disease prediction")', ar: 'استخدم كلمات مفتاحية محددة للحصول على نتائج أفضل (مثل "توقع أمراض القلب")' },
  'search.tip2': { en: 'Filter by data format, size, or update frequency', ar: 'صفّ حسب تنسيق البيانات أو الحجم أو تكرار التحديث' },
  'search.tip3': { en: 'Preview datasets before downloading', ar: 'معاينة مجموعات البيانات قبل التنزيل' },
  'search.tip4': { en: 'Connect directly to APIs for real-time data', ar: 'اتصل مباشرة بواجهات برمجة التطبيقات للحصول على بيانات في الوقت الفعلي' },
  
  // Categories
  'cat.medical': { en: 'Medical', ar: 'طبي' },
  'cat.financial': { en: 'Financial', ar: 'مالي' },
  'cat.sports': { en: 'Sports', ar: 'رياضة' },
  'cat.weather': { en: 'Weather', ar: 'طقس' },
  'cat.social': { en: 'Social Media', ar: 'وسائل التواصل الاجتماعي' },
  'cat.ecommerce': { en: 'E-commerce', ar: 'تجارة إلكترونية' },
  'cat.transport': { en: 'Transportation', ar: 'نقل' },
  'cat.energy': { en: 'Energy', ar: 'طاقة' },
  'cat.education': { en: 'Education', ar: 'تعليم' },
  'cat.healthcare': { en: 'Healthcare', ar: 'رعاية صحية' },
  'cat.realestate': { en: 'Real Estate', ar: 'عقارات' },
  'cat.agriculture': { en: 'Agriculture', ar: 'زراعة' },
  
  // Engineering - Additional
  'eng.fileSizeError': { en: 'File size must be less than 100MB', ar: 'يجب أن يكون حجم الملف أقل من 100 ميجابايت' },
  'eng.fileInfo': { en: 'Maximum file size: 100MB. Supported formats: CSV, Excel, JSON, SQL, TXT', ar: 'الحد الأقصى لحجم الملف: 100 ميجابايت. التنسيقات المدعومة: CSV، Excel، JSON، SQL، TXT' },
  'eng.totalRows': { en: 'Total Rows', ar: 'إجمالي الصفوف' },
  'eng.validRows': { en: 'Valid Rows', ar: 'الصفوف الصالحة' },
  'eng.errors': { en: 'Errors', ar: 'أخطاء' },
  'eng.warnings': { en: 'Warnings', ar: 'تحذيرات' },
  'eng.errorTypes': { en: 'Error Types', ar: 'أنواع الأخطاء' },
  'eng.missingValues': { en: 'Missing Values', ar: 'قيم مفقودة' },
  'eng.invalidFormat': { en: 'Invalid Format', ar: 'تنسيق غير صالح' },
  'eng.duplicatesRemoved': { en: 'Duplicates Removed', ar: 'التكرارات المحذوفة' },
  'eng.missingValuesHandled': { en: 'Missing Values Handled', ar: 'القيم المفقودة المعالجة' },
  'eng.outliersCorrected': { en: 'Outliers Corrected', ar: 'القيم الشاذة المصححة' },
  'eng.normalizedColumns': { en: 'Normalized Columns', ar: 'الأعمدة الموحدة' },
  'eng.columnsRemoved': { en: 'Columns Removed', ar: 'الأعمدة المحذوفة' },
  'eng.rowsFiltered': { en: 'Rows Filtered', ar: 'الصفوف المصفاة' },
  'eng.transformations': { en: 'Transformations Applied', ar: 'التحويلات المطبقة' },
  'eng.finalRowCount': { en: 'Final Row Count', ar: 'عدد الصفوف النهائي' },
  'eng.tablesCreated': { en: 'Tables Created', ar: 'الجداول المنشأة' },
  'eng.columnsCount': { en: 'Columns', ar: 'الأعمدة' },
  'eng.indexesCreated': { en: 'Indexes Created', ar: 'الفهارس المنشأة' },
  'eng.relationships': { en: 'Relationships', ar: 'العلاقات' },
  'eng.validationComplete': { en: 'Validation completed successfully', ar: 'تم التحقق بنجاح' },
  'eng.validationError': { en: 'Validation failed', ar: 'فشل التحقق' },
  'eng.cleaningComplete': { en: 'Cleaning completed successfully', ar: 'تم التنظيف بنجاح' },
  'eng.cleaningError': { en: 'Cleaning failed', ar: 'فشل التنظيف' },
  'eng.filteringComplete': { en: 'Filtering completed successfully', ar: 'تم التصفية بنجاح' },
  'eng.filteringError': { en: 'Filtering failed', ar: 'فشلت التصفية' },
  'eng.primaryKey': { en: 'Primary Key', ar: 'مفتاح أساسي' },
  'eng.foreignKey': { en: 'Foreign Key', ar: 'مفتاح أجنبي' },
  'eng.measure': { en: 'Measure', ar: 'مقياس' },
  'eng.column': { en: 'Column', ar: 'العمود' },
  'eng.type': { en: 'Type', ar: 'النوع' },
  'eng.link': { en: 'Link', ar: 'الربط' },
  'eng.status': { en: 'Status', ar: 'الحالة' },
  'eng.readyForProd': { en: 'Ready for Production', ar: 'جاهز للإنتاج' },
  'eng.details': { en: 'Details', ar: 'التفاصيل' },

  // Analytics Dashboard
  'ana.proDashboard': { en: 'Professional Analytics Dashboard', ar: 'لوحة التحليل الاحترافي' },
  'ana.totalValues': { en: 'Total Values', ar: 'إجمالي القيم' },
  'ana.numColumns': { en: 'Columns Count', ar: 'عدد الأعمدة' },
  'ana.numNumeric': { en: 'Numeric Fields', ar: 'أعمدة رقمية' },
  'ana.numText': { en: 'Text Fields', ar: 'أعمدة نصية' },
  'ana.descStats': { en: 'Descriptive Statistics', ar: 'الإحصائيات الوصفية' },
  'ana.mean': { en: 'Mean', ar: 'المتوسط' },
  'ana.median': { en: 'Median', ar: 'الوسيط' },
  'ana.stdDev': { en: 'Std Deviation', ar: 'الانحراف المعياري' },
  'ana.min': { en: 'Min', ar: 'الأدنى' },
  'ana.max': { en: 'Max', ar: 'الأقصى' },
  'ana.distribution': { en: 'Distribution of', ar: 'توزيع' },
  'ana.trendOf': { en: 'Trend of', ar: 'اتجاه' },
  'ana.compareVars': { en: 'Variable Comparison', ar: 'مقارنة المتغيرات' },
  'ana.pivotTable': { en: 'Pivot Table', ar: 'الجدول المحوري' },
  'ana.rowTotal': { en: 'Row Total', ar: 'إجمالي الصف' },
  'ana.grandTotal': { en: 'Grand Total', ar: 'الإجمالي العام' },
  'ana.processedPreview': { en: 'Processed Data Preview', ar: 'معاينة البيانات المعالجة' },

  // Science Dashboard
  'sci.aiLab': { en: 'AI Science Lab', ar: 'مختبر علوم الذكاء الاصطناعي' },
  'sci.newModel': { en: 'New Model', ar: 'نموذج جديد' },
  'sci.deploy': { en: 'Deploy Model', ar: 'نشر النموذج' },
  'sci.deployed': { en: 'Deployed', ar: 'تم النشر' },
  'sci.trainingAI': { en: 'AI Models training in progress...', ar: 'جاري تدريب النماذج وتحليل البيانات...' },
  'sci.dataUnder': { en: 'Data Understanding', ar: 'فهم البيانات' },
  'sci.rows': { en: 'Rows', ar: 'الصفوف' },
  'sci.cols': { en: 'Columns', ar: 'الأعمدة' },
  'sci.numeric': { en: 'Numeric', ar: 'رقمية' },
  'sci.missing': { en: 'Missing', ar: 'مفقودة' },
  'sci.quality': { en: 'Quality', ar: 'جودة' },
  'sci.execSummary': { en: 'Executive Summary', ar: 'ملخص تنفيذي' },
  'sci.stratInsights': { en: 'Strategic Insights', ar: 'رؤى استراتيجية' },
  'sci.decisionEngine': { en: 'AI Decision Engine', ar: 'نظام اتخاذ القرار الذكي' },
  'sci.bestModel': { en: 'Best Model', ar: 'أفضل نموذج' },
  'sci.maxAcc': { en: 'Max Accuracy', ar: 'أعلى دقة' },
  'sci.avgAcc': { en: 'Avg Accuracy', ar: 'متوسط الدقة' },
  'sci.modelComp': { en: 'Model Comparison', ar: 'مقارنة النماذج' },
  'sci.perfEval': { en: 'Performance Evaluation', ar: 'تقييم الأداء' },
  'sci.featImp': { en: 'Feature Importance', ar: 'أهمية المتغيرات' },
  'sci.predVsActual': { en: 'Predictions vs Actual', ar: 'التنبؤات مقابل القيم الفعلية' },
  'sci.modelRes': { en: 'Detailed Model Results', ar: 'نتائج النماذج التفصيلية' },
  'sci.precision': { en: 'Precision', ar: 'الإحكام' },
  'sci.recall': { en: 'Recall', ar: 'الاستدعاء' },
  'sci.trainTime': { en: 'Train Time', ar: 'وقت التدريب' },

  'eng.schemaComplete': { en: 'Schema design completed successfully', ar: 'تم تصميم المخطط بنجاح' },
  'eng.schemaError': { en: 'Schema design failed', ar: 'فشل تصميم المخطط' },
  
  // Index Page
  'index.tagline': { en: 'AI-Powered Data Platform', ar: 'منصة البيانات المدعومة بالذكاء الاصطناعي' },
  'index.title1': { en: 'TriData', ar: 'تراي داتا' },
  'index.title2': { en: 'Fusion', ar: 'فيوجن' },
  'index.subtitle': { en: 'Unify Engineering, Analytics, and AI in one intelligent platform. Transform raw data into predictive intelligence.', ar: 'وحد الهندسة والتحليل والذكاء الاصطناعي في منصة ذكية واحدة. حوّل البيانات الخام إلى ذكاء تنبؤي.' },
  'index.getStarted': { en: 'Get Started', ar: 'ابدأ الآن' },
  'index.exploreDatasets': { en: 'Explore Datasets', ar: 'استكشف مجموعات البيانات' },
  'index.dataEngTitle': { en: 'Data Engineering', ar: 'هندسة البيانات' },
  'index.dataEngDesc': { en: 'Automated data cleaning, validation, and structuring. Transform chaotic data into pristine datasets ready for analysis.', ar: 'تنظيف وتحقق وهيكلة البيانات الآلية. حوّل البيانات الفوضوية إلى مجموعات بيانات نظيفة جاهزة للتحليل.' },
  'index.exploreTools': { en: 'Explore Tools', ar: 'استكشف الأدوات' },
  'index.dataAnalyticsTitle': { en: 'Data Analytics', ar: 'تحليل البيانات' },
  'index.dataAnalyticsDesc': { en: 'Real-time interactive dashboards and visualizations. Turn complex data into clear, actionable insights instantly.', ar: 'لوحات تحكم تفاعلية في الوقت الفعلي والتصورات. حوّل البيانات المعقدة إلى رؤى واضحة وقابلة للتنفيذ على الفور.' },
  'index.viewDashboards': { en: 'View Dashboards', ar: 'عرض لوحات التحكم' },
  'index.aiScienceTitle': { en: 'AI & Data Science', ar: 'الذكاء الاصطناعي وعلوم البيانات' },
  'index.aiScienceDesc': { en: 'Automated machine learning and predictive modeling. Build, train, and deploy AI models without coding.', ar: 'التعلم الآلي الآلي والنمذجة التنبؤية. ابني ودرّب وانشر نماذج الذكاء الاصطناعي بدون برمجة.' },
  'index.buildModels': { en: 'Build Models', ar: 'بناء النماذج' },
  'index.accuracy': { en: 'Accuracy', ar: 'دقة' },
  'index.realTime': { en: 'Real-Time', ar: 'الوقت الفعلي' },
  'index.processing': { en: 'Processing', ar: 'معالجة' },
  'index.aiPowered': { en: 'AI-Powered', ar: 'مدعوم بالذكاء الاصطناعي' },
  'index.automation': { en: 'Automation', ar: 'أتمتة' },
  'index.global': { en: 'Global', ar: 'عالمي' },
  'index.dataAccess': { en: 'Data Access', ar: 'الوصول إلى البيانات' },
  
  // Analytics Page
  'analytics.studioTitle': { en: 'Analytics Studio', ar: 'استوديو التحليلات' },
  'analytics.studioSubtitle': { en: 'Transform data into actionable insights with interactive visualizations', ar: 'حوّل البيانات إلى رؤى قابلة للتنفيذ مع التصورات التفاعلية' },
  'analytics.realtimeDashboard': { en: 'Real-Time Dashboard', ar: 'لوحة التحكم في الوقت الفعلي' },
  'analytics.dashboardDesc': { en: 'Interactive charts update automatically as your data evolves. Drill down into specifics with intelligent filtering.', ar: 'الرسوم البيانية التفاعلية تتحدث تلقائيًا مع تطور بياناتك. تعمق في التفاصيل مع التصفية الذكية.' },
  'analytics.launchDashboard': { en: 'Launch Dashboard', ar: 'تشغيل لوحة التحكم' },
  'analytics.barCharts': { en: 'Bar & Column Charts', ar: 'الرسوم البيانية الشريطية والعمودية' },
  'analytics.barChartsDesc': { en: 'Compare categories and track changes over time', ar: 'قارن الفئات وتتبع التغييرات مع مرور الوقت' },
  'analytics.lineCharts': { en: 'Line & Area Charts', ar: 'الرسوم البيانية الخطية والمساحية' },
  'analytics.lineChartsDesc': { en: 'Visualize trends and patterns in time-series data', ar: 'تصور الاتجاهات والأنماط في بيانات السلاسل الزمنية' },
  'analytics.pieCharts': { en: 'Pie & Donut Charts', ar: 'الرسوم البيانية الدائرية والحلقية' },
  'analytics.pieChartsDesc': { en: 'Show proportions and part-to-whole relationships', ar: 'إظهار النسب والعلاقات بين الجزء والكل' },
  'analytics.predictive': { en: 'Predictive Analytics', ar: 'التحليلات التنبؤية' },
  'analytics.predictiveDesc': { en: 'Forecast trends and identify patterns before they emerge', ar: 'توقع الاتجاهات وتحديد الأنماط قبل أن تظهر' },
  'analytics.liveData': { en: 'Live Data Streams', ar: 'تدفقات البيانات المباشرة' },
  'analytics.liveDataDesc': { en: 'Connect to real-time data sources for instant insights', ar: 'اتصل بمصادر البيانات في الوقت الفعلي للحصول على رؤى فورية' },
  'analytics.toolsTitle': { en: 'Available Analytics Tools', ar: 'أدوات التحليل المتاحة' },
  'analytics.correlation': { en: 'Correlation', ar: 'الارتباط' },
  'analytics.segmentation': { en: 'Segmentation', ar: 'التقسيم' },
  'analytics.statisticalTests': { en: 'Statistical Tests', ar: 'الاختبارات الإحصائية' },
  'analytics.pivotTables': { en: 'Pivot Tables', ar: 'جداول محورية' },
  'analytics.dashboardTitle': { en: 'Analytics Dashboard', ar: 'لوحة التحليلات' },
  'analytics.totalRows': { en: 'Total Rows', ar: 'إجمالي الصفوف' },
  'analytics.cleaned': { en: 'Cleaned', ar: 'تم التنظيف' },
  'analytics.filtered': { en: 'Filtered', ar: 'تمت التصفية' },
  'analytics.finalRows': { en: 'Final Rows', ar: 'الصفوف النهائية' },
  'analytics.validation': { en: 'Validation', ar: 'التحقق' },
  'analytics.valid': { en: 'Valid', ar: 'صالح' },
  'analytics.errors': { en: 'Errors', ar: 'أخطاء' },
  'analytics.dataQuality': { en: 'Data Quality', ar: 'جودة البيانات' },
  'analytics.cleaningEfficiency': { en: 'Cleaning Efficiency', ar: 'كفاءة التنظيف' },
  'analytics.duplicatesRemoved': { en: 'duplicates removed', ar: 'تكرارات محذوفة' },
  'analytics.readyForML': { en: 'Ready for Machine Learning', ar: 'جاهز للتعلم الآلي' },
  'analytics.readyForMLDesc': { en: 'Your data is processed and ready for ML models', ar: 'بياناتك معالجة وجاهزة لنماذج التعلم الآلي' },
  'analytics.goToScience': { en: 'Go to Data Science', ar: 'الانتقال إلى علم البيانات' },
  'analytics.reportDownloaded': { en: 'Report downloaded successfully', ar: 'تم تنزيل التقرير بنجاح' },
  
  // Science Page
  'science.labTitle': { en: 'AI Science Lab', ar: 'مختبر علوم الذكاء الاصطناعي' },
  'science.labSubtitle': { en: 'Build, train, and deploy machine learning models with cutting-edge AI', ar: 'ابني ودرّب وانشر نماذج التعلم الآلي مع أحدث تقنيات الذكاء الاصطناعي' },
  'science.aiBuilder': { en: 'AI Model Builder', ar: 'باني نماذج الذكاء الاصطناعي' },
  'science.aiBuilderDesc': { en: 'Automatically select and train the best machine learning model for your data. No coding required - powered by advanced AutoML.', ar: 'اختر ودرّب أفضل نموذج تعلم آلي لبياناتك تلقائيًا. لا يتطلب برمجة - مدعوم بـ AutoML المتقدم.' },
  'science.autoFeature': { en: 'Automatic feature engineering', ar: 'هندسة الميزات التلقائية' },
  'science.modelOptimization': { en: 'Model optimization & tuning', ar: 'تحسين وضبط النموذج' },
  'science.realtimePredictions': { en: 'Real-time predictions', ar: 'توقعات في الوقت الفعلي' },
  'science.startBuilding': { en: 'Start Building', ar: 'ابدأ البناء' },
  'science.classification': { en: 'Classification', ar: 'التصنيف' },
  'science.classificationDesc': { en: 'Categorize data into predefined classes with high accuracy', ar: 'صنّف البيانات إلى فئات محددة مسبقًا بدقة عالية' },
  'science.regression': { en: 'Regression', ar: 'الانحدار' },
  'science.regressionDesc': { en: 'Predict continuous values and forecast future trends', ar: 'توقع القيم المستمرة وتوقع الاتجاهات المستقبلية' },
  'science.clustering': { en: 'Clustering', ar: 'التجميع' },
  'science.clusteringDesc': { en: 'Discover hidden patterns and group similar data points', ar: 'اكتشف الأنماط المخفية وجمع نقاط البيانات المتشابهة' },
  'science.pipelineTitle': { en: 'ML Pipeline', ar: 'خط أنابيب التعلم الآلي' },
  'science.featureSelection': { en: 'Feature Selection', ar: 'اختيار الميزات' },
  'science.featureSelectionDesc': { en: 'Choose relevant variables', ar: 'اختر المتغيرات ذات الصلة' },
  'science.modelTraining': { en: 'Model Training', ar: 'تدريب النموذج' },
  'science.modelTrainingDesc': { en: 'Train on your data', ar: 'تدريب على بياناتك' },
  'science.validationTitle': { en: 'Validation', ar: 'التحقق' },
  'science.validationStepDesc': { en: 'Test accuracy', ar: 'اختبار الدقة' },
  'science.deploymentTitle': { en: 'Deployment', ar: 'النشر' },
  'science.deploymentStepDesc': { en: 'Make predictions', ar: 'إجراء التوقعات' },
  'science.modelsTitle': { en: 'Supported ML Models', ar: 'نماذج التعلم الآلي المدعومة' },
  'science.neuralNetworks': { en: 'Neural Networks', ar: 'الشبكات العصبية' },
  'science.randomForest': { en: 'Random Forest', ar: 'الغابة العشوائية' },
  'science.xgboost': { en: 'XGBoost', ar: 'XGBoost' },
  'science.svm': { en: 'SVM', ar: 'SVM' },
  'science.mlPipeline': { en: 'Machine Learning Pipeline', ar: 'خط أنابيب التعلم الآلي' },
  'science.mlPipelineDesc': { en: 'Build and train ML models on your data', ar: 'بناء وتدريب نماذج التعلم الآلي على بياناتك' },
  'science.runAllModels': { en: 'Run All Models', ar: 'تشغيل جميع النماذج' },
  'science.overallProgress': { en: 'Overall Progress', ar: 'التقدم الإجمالي' },
  'science.accuracy': { en: 'Accuracy', ar: 'الدقة' },
  'science.trainingTime': { en: 'Training Time', ar: 'وقت التدريب' },
  'science.f1Score': { en: 'F1 Score', ar: 'نقاط F1' },
  'science.runModel': { en: 'Run Model', ar: 'تشغيل النموذج' },
  'science.completed': { en: 'Completed', ar: 'مكتمل' },
};

interface LanguageContextType {
  language: Language;
  toggleLanguage: () => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguage] = useState<Language>('en');

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === 'en' ? 'ar' : 'en'));
    document.documentElement.dir = language === 'en' ? 'rtl' : 'ltr';
    document.documentElement.lang = language === 'en' ? 'ar' : 'en';
  };

  const t = (key: string): string => {
    return translations[key]?.[language] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
