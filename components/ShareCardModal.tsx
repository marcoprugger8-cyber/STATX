
import React, { useRef, useState, useEffect } from 'react';
import { DownloadIcon, InstagramIcon, CalendarIcon, TrophyIcon, CrosshairIcon, BarChartIcon, ZapIcon } from './icons';

interface ShareCardModalProps {
    isOpen: boolean;
    onClose: () => void;
    type: 'match' | 'player' | 'fixture';
    data: any;
}

type AspectRatio = 'story' | 'post' | 'square' | 'landscape';

const FORMATS: Record<AspectRatio, { width: number; height: number; label: string; icon: React.ReactNode }> = {
    story: { width: 1080, height: 1920, label: 'Story (9:16)', icon: <div className="w-3 h-5 border border-current rounded-sm" /> },
    post: { width: 1080, height: 1350, label: 'Post (4:5)', icon: <div className="w-4 h-5 border border-current rounded-sm" /> },
    square: { width: 1080, height: 1080, label: 'Square (1:1)', icon: <div className="w-4 h-4 border border-current rounded-sm" /> },
    landscape: { width: 1920, height: 1080, label: 'Landscape (16:9)', icon: <div className="w-5 h-3 border border-current rounded-sm" /> },
};

// Helper to create data URI for the shield icon to ensure html2canvas renders it as an image
const getShieldSvgUrl = (color: string) => {
    const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
</svg>
    `.trim();
    return `data:image/svg+xml;base64,${window.btoa(svg)}`;
};

// Helper for Trophy Icon (Emerald)
const getTrophyIconUrl = (color: string) => {
    const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
  <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
  <path d="M4 22h16" />
  <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
  <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
  <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
</svg>
    `.trim();
    return `data:image/svg+xml;base64,${window.btoa(svg)}`;
};

// Helper for Bar Chart Icon (Blue)
const getBarChartIconUrl = (color: string) => {
    const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <line x1="12" x2="12" y1="20" y2="10" />
  <line x1="18" x2="18" y1="20" y2="4" />
  <line x1="6" x2="6" y1="20" y2="16" />
</svg>
    `.trim();
    return `data:image/svg+xml;base64,${window.btoa(svg)}`;
};

// Helper for Zap Icon (Amber)
const getZapIconUrl = (color: string) => {
    const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
  <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
</svg>
    `.trim();
    return `data:image/svg+xml;base64,${window.btoa(svg)}`;
};

// Helper to create a radial gradient SVG to replace CSS radial-gradients and blur filters
// This fixes the "hard circle" issue in html2canvas downloads for some cases
const getGlowSvgUrl = (color: string) => {
    const svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500">
  <defs>
    <radialGradient id="g" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
      <stop offset="0%" stop-color="${color}" stop-opacity="1"/>
      <stop offset="100%" stop-color="${color}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="500" height="500" fill="url(#g)" />
</svg>
    `.trim();
    return `data:image/svg+xml;base64,${window.btoa(svg)}`;
};

export const ShareCardModal: React.FC<ShareCardModalProps> = ({ isOpen, onClose, type, data }) => {
    const captureRef = useRef<HTMLDivElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const [isGenerating, setIsGenerating] = useState(false);
    
    const [format, setFormat] = useState<AspectRatio>(type === 'player' ? 'post' : 'story');
    const [scale, setScale] = useState(0.4); 

    const isPlayer = type === 'player';

    useEffect(() => {
        if (isOpen) {
            setFormat(type === 'player' ? 'post' : 'story');
        }
    }, [isOpen, type]);

    useEffect(() => {
        if (!isOpen) return;

        const calculateScale = () => {
            if (containerRef.current) {
                const { clientWidth, clientHeight } = containerRef.current;
                
                // Safety margin
                const padding = 40; 
                const availableWidth = clientWidth - padding;
                const availableHeight = clientHeight - padding;

                const targetWidth = FORMATS[format].width;
                const targetHeight = FORMATS[format].height;

                const scaleW = availableWidth / targetWidth;
                const scaleH = availableHeight / targetHeight;

                // Use the smaller scale to ensure containment
                const newScale = Math.min(scaleW, scaleH);
                setScale(newScale);
            }
        };

        // Delay slightly to allow layout to settle
        const timeout = setTimeout(calculateScale, 100);
        
        const observer = new ResizeObserver(calculateScale);
        if (containerRef.current) {
            observer.observe(containerRef.current);
        }
        window.addEventListener('resize', calculateScale);

        return () => {
            clearTimeout(timeout);
            observer.disconnect();
            window.removeEventListener('resize', calculateScale);
        };
    }, [isOpen, format]);

    if (!isOpen) return null;

    const handleDownload = async () => {
        if (captureRef.current && (window as any).html2canvas) {
            setIsGenerating(true);
            try {
                // Force a small delay to ensure DOM is ready and fonts are loaded
                await new Promise(resolve => setTimeout(resolve, 500));

                const canvas = await (window as any).html2canvas(captureRef.current, {
                    backgroundColor: '#020617', // Explicitly set background color
                    scale: 1, // Capture at 1:1 of the hidden container (which is already high res)
                    useCORS: true,
                    allowTaint: true,
                    logging: false,
                    width: FORMATS[format].width,
                    height: FORMATS[format].height,
                    windowWidth: FORMATS[format].width,
                    windowHeight: FORMATS[format].height,
                    x: 0,
                    y: 0,
                    scrollX: 0,
                    scrollY: 0,
                    onclone: (clonedDoc: any) => {
                        const clonedElement = clonedDoc.querySelector('[data-html2canvas-capture]');
                        if (clonedElement) {
                            clonedElement.style.visibility = 'visible';
                            clonedElement.style.display = 'block';
                            // Force absolute positioning to ensure it doesn't get squashed
                            clonedElement.style.position = 'absolute';
                            clonedElement.style.top = '0';
                            clonedElement.style.left = '0';
                        }
                    }
                });
                
                const image = canvas.toDataURL("image/png", 1.0);
                const link = document.createElement("a");
                link.href = image;
                const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
                link.download = `tdsv-${type}-${format}-${timestamp}.png`;
                link.click();
            } catch (error) {
                console.error("Error generating image:", error);
            } finally {
                setIsGenerating(false);
            }
        }
    };

    // --- CARD CONTENTS ---
    // NOTE: All styles here are HARDCODED for the high-res dimensions (1080px wide).
    
    const MatchCardContent = () => {
        const { homeTeamName, awayTeamName, legs_home, legs_away, date } = data;
        const homeWon = legs_home > legs_away;
        const awayWon = legs_away > legs_home;
        const isLandscape = format === 'landscape';

        // Background based on winner
        const bgStyle = {
            background: homeWon 
                ? `linear-gradient(135deg, #450a0a 0%, #020617 60%)`
                : awayWon 
                    ? `linear-gradient(135deg, #020617 40%, #450a0a 100%)`
                    : `linear-gradient(to bottom, #0f172a, #020617)`
        };

        return (
            <div className="relative w-full h-full flex flex-col font-sans overflow-hidden bg-slate-950 text-white" style={bgStyle}>
                
                {/* Clean Background Text */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full text-center pointer-events-none z-0">
                     <span className="text-[300px] font-black uppercase tracking-tighter leading-none text-white/5 select-none">RESULT</span>
                </div>

                {/* Content Wrapper */}
                <div className="relative z-10 w-full h-full flex flex-col justify-between p-16">
                    
                    {/* Header */}
                    <div className="flex justify-center">
                        <div className="bg-slate-900 border-2 border-slate-700 px-16 py-6 rounded-full shadow-2xl relative">
                            <span className="text-4xl font-bold tracking-[0.3em] uppercase text-red-500 relative z-10">Full Time</span>
                        </div>
                    </div>

                    {/* Teams Center */}
                    <div className={`flex ${isLandscape ? 'flex-row gap-20' : 'flex-col gap-10'} items-center justify-center flex-1`}>
                        
                        {/* Home */}
                        <div className={`flex-1 w-full flex flex-col items-center justify-center relative ${homeWon ? 'scale-105' : 'opacity-80'}`}>
                            <div className="relative mb-8">
                                {homeWon && (
                                     <img src={getGlowSvgUrl('#dc2626')} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] opacity-40 -z-10" alt="" />
                                )}
                                <div className={`relative p-6 rounded-2xl border-4 z-10 ${homeWon ? 'bg-slate-900 border-red-600' : 'bg-slate-800 border-slate-600'}`}>
                                    <img src={getShieldSvgUrl(homeWon ? '#ef4444' : '#64748b')} alt="Home Team Shield" style={{ width: '128px', height: '128px', display: 'block' }} />
                                </div>
                            </div>
                            <h2 className={`text-6xl leading-tight font-black uppercase tracking-tighter text-center drop-shadow-xl break-words w-full px-4 ${homeWon ? 'text-white' : 'text-slate-400'}`}>{homeTeamName}</h2>
                             {homeWon && <div className="mt-8 px-10 py-3 bg-red-600 text-white font-black tracking-[0.2em] uppercase text-3xl rounded-full shadow-lg">Winner</div>}
                        </div>

                        {/* Score Display */}
                        <div className="relative flex-shrink-0 flex items-center justify-center gap-10 z-20 mx-10">
                             <span className={`text-[220px] font-black leading-none tracking-tighter ${homeWon ? 'text-white drop-shadow-[0_0_25px_rgba(220,38,38,0.5)]' : 'text-slate-600'}`}>{legs_home}</span>
                             <div className="flex flex-col justify-center h-[240px]">
                                 <span className="text-[120px] font-black text-slate-700 leading-none relative top-[-20px]">:</span>
                             </div>
                             <span className={`text-[220px] font-black leading-none tracking-tighter ${awayWon ? 'text-white drop-shadow-[0_0_25px_rgba(220,38,38,0.5)]' : 'text-slate-600'}`}>{legs_away}</span>
                        </div>

                        {/* Away */}
                        <div className={`flex-1 w-full flex flex-col items-center justify-center relative ${awayWon ? 'scale-105' : 'opacity-80'}`}>
                            <div className="relative mb-8">
                                {awayWon && (
                                     <img src={getGlowSvgUrl('#dc2626')} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] opacity-40 -z-10" alt="" />
                                )}
                                <div className={`relative p-6 rounded-2xl border-4 z-10 ${awayWon ? 'bg-slate-900 border-red-600' : 'bg-slate-800 border-slate-600'}`}>
                                    <img src={getShieldSvgUrl(awayWon ? '#ef4444' : '#64748b')} alt="Away Team Shield" style={{ width: '128px', height: '128px', display: 'block' }} />
                                </div>
                            </div>
                            <h2 className={`text-6xl leading-tight font-black uppercase tracking-tighter text-center drop-shadow-xl break-words w-full px-4 ${awayWon ? 'text-white' : 'text-slate-400'}`}>{awayTeamName}</h2>
                            {awayWon && <div className="mt-8 px-10 py-3 bg-red-600 text-white font-black tracking-[0.2em] uppercase text-3xl rounded-full shadow-lg">Winner</div>}
                        </div>
                    </div>

                    {/* Footer Date */}
                    <div className="w-full bg-slate-900 rounded-[3rem] p-8 border border-slate-800 flex flex-col items-center justify-center mt-12">
                         <span className="text-red-500 font-bold uppercase tracking-widest text-2xl mb-4">Match Date</span>
                         <div className="flex items-center gap-6">
                             <CalendarIcon className="w-12 h-12 text-white" />
                             <span className="text-5xl font-black text-white uppercase tracking-tighter leading-none">{date}</span>
                         </div>
                    </div>
                </div>
            </div>
        );
    };

    const FixtureCardContent = () => {
        const { homeTeamName, awayTeamName, date } = data;
        const isLandscape = format === 'landscape';
        const bgStyle = { background: 'linear-gradient(to bottom, #0f172a, #020617)' };

        return (
             <div className="relative w-full h-full flex flex-col font-sans overflow-hidden bg-slate-950 text-white" style={bgStyle}>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full text-center pointer-events-none z-0">
                     <span className="text-[250px] font-black uppercase tracking-tighter leading-none text-white/5 select-none">MATCHDAY</span>
                </div>
                <div className="relative z-10 w-full h-full flex flex-col justify-between p-16">
                    <div className="flex justify-center">
                        <div className="bg-slate-900 border-2 border-slate-700 px-16 py-6 rounded-full shadow-xl relative">
                            <span className="text-4xl font-bold tracking-[0.3em] uppercase text-red-500">Upcoming</span>
                        </div>
                    </div>
                    <div className={`flex ${isLandscape ? 'flex-row gap-20' : 'flex-col gap-10'} items-center justify-center flex-1`}>
                        <div className="flex-1 w-full flex flex-col items-center justify-center relative">
                            <div className="relative mb-8">
                                <img src={getGlowSvgUrl('#ef4444')} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] opacity-30 -z-10" alt="" />
                                <div className="relative p-6 rounded-2xl border-4 bg-slate-900 border-red-600">
                                    <img src={getShieldSvgUrl('#ef4444')} alt="Home Shield" style={{ width: '128px', height: '128px', display: 'block' }} />
                                </div>
                            </div>
                            <h2 className="text-6xl leading-tight font-black text-white uppercase tracking-tighter text-center drop-shadow-2xl break-words w-full px-4">{homeTeamName}</h2>
                        </div>
                        <div className="relative flex-shrink-0 z-20 mx-10">
                            <span className="text-[120px] font-black text-white/80 drop-shadow-[0_0_20px_rgba(255,255,255,0.2)] italic">VS</span>
                        </div>
                        <div className="flex-1 w-full flex flex-col items-center justify-center relative">
                             <div className="relative mb-8">
                                <img src={getGlowSvgUrl('#cbd5e1')} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] opacity-10 -z-10" alt="" />
                                <div className="relative p-6 rounded-2xl border-4 bg-slate-900 border-slate-500">
                                    <img src={getShieldSvgUrl('#cbd5e1')} alt="Away Shield" style={{ width: '128px', height: '128px', display: 'block' }} />
                                </div>
                            </div>
                            <h2 className="text-6xl leading-tight font-black text-white uppercase tracking-tighter text-center drop-shadow-2xl break-words w-full px-4">{awayTeamName}</h2>
                        </div>
                    </div>
                    <div className="w-full bg-slate-900 rounded-[3rem] p-8 border border-slate-800 flex flex-col items-center justify-center mt-12">
                         <span className="text-red-500 font-bold uppercase tracking-widest text-2xl mb-4">When?</span>
                         <div className="flex items-center gap-6">
                             <CalendarIcon className="w-12 h-12 text-white" />
                             <span className="text-5xl font-black text-white uppercase tracking-tighter leading-none">{date}</span>
                         </div>
                    </div>
                </div>
            </div>
        );
    };

    const PlayerCardContent = () => {
        const { player, stats, teamName } = data;
        const name_initials = player.name.split(' ').map((n: string) => n[0]).join('').substring(0,2).toUpperCase();

        const safeStats = {
            winRate: stats?.winRate || '0',
            wins: stats?.wins || 0,
            played: stats?.played || 0,
            elo: player?.elo || 1500
        };

        return (
            <div className="relative w-full h-full flex flex-col font-sans overflow-hidden bg-slate-950 text-white">
                
                {/* 1. Background Ambience */}
                <div className="absolute inset-0 bg-[#020617]"></div>
                
                {/* Top Right Red glow - using Box Shadow for robust rendering in html2canvas */}
                <div className="absolute top-[10%] right-[10%] w-0 h-0 shadow-[0_0_600px_350px_rgba(239,68,68,0.4)] pointer-events-none"></div>
                
                {/* Bottom Left Slate glow - using Box Shadow for robust rendering in html2canvas */}
                <div className="absolute bottom-[10%] left-[10%] w-0 h-0 shadow-[0_0_600px_350px_rgba(30,41,59,0.5)] pointer-events-none"></div>
                
                {/* 2. Top Header - Team Info Top Left */}
                <div className="relative z-20 px-16 pt-16 flex justify-between items-start">
                    {/* Team Name - Huge and Bold as requested */}
                    <div className="flex flex-col max-w-[700px]">
                        <div className="flex items-center gap-4 mb-2">
                             <div className="bg-red-600 h-1 w-12 rounded-full"></div>
                             <span className="text-red-500 font-bold uppercase tracking-[0.4em] text-2xl">Team</span>
                        </div>
                        <h2 className="text-7xl font-black text-white uppercase tracking-tighter leading-[0.9] drop-shadow-2xl">
                            {teamName}
                        </h2>
                    </div>

                    {/* Team Shield */}
                    <div className="relative">
                         {/* Glow behind shield using box-shadow for robustness */}
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 shadow-[0_0_60px_30px_rgba(220,38,38,0.3)] rounded-full pointer-events-none"></div>
                        <img 
                            src={getShieldSvgUrl('#ef4444')}
                            alt="Team Shield"
                            style={{ width: '140px', height: '140px', display: 'block', position: 'relative', zIndex: 10 }}
                        />
                    </div>
                </div>

                {/* 3. Hero Centerpiece */}
                <div className="flex-1 flex flex-col items-center justify-center w-full relative z-10 mt-[-60px]">
                    
                    {/* Avatar Container with Rings */}
                    <div className="relative mb-12">
                        {/* Outer Glow Rings */}
                        <div className="absolute -inset-4 border-2 border-red-500/20 rounded-full scale-105"></div>
                        <div className="absolute -inset-10 border border-slate-700/30 rounded-full scale-110"></div>
                        
                        {/* Main Avatar Circle */}
                        <div className="w-[580px] h-[580px] rounded-full p-2 bg-gradient-to-b from-slate-700 to-slate-900 shadow-[0_0_80px_rgba(0,0,0,0.8)] relative z-10">
                             <div className="w-full h-full rounded-full overflow-hidden bg-slate-950 border-[6px] border-slate-800 flex items-center justify-center relative">
                                {player.avatar ? (
                                    <img src={`data:image/png;base64,${player.avatar}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="avatar" />
                                ) : (
                                    <span className="text-[200px] font-black text-slate-800">{name_initials}</span>
                                )}
                                {/* Inner Shadow Overlay */}
                                <div className="absolute inset-0 shadow-[inset_0_0_60px_rgba(0,0,0,0.6)] rounded-full pointer-events-none"></div>
                            </div>
                        </div>

                        {/* Floating ELO Badge */}
                        <div className="absolute bottom-4 right-0 bg-red-600 text-white pl-8 pr-10 py-3 rounded-l-full font-black text-5xl shadow-[0_10px_30px_rgba(220,38,38,0.4)] border-4 border-slate-950 rotate-[-6deg] z-20 translate-x-4">
                            {safeStats.elo}
                            <span className="text-xl font-bold ml-2 opacity-80 uppercase tracking-wider">ELO</span>
                        </div>
                    </div>

                    {/* Massive Name */}
                    <h1 className="text-[110px] font-black text-white uppercase tracking-tighter leading-none text-center drop-shadow-2xl italic relative z-20">
                        {player.name}
                    </h1>
                </div>

                {/* 4. Stats Footer - Premium Glassmorphism */}
                <div className="relative z-20 px-16 pb-16">
                    <div className="bg-slate-900/90 border border-slate-700 rounded-[2.5rem] p-8 shadow-2xl flex justify-between items-center relative overflow-hidden">
                        {/* Glossy shine effect */}
                        <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/5 to-transparent pointer-events-none"></div>

                        {/* Stat 1: Win Rate */}
                        <div className="flex items-center gap-6 px-8 border-r border-slate-700 w-1/3 justify-center">
                            <div className="p-4 bg-emerald-500/10 rounded-2xl">
                                <img src={getTrophyIconUrl('#10b981')} alt="Win Rate" style={{ width: '48px', height: '48px', display: 'block' }} />
                            </div>
                            <div>
                                <span className="block text-2xl font-bold text-slate-400 uppercase tracking-widest mb-1">Win Rate</span>
                                <span className="block text-6xl font-black text-white leading-none">{safeStats.winRate}<span className="text-3xl text-emerald-500">%</span></span>
                            </div>
                        </div>

                        {/* Stat 2: Matches */}
                        <div className="flex items-center gap-6 px-8 border-r border-slate-700 w-1/3 justify-center">
                             <div className="p-4 bg-blue-500/10 rounded-2xl">
                                <img src={getBarChartIconUrl('#3b82f6')} alt="Matches" style={{ width: '48px', height: '48px', display: 'block' }} />
                            </div>
                            <div>
                                <span className="block text-2xl font-bold text-slate-400 uppercase tracking-widest mb-1">Matches</span>
                                <span className="block text-6xl font-black text-white leading-none">{safeStats.played}</span>
                            </div>
                        </div>

                        {/* Stat 3: Wins */}
                         <div className="flex items-center gap-6 px-8 w-1/3 justify-center">
                             <div className="p-4 bg-amber-500/10 rounded-2xl">
                                <img src={getZapIconUrl('#f59e0b')} alt="Wins" style={{ width: '48px', height: '48px', display: 'block' }} />
                            </div>
                            <div>
                                <span className="block text-2xl font-bold text-slate-400 uppercase tracking-widest mb-1">Victories</span>
                                <span className="block text-6xl font-black text-white leading-none">{safeStats.wins}</span>
                            </div>
                        </div>

                    </div>
                </div>

            </div>
        );
    };

    // Render logic
    const renderContent = () => {
        if (type === 'match') return <MatchCardContent />;
        if (type === 'fixture') return <FixtureCardContent />;
        return <PlayerCardContent />;
    };

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/95 backdrop-blur-xl p-0 sm:p-4 animate-fade-in" onClick={onClose}>
            
            {/* 
                HIDDEN CAPTURE CONTAINER 
                This uses fixed, high-res dimensions.
                Positioned fixed at -9999px to be off-screen but valid for rendering.
            */}
            <div 
                style={{ 
                    position: 'fixed', 
                    top: 0, 
                    left: 0, 
                    width: `${FORMATS[format].width}px`, 
                    height: `${FORMATS[format].height}px`,
                    zIndex: -1000,
                    visibility: 'hidden' // hidden from user, visible to html2canvas via onclone
                }}
            >
                <div ref={captureRef} data-html2canvas-capture className="w-full h-full">
                     {data && renderContent()}
                </div>
            </div>


            {/* VISIBLE PREVIEW CONTAINER */}
            <div 
                className="relative bg-slate-900/50 backdrop-blur-md border border-slate-700 rounded-xl shadow-2xl flex flex-col max-h-full overflow-hidden" 
                onClick={e => e.stopPropagation()}
                style={{ width: 'auto', maxWidth: '100%' }}
            >
                <div className="p-4 border-b border-slate-700/80 flex justify-between items-center bg-slate-900">
                    <h2 className="text-lg font-bold text-white flex items-center gap-2">
                        <InstagramIcon className="w-5 h-5 text-red-500" />
                        Share {type === 'match' ? 'Result' : type === 'player' ? 'Profile' : 'Fixture'}
                    </h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-white">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>

                <div className="flex-1 overflow-hidden relative bg-[#020617] flex items-center justify-center p-8" ref={containerRef}>
                     <div 
                        style={{
                            width: `${FORMATS[format].width}px`, 
                            height: `${FORMATS[format].height}px`,
                            transform: `scale(${scale})`,
                            transformOrigin: 'center center',
                            boxShadow: '0 0 40px rgba(0,0,0,0.5)'
                        }}
                     >
                        {data && renderContent()}
                     </div>
                </div>

                <div className="p-4 border-t border-slate-700/80 bg-slate-900 space-y-4">
                     {/* Format Selection */}
                     <div className="flex justify-center gap-2">
                        {(Object.keys(FORMATS) as AspectRatio[]).map((fmt) => (
                            <button
                                key={fmt}
                                onClick={() => setFormat(fmt)}
                                className={`flex flex-col items-center p-2 rounded-lg border transition-all ${
                                    format === fmt 
                                    ? 'bg-slate-800 border-red-500 text-white' 
                                    : 'border-transparent text-slate-500 hover:bg-slate-800 hover:text-slate-300'
                                }`}
                            >
                                {FORMATS[fmt].icon}
                                <span className="text-[10px] mt-1 font-medium">{FORMATS[fmt].label}</span>
                            </button>
                        ))}
                     </div>

                    <div className="flex justify-end gap-3">
                        <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors">
                            Cancel
                        </button>
                        <button 
                            onClick={handleDownload}
                            disabled={isGenerating}
                            className="inline-flex items-center gap-2 px-6 py-2 text-sm font-bold text-white bg-red-600 hover:bg-red-700 rounded-lg shadow-lg shadow-red-900/20 transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isGenerating ? (
                                <>
                                    <svg className="animate-spin -ml-1 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                    Generating...
                                </>
                            ) : (
                                <>
                                    <DownloadIcon className="w-4 h-4" />
                                    Download Image
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
