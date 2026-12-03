export type ScanPoint = { x: number; y: number };
export type ScanCorners = [ScanPoint, ScanPoint, ScanPoint, ScanPoint];
export type IdSheetSide = 'front' | 'back';
export type IdSheetPlacement = { side: IdSheetSide; copy: number; x: number; y: number; width: number; height: number };
export type IdSheetSettings = { pageWidth: number; pageHeight: number; cardWidth: number; cardHeight: number; copies: number; gap: number; top: number; left: number; center: boolean };
export const ID_SIZE = { width: 85.6, height: 53.98 };
export const printPixels = (mm: number) => Math.round(mm / 25.4 * 300);

export function layoutIdSheet(settings: IdSheetSettings) {
  const pageWidth = Math.max(0, settings.pageWidth);
  const pageHeight = Math.max(0, settings.pageHeight);
  const cardWidth = Math.max(1, settings.cardWidth);
  const cardHeight = Math.max(1, settings.cardHeight);
  const copies = Math.max(0, Math.floor(settings.copies));
  const gap = Math.max(0, settings.gap);
  const top = Math.max(0, settings.top);
  const left = Math.max(0, settings.left);
  const availableWidth = Math.max(0, pageWidth - left * 2);
  const availableHeight = Math.max(0, pageHeight - top * 2);
  const sideBySide = cardWidth * 2 + gap <= availableWidth;
  const groupWidth = sideBySide ? cardWidth * 2 + gap : cardWidth;
  const groupHeight = sideBySide ? cardHeight : cardHeight * 2 + gap;
  const columns = groupWidth <= availableWidth ? Math.max(1, Math.floor((availableWidth + gap) / (groupWidth + gap))) : 0;
  const rows = groupHeight <= availableHeight ? Math.max(1, Math.floor((availableHeight + gap) / (groupHeight + gap))) : 0;
  const capacity = columns * rows;
  const placedCopies = Math.min(copies, capacity);
  const placements: IdSheetPlacement[] = [];

  for (let copyIndex = 0; copyIndex < placedCopies; copyIndex++) {
    const row = Math.floor(copyIndex / columns);
    const column = copyIndex % columns;
    const copiesInRow = Math.min(columns, placedCopies - row * columns);
    const usedWidth = copiesInRow * groupWidth + Math.max(0, copiesInRow - 1) * gap;
    const offset = settings.center ? Math.max(0, (availableWidth - usedWidth) / 2) : 0;
    const x = left + offset + column * (groupWidth + gap);
    const y = top + row * (groupHeight + gap);
    placements.push({ side: 'front', copy: copyIndex + 1, x, y, width: cardWidth, height: cardHeight });
    placements.push({
      side: 'back', copy: copyIndex + 1,
      x: sideBySide ? x + cardWidth + gap : x,
      y: sideBySide ? y : y + cardHeight + gap,
      width: cardWidth,
      height: cardHeight,
    });
  }

  return { placements, omittedCopies: copies - placedCopies, sideBySide };
}

export function validCorners(corners: ScanCorners) {
  let sign = 0;
  for (let i = 0; i < 4; i++) {
    const a = corners[i], b = corners[(i + 1) % 4], c = corners[(i + 2) % 4];
    if (![a.x, a.y].every(value => Number.isFinite(value) && value >= 0 && value <= 1)) return false;
    const cross = (b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x);
    if (Math.abs(cross) < .001 || (sign && Math.sign(cross) !== sign)) return false;
    sign = Math.sign(cross);
  }
  return sign > 0;
}
export function scanDimensions(corners: ScanCorners, width: number, height: number) {
  const distance = (a: ScanPoint, b: ScanPoint) => Math.hypot((a.x - b.x) * width, (a.y - b.y) * height);
  return { width: Math.max(1, Math.round(Math.max(distance(corners[0], corners[1]), distance(corners[3], corners[2])))), height: Math.max(1, Math.round(Math.max(distance(corners[0], corners[3]), distance(corners[1], corners[2])))) };
}