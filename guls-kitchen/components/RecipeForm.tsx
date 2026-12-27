'use client';
import { useActionState, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { saveRecipe, type RecipeFormState } from '@/lib/actions/recipes';
import { SECTIONS, COLORS } from '@/lib/sections';
import { useCelebrate } from './Celebrate';

const EMOJIS = ['🍰', '🧁', '🍪', '🍩', '🍫', '🍓', '🥞', '🍦', '🥗', '🥑', '🥦', '🍳', '🍗', '🥩', '🐟', '🍣', '🍜', '🍝', '🍛', '🌮', '🌯', '🥪', '🍔', '🍕', '🥟', '🧆', '🍢', '🍙', '🧀', '🥐', '🍞', '🥔', '🌶️', '🍤', '🧋', '🍹', '🥤', '☕', '🍵', '🍋', '🍑', '🍉'];
type Initial = { id?: string; title?: string; section?: string; description?: string; emoji?: string; color?: string; minutes?: number; serves?: number; level?: string; ingredients?: string[]; steps?: string[]; source_url?: string | null; image_id?: string | null };

export function RecipeForm({ initial = {} }: { initial?: Initial }) {
  const router = useRouter();
  const celebrate = useCelebrate();
  const [state, action, pending] = useActionState<RecipeFormState, FormData>(saveRecipe, undefined);
  const [emoji, setEmoji] = useState(initial.emoji || '🍰');
  const [color, setColor] = useState(initial.color || 'pink');
  const [section, setSection] = useState(initial.section || '');
  const [preview, setPreview] = useState<string | null>(initial.image_id ? `/api/image/${initial.image_id}` : null);

  useEffect(() => {
    if (state?.slug) {
      celebrate(state.earned ?? []);
      router.push(`/recipe/${state.slug}`);
    }
  }, [state, celebrate, router]);

  return (
    <form action={action} className="form">
      {initial.id ? <input type="hidden" name="id" value={initial.id} /> : null}
      <div className="sticker" style={{ padding: 22, display: 'grid', gridTemplateColumns: 'minmax(0,220px) 1fr', gap: 22, alignItems: 'start' }}>
        <div className="stack">
          <div className={`cover bg-${color}`} style={{ border: '3px solid var(--ink)', borderRadius: 22 }}>
            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="Your photo" />
            ) : (<><span className="dots" /><span className="em">{emoji}</span></>)}
          </div>
          <label className="btn btn-sm" style={{ cursor: 'pointer' }}>
            📷 {preview ? 'Change photo' : 'Add a photo'}
            <input type="file" name="photo" accept="image/jpeg,image/png,image/webp" className="sr"
              onChange={(e) => { const f = e.target.files?.[0]; setPreview(f ? URL.createObjectURL(f) : null); }} />
          </label>
          {initial.image_id ? <label className="switch tiny"><input type="checkbox" name="remove_photo" /> Remove photo</label> : null}
          <span className="tiny muted">Optional. JPG, PNG or WebP up to 3.5 MB. No photo? Your sticker is the cover.</span>
        </div>
        <div className="stack">
          <label className="field">Recipe name<input type="text" name="title" defaultValue={initial.title} required maxLength={80} placeholder="Grandma's fluffy pancakes" /></label>
          <label className="field">Short description <span className="hint">What makes it yummy? (up to 300 characters)</span>
            <textarea name="description" defaultValue={initial.description} maxLength={300} style={{ minHeight: 80 }} placeholder="Crispy edges, cloud-soft middles…" />
          </label>
          <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
            <legend className="field" style={{ font: '700 15px var(--display)', marginBottom: 8 }}>Section</legend>
            <div className="row">
              {SECTIONS.map((s) => (
                <label key={s.key} className={`pill${section === s.key ? ' on' : ''}`} style={{ cursor: 'pointer' }}>
                  <input type="radio" name="section" value={s.key} className="sr" required checked={section === s.key} onChange={() => setSection(s.key)} /> {s.emoji} {s.name}
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      </div>

      <div className="sticker" style={{ padding: 22 }}>
        <div className="field" style={{ marginBottom: 10 }}>Pick a sticker</div>
        <input type="hidden" name="emoji" value={emoji} />
        <div className="row" style={{ gap: 6 }}>
          {EMOJIS.map((e) => (
            <button type="button" key={e} onClick={() => setEmoji(e)} aria-pressed={emoji === e} aria-label={`Sticker ${e}`}
              style={{ fontSize: 26, width: 46, height: 46, borderRadius: 14, border: `3px solid ${emoji === e ? 'var(--ink)' : 'transparent'}`, background: emoji === e ? 'var(--c-butter)' : 'transparent', cursor: 'pointer' }}>{e}</button>
          ))}
        </div>
        <div className="field" style={{ margin: '16px 0 10px' }}>Card colour</div>
        <input type="hidden" name="color" value={color} />
        <div className="row">
          {COLORS.map((c) => (
            <button type="button" key={c} onClick={() => setColor(c)} aria-pressed={color === c} aria-label={c} className={`bg-${c}`}
              style={{ width: 44, height: 44, borderRadius: '50%', border: '3px solid var(--ink)', boxShadow: color === c ? '0 0 0 4px var(--pink)' : 'none', cursor: 'pointer' }} />
          ))}
        </div>
      </div>

      <div className="sticker three" style={{ padding: 22 }}>
        <label className="field">Minutes<input type="number" name="minutes" min={1} max={2880} defaultValue={initial.minutes ?? 30} required /></label>
        <label className="field">Serves<input type="number" name="serves" min={1} max={100} defaultValue={initial.serves ?? 2} required /></label>
        <label className="field">Level<select name="level" defaultValue={initial.level ?? 'Easy'}><option>Easy</option><option>Medium</option><option>Hard</option></select></label>
      </div>

      <div className="two">
        <label className="field sticker" style={{ padding: 22 }}>Ingredients <span className="hint">One per line</span>
          <textarea name="ingredients" defaultValue={initial.ingredients?.join('\n')} required style={{ minHeight: 220 }} placeholder={'2 cups flour\n1 egg\nA pinch of love'} />
        </label>
        <label className="field sticker" style={{ padding: 22 }}>Steps <span className="hint">One step per line</span>
          <textarea name="steps" defaultValue={initial.steps?.join('\n')} required style={{ minHeight: 220 }} placeholder={'Whisk everything together.\nCook until golden.\nEat warm!'} />
        </label>
      </div>

      <div className="sticker" style={{ padding: 22 }}>
        <label className="field">Link to the original (optional) <span className="hint">If it came from a blog or a book, credit it here.</span>
          <input type="url" name="source_url" defaultValue={initial.source_url ?? ''} placeholder="https://…" />
        </label>
        {!initial.id ? (
          <label className="switch" style={{ marginTop: 16 }}>
            <input type="checkbox" defaultChecked onChange={(e) => { const h = document.getElementById('cmt') as HTMLInputElement; h.value = e.target.checked ? 'on' : 'off'; }} />
            Allow comments
          </label>
        ) : null}
        <input type="hidden" id="cmt" name="comments" defaultValue="on" />
      </div>

      {state?.error ? <div className="banner error" role="alert">{state.error}</div> : null}
      <div className="row"><span className="spacer" /><button className="btn btn-pink btn-lg" disabled={pending}>{pending ? 'Saving…' : initial.id ? 'Save changes' : 'Share my recipe ✨'}</button></div>
    </form>
  );
}
