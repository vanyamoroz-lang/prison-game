/**
 * The 12 body slots were cut from the supplied body guide (red slot lines).
 * Tattoo pieces use the exact same slot masks, so applying all 12 reproduces
 * the supplied full-body tattoo set without gaps. x/y/width/height are in the
 * 1376x768 character-stage coordinate system. mapIndex is the R value in
 * parts/part-map.png (used for exact click/hover hit-testing).
 */
const asset = (path: string): string =>
  `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}?v=2`;

export const TATTOO_MAP_SRC = asset('assets/character/tattoo/parts/part-map.png');

export const TATTOO_PARTS = [
  {
    id: 'chest',
    label: 'Грудь и трапеция',
    src: asset('assets/character/tattoo/parts/chest.png'),
    mask: asset('assets/character/tattoo/parts/chest-mask.png'),
    x: 594, y: 131, width: 221, height: 202,
    mapIndex: 1,
  },
  {
    id: 'abdomen',
    label: 'Живот',
    src: asset('assets/character/tattoo/parts/abdomen.png'),
    mask: asset('assets/character/tattoo/parts/abdomen-mask.png'),
    x: 586, y: 229, width: 228, height: 200,
    mapIndex: 2,
  },
  {
    id: 'deltoid_r',
    label: 'Правая дельта',
    src: asset('assets/character/tattoo/parts/deltoid_r.png'),
    mask: asset('assets/character/tattoo/parts/deltoid_r-mask.png'),
    x: 535, y: 141, width: 111, height: 88,
    mapIndex: 3,
  },
  {
    id: 'deltoid_l',
    label: 'Левая дельта',
    src: asset('assets/character/tattoo/parts/deltoid_l.png'),
    mask: asset('assets/character/tattoo/parts/deltoid_l-mask.png'),
    x: 781, y: 180, width: 97, height: 116,
    mapIndex: 4,
  },
  {
    id: 'shoulder_r',
    label: 'Правое плечо',
    src: asset('assets/character/tattoo/parts/shoulder_r.png'),
    mask: asset('assets/character/tattoo/parts/shoulder_r-mask.png'),
    x: 430, y: 166, width: 159, height: 104,
    mapIndex: 5,
  },
  {
    id: 'shoulder_l',
    label: 'Левое плечо',
    src: asset('assets/character/tattoo/parts/shoulder_l.png'),
    mask: asset('assets/character/tattoo/parts/shoulder_l-mask.png'),
    x: 811, y: 265, width: 97, height: 153,
    mapIndex: 6,
  },
  {
    id: 'forearm_r',
    label: 'Правое предплечье',
    src: asset('assets/character/tattoo/parts/forearm_r.png'),
    mask: asset('assets/character/tattoo/parts/forearm_r-mask.png'),
    x: 428, y: 243, width: 73, height: 167,
    mapIndex: 7,
  },
  {
    id: 'forearm_l',
    label: 'Левое предплечье',
    src: asset('assets/character/tattoo/parts/forearm_l.png'),
    mask: asset('assets/character/tattoo/parts/forearm_l-mask.png'),
    x: 758, y: 381, width: 148, height: 84,
    mapIndex: 8,
  },
  {
    id: 'thigh_r',
    label: 'Правое бедро',
    src: asset('assets/character/tattoo/parts/thigh_r.png'),
    mask: asset('assets/character/tattoo/parts/thigh_r-mask.png'),
    x: 441, y: 429, width: 145, height: 83,
    mapIndex: 9,
  },
  {
    id: 'thigh_l',
    label: 'Левое бедро',
    src: asset('assets/character/tattoo/parts/thigh_l.png'),
    mask: asset('assets/character/tattoo/parts/thigh_l-mask.png'),
    x: 804, y: 426, width: 140, height: 76,
    mapIndex: 10,
  },
  {
    id: 'shin_r',
    label: 'Правая голень',
    src: asset('assets/character/tattoo/parts/shin_r.png'),
    mask: asset('assets/character/tattoo/parts/shin_r-mask.png'),
    x: 456, y: 487, width: 161, height: 187,
    mapIndex: 11,
  },
  {
    id: 'shin_l',
    label: 'Левая голень',
    src: asset('assets/character/tattoo/parts/shin_l.png'),
    mask: asset('assets/character/tattoo/parts/shin_l-mask.png'),
    x: 757, y: 480, width: 179, height: 197,
    mapIndex: 12,
  },
] as const;

export type TattooPartId = (typeof TATTOO_PARTS)[number]['id'];

export const findTattooPart = (id: TattooPartId) =>
  TATTOO_PARTS.find((part) => part.id === id)!;
