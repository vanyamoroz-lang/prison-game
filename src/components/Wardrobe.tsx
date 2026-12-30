import { useEffect, useRef, useState } from 'react';
import { usePlayer } from '../store/playerStore';
import { HAND_UI } from '../game/characterAssets';
import type { HandKind } from '../game/characterAssets';
import { TATTOO_MAP_SRC, TATTOO_PARTS, findTattooPart } from '../game/tattooParts';
import type { TattooPartId } from '../game/tattooParts';
import Character from './Character';
import '../styles/wardrobe.css';

const asset = (path: string): string =>
  `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;

const CAMERA_BG = asset('assets/bg/camera.png');

type WardrobeProps = {
  onClose: () => void;
};

type Part = 'hand' | null;
type Mode = 'outfit' | 'tattoo';

const DISABLED_PARTS = [
  { id: 'head', label: 'Голова', hint: 'Причёска и головные уборы' },
  { id: 'torso', label: 'Торс', hint: 'Одежда и татуировки' },
  { id: 'legs', label: 'Ноги', hint: 'Штаны и обувь' },
];

export default function Wardrobe({ onClose }: WardrobeProps) {
  const hand = usePlayer((s) => s.hand);
  const setHand = usePlayer((s) => s.setHand);
  const tattoos = usePlayer((s) => s.tattoos);
  const setTattoos = usePlayer((s) => s.setTattoos);

  const [pending, setPending] = useState<HandKind>(hand === 1 ? 'coin' : 'sway');
  const [part, setPart] = useState<Part>(null);
  const [mode, setMode] = useState<Mode>('outfit');
  const [previewScale, setPreviewScale] = useState(0.6);
  const [tattooPart, setTattooPart] = useState<TattooPartId | null>(null);
  const [tattooHoverPart, setTattooHoverPart] = useState<TattooPartId | null>(null);
  const [tattooPick, setTattooPick] = useState<TattooPartId | null>(null);
  const [tattooHover, setTattooHover] = useState<TattooPartId | null>(null);
  const partMapRef = useRef<ImageData | null>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(() => {
    const update = () => {
      const width = window.innerWidth;
      setPreviewScale(width < 520 ? 0.3 : width < 820 ? 0.36 : 0.6);
    };
    update();
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
    };
  }, []);

  // Load the slot-id map used for exact part hover/click hit-testing.
  useEffect(() => {
    let cancelled = false;
    const image = new Image();
    image.onload = () => {
      if (cancelled) return;
      const canvas = document.createElement('canvas');
      canvas.width = 1376;
      canvas.height = 768;
      const context = canvas.getContext('2d', { willReadFrequently: true });
      if (!context) return;
      context.drawImage(image, 0, 0);
      partMapRef.current = context.getImageData(0, 0, 1376, 768);
    };
    image.src = TATTOO_MAP_SRC;
    return () => {
      cancelled = true;
    };
  }, []);

  const switchMode = (next: Mode) => {
    setMode(next);
    setPart(null);
    setTattooPart(null);
    setTattooHoverPart(null);
    setTattooPick(null);
    setTattooHover(null);
  };

  const save = () => {
    if (mode === 'tattoo' && tattooPick && !tattoos.includes(tattooPick)) {
      setTattoos([...tattoos, tattooPick]);
    }
    setHand(pending === 'coin' ? 1 : 0);
    onClose();
  };

  const inkTattoo = (id: TattooPartId) => {
    setTattoos([...tattoos, id]);
    setTattooPick(id);
    setTattooHover(null);
  };

  const removeTattoo = (id: TattooPartId) => {
    setTattoos(tattoos.filter((item) => item !== id));
    setTattooPick(null);
    setTattooHover(null);
  };

  const selectTattooPart = (id: TattooPartId) => {
    setTattooPart(id);
    setTattooHoverPart(null);
    // Show the part's tattoo immediately as a preview. Hovering its option
    // card also previews it; "Набить"/the green check saves the preview.
    setTattooPick(id);
    setTattooHover(null);
  };

  const tattooAt = (
    clientX: number,
    clientY: number,
    rect: { left: number; top: number; width: number; height: number },
  ): TattooPartId | null => {
    const map = partMapRef.current;
    if (!map) return null;
    const x = Math.floor(((clientX - rect.left) / rect.width) * map.width);
    const y = Math.floor(((clientY - rect.top) / rect.height) * map.height);
    if (x < 0 || y < 0 || x >= map.width || y >= map.height) return null;
    const index = map.data[(y * map.width + x) * 4];
    return TATTOO_PARTS.find((part) => part.mapIndex === index)?.id ?? null;
  };

  const selectedTattoo = tattooPart ? findTattooPart(tattooPart) : null;
  const isInked = tattooPart ? tattoos.includes(tattooPart) : false;
  const previewDesign = tattooHover ?? tattooPick;
  const previewTattoos = previewDesign
    ? [...new Set([...tattoos, previewDesign])]
    : tattoos;
  const isTattoo = mode === 'tattoo';

  const headerTitle = isTattoo
    ? selectedTattoo
      ? 'Выберите тату'
      : 'Выберите часть тела'
    : 'Выберите часть тела';

  const headerHint = isTattoo
    ? selectedTattoo
      ? `Часть: ${selectedTattoo.label}. Наколка показана как примерка; «Набить» или зелёная галочка сохранят её.`
      : 'Нажми на подсвеченную часть тела на персонаже или выбери её в списке.'
    : part === 'hand'
      ? 'Что персонаж держит в руке. Изменение сразу видно на примерке.'
      : 'Нажми на часть тела, чтобы посмотреть доступные предметы.';

  return (
    <div className="wardrobe-backdrop" onMouseDown={onClose}>
      <div
        className="wardrobe"
        role="dialog"
        aria-modal="true"
        aria-labelledby="wardrobe-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <section
          className="wardrobe-room"
          style={{ backgroundImage: `url(${CAMERA_BG})` }}
          aria-label="Примерка"
        >
          <div className="wardrobe-room-shade" aria-hidden="true" />

          <Character
            previewScale={previewScale}
            handOverride={pending}
            tattooOverride={previewTattoos}
          />

          {isTattoo && !tattooPart && (
            <div
              className="tattoo-parts-layer"
              style={{ transform: `scale(${previewScale})` }}
              onPointerMove={(event) => {
                setTattooHoverPart(
                  tattooAt(
                    event.clientX,
                    event.clientY,
                    event.currentTarget.getBoundingClientRect(),
                  ),
                );
              }}
              onPointerLeave={() => setTattooHoverPart(null)}
              onClick={(event) => {
                const part = tattooAt(
                  event.clientX,
                  event.clientY,
                  event.currentTarget.getBoundingClientRect(),
                );
                if (part) selectTattooPart(part);
              }}
            >
              {TATTOO_PARTS.map((item) => (
                <img
                  key={item.id}
                  className={`tattoo-part-mask${tattooHoverPart === item.id ? ' is-hovered' : ''}`}
                  src={item.mask}
                  alt=""
                  draggable={false}
                  style={{
                    left: item.x,
                    top: item.y,
                    width: item.width,
                    height: item.height,
                  }}
                />
              ))}
            </div>
          )}

          {isTattoo && tattooHoverPart && (
            <div className="tattoo-part-caption">
              {findTattooPart(tattooHoverPart).label}
            </div>
          )}

          <button
            type="button"
            className={`wardrobe-outfit${mode === 'outfit' ? ' is-active' : ''}`}
            aria-label="Сменить одежду"
            onClick={() => switchMode('outfit')}
          >
            <img src={HAND_UI.outfit} alt="" draggable={false} />
            <span className="wardrobe-tooltip" role="tooltip">
              Сменить одежду
            </span>
          </button>

          <button
            type="button"
            className={`wardrobe-outfit wardrobe-tattoo-trigger${mode === 'tattoo' ? ' is-active' : ''}`}
            aria-label="Набить наколки"
            onClick={() => switchMode('tattoo')}
          >
            <img src={HAND_UI.tattoo} alt="" draggable={false} />
            <span className="wardrobe-tooltip" role="tooltip">
              Набить наколки
            </span>
          </button>

          <div className="wardrobe-room-caption">
            <span>В камере</span>
            <span>
              {isTattoo
                ? `Наколки: ${tattoos.length} из ${TATTOO_PARTS.length}`
                : `Кисть: ${pending === 'coin' ? 'с монетой' : 'стандартная'}`}
            </span>
          </div>

          <div className="wardrobe-actions">
            <button
              type="button"
              className="wardrobe-round wardrobe-round--cancel"
              aria-label="Отменить изменения"
              title="Отменить"
              onClick={onClose}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
            <button
              type="button"
              className="wardrobe-round wardrobe-round--save"
              aria-label="Сохранить изменения"
              title="Сохранить"
              onClick={save}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 12.5l4.2 4.2L19 7" />
              </svg>
            </button>
          </div>
        </section>

        <aside className="wardrobe-panel">
          <div className="wardrobe-panel-head">
            <p className="wardrobe-kicker">
              {isTattoo ? 'ГАРДЕРОБ · НАКОЛКИ' : 'ГАРДЕРОБ'}
            </p>
            <h2 id="wardrobe-title">{headerTitle}</h2>
            <p>{headerHint}</p>
          </div>

          {!isTattoo && part === null && (
            <div className="wardrobe-parts">
              <button
                type="button"
                className="wardrobe-part wardrobe-part--active"
                onClick={() => setPart('hand')}
              >
                <span className="wardrobe-part-art">
                  <img src={HAND_UI.standard} alt="" draggable={false} />
                </span>
                <span className="wardrobe-part-copy">
                  <strong>Кисть</strong>
                  <small>Предметы в руку</small>
                </span>
              </button>

              {DISABLED_PARTS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="wardrobe-part"
                  disabled
                  title="Пока недоступно"
                >
                  <span
                    className={`wardrobe-part-art wardrobe-part-art--${item.id}`}
                    aria-hidden="true"
                  >
                    <span />
                  </span>
                  <span className="wardrobe-part-copy">
                    <strong>{item.label}</strong>
                    <small>{item.hint}</small>
                  </span>
                  <span className="wardrobe-part-soon">скоро</span>
                </button>
              ))}
            </div>
          )}

          {!isTattoo && part === 'hand' && (
            <div className="wardrobe-items">
              <button
                type="button"
                className="wardrobe-back"
                onClick={() => setPart(null)}
              >
                <span aria-hidden="true">←</span> Все части тела
              </button>

              <div className="wardrobe-item-grid">
                <article
                  className={`wardrobe-item${pending === 'sway' ? ' is-active' : ''}`}
                >
                  <div className="wardrobe-item-art">
                    <img src={HAND_UI.standard} alt="" draggable={false} />
                  </div>
                  <div className="wardrobe-item-copy">
                    <h3>Стандартная рука</h3>
                    <p>Без предмета</p>
                  </div>
                  <button
                    type="button"
                    className="wardrobe-equip"
                    onClick={() => setPending('sway')}
                  >
                    Снять всё
                  </button>
                  {pending === 'sway' && (
                    <span className="wardrobe-badge">Сейчас</span>
                  )}
                </article>

                <article
                  className={`wardrobe-item${pending === 'coin' ? ' is-active' : ''}`}
                >
                  <div className="wardrobe-item-art wardrobe-item-art--coin">
                    <img src={HAND_UI.coin} alt="" draggable={false} />
                  </div>
                  <div className="wardrobe-item-copy">
                    <h3>Монетка</h3>
                    <p>Золотая монета в руке</p>
                  </div>
                  <button
                    type="button"
                    className="wardrobe-equip"
                    onClick={() => setPending('coin')}
                  >
                    Надеть
                  </button>
                  {pending === 'coin' && (
                    <span className="wardrobe-badge">Сейчас</span>
                  )}
                </article>
              </div>

              <p className="wardrobe-hint">
                Примерка мгновенная. Зелёная галочка сохранит образ, красный
                крестик вернёт всё как было.
              </p>
            </div>
          )}

          {isTattoo && !tattooPart && (
            <div className="wardrobe-tattoo-menu">
              <div className="wardrobe-tattoo-part-list">
                {TATTOO_PARTS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`wardrobe-tattoo-part${tattooHoverPart === item.id ? ' is-hovered' : ''}`}
                    onPointerEnter={() => setTattooHoverPart(item.id)}
                    onPointerLeave={() => setTattooHoverPart(null)}
                    onFocus={() => setTattooHoverPart(item.id)}
                    onBlur={() => setTattooHoverPart(null)}
                    onClick={() => selectTattooPart(item.id)}
                  >
                    <span>{item.label}</span>
                    {tattoos.includes(item.id) && <small>набито</small>}
                  </button>
                ))}
              </div>
              <p className="wardrobe-hint">
                Подсвеченные области на персонаже тоже кликабельны.
              </p>
            </div>
          )}

          {isTattoo && selectedTattoo && (
            <div className="wardrobe-tattoo-menu">
              <button
                type="button"
                className="wardrobe-back"
                onClick={() => {
                  setTattooPart(null);
                  setTattooHoverPart(null);
                  setTattooPick(null);
                  setTattooHover(null);
                }}
              >
                <span aria-hidden="true">←</span> Все части тела
              </button>

              <div className="wardrobe-tattoo-selected">
                Часть: {selectedTattoo.label}
              </div>

              <article
                className={`wardrobe-tattoo-card${isInked ? ' is-inked' : ''}${!isInked && (tattooHover ?? tattooPick) === selectedTattoo.id ? ' is-preview' : ''}`}
                onPointerEnter={() => {
                  setTattooPick(selectedTattoo.id);
                  setTattooHover(selectedTattoo.id);
                }}
                onPointerLeave={() => setTattooHover(null)}
              >
                <div className="wardrobe-tattoo-art">
                  <img src={selectedTattoo.src} alt="" draggable={false} />
                </div>
                <div className="wardrobe-tattoo-copy">
                  <h3>Наколка: {selectedTattoo.label}</h3>
                  <p>Набор «Тюремные наколки»</p>
                </div>
                <div className="wardrobe-tattoo-actions">
                  <button
                    type="button"
                    className="wardrobe-equip"
                    disabled={isInked}
                    onClick={() => inkTattoo(selectedTattoo.id)}
                  >
                    {isInked ? 'Набито' : 'Набить'}
                  </button>
                  {isInked && (
                    <button
                      type="button"
                      className="wardrobe-tattoo-remove"
                      onClick={() => removeTattoo(selectedTattoo.id)}
                    >
                      Свести
                    </button>
                  )}
                </div>
                {isInked ? (
                  <span className="wardrobe-badge">Набито</span>
                ) : (
                  <span className="wardrobe-badge wardrobe-badge--preview">
                    Примерка
                  </span>
                )}
              </article>

              <p className="wardrobe-hint">
                Наколка показана на персонаже как примерка. «Набить» сохранит её
                сразу, зелёная галочка — при выходе из гардероба; красный
                крестик отменит примерку. «Свести» уберёт уже набитую наколку.
              </p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
