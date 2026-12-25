// The dialogs that stop the game: the story, the ending's choice, and the welcome back.
import { useEffect, useRef } from 'react';
import { ACHIEVEMENTS } from '../game/data.js';
import { MESSAGES, STORY } from '../game/lore.js';
import { CROSSROADS, getQuestion } from '../game/roads.js';
import { playStory } from './AudioManager.js';
import { StoryArt } from './StoryArt.jsx';
import { formatAmount, formatTime } from './format.js';
import { useBack } from './useBack.js';

// A chapter of the story: the first cycle, and the ending with its choice.
export function StoryModal({ id, children, onClose, action, secondary }) {
  const story = STORY[id];
  useEffect(() => { playStory(); }, [id]);
  return (
    <Modal art={<StoryArt id={id} />} title={story.title} onClose={onClose} action={action} secondary={secondary} className="story">
      {/* The epilogue sets its own page, with the chosen message first. */}
      {id !== 'epilogue' && story.paragraphs.map(text => <p key={text}>{text}</p>)}
      {children}
    </Modal>
  );
}

// A question the era asks, and its two answers.
export function Crossroads({ era, more, cycles, last, walked, onTake, onClose }) {
  const { question, answers } = getQuestion(era, cycles);
  return (
    <Modal art={<StoryArt id="roads" />} title="A crossroads" className="crossroads" action="Not yet" onClose={onClose}>
      <p className="away-line">{question}</p>
      <div className="message-choices" role="group" aria-label="Your answer">
        {answers.map(which => ({ which, ...CROSSROADS[era].roads[which] })).map(({ which, ...road }) => (
          <button key={road.name} type="button" onClick={() => onTake(era, which)}>
            <strong>{road.name}</strong>
            <small className="message-effect">{road.effect}</small>
            {walked[`${era}:${which}`] ? <small>{last === which ? 'You said this last time.' : 'You have been down this road before.'}</small> : cycles > 1 && <small>You have never been down this road.</small>}
          </button>
        ))}
      </div>
      <p className="muted">Whichever you leave is closed until the cycle turns.{more > 0 && ` There ${more === 1 ? 'is another crossroads' : `are ${more} more crossroads`} after this one.`}</p>
    </Modal>
  );
}

export function EndingChoice({ current, onChoose }) {
  return (
    <div className="message-choices" role="group" aria-label="Your message">
      {Object.entries(MESSAGES).map(([id, message]) => (
        <button key={id} type="button" className={current === id ? 'chosen' : ''} aria-pressed={current === id} onClick={() => onChoose(id)}>
          <strong>{message.label}</strong>
          <span>“{message.text}”</span>
          <small>{message.description}</small>
          <small className="message-effect">{message.effect}</small>
        </button>
      ))}
    </div>
  );
}

// The close of the story: what the chosen message becomes, and a look back
// at the whole journey before the cycle turns on purpose.
export function Epilogue({ state }) {
  const message = MESSAGES[state.message];
  const rows = [
    ['Time in the ruins', formatTime(state.totalTime)],
    ['Cycles turned', state.cycles.toLocaleString('en-US')],
    ['Salvage recovered', formatAmount(state.totalEarned)],
    ['Dug by hand', `${state.clicks.toLocaleString('en-US')} times`],
    ['Glimmers caught', state.echoesCaught.toLocaleString('en-US')],
    ['Achievements', `${Object.keys(state.achievements).length} of ${ACHIEVEMENTS.length}`],
  ];
  return (
    <>
      <blockquote className="epilogue-message">“{message.text}”</blockquote>
      {message.epilogue.map(text => <p key={text}>{text}</p>)}
      {STORY.epilogue.paragraphs.map(text => <p key={text}>{text}</p>)}
      <dl className="stat-list epilogue-stats">{rows.map(([k, v]) => <div key={k} className="stat-row"><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <p className="muted">{message.effect} You can rewrite the message whenever you own an Echo of Yourself.</p>
    </>
  );
}

// In milliseconds.
const UNSEEN = 500;

export function Modal({ art, title, children, onClose, action = 'Continue', secondary, className = '' }) {
  const ref = useRef(null);
  const close = useRef(onClose);
  useEffect(() => { close.current = secondary?.onClick || onClose; });
  useBack(true, () => close.current());
  // Someone digging fast is still digging when a dialog opens. The dialog takes
  // the focus, not its button, and is deaf to clicks until it has been seen.
  const opened = useRef(Infinity);
  // Take the focus, keep it inside, leave on Escape, and give it back.
  useEffect(() => {
    const before = document.activeElement;
    const dialog = ref.current;
    dialog?.focus({ preventScroll: true });
    opened.current = performance.now();
    const onKey = event => {
      if (event.key === 'Escape') { event.preventDefault(); close.current(); }
      if (event.key === 'Enter' && !event.repeat && document.activeElement === dialog && performance.now() - opened.current > UNSEEN) { event.preventDefault(); dialog.querySelector('button.primary')?.click(); }
      if (event.key !== 'Tab' || !dialog) return;
      const stops = [...dialog.querySelectorAll('button:not(:disabled)')];
      const edge = event.shiftKey ? stops[0] : stops.at(-1);
      if (document.activeElement === edge || document.activeElement === dialog || !dialog.contains(document.activeElement)) { event.preventDefault(); (event.shiftKey ? stops.at(-1) : stops[0]).focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); before?.focus?.({ preventScroll: true }); };
  }, []);
  const primary = <button type="button" className="primary" onClick={onClose}>{action}</button>;
  return (
    <div className="modal-backdrop" role="presentation">
      <div className={`modal ${className}`} role="dialog" aria-modal="true" aria-label={title} ref={ref} tabIndex={-1}
        onClickCapture={event => { if (performance.now() - opened.current < UNSEEN) event.stopPropagation(); }}>
        {art}
        <h2>{title}</h2>
        {children}
        {secondary ? (
          <div className="modal-actions">
            <button type="button" onClick={secondary.onClick}>{secondary.label}</button>
            {primary}
          </div>
        ) : primary}
      </div>
    </div>
  );
}
