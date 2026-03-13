import React, { useState, useEffect } from 'react';
import { 
  Image as ImageIcon, User, Upload, Sparkles, History, CheckCircle2, Loader2, AlertCircle,
  Menu, Search, MoreVertical, Smile, Clock, Download, Cloud, Shirt, Grid, ChevronRight,
  Bell, Lock, RefreshCw, Heart, HeartPulse, PlayCircle, ListMusic, Award, Music, ChevronDown, ChevronUp, Trash2
} from 'lucide-react';
import { generateImage, generateFrameConfig } from './services/gemini';
import { saveHistoryItem, getHistory, deleteHistoryItems } from './services/db';
import { GenerationMode, InputMode, HistoryItem, Template, FrameConfig } from './types';
import { SvgRing, SvgPendant } from './components/SvgAssets';

const BunnySVG = ({ className = "w-full h-full" }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={className}>
    {/* Ears */}
    <ellipse cx="35" cy="30" rx="10" ry="26" fill="#fff" stroke="#ffbdf0" strokeWidth="3" transform="rotate(-15 35 30)" />
    <ellipse cx="65" cy="30" rx="10" ry="26" fill="#fff" stroke="#ffbdf0" strokeWidth="3" transform="rotate(15 65 30)" />
    <ellipse cx="35" cy="30" rx="4" ry="16" fill="#ffbdf0" transform="rotate(-15 35 30)" />
    <ellipse cx="65" cy="30" rx="4" ry="16" fill="#ffbdf0" transform="rotate(15 65 30)" />
    
    {/* Head */}
    <circle cx="50" cy="65" r="30" fill="#fff" stroke="#ffbdf0" strokeWidth="3" />
    
    {/* Eyes */}
    <circle cx="38" cy="60" r="3.5" fill="#4a4a4a" />
    <circle cx="62" cy="60" r="3.5" fill="#4a4a4a" />
    
    {/* Cheeks */}
    <ellipse cx="28" cy="68" rx="5" ry="3" fill="#ffbdf0" opacity="0.8" />
    <ellipse cx="72" cy="68" rx="5" ry="3" fill="#ffbdf0" opacity="0.8" />
    
    {/* Mouth */}
    <path d="M 46 68 Q 50 72 54 68" fill="none" stroke="#4a4a4a" strokeWidth="2.5" strokeLinecap="round" />
    
    {/* Star Decorations */}
    <path d="M 15 45 L 17 50 L 22 52 L 17 54 L 15 59 L 13 54 L 8 52 L 13 50 Z" fill="#ffe4a0" />
    <path d="M 85 35 L 87 40 L 92 42 L 87 44 L 85 49 L 83 44 L 78 42 L 83 40 Z" fill="#a8a2ff" />
  </svg>
);

const TEMPLATES: Template[] = [
  {
    id: 'cyberpunk',
    name: '赛博朋克',
    prompt: 'Cyberpunk neon city, rainy night, highly detailed, vivid colors, 8k resolution, masterpiece',
    image: 'https://picsum.photos/seed/cyberpunk/200/200'
  },
  {
    id: 'anime',
    name: '动漫 Lo-Fi',
    prompt: 'Anime style, lo-fi girl studying, cozy room, pastel colors, soft lighting, Studio Ghibli style',
    image: 'https://picsum.photos/seed/anime/200/200'
  },
  {
    id: 'minimalist',
    name: '极简抽象',
    prompt: 'Minimalist abstract geometric shapes, warm gradient, clean lines, modern art, elegant',
    image: 'https://picsum.photos/seed/minimalist/200/200'
  },
  {
    id: 'ink',
    name: '中国水墨',
    prompt: 'Traditional Chinese ink painting, mountains and clouds, serene landscape, monochrome with subtle red accents',
    image: 'https://picsum.photos/seed/ink/200/200'
  }
];

const GRADIENT_PALETTES = [
  ['#a8a2ff', '#c084fc', '#ffbdf0'], // Default Purple/Pink
  ['#00f2fe', '#4facfe', '#00f2fe'], // Cyberpunk Blue
  ['#f6d365', '#fda085', '#f6d365'], // Warm Sunset
  ['#84fab0', '#8fd3f4', '#84fab0'], // Fresh Green/Blue
  ['#ff0844', '#ffb199', '#ff0844'], // Neon Red
  ['#c2e9fb', '#a1c4fd', '#c2e9fb'], // Soft Winter
  ['#fa709a', '#fee140', '#fa709a'], // Vibrant Pink/Yellow
  ['#43e97b', '#38f9d7', '#43e97b'], // Neon Green
];

export default function App() {
  const [mode, setMode] = useState<GenerationMode>('all');
  const [inputMode, setInputMode] = useState<InputMode>('text');
  
  const [prompt, setPrompt] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<string>(TEMPLATES[0].id);
  
  const [imageBase64, setImageBase64] = useState<string | undefined>();
  const [mimeType, setMimeType] = useState<string | undefined>();
  const [previewImage, setPreviewImage] = useState<string | undefined>();
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [currentPreview, setCurrentPreview] = useState<HistoryItem | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [isEditingHistory, setIsEditingHistory] = useState(false);
  const [selectedHistoryIds, setSelectedHistoryIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const items = await getHistory();
        setHistory(items);
        if (items.length > 0) {
          setCurrentPreview(items[0]);
        }
      } catch (e) {
        console.error('Failed to load history from IndexedDB', e);
      }
    };
    loadHistory();
  }, []);

  const handleDeleteHistory = async () => {
    if (selectedHistoryIds.size === 0) return;
    
    try {
      const idsToDelete = Array.from(selectedHistoryIds) as string[];
      await deleteHistoryItems(idsToDelete);
      
      const newHistory = history.filter(item => !selectedHistoryIds.has(item.id));
      setHistory(newHistory);
      
      // If current preview is deleted, switch to the first available item or null
      if (currentPreview && selectedHistoryIds.has(currentPreview.id)) {
        setCurrentPreview(newHistory.length > 0 ? newHistory[0] : null);
      }
      
      setSelectedHistoryIds(new Set());
      setIsEditingHistory(false);
    } catch (e) {
      console.error('Failed to delete history items', e);
    }
  };

  const toggleHistorySelection = (id: string) => {
    const newSelection = new Set(selectedHistoryIds);
    if (newSelection.has(id)) {
      newSelection.delete(id);
    } else {
      newSelection.add(id);
    }
    setSelectedHistoryIds(newSelection);
  };

  const saveHistory = async (newItem: HistoryItem) => {
    const newHistory = [newItem, ...history];
    setHistory(newHistory);
    try {
      await saveHistoryItem(newItem);
    } catch (e) {
      console.error('Failed to save history to IndexedDB', e);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      const [prefix, base64] = dataUrl.split(',');
      const mime = prefix.match(/:(.*?);/)?.[1];
      setImageBase64(base64);
      setMimeType(mime);
      setPreviewImage(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const handleGenerate = async () => {
    const basePrompt = inputMode === 'template' 
      ? TEMPLATES.find(t => t.id === selectedTemplate)?.prompt || ''
      : prompt;

    if (!basePrompt.trim()) {
      setError('请输入提示词或选择一个模版。');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      let avatarUrl: string | undefined;
      let frameConfig: FrameConfig | undefined;
      let backgroundUrl: string | undefined;
      
      const promises = [];
      
      if (mode === 'avatar' || mode === 'all') {
        promises.push(
          generateImage(
            basePrompt + " (profile picture, avatar, centered, 1:1, high quality, masterpiece)", 
            "1:1", 
            imageBase64, 
            mimeType
          ).then(url => { avatarUrl = url; })
        );
      }

      if (mode === 'frame' || mode === 'all') {
        promises.push(
          generateFrameConfig(basePrompt).then(config => { frameConfig = config; })
        );
      }
      
      if (mode === 'background' || mode === 'all') {
        promises.push(
          generateImage(
            basePrompt + " (profile background, landscape, scenic, high quality, masterpiece)", 
            "16:9", 
            imageBase64, 
            mimeType
          ).then(url => { backgroundUrl = url; })
        );
      }
      
      await Promise.all(promises);
      
      const newItem: HistoryItem = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        mode,
        avatarUrl,
        frameConfig,
        backgroundUrl,
        backgroundFormat: 'image',
        prompt: basePrompt
      };
      
      await saveHistory(newItem);
      setCurrentPreview(newItem);
      
    } catch (err: any) {
      console.error(err);
      if (err.message && (err.message.includes('429') || err.message.includes('quota'))) {
        setError("API 配额已超限，请稍后再试或检查您的账单信息。");
      } else {
        setError(err.message || "生成失败，请重试。");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans flex flex-col md:flex-row">
      {/* Left Panel: Controls */}
      <div className="w-full md:w-1/3 lg:w-[400px] bg-zinc-900 border-r border-zinc-800 flex flex-col h-screen overflow-y-auto">
        <div className="p-6 border-b border-zinc-800 sticky top-0 bg-zinc-900/95 backdrop-blur z-10">
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-indigo-400" />
            云音乐主页生成器
          </h1>
          <p className="text-sm text-zinc-400 mt-1">一键生成配套头像与背景</p>
        </div>

        <div className="p-6 space-y-8 flex-1">
          {/* Mode Selection */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-zinc-300 uppercase tracking-wider">生成内容</label>
            <div className="grid grid-cols-4 gap-2">
              <button
                onClick={() => setMode('avatar')}
                className={`py-2 px-2 rounded-lg text-sm font-medium transition-all ${
                  mode === 'avatar' 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' 
                    : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200'
                }`}
              >
                头像
              </button>
              <button
                onClick={() => setMode('frame')}
                className={`py-2 px-2 rounded-lg text-sm font-medium transition-all ${
                  mode === 'frame' 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' 
                    : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200'
                }`}
              >
                头像框
              </button>
              <button
                onClick={() => setMode('background')}
                className={`py-2 px-2 rounded-lg text-sm font-medium transition-all ${
                  mode === 'background' 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' 
                    : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200'
                }`}
              >
                背景
              </button>
              <button
                onClick={() => setMode('all')}
                className={`py-2 px-2 rounded-lg text-sm font-medium transition-all ${
                  mode === 'all' 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' 
                    : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200'
                }`}
              >
                全部
              </button>
            </div>
          </div>

          {/* Input Mode */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-zinc-300 uppercase tracking-wider">输入方式</label>
            <div className="flex bg-zinc-800 rounded-lg p-1">
              <button
                onClick={() => setInputMode('text')}
                className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all ${
                  inputMode === 'text' 
                    ? 'bg-zinc-700 text-white shadow-sm' 
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                文字
              </button>
              <button
                onClick={() => setInputMode('image')}
                className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all ${
                  inputMode === 'image' 
                    ? 'bg-zinc-700 text-white shadow-sm' 
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                图片
              </button>
              <button
                onClick={() => setInputMode('template')}
                className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all ${
                  inputMode === 'template' 
                    ? 'bg-zinc-700 text-white shadow-sm' 
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                模版
              </button>
            </div>
          </div>

          {/* Input Area */}
          <div className="space-y-4">
            {inputMode === 'template' ? (
              <div className="grid grid-cols-2 gap-3">
                {TEMPLATES.map(t => (
                  <button
                    key={t.id}
                    onClick={() => setSelectedTemplate(t.id)}
                    className={`relative aspect-square rounded-xl overflow-hidden group transition-all ${
                      selectedTemplate === t.id ? 'ring-2 ring-indigo-500 ring-offset-2 ring-offset-zinc-900' : 'opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={t.image} alt={t.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-end p-3">
                      <span className="text-xs font-medium text-white">{t.name}</span>
                    </div>
                    {selectedTemplate === t.id && (
                      <div className="absolute top-2 right-2 bg-indigo-500 rounded-full p-0.5">
                        <CheckCircle2 className="w-4 h-4 text-white" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            ) : (
              <>
                {inputMode === 'image' && (
                  <div className="space-y-2">
                    <label className="block w-full aspect-video border-2 border-dashed border-zinc-700 hover:border-indigo-500 rounded-xl overflow-hidden cursor-pointer transition-colors bg-zinc-800/50 relative group">
                      <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                      {previewImage ? (
                        <>
                          <img src={previewImage} alt="Upload preview" className="w-full h-full object-contain" />
                          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <span className="text-white text-sm font-medium flex items-center gap-2">
                              <Upload className="w-4 h-4" /> 更换图片
                            </span>
                          </div>
                        </>
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-zinc-500 group-hover:text-indigo-400 transition-colors">
                          <Upload className="w-8 h-8 mb-2" />
                          <span className="text-sm font-medium">点击上传参考图</span>
                        </div>
                      )}
                    </label>
                  </div>
                )}
                
                <div className="space-y-2">
                  <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="描述你想要生成的画面...（例如：赛博朋克风格的霓虹城市夜景）"
                    className="w-full h-32 bg-zinc-800 border border-zinc-700 rounded-xl p-4 text-sm text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none transition-all"
                  />
                </div>
              </>
            )}
          </div>

          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-sm text-red-400 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <p>{error}</p>
            </div>
          )}

          <button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 disabled:text-zinc-500 rounded-xl font-medium transition-all active:scale-[0.98] shadow-lg shadow-indigo-500/20 disabled:shadow-none flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                生成中...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                立即生成
              </>
            )}
          </button>
        </div>
      </div>

      {/* Right Panel: Preview & History */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden bg-zinc-950 relative">
        {/* Mockup Area */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 flex items-center justify-center bg-zinc-950">
          <div className="w-full max-w-[380px] h-[800px] bg-[#1a1a1a] rounded-[3rem] overflow-hidden shadow-2xl border-[12px] border-black relative flex flex-col">
            {/* Top Section with Background */}
            <div className="relative h-[460px] shrink-0">
              {/* Background Image */}
              <div className="absolute inset-0">
                {currentPreview?.backgroundUrl ? (
                  <img src={currentPreview.backgroundUrl} alt="Background" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <div className="w-full h-full bg-zinc-800 flex items-center justify-center">
                    <ImageIcon className="w-12 h-12 text-zinc-600 opacity-50" />
                  </div>
                )}
                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/10 to-[#1a1a1a]" />
              </div>

              {/* Top Nav */}
              <div className="absolute top-0 left-0 right-0 pt-12 px-4 flex justify-between items-center text-white z-10">
                <Menu className="w-6 h-6" />
                <div className="text-sm font-medium opacity-80">+ 添加状态</div>
                <div className="flex items-center gap-4">
                  <Search className="w-6 h-6" />
                  <MoreVertical className="w-6 h-6" />
                </div>
              </div>

              {/* Profile Info */}
              <div className="absolute top-28 left-0 right-0 flex flex-col items-center z-10 text-white">
                {/* Avatar */}
                <div className="relative w-[88px] h-[88px] mb-3 flex items-center justify-center">
                  {/* 1. SVG Frame Ring (Base) */}
                  {(currentPreview?.frameConfig || currentPreview?.frameUrl) && (
                    <div className="absolute -inset-2 z-20 pointer-events-none">
                      {currentPreview.frameConfig ? (
                        <SvgRing config={currentPreview.frameConfig} />
                      ) : (
                        <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg animate-[spin_20s_linear_infinite]">
                          <defs>
                            <linearGradient id="frameGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                              <stop offset="0%" stopColor={currentPreview.frameColors?.[0] || GRADIENT_PALETTES[0][0]} />
                              <stop offset="50%" stopColor={currentPreview.frameColors?.[1] || GRADIENT_PALETTES[0][1]} />
                              <stop offset="100%" stopColor={currentPreview.frameColors?.[2] || GRADIENT_PALETTES[0][2]} />
                            </linearGradient>
                            <filter id="glow">
                              <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
                              <feMerge>
                                <feMergeNode in="coloredBlur"/>
                                <feMergeNode in="SourceGraphic"/>
                              </feMerge>
                            </filter>
                          </defs>
                          
                          {/* Decorative Stars */}
                          <g filter="url(#glow)">
                            <path d="M 15 25 L 17 30 L 22 32 L 17 34 L 15 39 L 13 34 L 8 32 L 13 30 Z" fill={currentPreview.frameColors?.[0] || "#ffe4a0"} />
                            <path d="M 85 75 L 87 80 L 92 82 L 87 84 L 85 89 L 83 84 L 78 82 L 83 80 Z" transform="scale(0.7) translate(30, 30)" fill={currentPreview.frameColors?.[2] || "#a8a2ff"} />
                          </g>

                          <circle cx="50" cy="50" r="45" fill="none" stroke="url(#frameGrad)" strokeWidth="1.5" filter="url(#glow)" opacity="0.8" />
                          <circle cx="50" cy="50" r="43" fill="none" stroke="url(#frameGrad)" strokeWidth="2.5" />
                          <circle cx="50" cy="50" r="40" fill="none" stroke="url(#frameGrad)" strokeWidth="1" strokeDasharray="4 4" opacity="0.8" />
                        </svg>
                      )}
                    </div>
                  )}

                  {/* 2. Avatar */}
                  <div className="w-full h-full rounded-full p-1 bg-white/20 backdrop-blur-sm relative z-10">
                    <div className="w-full h-full rounded-full overflow-hidden border-2 border-white bg-zinc-800">
                      {currentPreview?.avatarUrl ? (
                        <img src={currentPreview.avatarUrl} alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <User className="w-8 h-8 text-zinc-500" />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* 3. Pendant (Overlay) */}
                  {(currentPreview?.frameConfig || currentPreview?.frameUrl) && (
                    <div className="absolute -top-4 -right-4 w-14 h-14 z-50 flex items-center justify-center">
                      {currentPreview.frameConfig ? (
                        <SvgPendant config={currentPreview.frameConfig} className={currentPreview.frameConfig.animation === 'float' ? 'animate-float' : ''} />
                      ) : currentPreview.frameUrl === 'svg-bunny' ? (
                        <BunnySVG className="w-full h-full drop-shadow-lg animate-float" />
                      ) : (
                        <div className="w-full h-full rounded-full overflow-hidden flex items-center justify-center animate-float" style={{ mixBlendMode: 'screen' }}>
                          <img 
                            src={currentPreview.frameUrl} 
                            alt="Pendant" 
                            className="w-full h-full object-cover scale-110" 
                            style={{ mixBlendMode: 'screen', filter: 'contrast(1.2) brightness(1.1)' }}
                            referrerPolicy="no-referrer" 
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Name */}
                <div className="flex items-center gap-2 mb-2">
                  <h2 className="text-xl font-bold">pimithie</h2>
                  <div className="flex items-center gap-1">
                    <Smile className="w-4 h-4 text-purple-400" />
                    <span className="text-[10px] bg-black/40 px-1.5 py-0.5 rounded-full text-pink-300 border border-pink-500/30">VIP·柒</span>
                  </div>
                </div>

                {/* Bio */}
                <p className="text-xs text-white/80 mb-3">Coding and Songs are life!</p>

                {/* Tags */}
                <div className="flex items-center gap-2 text-[10px] text-white/70 mb-4">
                  <span className="flex items-center gap-0.5 text-blue-400 font-bold">♂</span>
                  <span>·</span>
                  <span className="flex items-center gap-0.5"><Award className="w-3 h-3"/> 14 枚徽章</span>
                  <span>·</span>
                  <span className="flex items-center gap-0.5"><Music className="w-3 h-3"/> 周杰伦乐迷</span>
                </div>

                {/* Stats */}
                <div className="flex items-center gap-5 text-sm mb-6">
                  <div><span className="font-bold">8</span> <span className="text-white/70 text-xs">关注</span></div>
                  <div><span className="font-bold">14</span> <span className="text-white/70 text-xs">粉丝</span></div>
                  <div><span className="font-bold">Lv.8</span></div>
                  <div className="relative">
                    <span className="font-bold">3526</span> <span className="text-white/70 text-xs">小时</span>
                    <span className="absolute -top-3 -right-6 text-[8px] bg-red-500 text-white px-1 rounded-sm scale-75">月报</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-1.5 px-4 w-full justify-center">
                  <button className="flex items-center gap-1 bg-white/10 hover:bg-white/20 backdrop-blur-md px-3 py-2 rounded-full text-xs font-medium transition-colors whitespace-nowrap">
                    <Clock className="w-3.5 h-3.5" /> 最近
                  </button>
                  <button className="flex items-center gap-1 bg-white/10 hover:bg-white/20 backdrop-blur-md px-3 py-2 rounded-full text-xs font-medium transition-colors whitespace-nowrap">
                    <Download className="w-3.5 h-3.5" /> 本地
                  </button>
                  <button className="flex items-center gap-1 bg-white/10 hover:bg-white/20 backdrop-blur-md px-3 py-2 rounded-full text-xs font-medium transition-colors whitespace-nowrap">
                    <Cloud className="w-3.5 h-3.5" /> 网盘
                  </button>
                  <button className="flex items-center gap-1 bg-white/10 hover:bg-white/20 backdrop-blur-md px-3 py-2 rounded-full text-xs font-medium transition-colors whitespace-nowrap">
                    <Shirt className="w-3.5 h-3.5" /> 装扮
                  </button>
                  <button className="flex items-center justify-center bg-white/10 hover:bg-white/20 backdrop-blur-md w-8 h-8 rounded-full transition-colors shrink-0">
                    <Grid className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom Section (Scrollable content) */}
            <div className="flex-1 bg-[#1a1a1a] relative z-20 -mt-2 rounded-t-2xl flex flex-col overflow-hidden">
              {/* VIP Banner */}
              <div className="px-4 py-3 flex items-center justify-between border-b border-white/5 bg-[#2a2a2a]">
                <div className="flex items-center gap-2 text-xs text-white/80">
                  <div className="w-4 h-4 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center border border-gray-600">
                    <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div>
                  </div>
                  <span className="text-pink-300 font-medium">VIP·柒</span>
                  <span>优惠开通 VIP，畅享超 20 项尊贵特权</span>
                </div>
                <ChevronRight className="w-4 h-4 text-white/50" />
              </div>

              {/* Creator Center Card */}
              <div className="bg-white rounded-t-2xl mt-2 flex-1 flex flex-col">
                <div className="p-4">
                  <h3 className="text-black font-bold text-lg flex items-center gap-1 mb-4">
                    创作者中心 <ChevronRight className="w-4 h-4 text-gray-400" />
                  </h3>
                  <div className="flex items-center justify-between">
                    <div className="flex gap-8">
                      <div className="flex flex-col">
                        <span className="text-xl font-bold text-black">229</span>
                        <span className="text-xs text-gray-500">播放数</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xl font-bold text-black">2</span>
                        <span className="text-xs text-gray-500">收藏数</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xl font-bold text-black">3</span>
                        <span className="text-xs text-gray-500">评论数</span>
                      </div>
                    </div>
                    <div className="relative">
                      <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                        <Bell className="w-5 h-5 text-gray-600" />
                      </div>
                      <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[10px] text-white flex items-center justify-center border-2 border-white">3</div>
                    </div>
                  </div>
                </div>

                {/* Tabs */}
                <div className="flex items-center gap-6 px-4 border-b border-gray-100">
                  <div className="pb-2 border-b-2 border-red-500 text-black font-bold">音乐</div>
                  <div className="pb-2 text-gray-500">播客</div>
                  <div className="pb-2 text-gray-500">笔记</div>
                </div>

                {/* Playlist List */}
                <div className="p-4 flex-1 bg-[#f8f9fa]">
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                    <div className="flex gap-4">
                      <span className="flex items-center gap-1"><Lock className="w-3 h-3"/> 近期</span>
                      <span>创建 19</span>
                      <span>收藏 12</span>
                    </div>
                    <div className="flex gap-3">
                      <RefreshCw className="w-4 h-4" />
                      <MoreVertical className="w-4 h-4" />
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-xl bg-gray-200 overflow-hidden relative">
                      <img src="https://picsum.photos/seed/playlist/100/100" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                        <Heart className="w-6 h-6 text-white fill-white" />
                      </div>
                    </div>
                    <div className="flex-1">
                      <h4 className="text-black font-medium text-sm mb-1">我喜欢的音乐</h4>
                      <p className="text-xs text-gray-500">25首 · 2304次播放</p>
                    </div>
                    <button className="flex items-center gap-1 px-3 py-1.5 rounded-full border border-gray-200 text-xs text-gray-700 bg-white">
                      <HeartPulse className="w-3.5 h-3.5 text-red-500" /> 心动模式
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Player Bar */}
            <div className="absolute bottom-[52px] left-0 right-0 h-12 bg-white/95 backdrop-blur border-t border-gray-100 flex items-center px-3 gap-3 z-30">
              <div className="w-8 h-8 rounded-full bg-gray-200 overflow-hidden animate-[spin_10s_linear_infinite]">
                <img src="https://picsum.photos/seed/song/100/100" className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 text-xs truncate">
                <span className="text-black font-medium">燕无歇</span>
                <span className="text-gray-500"> - 蒋雪儿 Snow.J</span>
              </div>
              <PlayCircle className="w-6 h-6 text-gray-700" />
              <ListMusic className="w-6 h-6 text-gray-700" />
            </div>

            {/* Bottom Navigation */}
            <div className="absolute bottom-0 left-0 right-0 h-[52px] bg-white border-t border-gray-100 flex items-center justify-around px-2 z-30 pb-safe">
              <div className="flex flex-col items-center gap-1 text-gray-400">
                <span className="text-[10px] font-medium">首页</span>
              </div>
              <div className="flex flex-col items-center gap-1 text-gray-400">
                <span className="text-[10px] font-medium">搜索</span>
              </div>
              <div className="flex flex-col items-center gap-1 text-gray-400 relative">
                <span className="text-[10px] font-medium">笔记</span>
                <div className="absolute -top-0.5 -right-1 w-1.5 h-1.5 bg-red-500 rounded-full"></div>
              </div>
              <div className="flex flex-col items-center gap-1 text-black">
                <span className="text-[10px] font-bold">我的</span>
              </div>
            </div>
          </div>
        </div>

        {/* Floating History Toggle Button */}
        <button
          onClick={() => setShowHistory(!showHistory)}
          className={`absolute right-6 z-40 bg-zinc-800/90 hover:bg-zinc-700 backdrop-blur border border-zinc-700 text-white px-4 py-2.5 rounded-full shadow-xl flex items-center gap-2 text-sm font-medium transition-all duration-300 ${
            showHistory ? 'bottom-[13rem]' : 'bottom-6'
          }`}
        >
          <History className="w-4 h-4" />
          {showHistory ? '收起历史' : `历史记录 ${history.length > 0 ? `(${history.length})` : ''}`}
          {showHistory ? <ChevronDown className="w-4 h-4 ml-1 opacity-70" /> : <ChevronUp className="w-4 h-4 ml-1 opacity-70" />}
        </button>

        {/* History Gallery */}
        <div 
          className={`bg-zinc-900 border-zinc-800 shrink-0 transition-all duration-300 ease-in-out flex flex-col overflow-hidden ${
            showHistory ? 'h-48 border-t p-4 opacity-100' : 'h-0 border-t-0 py-0 px-4 opacity-0'
          }`}
        >
          <div className="flex items-center justify-between mb-3 shrink-0">
            <div className="flex items-center gap-2 text-zinc-400">
              <History className="w-4 h-4" />
              <h3 className="text-sm font-medium uppercase tracking-wider">历史记录</h3>
            </div>
            {history.length > 0 && (
              <div className="flex items-center gap-2">
                {isEditingHistory ? (
                  <>
                    <button 
                      onClick={handleDeleteHistory}
                      disabled={selectedHistoryIds.size === 0}
                      className={`text-xs px-3 py-1.5 rounded-full flex items-center gap-1 transition-colors ${
                        selectedHistoryIds.size > 0 
                          ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30' 
                          : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                      }`}
                    >
                      <Trash2 className="w-3 h-3" />
                      删除 ({selectedHistoryIds.size})
                    </button>
                    <button 
                      onClick={() => {
                        setIsEditingHistory(false);
                        setSelectedHistoryIds(new Set());
                      }}
                      className="text-xs px-3 py-1.5 rounded-full bg-zinc-800 text-zinc-300 hover:bg-zinc-700 transition-colors"
                    >
                      取消
                    </button>
                  </>
                ) : (
                  <button 
                    onClick={() => setIsEditingHistory(true)}
                    className="text-xs px-3 py-1.5 rounded-full bg-zinc-800 text-zinc-300 hover:bg-zinc-700 transition-colors"
                  >
                    管理
                  </button>
                )}
              </div>
            )}
          </div>
          
          {history.length === 0 ? (
            <div className="h-24 flex items-center justify-center text-zinc-600 text-sm border border-dashed border-zinc-800 rounded-xl shrink-0">
              暂无生成记录，开始创作吧！
            </div>
          ) : (
            <div className="flex gap-3 overflow-x-auto pb-2 snap-x shrink-0">
              {history.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    if (isEditingHistory) {
                      toggleHistorySelection(item.id);
                    } else {
                      setCurrentPreview(item);
                    }
                  }}
                  className={`relative shrink-0 w-32 h-24 rounded-xl overflow-hidden snap-start transition-all ${
                    isEditingHistory 
                      ? selectedHistoryIds.has(item.id) 
                        ? 'ring-2 ring-red-500 opacity-100' 
                        : 'opacity-60 hover:opacity-80'
                      : currentPreview?.id === item.id 
                        ? 'ring-2 ring-indigo-500 ring-offset-2 ring-offset-zinc-900' 
                        : 'opacity-60 hover:opacity-100'
                  }`}
                >
                  {isEditingHistory && (
                    <div className="absolute top-2 right-2 z-50">
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                        selectedHistoryIds.has(item.id) 
                          ? 'bg-red-500 border-red-500' 
                          : 'bg-black/50 border-white/50'
                      }`}>
                        {selectedHistoryIds.has(item.id) && <CheckCircle2 className="w-3 h-3 text-white" />}
                      </div>
                    </div>
                  )}
                  {item.backgroundUrl ? (
                    <img src={item.backgroundUrl} alt="History bg" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <div className="w-full h-full bg-zinc-800" />
                  )}
                  
                  {item.avatarUrl && (
                    <div className="absolute bottom-2 left-2 w-8 h-8 rounded-full border-2 border-zinc-900 overflow-hidden z-10">
                      <img src={item.avatarUrl} alt="History avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    </div>
                  )}
                  {(item.frameConfig || item.frameUrl) && (
                    <>
                      {/* SVG Ring */}
                      <div className="absolute -inset-1 z-20 pointer-events-none">
                        {item.frameConfig ? (
                          <SvgRing config={item.frameConfig} />
                        ) : (
                          <svg viewBox="0 0 100 100" className="w-full h-full">
                            <defs>
                              <linearGradient id={`histGrad-${item.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor={item.frameColors?.[0] || GRADIENT_PALETTES[0][0]} />
                                <stop offset="100%" stopColor={item.frameColors?.[2] || GRADIENT_PALETTES[0][2]} />
                              </linearGradient>
                            </defs>
                            
                            {/* Decorative Stars */}
                            <g>
                              <path d="M 15 25 L 17 30 L 22 32 L 17 34 L 15 39 L 13 34 L 8 32 L 13 30 Z" fill={item.frameColors?.[0] || "#ffe4a0"} />
                              <path d="M 85 75 L 87 80 L 92 82 L 87 84 L 85 89 L 83 84 L 78 82 L 83 80 Z" transform="scale(0.7) translate(30, 30)" fill={item.frameColors?.[2] || "#a8a2ff"} />
                            </g>

                            <circle cx="50" cy="50" r="45" fill="none" stroke={`url(#histGrad-${item.id})`} strokeWidth="3" />
                          </svg>
                        )}
                      </div>
                      {/* Pendant */}
                      <div className="absolute -top-3 -right-3 w-8 h-8 z-50 flex items-center justify-center">
                        {item.frameConfig ? (
                          <SvgPendant config={item.frameConfig} />
                        ) : item.frameUrl === 'svg-bunny' ? (
                          <BunnySVG className="w-full h-full drop-shadow-sm" />
                        ) : (
                          <div className="w-full h-full rounded-full overflow-hidden flex items-center justify-center" style={{ mixBlendMode: 'screen' }}>
                            <img 
                              src={item.frameUrl} 
                              alt="History pendant" 
                              className="w-full h-full object-cover scale-110" 
                              style={{ mixBlendMode: 'screen', filter: 'contrast(1.2) brightness(1.1)' }}
                              referrerPolicy="no-referrer" 
                            />
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
