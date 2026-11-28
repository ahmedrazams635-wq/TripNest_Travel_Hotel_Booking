/**
 * Image helpers. Photography is served from the Unsplash CDN.
 * `UiImage` renders a branded gradient fallback if any remote image fails to load,
 * so the layout never breaks when offline.
 */

export function unsplash(id: string, width = 1200): string {
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=80`
}

/** Hotel exteriors, lobbies and pools. */
export const HOTEL_EXTERIORS = [
  '1566073771259-6a8506099945',
  '1542314831-068cd1dbfeeb',
  '1520250497591-112f2f40a3f4',
  '1571896349842-33c89424de2d',
  '1551882547-ff40c63fe5fa',
  '1564501049412-61c2a3083791',
  '1445019980597-93fa8acb246c',
  '1455587734955-081b22074882',
  '1596394516093-501ba68a0ba6',
  '1584132967334-10e028bd69f7',
] as const

/** Bedrooms and suites. */
export const HOTEL_ROOMS = [
  '1582719478250-c89cae4dc85b',
  '1611892440504-42a792e24d32',
  '1590490360182-c33d57733427',
  '1618773928121-c32242e63f39',
  '1631049307264-da0ec9d70304',
  '1578683010236-d716f9a3f461',
] as const

export const HERO_IMAGE = unsplash('1507525428034-b723cf961d3e', 2000)
