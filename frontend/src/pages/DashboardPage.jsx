import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../context/AuthContext';
import contentService from '../services/content.service';
import repurposeService from '../services/repurpose.service';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import { timeAgo, truncate } from '../utils/helpers';
import { PLATFORMS, APP_NAME } from '../config/constants';
import './DashboardPage.css';

/**
 * HOW BACKEND IS CONNECTED HERE:
 *
 * useQuery(['content'])  → GET /api/content?limit=5
 *   Backend: content.controller.getAllContent() → MongoDB Content.find({ userId })
 *   Returns user's 5 most recent content pieces with pagination info
 *
 * useQuery(['outputs']) → GET /api/repurpose/outputs?limit=100
 *   Backend: repurpose.controller.getAllOutputs() → MongoDB Output.find({ userId })
 *   Returns all generated outputs so we can count totals and platform breakdowns
 *
 * React Query caches for 5 min (configured in App.jsx QueryClient).
 * After generating new content, EditorPage calls queryClient.invalidateQueries(['content','outputs'])
 * which triggers a fresh fetch here automatically — no page refresh needed.
 */

const QUICK_ACTIONS = [
  { label: 'Paste & Repurpose', icon: '✦', desc: 'Paste text and generate instantly', to: '/editor',  variant: 'primary'   },
  { label: 'Set Brand Voice',   icon: '◉', desc: 'Define your tone and style',        to: '/brand',   variant: 'secondary' },
  { label: 'View All Outputs',  icon: '◈', desc: 'Browse all your generated content', to: '/outputs', variant: 'secondary' },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const hour     = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const firstName = user?.name?.split(' ')[0] || 'there';

  const { data: contentData, isLoading: loadingContent } = useQuery({
    queryKey: ['content'],
    queryFn:  () => contentService.getAll({ limit: 5 }),
  });

  const { data: outputsData, isLoading: loadingOutputs } = useQuery({
    queryKey: ['outputs'],
    queryFn:  () => repurposeService.getOutputs({ limit: 100 }),
  });

  const recentContent  = contentData?.content || [];
  const allOutputs     = outputsData?.outputs  || [];
  const totalContent   = contentData?.pagination?.total || 0;
  const totalOutputs   = outputsData?.pagination?.total || 0;
  const favorited      = allOutputs.filter(o => o.isFavorited).length;

  const platformCounts = PLATFORMS.reduce((acc, p) => {
    acc[p.id] = allOutputs.filter(o => o.platform === p.id).length;
    return acc;
  }, {});

  const limit    = user?.plan === 'agency' ? Infinity : user?.plan === 'pro' ? 100 : 10;
  const used     = user?.usage?.repurposesThisMonth || 0;
  const pct      = limit === Infinity ? 0 : Math.min((used / limit) * 100, 100);
  const barColor = pct > 85 ? 'var(--red)' : pct > 60 ? 'var(--amber)' : 'var(--accent)';

  const STATS = [
    { label: 'Content Pieces', value: loadingContent ? '—' : totalContent,  icon: '◈', color: 'accent'  },
    { label: 'Total Outputs',  value: loadingOutputs ? '—' : totalOutputs,  icon: '✦', color: 'green'   },
    { label: 'This Month',     value: loadingOutputs ? '—' : used,           icon: '◉', color: 'amber'   },
    { label: 'Saved',          value: loadingOutputs ? '—' : favorited,      icon: '♡', color: 'purple'  },
  ];

  return (
    <div className="dashboard anim-fadeUp">
      <div className="dashboard__header stagger">
        <div className="anim-fadeUp">
          <p className="dashboard__greeting">{greeting}, {firstName} 👋</p>
          <h1 className="dashboard__title">Your Content Hub</h1>
        </div>
        <Button className="anim-fadeUp" onClick={() => navigate('/editor')} leftIcon="✦">New Repurpose</Button>
      </div>

      <div className="dashboard__stats stagger">
        {STATS.map(({ label, value, icon, color }) => (
          <div key={label} className={`stat-card stat-card--${color} anim-fadeUp`}>
            <div className="stat-card__icon">{icon}</div>
            <div className="stat-card__value">{value}</div>
            <div className="stat-card__label">{label}</div>
          </div>
        ))}
      </div>

      <div className="dashboard__grid">
        <div className="dashboard__main">
          <div className="dashboard__section-header">
            <h3 className="dashboard__section-title">Recent Content</h3>
            <Button variant="ghost" size="sm" onClick={() => navigate('/outputs')}>View all →</Button>
          </div>
          {loadingContent ? (
            <div className="dashboard__skeletons">
              {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height:80, borderRadius:12, marginBottom:10 }} />)}
            </div>
          ) : recentContent.length === 0 ? (
            <EmptyState onAction={() => navigate('/editor')} />
          ) : (
            <div className="dashboard__recent">
              {recentContent.map(item => (
                <RecentCard key={item._id} item={item} onClick={() => navigate(`/editor/${item._id}`)} />
              ))}
            </div>
          )}
        </div>

        <div className="dashboard__side stagger">
          <Card className="anim-fadeUp">
            <Card.Header><h5 style={{ color: 'var(--text-primary)' }}>Quick Actions</h5></Card.Header>
            <div className="dashboard__quick-actions">
              {QUICK_ACTIONS.map(({ label, icon, desc, to, variant }) => (
                <button key={label} className="quick-action" onClick={() => navigate(to)}>
                  <div className={`quick-action__icon quick-action__icon--${variant}`}>{icon}</div>
                  <div>
                    <p className="quick-action__label">{label}</p>
                    <p className="quick-action__desc">{desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </Card>

          <Card className="anim-fadeUp">
            <Card.Header><h5 style={{ color: 'var(--text-primary)' }}>Output Formats</h5></Card.Header>
            <div className="dashboard__platforms">
              {PLATFORMS.map(({ id, label, icon }) => (
                <div key={id} className="platform-row">
                  <span className="platform-row__icon">{icon}</span>
                  <span className="platform-row__label">{label}</span>
                  <span className="platform-row__count">{platformCounts[id] || 0}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="anim-fadeUp">
            <Card.Header>
              <h5 style={{ color: 'var(--text-primary)' }}>Monthly Usage</h5>
              <Badge color={user?.plan === 'free' ? 'default' : user?.plan === 'pro' ? 'accent' : 'green'}>
                {user?.plan || 'free'}
              </Badge>
            </Card.Header>
            <div className="usage-card__numbers">
              <span className="usage-card__used">{used}</span>
              <span className="usage-card__sep">/</span>
              <span className="usage-card__limit">{limit === Infinity ? '∞' : limit}</span>
              <span className="usage-card__unit">repurposes</span>
            </div>
            {limit !== Infinity && (
              <div className="usage-bar">
                <div className="usage-bar__fill" style={{ width:`${pct}%`, background: barColor }} />
              </div>
            )}
            {user?.plan === 'free' && (
              <p className="usage-card__hint">{Math.max(0, limit - used)} remaining this month</p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

function EmptyState({ onAction }) {
  return (
    <div className="empty-state anim-scaleIn">
      <div className="empty-state__icon">✦</div>
      <h4 className="empty-state__title">No content yet</h4>
      <p className="empty-state__desc">Paste a blog post or transcript and let {APP_NAME} transform it into platform-ready content.</p>
      <Button onClick={onAction} leftIcon="✦">Create your first repurpose</Button>
    </div>
  );
}

function RecentCard({ item, onClick }) {
  return (
    <button className="recent-card" onClick={onClick}>
      <div className="recent-card__top">
        <p className="recent-card__title truncate">{item.title || 'Untitled'}</p>
        <span className="recent-card__time">{timeAgo(item.createdAt)}</span>
      </div>
      <p className="recent-card__preview">{truncate(item.rawContent, 100)}</p>
      <div className="recent-card__meta">
        <Badge color="default" size="sm">{item.inputType}</Badge>
        <span className="recent-card__words">{item.wordCount?.toLocaleString()} words</span>
      </div>
    </button>
  );
}
