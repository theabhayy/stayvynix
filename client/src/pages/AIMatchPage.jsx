import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import api from '../lib/api';
import PropertyCard from '../components/property/PropertyCard';
import { PropertyCardSkeleton } from '../components/shared/SkeletonLoader';
import { Helmet } from 'react-helmet-async';
import './AIMatchPage.css';

const STEPS = [
  {
    id: 'mood', title: "What's your vibe?", subtitle: 'How are you feeling about this trip?',
    options: [
      { value: 'relaxed', label: 'Relaxed & Peaceful', emoji: '😌', color: '#10b981' },
      { value: 'adventurous', label: 'Adventurous', emoji: '🏔️', color: '#f59e0b' },
      { value: 'romantic', label: 'Romantic', emoji: '💕', color: '#ec4899' },
      { value: 'social', label: 'Social & Fun', emoji: '🎉', color: '#8b5cf6' },
      { value: 'focused', label: 'Focus & Work', emoji: '💼', color: '#6366f1' },
      { value: 'family', label: 'Family Time', emoji: '👨‍👩‍👧', color: '#06b6d4' },
    ],
  },
  {
    id: 'purpose', title: 'Trip purpose', subtitle: "What's the main goal of your trip?",
    options: [
      { value: 'vacation', label: 'Full vacation', emoji: '🌴' },
      { value: 'workation', label: 'Workation', emoji: '💻' },
      { value: 'romantic', label: 'Romantic getaway', emoji: '🌹' },
      { value: 'adventure', label: 'Adventure', emoji: '⛺' },
      { value: 'family', label: 'Family trip', emoji: '👪' },
      { value: 'solo', label: 'Solo exploration', emoji: '🧭' },
    ],
  },
  {
    id: 'environment', title: 'Environment preference', subtitle: 'Where do you want to be?',
    options: [
      { value: 'beach', label: 'Beach & Ocean', emoji: '🏖️' },
      { value: 'mountain', label: 'Mountains', emoji: '⛰️' },
      { value: 'city', label: 'City Life', emoji: '🏙️' },
      { value: 'forest', label: 'Forest & Nature', emoji: '🌲' },
      { value: 'desert', label: 'Desert', emoji: '🏜️' },
      { value: 'anywhere', label: 'Surprise me!', emoji: '🎲' },
    ],
  },
  {
    id: 'budget', title: 'Nightly budget', subtitle: 'What are you comfortable spending per night?',
    type: 'budget',
  },
  {
    id: 'style', title: 'Travel style', subtitle: 'How do you prefer to stay?',
    options: [
      { value: 'luxury', label: 'Luxury', emoji: '✨', desc: 'Premium amenities, 5-star experience' },
      { value: 'boutique', label: 'Boutique', emoji: '🏡', desc: 'Unique, character-rich properties' },
      { value: 'mid-range', label: 'Comfortable', emoji: '🛋️', desc: 'Great value, solid amenities' },
      { value: 'budget', label: 'Budget', emoji: '🎒', desc: 'Clean, functional, affordable' },
    ],
  },
];

export default function AIMatchPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [results, setResults] = useState(null);
  const [budget, setBudget] = useState([50, 300]);

  const matchMutation = useMutation({
    mutationFn: (data) => api.post('/ai/matchmaking', data).then(r => r.data.data),
    onSuccess: (data) => setResults(data),
  });

  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;

  const select = (val) => {
    setAnswers(a => ({ ...a, [current.id]: val }));
  };

  const next = () => {
    if (current.type === 'budget') setAnswers(a => ({ ...a, budget: { min: budget[0], max: budget[1] } }));
    if (isLast) {
      const payload = { ...answers, budget: { min: budget[0], max: budget[1] } };
      matchMutation.mutate(payload);
    } else {
      setStep(s => s + 1);
    }
  };

  const canNext = current.type === 'budget' || !!answers[current.id];

  if (matchMutation.isSuccess && results) {
    return <AIResults results={results} onReset={() => { setResults(null); setStep(0); setAnswers({}); matchMutation.reset(); }} />;
  }

  return (
    <>
      <Helmet><title>AI Stay Matchmaking — Stayvynix</title></Helmet>
      <div className="ai-match-page">
        {/* Background */}
        <div className="ai-match-bg">
          <div className="ai-orb ai-orb-1" />
          <div className="ai-orb ai-orb-2" />
        </div>

        <div className="ai-match-container">
          {/* Progress */}
          <div className="ai-progress">
            {STEPS.map((s, i) => (
              <div key={s.id} className={`ai-progress-dot ${i <= step ? 'active' : ''} ${i < step ? 'done' : ''}`}>
                {i < step ? <Check size={12} /> : i + 1}
              </div>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              className="ai-step"
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.3 }}
            >
              <div className="ai-step-badge"><Sparkles size={16} /> AI Curator</div>
              <h2 className="ai-step-title">{current.title}</h2>
              <p className="ai-step-subtitle">{current.subtitle}</p>

              {current.type === 'budget' ? (
                <div className="budget-selector">
                  <div className="budget-display">
                    <span>${budget[0]}</span>
                    <span className="budget-to">to</span>
                    <span>${budget[1]}</span>
                    <span className="budget-night">per night</span>
                  </div>
                  <div className="budget-slider-row">
                    <input type="range" min={25} max={200} value={budget[0]} onChange={e => setBudget(b => [+e.target.value, Math.max(+e.target.value+25, b[1])])} className="budget-range" />
                    <input type="range" min={50} max={2000} value={budget[1]} onChange={e => setBudget(b => [Math.min(b[0], +e.target.value-25), +e.target.value])} className="budget-range" />
                  </div>
                  <div className="budget-presets">
                    {[{ label: 'Budget', range: [25, 100] }, { label: 'Mid-range', range: [100, 300] }, { label: 'Luxury', range: [300, 1000] }, { label: 'Ultra-luxury', range: [1000, 2000] }].map(p => (
                      <button key={p.label} className={`chip ${budget[0] === p.range[0] && budget[1] === p.range[1] ? 'active' : ''}`} onClick={() => setBudget(p.range)}>{p.label}</button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className={`ai-options ${current.options.length <= 4 ? 'ai-options-2col' : 'ai-options-3col'}`}>
                  {current.options.map(opt => (
                    <motion.button
                      key={opt.value}
                      className={`ai-option ${answers[current.id] === opt.value ? 'selected' : ''}`}
                      style={{ '--opt-color': opt.color }}
                      onClick={() => select(opt.value)}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                    >
                      <span className="ai-option-emoji">{opt.emoji}</span>
                      <span className="ai-option-label">{opt.label}</span>
                      {opt.desc && <span className="ai-option-desc">{opt.desc}</span>}
                      {answers[current.id] === opt.value && <div className="ai-option-check"><Check size={16} /></div>}
                    </motion.button>
                  ))}
                </div>
              )}

              <div className="ai-step-actions">
                {step > 0 && (
                  <button className="btn btn-secondary" onClick={() => setStep(s => s - 1)}>
                    <ArrowLeft size={16} /> Back
                  </button>
                )}
                <motion.button
                  className="btn btn-primary btn-lg"
                  onClick={next}
                  disabled={!canNext || matchMutation.isPending}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                >
                  {matchMutation.isPending ? (
                    <><div className="loader-ring" style={{ width: 20, height: 20, borderWidth: 2 }} /> Finding matches...</>
                  ) : isLast ? (
                    <><Sparkles size={18} /> Find My Perfect Stay</>
                  ) : (
                    <>Next <ArrowRight size={16} /></>
                  )}
                </motion.button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </>
  );
}

function AIResults({ results, onReset }) {
  return (
    <div className="ai-results-page">
      <div className="container">
        <div className="ai-results-header">
          <div className="ai-results-badge"><Sparkles size={16} /> AI Recommendations</div>
          <h2 className="ai-results-title">Your perfect matches ✦</h2>
          {results.summary && <p className="ai-results-summary">{results.summary}</p>}
          <button className="btn btn-secondary" onClick={onReset}><ArrowLeft size={16} /> Start over</button>
        </div>

        {results.recommendations?.map((rec, ri) => (
          <div key={ri} className="ai-rec-group">
            <div className="ai-rec-header">
              <div className="ai-match-score">{rec.matchScore}% match</div>
              <div className="ai-rec-vibe">"{rec.vibe}"</div>
            </div>
            <p className="ai-rec-reason">{rec.matchReason}</p>
            {rec.aiInsight && (
              <div className="ai-insight"><Sparkles size={14} /> <strong>AI Insight:</strong> {rec.aiInsight}</div>
            )}
            <div className="grid-4">
              {rec.properties?.length > 0
                ? rec.properties.map((p, pi) => <PropertyCard key={p._id} property={p} index={pi} />)
                : <PropertyCardSkeleton />
              }
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
