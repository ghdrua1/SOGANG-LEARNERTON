import React from 'react';

const IntelligenceSection: React.FC = () => {
  return (
    <section className="py-24 bg-[#111111] text-white border-t border-zinc-800">
       <div className="max-w-7xl mx-auto px-6">
            <div className="flex items-center gap-2 mb-8">
                <div className="w-2 h-2 rounded-full bg-zinc-500"></div>
                <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">Progressive stack</span>
            </div>

            <h2 className="text-4xl md:text-5xl font-medium tracking-tight mb-6">
                Unleashed Intelligence<br/>
                <span className="text-zinc-500">Integrate, index, and activate your knowledge.</span>
            </h2>
             <p className="text-zinc-400 text-sm max-w-xl mb-16">
                Combine deep document understanding with seamless integrations. From APIs to AI tools, unlock the full potential of your data in any workflow.
            </p>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Integration Grid Box */}
                <div className="bg-[#161616] border border-zinc-800 rounded-2xl p-8 min-h-[400px] flex flex-col justify-between relative overflow-hidden">
                    <div className="mb-8">
                        <h3 className="text-lg font-medium text-zinc-300">Integrations + API</h3>
                        <p className="text-zinc-500 text-sm">Connect your tech stack</p>
                    </div>

                    {/* Grid of Icons */}
                    <div className="grid grid-cols-3 gap-4 w-3/4 mx-auto relative z-10">
                        <div className="aspect-square bg-[#222] rounded-lg border border-zinc-700 flex items-center justify-center opacity-40 hover:opacity-100 transition-opacity">Zapier</div>
                        <div className="aspect-square"></div>
                        <div className="aspect-square bg-[#222] rounded-full border border-zinc-700 flex items-center justify-center opacity-40 hover:opacity-100 transition-opacity text-xs">SFDC</div>
                        <div className="aspect-square"></div>
                        <div className="aspect-square bg-white text-black font-bold rounded-lg shadow-[0_0_30px_rgba(255,255,255,0.2)] flex items-center justify-center text-xl z-20">V7</div>
                        <div className="aspect-square bg-[#222] rounded-lg border border-zinc-700 flex items-center justify-center opacity-40 hover:opacity-100 transition-opacity text-xs">Jira</div>
                        <div className="aspect-square bg-[#222] rounded-lg border border-zinc-700 flex items-center justify-center opacity-40 hover:opacity-100 transition-opacity text-xs">Drive</div>
                        <div className="aspect-square"></div>
                        <div className="aspect-square bg-[#222] rounded-lg border border-zinc-700 flex items-center justify-center opacity-40 hover:opacity-100 transition-opacity text-xs">Slack</div>
                    </div>
                     <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-zinc-800/20 via-[#161616] to-[#161616] z-0 pointer-events-none"></div>

                    <p className="text-xs text-zinc-600 mt-8 relative z-10">Use native integrations, connect via API or Zapier, and build custom solutions with our developer tools.</p>
                </div>

                {/* Index Knowledge Box */}
                <div className="bg-[#161616] border border-zinc-800 rounded-2xl p-8 min-h-[400px] flex flex-col justify-between">
                     <div className="mb-8">
                        <h3 className="text-lg font-medium text-zinc-300">Index Knowledge</h3>
                        <p className="text-zinc-500 text-sm">Process any document format</p>
                    </div>

                    {/* Network visualization */}
                    <div className="flex-1 flex items-center justify-center">
                        <div className="grid grid-cols-5 gap-6 text-zinc-700">
                             {[...Array(25)].map((_, i) => (
                                <div key={i} className={`w-1 h-1 rounded-full ${i === 12 ? 'bg-white shadow-[0_0_15px_rgba(255,255,255,0.8)] scale-150' : 'bg-zinc-700'} `}></div>
                             ))}
                        </div>
                        <div className="absolute text-center">
                            <span className="text-white text-sm font-medium tracking-wide bg-[#161616] px-2 py-1">Index Knowledge</span>
                        </div>
                    </div>

                    <p className="text-xs text-zinc-600 mt-8">Extract structured data from text, tables, charts, and images regardless of size or complexity.</p>
                </div>
            </div>
       </div>
    </section>
  );
};

export default IntelligenceSection;