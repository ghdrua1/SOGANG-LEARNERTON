import React from 'react';
import { Shield, Lock, Eye, Server } from 'lucide-react';

const SecuritySection: React.FC = () => {
  return (
    <section className="py-24 bg-[#111111] text-white">
      <div className="max-w-7xl mx-auto px-6">
        
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
            <div>
                <div className="flex items-center gap-2 mb-8">
                    <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                    <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">Security & Safety</span>
                </div>
                <h2 className="text-4xl font-medium tracking-tight">
                    Enterprise-level security.<br />
                    <span className="text-zinc-500">Keep your data private.</span>
                </h2>
            </div>
            <button className="bg-white text-black px-5 py-2.5 rounded-full text-sm font-medium hover:bg-zinc-200 transition-colors">
                View security page
            </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <SecurityCard 
                icon={<Shield size={24} />} 
                title="Enterprise security" 
                desc="Enterprise-grade compliance and scalability with end-to-end encryption and SOC 2 Type II certification."
            />
            <SecurityCard 
                icon={<Eye size={24} />} 
                title="Model transparency" 
                desc="Access to leading LLMs including GPT, Claude, and Gemini, with region-specific processing options."
            />
            <SecurityCard 
                icon={<Server size={24} />} 
                title="No Training on your Data" 
                desc="Full control and ownership of your data, compliant with local regulations and internal policies."
            />
            <SecurityCard 
                icon={<Lock size={24} />} 
                title="Access control" 
                desc="Granular user roles and permissions across teams and projects for secure collaboration."
            />
        </div>
      </div>
    </section>
  );
};

const SecurityCard: React.FC<{icon: React.ReactNode, title: string, desc: string}> = ({ icon, title, desc }) => (
    <div className="group border-t border-zinc-800 pt-8 hover:border-zinc-600 transition-colors">
        <div className="w-12 h-12 bg-zinc-900 rounded-lg flex items-center justify-center text-zinc-400 group-hover:text-white group-hover:bg-zinc-800 transition-all mb-6 border border-zinc-800">
            {icon}
        </div>
        <h3 className="text-lg font-medium text-white mb-3">{title}</h3>
        <p className="text-sm text-zinc-500 leading-relaxed group-hover:text-zinc-400 transition-colors">
            {desc}
        </p>
    </div>
);

export default SecuritySection;