import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import brandService from '../services/brand.service';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Textarea from '../components/common/Textarea';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import toast from 'react-hot-toast';
import './BrandPage.css';

/**
 * HOW BACKEND IS CONNECTED HERE:
 *
 * useQuery(['brand-profiles'])
 *   → GET /api/brand
 *   → brand.controller.getAllProfiles()
 *   → BrandProfile.find({ userId }).sort({ isDefault: -1, createdAt: -1 })
 *   Returns all this user's brand voice profiles
 *
 * handleSave() on new profile:
 *   → POST /api/brand { name, tone, writingStyle, keywords[], avoidWords[], writingSample, isDefault }
 *   → brand.controller.createProfile()
 *   → Saves BrandProfile to MongoDB. If isDefault=true, un-defaults all other profiles first (pre-save hook).
 *
 * handleSave() on edit:
 *   → PUT /api/brand/:id { ...same fields }
 *   → brand.controller.updateProfile()
 *
 * handleDelete():
 *   → DELETE /api/brand/:id
 *   → brand.controller.deleteProfile()
 *
 * HOW BRAND VOICE FLOWS INTO AI OUTPUT:
 *   When user selects a brand profile in EditorPage,
 *   the _id is sent to POST /api/repurpose.
 *   The repurpose controller loads the full BrandProfile from MongoDB,
 *   then passes it to promptEngine.buildBrandBlock() which injects:
 *     - Tone descriptor
 *     - Writing style
 *     - Keywords to reflect
 *     - Words/phrases to avoid
 *     - Writing sample (Gemini mimics this voice)
 *   directly into the Gemini prompt before generation.
 */

const TONES  = ['professional', 'casual', 'authoritative', 'friendly', 'witty', 'inspirational'];
const STYLES = ['concise', 'detailed', 'storytelling', 'data-driven', 'conversational'];

const defaultForm = {
  name:'', tone:'professional', writingStyle:'concise',
  keywords:'', writingSample:'', avoidWords:'', isDefault:false,
};

export default function BrandPage() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editId,   setEditId]   = useState(null);
  const [form,     setForm]     = useState(defaultForm);
  const [saving,   setSaving]   = useState(false);
  const [errors,   setErrors]   = useState({});

  // Load profiles from backend
  const { data: profiles = [], isLoading } = useQuery({
    queryKey: ['brand-profiles'],
    queryFn:  brandService.getAll,
  });

  const set        = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));
  const setDirect  = (k, v)    => setForm(f => ({ ...f, [k]: v }));

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Profile name is required';
    return e;
  };

  const handleSave = async (ev) => {
    ev.preventDefault();
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setErrors({});
    setSaving(true);

    const payload = {
      name:          form.name.trim(),
      tone:          form.tone,
      writingStyle:  form.writingStyle,
      keywords:      form.keywords.split(',').map(k => k.trim()).filter(Boolean),
      avoidWords:    form.avoidWords.split(',').map(k => k.trim()).filter(Boolean),
      writingSample: form.writingSample || null,
      isDefault:     form.isDefault,
    };

    try {
      if (editId) {
        await brandService.update(editId, payload);
        toast.success('Profile updated');
      } else {
        await brandService.create(payload);
        toast.success('Brand profile created');
      }
      queryClient.invalidateQueries({ queryKey: ['brand-profiles'] });
      handleCancel();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not save profile');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (profile) => {
    setForm({
      name:          profile.name,
      tone:          profile.tone,
      writingStyle:  profile.writingStyle,
      keywords:      (profile.keywords  || []).join(', '),
      avoidWords:    (profile.avoidWords|| []).join(', '),
      writingSample: profile.writingSample || '',
      isDefault:     profile.isDefault || false,
    });
    setEditId(profile._id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this brand profile?')) return;
    try {
      await brandService.remove(id);
      queryClient.invalidateQueries({ queryKey: ['brand-profiles'] });
      toast.success('Profile deleted');
    } catch {
      toast.error('Could not delete');
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditId(null);
    setForm(defaultForm);
    setErrors({});
  };

  return (
    <div className="brand-page anim-fadeUp">
      <div className="brand-page__header stagger">
        <div className="anim-fadeUp">
          <h1 className="brand-page__title">Brand Voice</h1>
          <p className="brand-page__sub">
            Define your tone, style and keywords. Every AI output will reflect your brand — not a generic AI voice.
          </p>
        </div>
        {!showForm && (
          <Button className="anim-fadeUp" onClick={() => setShowForm(true)} leftIcon="＋">
            New Profile
          </Button>
        )}
      </div>

      {/* Form */}
      {showForm && (
        <Card className="brand-form anim-scaleIn" padding="lg">
          <Card.Header>
            <h3 style={{ color:'var(--text-primary)', fontSize:'18px' }}>
              {editId ? 'Edit Profile' : 'New Brand Profile'}
            </h3>
            <Button variant="ghost" size="sm" onClick={handleCancel}>✕ Cancel</Button>
          </Card.Header>

          <form onSubmit={handleSave} className="brand-form__fields" noValidate>
            <Input label="Profile name" placeholder='"Personal Brand" or "Client – Acme Corp"'
              value={form.name} onChange={set('name')} error={errors.name} required />

            <div className="brand-form__group">
              <p className="brand-form__group-label">Tone</p>
              <div className="brand-form__chips">
                {TONES.map(t => (
                  <button key={t} type="button"
                    className={`brand-chip ${form.tone === t ? 'brand-chip--active' : ''}`}
                    onClick={() => setDirect('tone', t)}>{t}
                  </button>
                ))}
              </div>
            </div>

            <div className="brand-form__group">
              <p className="brand-form__group-label">Writing Style</p>
              <div className="brand-form__chips">
                {STYLES.map(s => (
                  <button key={s} type="button"
                    className={`brand-chip ${form.writingStyle === s ? 'brand-chip--active' : ''}`}
                    onClick={() => setDirect('writingStyle', s)}>{s}
                  </button>
                ))}
              </div>
            </div>

            <Input label="Brand Keywords" placeholder="innovative, human-first, jargon-free"
              value={form.keywords} onChange={set('keywords')}
              helper="Comma-separated — up to 10 keywords that define your voice" />

            <Input label="Words to Avoid" placeholder="synergy, leverage, disrupt"
              value={form.avoidWords} onChange={set('avoidWords')} />

            <Textarea label="Writing Sample (optional)"
              placeholder="Paste a sample of your writing so the AI can mimic your voice exactly..."
              value={form.writingSample} onChange={set('writingSample')}
              helper="Max 2,000 characters — Gemini uses this as a style reference" />

            <div className="brand-form__footer">
              <label className="brand-form__default-check">
                <input type="checkbox" checked={form.isDefault}
                  onChange={e => setDirect('isDefault', e.target.checked)} />
                <span>Set as default (auto-selected in Editor)</span>
              </label>
              <div className="brand-form__actions">
                <Button type="button" variant="secondary" onClick={handleCancel}>Cancel</Button>
                <Button type="submit" loading={saving} leftIcon="✓">
                  {editId ? 'Save Changes' : 'Create Profile'}
                </Button>
              </div>
            </div>
          </form>
        </Card>
      )}

      {/* List */}
      {isLoading ? (
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {[1,2].map(i => <div key={i} className="skeleton" style={{ height:140, borderRadius:16 }} />)}
        </div>
      ) : profiles.length === 0 && !showForm ? (
        <EmptyBrand onNew={() => setShowForm(true)} />
      ) : (
        <div className="brand-profiles stagger">
          {profiles.map(profile => (
            <BrandProfileCard key={profile._id} profile={profile}
              onEdit={() => handleEdit(profile)}
              onDelete={() => handleDelete(profile._id)} />
          ))}
        </div>
      )}
    </div>
  );
}

function BrandProfileCard({ profile, onEdit, onDelete }) {
  return (
    <Card className="brand-profile-card anim-fadeUp">
      <div className="brand-profile-card__header">
        <div className="brand-profile-card__title-row">
          <h4 className="brand-profile-card__name">{profile.name}</h4>
          {profile.isDefault && <Badge color="accent" size="sm">Default</Badge>}
        </div>
        <div className="brand-profile-card__actions">
          <Button variant="secondary" size="sm" onClick={onEdit}>Edit</Button>
          <Button variant="danger"    size="sm" onClick={onDelete}>Delete</Button>
        </div>
      </div>

      <div className="brand-profile-card__meta">
        <div className="brand-meta-item">
          <span className="brand-meta-item__label">Tone</span>
          <Badge color="default">{profile.tone}</Badge>
        </div>
        <div className="brand-meta-item">
          <span className="brand-meta-item__label">Style</span>
          <Badge color="default">{profile.writingStyle}</Badge>
        </div>
      </div>

      {profile.keywords?.length > 0 && (
        <div className="brand-profile-card__keywords">
          <span className="brand-meta-item__label">Keywords</span>
          <div className="brand-keyword-list">
            {profile.keywords.map(k => <span key={k} className="brand-keyword">{k}</span>)}
          </div>
        </div>
      )}

      {profile.avoidWords?.length > 0 && (
        <div className="brand-profile-card__keywords">
          <span className="brand-meta-item__label">Avoid</span>
          <div className="brand-keyword-list">
            {profile.avoidWords.map(k => <span key={k} className="brand-keyword brand-keyword--avoid">{k}</span>)}
          </div>
        </div>
      )}

      {profile.writingSample && (
        <div className="brand-profile-card__sample">
          <span className="brand-meta-item__label">Writing Sample</span>
          <p className="brand-profile-card__sample-text">
            "{profile.writingSample.slice(0, 160)}{profile.writingSample.length > 160 ? '…' : ''}"
          </p>
        </div>
      )}
    </Card>
  );
}

function EmptyBrand({ onNew }) {
  return (
    <div className="empty-brand anim-scaleIn">
      <div className="empty-brand__icon">◉</div>
      <h3 className="empty-brand__title">No brand profiles yet</h3>
      <p className="empty-brand__desc">
        Create a brand voice profile so every AI output sounds exactly like you — not a generic AI.
      </p>
      <Button onClick={onNew} leftIcon="＋">Create your first profile</Button>
    </div>
  );
}
