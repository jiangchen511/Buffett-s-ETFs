"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TrendingUp, TrendingDown, DollarSign, Target, ShieldAlert, ChevronRight, Info, Share2, Check } from "lucide-react";

interface TargetConfig {
  priceRise: number;
  sellPercent: number;
}

interface StopConfig {
  priceDrop: number;
  sellPercent: number;
}

const CountUpNumber = ({ value, prefix = "", suffix = "", decimals = 2 }: { value: number; prefix?: string; suffix?: string; decimals?: number }) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    // 确保 value 是有限数值，防止出现 NaN 或 Infinity
    const targetValue = isFinite(value) ? value : 0;
    let startFrameValue = displayValue;
    const endValue = targetValue;
    const duration = 800; // 稍微加快动画速度，减少波动感
    const startTime = performance.now();

    const animate = (now: number) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const easeProgress = 1 - Math.pow(1 - progress, 4); // 使用更快的 easeOut
      const current = startFrameValue + (endValue - startFrameValue) * easeProgress;
      
      if (progress < 1) {
        setDisplayValue(current);
        requestAnimationFrame(animate);
      } else {
        setDisplayValue(endValue);
      }
    };

    requestAnimationFrame(animate);
  }, [value]);

  // 核心修复：确保在任何波动瞬间，数值都严格遵守小数点位数限制，且绝不出现溢出省略
  const formattedNumber = useMemo(() => {
    if (!isFinite(displayValue)) return "0";
    
    // 强制截断到指定位数
    const factor = Math.pow(10, decimals);
    const roundedValue = Math.round(displayValue * factor) / factor;
    
    return roundedValue.toLocaleString('zh-CN', { 
      minimumFractionDigits: 0, 
      maximumFractionDigits: decimals 
    });
  }, [displayValue, decimals]);

  return (
    <span className="tabular-nums">
      {prefix}{formattedNumber}{suffix}
    </span>
  );
};

export default function SmartStockExitCalculator() {
  const [principal, setPrincipal] = useState<number>(10000);
  const [buyPrice, setBuyPrice] = useState<number>(100);
  
  const [target1, setTarget1] = useState<TargetConfig>({ priceRise: 10, sellPercent: 50 });
  const [target2, setTarget2] = useState<TargetConfig>({ priceRise: 20, sellPercent: 100 });
  
  const [stop1, setStop1] = useState<StopConfig>({ priceDrop: 5, sellPercent: 50 });
  const [stop2, setStop2] = useState<StopConfig>({ priceDrop: 10, sellPercent: 100 });
  const [copied, setCopied] = useState(false);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const results = useMemo(() => {
    // 基础验证：确保买入价格不为0
    const safeBuyPrice = buyPrice || 0.0001;
    const shares = principal / safeBuyPrice;
    
    // 止盈逻辑
    // 触发价 = 买入价 * (1 + 涨幅%)
    const t1Price = safeBuyPrice * (1 + target1.priceRise / 100);
    const t1SharesToSell = shares * (target1.sellPercent / 100);
    const t1PnL = (t1Price - safeBuyPrice) * t1SharesToSell;
    
    const t2Price = safeBuyPrice * (1 + target2.priceRise / 100);
    const t2SharesRemaining = shares - t1SharesToSell;
    const t2PnL = (t2Price - safeBuyPrice) * t2SharesRemaining;
    
    // 止损逻辑
    // 触发价 = 买入价 * (1 - 跌幅%)
    const s1Price = safeBuyPrice * (1 - stop1.priceDrop / 100);
    const s1SharesToSell = shares * (stop1.sellPercent / 100);
    const s1PnL = (s1Price - safeBuyPrice) * s1SharesToSell;
    
    const s2Price = safeBuyPrice * (1 - stop2.priceDrop / 100);
    const s2SharesRemaining = shares - s1SharesToSell;
    const s2PnL = (s2Price - safeBuyPrice) * s2SharesRemaining;

    return {
      t1: { 
        price: t1Price, 
        pnl: t1PnL,
        roi: (t1PnL / principal) * 100 
      },
      t2: { 
        price: t2Price, 
        totalValue: principal + t1PnL + t2PnL,
        totalPnL: t1PnL + t2PnL,
        roi: ((t1PnL + t2PnL) / principal) * 100
      },
      s1: { 
        price: s1Price, 
        pnl: s1PnL,
        roi: (s1PnL / principal) * 100
      },
      s2: { 
        price: s2Price, 
        totalValue: principal + s1PnL + s2PnL,
        totalPnL: s1PnL + s2PnL,
        roi: ((s1PnL + s2PnL) / principal) * 100
      },
    };
  }, [principal, buyPrice, target1, target2, stop1, stop2]);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="w-full max-w-6xl glass-card rounded-[48px] overflow-hidden flex flex-col lg:flex-row shadow-2xl relative"
      >
        {/* Decorative Background Glows */}
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-rose-500/10 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-emerald-500/10 blur-[120px] rounded-full pointer-events-none" />

        {/* Left Side: Inputs */}
        <div className="lg:w-1/2 p-8 sm:p-14 flex flex-col justify-start border-b lg:border-b-0 lg:border-r border-white/5 relative overflow-hidden">
          {/* Decorative Background for Left */}
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-rose-500/0 via-rose-500/20 to-rose-500/0" />
          
          <header className="mb-12 relative">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-3 text-rose-500 mb-3 font-bold">
                <span className="w-8 h-[2px] bg-rose-500/30 rounded-full" />
                <span className="uppercase tracking-[0.3em] text-[10px] opacity-70">Professional Suite</span>
              </div>
              <button 
                onClick={handleShare}
                className="group relative flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full transition-all duration-300 active:scale-95"
              >
                <AnimatePresence mode="wait">
                  {copied ? (
                    <motion.div
                      key="check"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="flex items-center gap-2"
                    >
                      <Check size={14} className="text-emerald-400" />
                      <span className="text-[10px] font-black text-emerald-400 uppercase tracking-wider">已复制</span>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="share"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="flex items-center gap-2"
                    >
                      <Share2 size={14} className="text-gray-400 group-hover:text-white transition-colors" />
                      <span className="text-[10px] font-black text-gray-400 group-hover:text-white uppercase tracking-wider transition-colors">分享系统</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </button>
            </div>
            <h1 className="text-4xl sm:text-6xl font-black tracking-tighter mb-6 leading-[1.05]">
              止盈止损<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-400 via-orange-400 to-rose-500">量化计算器</span>
            </h1>
            <p className="text-gray-400 text-sm sm:text-base leading-relaxed max-w-md font-medium opacity-60">
              采用多维阶梯式策略，助您在波动市场中精准控制风险，锁定每一分收益。
            </p>
          </header>

          <div className="space-y-12 relative">
            <section className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8">
                <div className="group relative">
                  <label className="block text-[10px] font-black text-gray-500 mb-3 group-focus-within:text-rose-400 transition-colors uppercase tracking-widest opacity-70">
                    投资本金 (¥)
                  </label>
                  <input 
                    type="number" 
                    value={principal}
                    onChange={(e) => setPrincipal(Number(e.target.value))}
                    className="w-full bg-white/[0.02] border border-white/5 rounded-2xl px-6 py-5 text-2xl font-black input-focus-effect placeholder:text-white/5 transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>
                
                <div className="group relative">
                  <div className="flex justify-between items-center mb-3">
                    <label className="block text-[10px] font-black text-gray-500 group-focus-within:text-rose-400 transition-colors uppercase tracking-widest opacity-70">
                      买入单价 / 成本
                    </label>
                    <div className="relative group/info">
                      <Info size={14} className="text-gray-600 cursor-help hover:text-white transition-colors" />
                      <div className="absolute bottom-full right-0 mb-4 w-64 p-5 bg-[#0a0a0a] border border-white/10 rounded-[24px] text-[11px] text-gray-400 opacity-0 invisible group-hover/info:opacity-100 group-hover/info:visible transition-all z-20 shadow-3xl backdrop-blur-2xl leading-relaxed">
                        支持股票、基金净值、加密货币等。系统将基于此成本计算阶梯止盈位。
                      </div>
                    </div>
                  </div>
                  <input 
                    type="number" 
                    value={buyPrice}
                    onChange={(e) => setBuyPrice(Number(e.target.value))}
                    className="w-full bg-white/[0.02] border border-white/5 rounded-2xl px-6 py-5 text-2xl font-black input-focus-effect placeholder:text-white/5 transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                </div>
              </div>
            </section>

            <div className="grid grid-cols-1 gap-10 pt-10 border-t border-white/5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-10 sm:gap-12">
                {/* Take Profit Controls */}
                <div className="space-y-8">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 backdrop-blur-md shadow-lg shadow-rose-500/5">
                      <TrendingUp size={16} className="text-rose-500" />
                    </div>
                    <h2 className="text-[10px] font-black text-rose-500 uppercase tracking-[0.3em] opacity-80">
                      止盈阶梯策略
                    </h2>
                  </div>
                  <div className="space-y-8">
                    <div className="space-y-4">
                      <div className="flex justify-between text-[10px] font-black">
                        <span className="text-gray-500 tracking-wider">一阶段 (+{target1.priceRise}%)</span>
                        <span className="text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded">减仓 {target1.sellPercent}%</span>
                      </div>
                      <input 
                        type="range" 
                        min="1" max="100" 
                        value={target1.priceRise}
                        onChange={(e) => setTarget1({...target1, priceRise: Number(e.target.value)})}
                        className="w-full accent-rose-500 bg-white/5 h-1.5 rounded-lg appearance-none cursor-pointer hover:bg-white/10 transition-colors"
                      />
                    </div>
                    <div className="space-y-4">
                      <div className="flex justify-between text-[10px] font-black">
                        <span className="text-gray-500 tracking-wider">二阶段 (+{target2.priceRise}%)</span>
                        <span className="text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded font-black">全额清仓</span>
                      </div>
                      <input 
                        type="range" 
                        min={target1.priceRise + 1} max="300" 
                        value={target2.priceRise}
                        onChange={(e) => setTarget2({...target2, priceRise: Number(e.target.value)})}
                        className="w-full accent-rose-500 bg-white/5 h-1.5 rounded-lg appearance-none cursor-pointer hover:bg-white/10 transition-colors"
                      />
                    </div>
                  </div>
                </div>

                {/* Stop Loss Controls */}
                <div className="space-y-8">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 backdrop-blur-md shadow-lg shadow-emerald-500/5">
                      <TrendingDown size={16} className="text-emerald-500" />
                    </div>
                    <h2 className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.3em] opacity-80">
                      止损防线配置
                    </h2>
                  </div>
                  <div className="space-y-8">
                    <div className="space-y-4">
                      <div className="flex justify-between text-[10px] font-black">
                        <span className="text-gray-500 tracking-wider">一阶段 (-{stop1.priceDrop}%)</span>
                        <span className="text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">减仓 {stop1.sellPercent}%</span>
                      </div>
                      <input 
                        type="range" 
                        min="1" max="50" 
                        value={stop1.priceDrop}
                        onChange={(e) => setStop1({...stop1, priceDrop: Number(e.target.value)})}
                        className="w-full accent-emerald-500 bg-white/5 h-1.5 rounded-lg appearance-none cursor-pointer hover:bg-white/10 transition-colors"
                      />
                    </div>
                    <div className="space-y-4">
                      <div className="flex justify-between text-[10px] font-black">
                        <span className="text-gray-500 tracking-wider">二阶段 (-{stop2.priceDrop}%)</span>
                        <span className="text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">清仓止损</span>
                      </div>
                      <input 
                        type="range" 
                        min={stop1.priceDrop + 1} max="99" 
                        value={stop2.priceDrop}
                        onChange={(e) => setStop2({...stop2, priceDrop: Number(e.target.value)})}
                        className="w-full accent-emerald-500 bg-white/5 h-1.5 rounded-lg appearance-none cursor-pointer hover:bg-white/10 transition-colors"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Results */}
        <div className="lg:w-1/2 bg-white/[0.01] p-8 sm:p-14 flex flex-col justify-start relative">
          {/* Decorative Background for Right */}
          <div className="absolute inset-0 bg-gradient-to-br from-rose-500/[0.02] via-transparent to-emerald-500/[0.02] pointer-events-none" />
          
          <div className="relative flex-1">
            <div className="flex items-center justify-between mb-12">
              <h2 className="text-[10px] font-black tracking-[0.4em] uppercase text-gray-500 flex items-center gap-3 opacity-70">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse shadow-[0_0_10px_rgba(244,63,94,0.5)]" />
                实时测算报告
              </h2>
              <div className="text-[9px] font-black text-gray-600 border border-white/5 px-3 py-1 rounded-full bg-white/5 tracking-wider">
                AUTO-SYNCED
              </div>
            </div>

            <div className="space-y-12">
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-rose-500/20 to-transparent" />
                  <h3 className="text-[9px] font-black text-rose-500/80 uppercase tracking-[0.3em]">止盈预演</h3>
                  <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-rose-500/20 to-transparent" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <ResultCard 
                    label="一阶段目标价" 
                    value={results.t1.price} 
                    pnl={results.t1.pnl} 
                    roi={results.t1.roi}
                    color="rose" 
                  />
                  <ResultCard 
                    label="最终获利预估" 
                    value={results.t2.totalValue} 
                    pnl={results.t2.totalPnL} 
                    roi={results.t2.roi}
                    color="rose" 
                    isTotal 
                  />
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent" />
                  <h3 className="text-[9px] font-black text-emerald-500/80 uppercase tracking-[0.3em]">风险控制</h3>
                  <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <ResultCard 
                    label="一阶段预警价" 
                    value={results.s1.price} 
                    pnl={results.s1.pnl} 
                    roi={results.s1.roi}
                    color="emerald" 
                  />
                  <ResultCard 
                    label="最大潜在回撤" 
                    value={results.s2.totalValue} 
                    pnl={results.s2.totalPnL} 
                    roi={results.s2.roi}
                    color="emerald" 
                    isTotal 
                  />
                </div>
              </div>
            </div>
          </div>

          {/* New Integrated Risk Warning - Less abrupt, more footer-like */}
          <div className="mt-12 relative">
            <div className="flex items-center gap-4 mb-4">
              <div className="h-[1px] flex-1 bg-white/5" />
              <ShieldAlert size={14} className="text-gray-600" />
              <div className="h-[1px] flex-1 bg-white/5" />
            </div>
            <p className="text-[10px] text-gray-600 leading-relaxed text-center font-medium max-w-sm mx-auto opacity-60 group-hover:opacity-100 transition-opacity">
              投资有风险，决策需谨慎。本工具仅基于数学模型进行理论测算，不构成任何实际投资建议或收益保证。
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function ResultCard({ label, value, pnl, roi, color, isTotal = false }: { 
  label: string; 
  value: number; 
  pnl: number; 
  roi: number;
  color: 'rose' | 'emerald';
  isTotal?: boolean;
}) {
  const isPositive = pnl >= 0;
  
  return (
    <motion.div 
      layout
      whileHover={{ y: -4, scale: 1.02 }}
      className={`p-6 sm:p-7 rounded-[32px] transition-all duration-500 relative group/card flex flex-col justify-between h-full overflow-hidden ${
        isTotal 
          ? color === 'rose' 
            ? 'bg-rose-500/[0.08] border border-rose-500/20 shadow-[0_20px_40px_rgba(244,63,94,0.15)]' 
            : 'bg-emerald-500/[0.08] border border-emerald-500/20 shadow-[0_20px_40px_rgba(16,185,129,0.15)]'
          : 'bg-white/[0.02] border border-white/5 hover:bg-white/[0.05] hover:border-white/10 shadow-xl'
      }`}
    >
      <div className="min-w-0">
        <div className="flex justify-between items-start mb-6">
          <span className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] group-hover/card:text-gray-400 transition-colors truncate pr-2">{label}</span>
          <div className={`w-2 h-2 mt-1 shrink-0 rounded-full ${color === 'rose' ? 'bg-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.6)]' : 'bg-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.6)]'}`} />
        </div>
        <div 
          className="font-black tracking-tighter mb-4 group-hover/card:scale-[1.02] origin-left transition-transform leading-none text-[clamp(1.1rem,3.5vw,2rem)]"
          title={isFinite(value) ? Number(value.toFixed(2)).toLocaleString('zh-CN', { minimumFractionDigits: 0, maximumFractionDigits: 2 }) : '0'}
        >
          <CountUpNumber value={value} prefix="¥" />
        </div>
      </div>

      <div className={`mt-auto pt-5 border-t border-white/5 grid grid-cols-[1fr,auto] gap-3 items-end ${color === 'rose' ? 'text-rose-400' : 'text-emerald-400'}`}>
        <div className="flex flex-col gap-1 min-w-0 overflow-hidden">
          <span className="opacity-30 font-bold text-[8px] uppercase tracking-[0.2em] truncate">预估损益 (CNY)</span>
          <div className="font-black text-sm sm:text-base leading-none flex items-baseline gap-0.5">
            <span className="text-[10px] opacity-60 mr-0.5 shrink-0">{isPositive ? "+" : ""}</span>
            <span className="whitespace-nowrap">
              <CountUpNumber value={pnl} />
            </span>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1.5 shrink-0">
          <span className="opacity-30 font-bold text-[8px] uppercase tracking-[0.2em]">预期回报</span>
          <span className="px-2 py-1 rounded-lg bg-white/5 text-[11px] sm:text-[12px] font-black border border-white/5 group-hover/card:bg-white/10 group-hover/card:border-white/10 transition-all tabular-nums leading-none whitespace-nowrap">
            {roi.toFixed(2)}%
          </span>
        </div>
      </div>
    </motion.div>
  );
}
