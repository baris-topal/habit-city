import { useState, type ReactNode } from 'react';
import { landmark, PLAYABLE_COUNTRIES, playableCountry } from '../game';
import { LandmarkPicture, LandmarkShape } from './art/LandmarkArt';
import { plural } from './text';

const SLIDES: { title: string; text: string; art: ReactNode }[] = [
  {
    title: 'Welcome to Habit City',
    text: 'Your daily habits build real landmarks, from Galata Tower to the Eiffel Tower. One landmark takes about a week of habits.',
    art: (
      <>
        <path d="M0 0h200v120H0z" fill="#cfe3ea" />
        <path d="M0 96h200v24H0z" fill="#b9d08f" />
        <g transform="translate(28 20) scale(.36)"><LandmarkShape id="Istanbul" /></g>
      </>
    ),
  },
  {
    title: 'Write habits in the notebook',
    text: 'You are the architect. Your notebook is in your hands on every site: tap the list button, add habits and tick them off each day. Tap the circled target to choose how many days a week.',
    art: (
      <g transform="rotate(-4 100 60)">
        <rect x="46" y="14" width="108" height="92" rx="4" fill="#6b3f2a" />
        <rect x="52" y="18" width="96" height="84" fill="#f6efdc" />
        {[0, 1, 2, 3].map((i) => (
          <g key={i} transform={`translate(0 ${i * 18})`}>
            <path d="M56 36h88" stroke="#bfd0e2" />
            <rect x="60" y="24" width="9" height="9" fill="none" stroke="#24325e" strokeWidth="1.5" />
            {i < 2 && <path d="M61 28l3 4 6-8" stroke="#8b3a48" strokeWidth="2" fill="none" />}
            <rect x="76" y="27" width={50 - i * 6} height="3" rx="1.5" fill="#24325e" opacity=".7" />
          </g>
        ))}
      </g>
    ),
  },
  {
    title: 'Every tick is one site job',
    text: 'Each habit you tick unlocks one job. Tap Build now in the notebook, or tap the building, and watch the crew lay it piece by piece.',
    art: (
      <>
        <path d="M0 0h200v120H0z" fill="#cfe3ea" />
        <path d="M0 98h200v22H0z" fill="#d8c39b" />
        <path d="M140 98V18M140 22H60M140 22h22" stroke="#e0b33a" strokeWidth="4" />
        <path d="M80 22v30" stroke="#555" strokeWidth="1.5" />
        <rect x="72" y="52" width="16" height="10" fill="#b9ae9b" />
        {[0, 1, 2].flatMap((y) =>
          [0, 1, 2, 3].map((x) => (
            <rect key={`${x} ${y}`} x={60 + x * 14 + (y % 2) * 7} y={86 - y * 10} width="13" height="9" fill="#c98b6d" stroke="#8a5a4a" />
          )),
        )}
      </>
    ),
  },
  {
    title: 'Every habit is a crew',
    text: 'Each habit has its own crew on site. Skip a habit for a while and its crew waits idle by the fence. The Site diary shows how every crew did this week.',
    art: (
      <>
        {['#c9733f', '#e0b33a', '#8a5a3a', '#3d6fa8'].map((helmet, i) => (
          <g key={helmet} transform={`translate(${40 + i * 40} 0)`}>
            <circle cy="56" r="11" fill="#d9ae8c" />
            <path d="M-13 52a13 12 0 0 1 26 0z" fill={helmet} />
            <rect x="-12" y="68" width="24" height="30" rx="6" fill={i === 3 ? '#9aa3ad' : '#3d5a80'} />
          </g>
        ))}
        <text x="160" y="112" fontSize="11" textAnchor="middle" fill="#8b3a48" fontWeight="700">idle</text>
      </>
    ),
  },
  {
    title: 'Unlock the world',
    text: 'Finish a landmark to unlock the next one. Finish every landmark in your first country to unlock a new country, and keep going from there.',
    art: (
      <>
        <path d="M0 0h200v120H0z" fill="#131a29" />
        <circle cx="100" cy="60" r="46" fill="#c9c3b2" stroke="#8fc4ff55" strokeWidth="5" />
        <path d="M78 40q14-8 30 0t26 8q-6 10-20 8t-22 4q-12-6-14-20z" fill="#8fbf6a" />
      </>
    ),
  },
];

export function Onboarding({ onDone }: { onDone(): void }) {
  const [index, setIndex] = useState(0);
  const { title, text, art } = SLIDES[index]!;
  const last = index === SLIDES.length - 1;
  return (
    <div className="overlay centered-box onboarding">
      <div className="box" role="dialog" aria-modal="true" aria-label={title}>
        <svg viewBox="0 0 200 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">{art}</svg>
        <h3>{title}</h3>
        <p>{text}</p>
        <div className="steps">{SLIDES.map((slide, i) => <i key={slide.title} className={i === index ? 'on' : ''} />)}</div>
        <div className="actions">
          {!last && <button onClick={onDone}>Skip</button>}
          <button className="primary wide" autoFocus onClick={() => (last ? onDone() : setIndex(index + 1))}>{last ? 'Start building' : 'Next'}</button>
        </div>
      </div>
    </div>
  );
}

export function StartPicker({ onSelect, onPick }: { onSelect(landmarkId: string): void; onPick(countryId: string, landmarkId: string): void }) {
  const [countryId, setCountryId] = useState<string | null>(null);
  const [landmarkId, setLandmarkId] = useState<string | null>(null);
  const [step, setStep] = useState<'country' | 'landmark'>('country');
  const country = countryId === null ? undefined : playableCountry(countryId);

  function next() {
    if (step === 'landmark') return onPick(countryId!, landmarkId!);
    setStep('landmark');
    setLandmarkId(country!.landmarks.length === 1 ? country!.landmarks[0]! : null);
  }

  const option = (id: string, picture: string, title: string, note: string, selected: boolean, select: () => void) => (
    <button key={id} className={selected ? 'on' : ''} aria-pressed={selected} onClick={select}>
      <LandmarkPicture id={picture} />
      <b>{title}</b>
      <small>{note}</small>
    </button>
  );

  return (
    <div className="overlay centered-box">
      <div className="box picker" role="dialog" aria-modal="true" aria-label="Choose where to start">
        <h3>{step === 'country' ? 'Where do you want to start?' : `Your first site in ${country!.name}`}</h3>
        <p>{step === 'country' ? 'Pick a country. You can unlock the others later.' : 'Pick the landmark you want to build first.'}</p>
        <div className="options">
          {step === 'country'
            ? PLAYABLE_COUNTRIES.map(({ id, name, landmarks }) =>
                option(id, landmarks[0]!, name, plural(landmarks.length, 'landmark'), id === countryId, () => setCountryId(id)),
              )
            : country!.landmarks.map((id) =>
                option(id, id, landmark(id).name, landmark(id).place, id === landmarkId, () => {
                  setLandmarkId(id);
                  onSelect(id);
                }),
              )}
        </div>
        <div className="actions">
          {step === 'landmark' && <button onClick={() => setStep('country')}>Back</button>}
          <button className="primary wide" disabled={step === 'country' ? !country : !landmarkId} onClick={next}>
            {step === 'country' ? 'Next' : 'Start here'}
          </button>
        </div>
      </div>
    </div>
  );
}
