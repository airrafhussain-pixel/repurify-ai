import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import contentService from '../services/content.service';
import repurposeService from '../services/repurpose.service';
import brandService from '../services/brand.service';
import Button from '../components/common/Button';
import Textarea from '../components/common/Textarea';
import Input from '../components/common/Input';
import Badge from '../components/common/Badge';
import { PLATFORMS } from '../config/constants';
import { wordCount, copyToClipboard } from '../utils/helpers';
import toast from 'react-hot-toast';
import './EditorPage.css';

/**
 * HOW BACKEND IS CONNECTED HERE:
 *
 * STEP 1 — Save content
 *   contentService.create() → POST /api/content
 *   Backend: Content model saved to MongoDB, wordCount auto-calculated
 *   Returns: { content: { _id, title, rawContent, wordCount, ... } }
 *
 * STEP 2 — Generate outputs
 *   repurposeService.generate(contentId, platforms, brandProfileId)
 *   → POST /api/repurpose { contentId, platforms, brandProfileId }
 *   Backend flow:
 *     1. Validates platforms array
 *     2. Checks monthly quota against User.usage.repurposesThisMonth
 *     3. Loads BrandProfile from MongoDB if brandProfileId provided
 *     4. If content > 4000 tokens: chunks via textChunker → summarises each chunk via Gemini
 *     5. Calls Gemini API in parallel for each platform using promptEngine templates
 *     6. Scores each output via scoring.service (readability + engagement)
 *     7. Saves Output documents to MongoDB
 *     8. Increments user.usage.repurposesThisMonth
 *   Returns: { outputs: [{ _id, platform, generatedText, score }], usage: { used, limit } }
 *
 * STEP 3 — Invalidate cache
 *   queryClient.invalidateQueries(['content', 'outputs', 'user'])
 *   This triggers Dashboard to re-fetch and show updated counts immediately.
 */

const INPUT_TYPES = [
  { id: 'text',       label: 'Paste Text',   icon: '📄' },
  { id: 'transcript', label: 'Transcript',   icon: '🎙' },
];

export default function EditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();
  const queryClient = useQueryClient();

  const [title, setTitle]               = useState('');
  const [inputType, setInputType]       = useState('text');
  const [content, setContent]           = useState('');
  const [selectedPlatforms, setSelected] = useState(['linkedin', 'twitter_thread']);
  const [brandProfileId, setBrandProfileId] = useState('');
  const [brandProfiles, setBrandProfiles]   = useState([]);
  const [saving, setSaving]             = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [savedContentId, setSavedContentId] = useState(id || null);
  const [outputs, setOutputs]           = useState(null);
  const [activeOutput, setActiveOutput] = useState(null);
  const [copiedId, setCopiedId]         = useState(null);

  const wc = wordCount(content);
  const limit = user?.plan === 'agency' ? Infinity : user?.plan === 'pro' ? 100 : 10;
  const used  = user?.usage?.repurposesThisMonth || 0;
  const overQuota = limit !== Infinity && used >= limit;
  const canGenerate = content.trim().length > 50 && selectedPlatforms.length > 0 && !overQuota;

  // Load brand profiles from backend on mount
  useEffect(() => {
    brandService.getAll()
      .then(profiles => {
        setBrandProfiles(profiles);
        const def = profiles.find(p => p.isDefault);
        if (def) setBrandProfileId(def._id);
      })
      .catch(() => {});
  }, []);

  // If editing existing content, load it
  useEffect(() => {
    if (id) {
      contentService.getById(id).then(c => {
        setTitle(c.title || '');
        setInputType(c.inputType);
        setContent(c.rawContent);
        setSavedContentId(c._id);
        if (c.brandProfileId) setBrandProfileId(c.brandProfileId);
      }).catch(() => toast.error('Could not load content'));
    }
  }, [id]);

  const togglePlatform = (pid) =>
    setSelected(prev => prev.includes(pid) ? prev.filter(p => p !== pid) : [...prev, pid]);

  const handleGenerate = async () => {
    if (!canGenerate) return;
    setSaving(true);
    setIsGenerating(false);
    setOutputs(null);

    try {
      // Step 1: Save/update content in MongoDB
      let contentId = savedContentId;
      if (!contentId) {
        const saved = await contentService.create({
          title:      title.trim() || 'Untitled Content',
          inputType,
          rawContent: content,
          brandProfileId: brandProfileId || null,
        });
        contentId = saved._id;
        setSavedContentId(contentId);
      }

      setSaving(false);
      setIsGenerating(true);

      // Step 2: Call Gemini via backend — this is the real AI call
      const result = await repurposeService.generate(
        contentId,
        selectedPlatforms,
        brandProfileId || null
      );

      // Step 3: Store outputs in component state for display
      const outputMap = {};
      result.outputs.forEach(o => { outputMap[o.platform] = o; });
      setOutputs(outputMap);
      setActiveOutput(selectedPlatforms[0]);

      // Step 4: Refresh cache so Dashboard shows updated counts
      queryClient.invalidateQueries({ queryKey: ['content'] });
      queryClient.invalidateQueries({ queryKey: ['outputs'] });
      await refreshUser(); // Update usage counter in sidebar

      toast.success(`Generated ${result.outputs.length} output${result.outputs.length !== 1 ? 's' : ''}!`);
    } catch (err) {
      const msg = err?.response?.data?.message || 'Generation failed. Please try again.';
      toast.error(msg);
      if (err?.response?.status === 429) {
        toast.error('Monthly limit reached. Please upgrade your plan.', { duration: 5000 });
      }
    } finally {
      setSaving(false);
      setIsGenerating(false);
    }
  };

  const handleCopy = async (pid) => {
    const text = outputs?.[pid]?.generatedText;
    if (!text) return;
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedId(pid);
      toast.success('Copied to clipboard');
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const handleFavorite = async (pid) => {
    const output = outputs?.[pid];
    if (!output?._id) return;
    try {
      const updated = await repurposeService.updateOutput(output._id, { isFavorited: !output.isFavorited });
      setOutputs(prev => ({ ...prev, [pid]: updated }));
      toast.success(updated.isFavorited ? 'Saved to favorites' : 'Removed from favorites');
      queryClient.invalidateQueries({ queryKey: ['outputs'] });
    } catch {
      toast.error('Could not update');
    }
  };

  const isLoading = saving || isGenerating;

  return (
    <div className="editor-page anim-fadeUp">
      <div className="editor-page__header stagger">
        <div className="anim-fadeUp">
          <h1 className="editor-page__title">Repurpose Content</h1>
          <p className="editor-page__sub">Paste your content, pick formats, generate.</p>
        </div>
        {overQuota && (
          <div className="editor-page__quota-warn anim-scaleIn">
            ⚠ Monthly limit reached — <button onClick={() => navigate('/pricing')} className="editor-page__upgrade-link">Upgrade plan</button>
          </div>
        )}
      </div>

      <div className={`editor-layout ${isLoading ? 'editor-layout--generating' : ''} ${outputs ? 'editor-layout--has-output' : ''}`}>

        {/* ── Input panel ── */}
        <div className="editor-input-panel anim-fadeUp">
          <Input label="Title (optional)" placeholder="e.g. My latest blog post"
            value={title} onChange={e => setTitle(e.target.value)} />

          <div className="input-type-tabs">
            {INPUT_TYPES.map(({ id: tid, label, icon }) => (
              <button key={tid}
                className={`input-type-tab ${inputType === tid ? 'input-type-tab--active' : ''}`}
                onClick={() => setInputType(tid)}>
                <span>{icon}</span> {label}
              </button>
            ))}
          </div>

          <div className="editor-textarea-wrap">
            <Textarea
              placeholder={inputType === 'text'
                ? 'Paste your blog post, article, or any long-form text here...'
                : 'Paste your podcast or interview transcript here...'}
              value={content}
              onChange={e => setContent(e.target.value)}
              className="editor-textarea"
            />
            <div className="editor-textarea__meta">
              <span className={`word-count ${wc > 5000 ? 'word-count--warn' : ''}`}>
                {wc.toLocaleString()} words
              </span>
              {wc > 5000 && <span className="word-count__note">Will be chunked automatically ✓</span>}
            </div>
          </div>

          {/* Brand profile selector */}
          {brandProfiles.length > 0 && (
            <div className="brand-selector">
              <p className="brand-selector__label">Brand Voice</p>
              <select className="brand-selector__select"
                value={brandProfileId} onChange={e => setBrandProfileId(e.target.value)}>
                <option value="">None (default tone)</option>
                {brandProfiles.map(p => (
                  <option key={p._id} value={p._id}>{p.name} — {p.tone}</option>
                ))}
              </select>
            </div>
          )}

          {/* Platform selector */}
          <div className="platform-selector">
            <p className="platform-selector__label">Output formats</p>
            <div className="platform-selector__grid">
              {PLATFORMS.map(({ id: pid, label, icon }) => (
                <button key={pid}
                  className={`platform-chip ${selectedPlatforms.includes(pid) ? 'platform-chip--selected' : ''}`}
                  onClick={() => togglePlatform(pid)}>
                  <span className="platform-chip__icon">{icon}</span>
                  <span className="platform-chip__label">{label}</span>
                  {selectedPlatforms.includes(pid) && <span className="platform-chip__check">✓</span>}
                </button>
              ))}
            </div>
          </div>

          <div className="editor-actions">
            <Button onClick={handleGenerate} loading={isLoading} disabled={!canGenerate}
              size="lg" fullWidth leftIcon={!isLoading ? '✦' : undefined}>
              {saving ? 'Saving...' : isGenerating ? 'Generating with AI…'
                : `Generate ${selectedPlatforms.length > 0 ? `(${selectedPlatforms.length})` : ''}`}
            </Button>
            {!canGenerate && !isLoading && (
              <p className="editor-actions__hint">
                {overQuota ? 'Monthly limit reached'
                  : content.trim().length === 0 ? 'Paste content above to start'
                  : content.trim().length < 50 ? 'Add at least 50 characters'
                  : 'Select at least one platform'}
              </p>
            )}
          </div>
        </div>

        {/* ── Output panel ── */}
        <div className="editor-output-panel">
          {isGenerating && <GeneratingState platforms={selectedPlatforms} />}
          {!isGenerating && !outputs && <OutputPlaceholder />}
          {!isGenerating && outputs && (
            <div className="output-results anim-fadeUp">
              <div className="output-tabs">
                {selectedPlatforms.map(pid => {
                  const p = PLATFORMS.find(pl => pl.id === pid);
                  return (
                    <button key={pid}
                      className={`output-tab ${activeOutput === pid ? 'output-tab--active' : ''}`}
                      onClick={() => setActiveOutput(pid)}>
                      <span>{p?.icon}</span>
                      <span className="output-tab__label">{p?.label}</span>
                    </button>
                  );
                })}
              </div>

              {activeOutput && outputs[activeOutput] && (
                <div className="output-body anim-scaleIn" key={activeOutput}>
                  <div className="output-body__header">
                    <div className="output-body__meta">
                      <Badge color={activeOutput} size="md">
                        {PLATFORMS.find(p => p.id === activeOutput)?.label}
                      </Badge>
                      {outputs[activeOutput]?.score?.overall && (
                        <div className="output-score">
                          <span className="output-score__label">Score</span>
                          <span className={`output-score__val ${
                            outputs[activeOutput].score.overall >= 80 ? 'output-score__val--high'
                            : outputs[activeOutput].score.overall >= 60 ? 'output-score__val--mid'
                            : 'output-score__val--low'
                          }`}>
                            {outputs[activeOutput].score.overall}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="output-body__actions">
                      <Button variant="ghost" size="sm"
                        onClick={() => handleCopy(activeOutput)}
                        leftIcon={copiedId === activeOutput ? '✓' : '⎘'}>
                        {copiedId === activeOutput ? 'Copied!' : 'Copy'}
                      </Button>
                      <Button variant="ghost" size="sm"
                        onClick={() => handleFavorite(activeOutput)}
                        leftIcon={outputs[activeOutput]?.isFavorited ? '♥' : '♡'}>
                        {outputs[activeOutput]?.isFavorited ? 'Saved' : 'Save'}
                      </Button>
                    </div>
                  </div>
                  <div className="output-body__text">
                    <pre className="output-pre">{outputs[activeOutput]?.generatedText}</pre>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function GeneratingState({ platforms }) {
  return (
    <div className="generating-state anim-fadeIn">
      <div className="generating-state__orb" />
      <div className="generating-state__inner">
        <div className="generating-spinner" />
        <p className="generating-state__title">AI is working…</p>
        <p className="generating-state__sub">Crafting {platforms.length} format{platforms.length !== 1 ? 's' : ''} for you</p>
        <div className="generating-state__chips">
          {platforms.map(pid => {
            const p = PLATFORMS.find(pl => pl.id === pid);
            return <span key={pid} className="generating-chip">{p?.icon} {p?.label}</span>;
          })}
        </div>
      </div>
    </div>
  );
}

function OutputPlaceholder() {
  return (
    <div className="output-placeholder">
      <div className="output-placeholder__icon">◈</div>
      <p className="output-placeholder__title">Your outputs will appear here</p>
      <p className="output-placeholder__sub">Paste content, select formats, and hit Generate</p>
    </div>
  );
}
