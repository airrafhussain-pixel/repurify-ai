import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import repurposeService from '../services/repurpose.service';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import Card from '../components/common/Card';
import { PLATFORMS } from '../config/constants';
import { timeAgo, copyToClipboard } from '../utils/helpers';
import toast from 'react-hot-toast';
import './OutputsPage.css';

/**
 * HOW BACKEND IS CONNECTED HERE:
 *
 * useQuery(['outputs-gallery', filter, search])
 *   → GET /api/repurpose/outputs?platform=X&limit=50
 *   → repurpose.controller.getAllOutputs()
 *   → MongoDB Output.find({ userId, platform? }).populate('contentId', 'title')
 *   Returns: { outputs: [], pagination: {} }
 *
 * Each output has: { _id, platform, generatedText, score, isFavorited, createdAt,
 *                    contentId: { title } }
 *
 * handleFavorite() → PATCH /api/repurpose/outputs/:id { isFavorited: bool }
 *   Toggles saved state, invalidates query so list refreshes
 *
 * handleDelete() → DELETE /api/repurpose/outputs/:id
 *   Removes from MongoDB, invalidates query
 *
 * Search is client-side (filtering already-loaded outputs) for instant UX.
 * Platform filter is server-side (passed as query param) to keep payloads small.
 */

const FILTER_OPTIONS = [
  { id: 'all',            label: 'All'         },
  { id: 'linkedin',       label: 'LinkedIn'    },
  { id: 'twitter_thread', label: 'Twitter'     },
  { id: 'newsletter',     label: 'Newsletter'  },
  { id: 'blog_summary',   label: 'Blog'        },
  { id: 'hook',           label: 'Hook'        },
];

export default function OutputsPage() {
  const navigate     = useNavigate();
  const queryClient  = useQueryClient();

  const [filter, setFilter]     = useState('all');
  const [search, setSearch]     = useState('');
  const [expanded, setExpanded] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  // Fetch from backend — re-runs when filter changes (server-side platform filter)
  const { data, isLoading } = useQuery({
    queryKey: ['outputs-gallery', filter],
    queryFn:  () => repurposeService.getOutputs({
      platform: filter !== 'all' ? filter : undefined,
      limit: 50,
    }),
  });

  // Client-side search on top of server-filtered results
  const outputs = (data?.outputs || []).filter(o => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      o.generatedText?.toLowerCase().includes(q) ||
      o.contentId?.title?.toLowerCase().includes(q)
    );
  });

  const handleCopy = async (id, text) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedId(id);
      toast.success('Copied!');
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const handleFavorite = async (output) => {
    try {
      await repurposeService.updateOutput(output._id, { isFavorited: !output.isFavorited });
      queryClient.invalidateQueries({ queryKey: ['outputs-gallery'] });
      queryClient.invalidateQueries({ queryKey: ['outputs'] });
      toast.success(output.isFavorited ? 'Removed from saved' : 'Saved!');
    } catch {
      toast.error('Could not update');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this output? This cannot be undone.')) return;
    setDeletingId(id);
    try {
      await repurposeService.deleteOutput(id);
      queryClient.invalidateQueries({ queryKey: ['outputs-gallery'] });
      queryClient.invalidateQueries({ queryKey: ['outputs'] });
      toast.success('Output deleted');
    } catch {
      toast.error('Could not delete');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="outputs-page anim-fadeUp">

      {/* Header */}
      <div className="outputs-page__header stagger">
        <div className="anim-fadeUp">
          <h1 className="outputs-page__title">Outputs</h1>
          <p className="outputs-page__sub">All your generated content in one place.</p>
        </div>
        <Button className="anim-fadeUp" onClick={() => navigate('/editor')} leftIcon="✦">
          New Repurpose
        </Button>
      </div>

      {/* Filters + search */}
      <div className="outputs-filters anim-fadeUp">
        <div className="filter-tabs">
          {FILTER_OPTIONS.map(({ id, label }) => (
            <button key={id}
              className={`filter-tab ${filter === id ? 'filter-tab--active' : ''}`}
              onClick={() => setFilter(id)}>
              {label}
            </button>
          ))}
        </div>
        <div className="outputs-search">
          <span className="outputs-search__icon">🔍</span>
          <input className="outputs-search__input" placeholder="Search outputs…"
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      {/* Stats row */}
      {!isLoading && data && (
        <div className="outputs-stats anim-fadeIn">
          <span className="outputs-stats__count">{data.pagination?.total || 0} total outputs</span>
          {search && <span className="outputs-stats__filtered">· {outputs.length} matching search</span>}
        </div>
      )}

      {/* Content */}
      {isLoading ? (
        <div className="outputs-grid">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="skeleton" style={{ height: 220, borderRadius: 16 }} />
          ))}
        </div>
      ) : outputs.length === 0 ? (
        <EmptyOutputs
          hasFilters={filter !== 'all' || !!search}
          onReset={() => { setFilter('all'); setSearch(''); }}
          onNew={() => navigate('/editor')}
        />
      ) : (
        <div className="outputs-grid stagger">
          {outputs.map(output => (
            <OutputCard
              key={output._id}
              output={output}
              isExpanded={expanded === output._id}
              isCopied={copiedId === output._id}
              isDeleting={deletingId === output._id}
              onExpand={() => setExpanded(expanded === output._id ? null : output._id)}
              onCopy={() => handleCopy(output._id, output.generatedText)}
              onFavorite={() => handleFavorite(output)}
              onDelete={() => handleDelete(output._id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function OutputCard({ output, isExpanded, isCopied, isDeleting, onExpand, onCopy, onFavorite, onDelete }) {
  const platform = PLATFORMS.find(p => p.id === output.platform);
  const preview  = output.generatedText?.slice(0, 180) + (output.generatedText?.length > 180 ? '…' : '');
  const score    = output.score?.overall;

  return (
    <Card className="output-card anim-fadeUp" padding="none">
      {/* Header */}
      <div className="output-card__header">
        <div className="output-card__meta" onClick={onExpand} style={{ cursor:'pointer', flex:1 }}>
          <Badge color={output.platform} size="sm">{platform?.icon} {platform?.label}</Badge>
          {output.contentId?.title && (
            <span className="output-card__source truncate">{output.contentId.title}</span>
          )}
        </div>
        <div className="output-card__header-right">
          {score != null && (
            <div className={`output-score-pill ${score >= 80 ? 'score--high' : score >= 60 ? 'score--mid' : 'score--low'}`}>
              {score}
            </div>
          )}
          <span className="output-card__time">{timeAgo(output.createdAt)}</span>
        </div>
      </div>

      {/* Body */}
      <div className="output-card__body" onClick={onExpand}>
        <pre className="output-card__preview">
          {isExpanded ? output.generatedText : preview}
        </pre>
      </div>

      {/* Score breakdown */}
      {isExpanded && output.score?.readability != null && (
        <div className="output-card__scores">
          <ScorePill label="Readability" value={output.score.readability} />
          <ScorePill label="Engagement"  value={output.score.engagement}  />
          <ScorePill label="Overall"     value={output.score.overall}     />
        </div>
      )}

      {/* Footer */}
      <div className="output-card__footer">
        <button className="output-card__expand-btn" onClick={onExpand}>
          {isExpanded ? 'Show less ↑' : 'Show more ↓'}
        </button>
        <div className="output-card__actions">
          <Button variant="ghost" size="sm" onClick={onCopy} leftIcon={isCopied ? '✓' : '⎘'}>
            {isCopied ? 'Copied' : 'Copy'}
          </Button>
          <Button variant="ghost" size="sm"
            onClick={onFavorite}
            leftIcon={output.isFavorited ? '♥' : '♡'}
            style={{ color: output.isFavorited ? 'var(--accent)' : undefined }}>
            {output.isFavorited ? 'Saved' : 'Save'}
          </Button>
          <Button variant="danger" size="sm" loading={isDeleting} onClick={onDelete}>✕</Button>
        </div>
      </div>
    </Card>
  );
}

function ScorePill({ label, value }) {
  const color = value >= 80 ? 'var(--green)' : value >= 60 ? 'var(--amber)' : 'var(--red)';
  return (
    <div className="score-pill">
      <span className="score-pill__label">{label}</span>
      <span className="score-pill__val" style={{ color }}>{value}</span>
    </div>
  );
}

function EmptyOutputs({ hasFilters, onReset, onNew }) {
  return (
    <div className="empty-outputs anim-scaleIn">
      <div className="empty-outputs__icon">◈</div>
      <h3 className="empty-outputs__title">
        {hasFilters ? 'No outputs match your filters' : 'No outputs yet'}
      </h3>
      <p className="empty-outputs__desc">
        {hasFilters
          ? 'Try adjusting your search or clearing the filter.'
          : 'Generate your first piece of repurposed content to see it here.'}
      </p>
      {hasFilters
        ? <Button variant="secondary" onClick={onReset}>Clear filters</Button>
        : <Button onClick={onNew} leftIcon="✦">Create first output</Button>}
    </div>
  );
}
