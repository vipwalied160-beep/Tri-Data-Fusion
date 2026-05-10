import { Navbar } from "@/components/Navbar";
import { Database, BarChart3, Brain, ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { ThreeDBackground } from "@/components/ThreeDBackground";
import heroBanner from "@/assets/hero-banner.jpg";
import engineeringIcon from "@/assets/engineering-icon.jpg";
import analyticsIcon from "@/assets/analytics-icon.jpg";
import scienceIcon from "@/assets/science-icon.jpg";

const Index = () => {
  const { t } = useLanguage();
  
  return (
    <div className="min-h-screen bg-background relative">
      <ThreeDBackground />
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative pt-24 pb-16 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src={heroBanner} 
            alt="Tri Data Fusion Platform" 
            className="w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-background/80 to-background"></div>
        </div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center space-y-8 animate-slide-in">
            <div className="inline-block">
              <div className="px-4 py-2 bg-card/80 backdrop-blur-sm rounded-full border border-primary/50 shadow-glow-blue">
                <span className="text-sm font-semibold text-primary flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  {t('index.tagline')}
                </span>
              </div>
            </div>
            
            <h1 className="text-6xl md:text-7xl font-bold">
              <span className="bg-gradient-cyber bg-clip-text text-transparent">
                {t('index.title1')}
              </span>
              <span className="bg-gradient-plasma bg-clip-text text-transparent">
                {t('index.title2')}
              </span>
            </h1>
            
            <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto">
              {t('index.subtitle')}
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link to="/engineering">
                <Button variant="hero" size="lg" className="gap-2 text-lg px-8">
                  {t('index.getStarted')}
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
              <Link to="/search">
                <Button variant="neon" size="lg" className="text-lg px-8">
                  {t('index.exploreDatasets')}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Data Engineering */}
            <Link to="/engineering" className="group">
              <Card className="h-full p-8 bg-card/50 backdrop-blur-sm border-primary/30 hover:border-primary hover:shadow-glow-blue transition-all duration-300">
                <div className="space-y-6">
                  <div className="relative w-full h-48 rounded-lg overflow-hidden">
                    <img 
                      src={engineeringIcon} 
                      alt="Data Engineering" 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent"></div>
                    <div className="absolute bottom-4 left-4">
                      <Database className="w-12 h-12 text-primary drop-shadow-lg" />
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <h3 className="text-2xl font-bold text-primary">{t('index.dataEngTitle')}</h3>
                    <p className="text-muted-foreground">
                      {t('index.dataEngDesc')}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-2 text-primary font-semibold group-hover:gap-4 transition-all">
                    {t('index.exploreTools')}
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </Card>
            </Link>

            {/* Data Analytics */}
            <Link to="/analytics" className="group">
              <Card className="h-full p-8 bg-card/50 backdrop-blur-sm border-secondary/30 hover:border-secondary hover:shadow-glow-green transition-all duration-300">
                <div className="space-y-6">
                  <div className="relative w-full h-48 rounded-lg overflow-hidden">
                    <img 
                      src={analyticsIcon} 
                      alt="Data Analytics" 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent"></div>
                    <div className="absolute bottom-4 left-4">
                      <BarChart3 className="w-12 h-12 text-secondary drop-shadow-lg" />
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <h3 className="text-2xl font-bold text-secondary">{t('index.dataAnalyticsTitle')}</h3>
                    <p className="text-muted-foreground">
                      {t('index.dataAnalyticsDesc')}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-2 text-secondary font-semibold group-hover:gap-4 transition-all">
                    {t('index.viewDashboards')}
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </Card>
            </Link>

            {/* Data Science */}
            <Link to="/science" className="group">
              <Card className="h-full p-8 bg-card/50 backdrop-blur-sm border-accent/30 hover:border-accent hover:shadow-glow-orange transition-all duration-300">
                <div className="space-y-6">
                  <div className="relative w-full h-48 rounded-lg overflow-hidden">
                    <img 
                      src={scienceIcon} 
                      alt="AI & Data Science" 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent"></div>
                    <div className="absolute bottom-4 left-4">
                      <Brain className="w-12 h-12 text-accent drop-shadow-lg" />
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <h3 className="text-2xl font-bold text-accent">{t('index.aiScienceTitle')}</h3>
                    <p className="text-muted-foreground">
                      {t('index.aiScienceDesc')}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-2 text-accent font-semibold group-hover:gap-4 transition-all">
                    {t('index.buildModels')}
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </Card>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-card/30 backdrop-blur-sm border-y border-border/50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center space-y-2">
              <div className="text-4xl font-bold bg-gradient-cyber bg-clip-text text-transparent">100%</div>
              <div className="text-muted-foreground">{t('index.accuracy')}</div>
            </div>
            <div className="text-center space-y-2">
              <div className="text-4xl font-bold bg-gradient-neon bg-clip-text text-transparent">{t('index.realTime')}</div>
              <div className="text-muted-foreground">{t('index.processing')}</div>
            </div>
            <div className="text-center space-y-2">
              <div className="text-4xl font-bold bg-gradient-plasma bg-clip-text text-transparent">{t('index.aiPowered')}</div>
              <div className="text-muted-foreground">{t('index.automation')}</div>
            </div>
            <div className="text-center space-y-2">
              <div className="text-4xl font-bold bg-gradient-cyber bg-clip-text text-transparent">{t('index.global')}</div>
              <div className="text-muted-foreground">{t('index.dataAccess')}</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Index;
