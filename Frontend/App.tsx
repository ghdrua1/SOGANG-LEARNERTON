import React, { useState } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import IndustrySection from './components/IndustrySection';
import StatsSection from './components/StatsSection';
import DeveloperSection from './components/DeveloperSection';
import FAQ from './components/FAQ';
import Footer from './components/Footer';
import NewsTicker from './components/NewsTicker';
import { AnalysisPage } from './components/AnalysisPage';

const App: React.FC = () => {
  // --- View State ---
  const [view, setView] = useState<'home' | 'analysis'>('home');

  // Route: Analysis
  if (view === 'analysis') {
    return <AnalysisPage onBack={() => setView('home')} />;
  }

  // Route: Home
  return (
    <div className="min-h-screen bg-white text-zinc-900 selection:bg-emerald-100 selection:text-emerald-900 animate-in fade-in duration-500">
      <Navbar 
        onHomeClick={() => setView('home')}
        onAnalyzeClick={() => {
            setView('analysis');
            window.scrollTo(0, 0);
        }}
      />
      <main>
        <Hero 
            onStart={() => {
                setView('analysis');
                window.scrollTo(0, 0);
            }} 
        />
        
        {/* News Ticker placed between Hero and Stats for better flow */}
        <NewsTicker />

        {/* Why IP-Pilot? (Problem & Solution) */}
        <StatsSection />
        
        {/* Trust Badges (Features) */}
        <IndustrySection />
        
        {/* Demo Visualization */}
        <DeveloperSection />
        
        {/* FAQ */}
        <FAQ />
      </main>
      <Footer />
    </div>
  );
};

export default App;