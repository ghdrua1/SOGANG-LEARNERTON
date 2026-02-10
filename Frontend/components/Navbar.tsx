import React, { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  onHomeClick: () => void;
  onAnalyzeClick: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ onHomeClick, onAnalyzeClick }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    onHomeClick(); // Ensure we are on the home view
    setIsMobileMenuOpen(false);
    
    // Slight delay to allow view change if needed
    setTimeout(() => {
        const element = document.getElementById(id);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
        }
    }, 100);
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-white/90 backdrop-blur-md border-b border-zinc-100 py-4' : 'bg-white/50 backdrop-blur-sm py-6'}`}>
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        <div className="flex items-center gap-12">
          <a href="#" onClick={(e) => { e.preventDefault(); onHomeClick(); window.scrollTo(0,0); }} className="flex items-center gap-2 group">
            {/* New Cleaner Logo */}
            <span className="text-xl font-bold tracking-tighter text-zinc-900 group-hover:opacity-70 transition-opacity">
              IP-Pilot
            </span>
          </a>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-600">
            <a href="#stats" onClick={(e) => handleNavClick(e, 'stats')} className="hover:text-black transition-colors">도입 효과</a>
            <a href="#features" onClick={(e) => handleNavClick(e, 'features')} className="hover:text-black transition-colors">핵심 기술</a>
            <a href="#demo" onClick={(e) => handleNavClick(e, 'demo')} className="hover:text-black transition-colors">작동 원리</a>
            <a href="#faq" onClick={(e) => handleNavClick(e, 'faq')} className="hover:text-black transition-colors">FAQ</a>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-6 text-sm font-medium">
          <button onClick={onAnalyzeClick} className="bg-black text-white px-5 py-2.5 rounded-full hover:bg-zinc-800 transition-colors shadow-lg hover:shadow-xl">
            분석 시작
          </button>
        </div>

        <button 
          className="md:hidden text-zinc-900"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="absolute top-full left-0 right-0 bg-white border-b border-zinc-100 p-6 md:hidden flex flex-col gap-4 shadow-xl">
            <a href="#stats" onClick={(e) => handleNavClick(e, 'stats')} className="text-lg font-medium text-zinc-900">도입 효과</a>
            <a href="#features" onClick={(e) => handleNavClick(e, 'features')} className="text-lg font-medium text-zinc-900">핵심 기술</a>
            <a href="#demo" onClick={(e) => handleNavClick(e, 'demo')} className="text-lg font-medium text-zinc-900">작동 원리</a>
            <a href="#faq" onClick={(e) => handleNavClick(e, 'faq')} className="text-lg font-medium text-zinc-900">FAQ</a>
            <hr className="border-zinc-100" />
            <button onClick={() => { onAnalyzeClick(); setIsMobileMenuOpen(false); }} className="bg-black text-white px-5 py-3 rounded-full text-center">분석 시작</button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;