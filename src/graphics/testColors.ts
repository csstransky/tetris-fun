const linearChannel = (color: string, offset: number): number => {
  const channel = Number.parseInt(color.slice(offset, offset + 2), 16) / 255;
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
};

const luminances = new Map<string, number>();

/** @returns The WCAG relative luminance of a `#rrggbb` color: 0 for black, 1 for white. */
export const luminance = (color: string): number => {
  const known = luminances.get(color);
  if (known !== undefined) {
    return known;
  }
  const value =
    0.2126 * linearChannel(color, 1) +
    0.7152 * linearChannel(color, 3) +
    0.0722 * linearChannel(color, 5);
  luminances.set(color, value);
  return value;
};

/** @returns The WCAG contrast ratio of two colors: 1 for equal, 21 for black and white. */
export const contrastRatio = (first: string, second: string): number => {
  const [darker = 0, lighter = 0] = [luminance(first), luminance(second)].toSorted((a, b) => a - b);
  return (lighter + 0.05) / (darker + 0.05);
};

/** A `#rrggbb` color in Oklab, where equal distances look equally different to the eye. */
const toOklab = (color: string): readonly [number, number, number] => {
  const red = linearChannel(color, 1);
  const green = linearChannel(color, 3);
  const blue = linearChannel(color, 5);
  const long = Math.cbrt(0.4122214708 * red + 0.5363325363 * green + 0.0514459929 * blue);
  const medium = Math.cbrt(0.2119034982 * red + 0.6806995451 * green + 0.1073969566 * blue);
  const short = Math.cbrt(0.0883024619 * red + 0.2817188376 * green + 0.6299787005 * blue);
  return [
    0.2104542553 * long + 0.793617785 * medium - 0.0040720468 * short,
    1.9779984951 * long - 2.428592205 * medium + 0.4505937099 * short,
    0.0259040371 * long + 0.7827717662 * medium - 0.808675766 * short,
  ];
};

/** @returns How different two colors look: 0 for equal, 1 for black and white. */
export const colorDistance = (first: string, second: string): number => {
  const [firstLightness, firstA, firstB] = toOklab(first);
  const [secondLightness, secondA, secondB] = toOklab(second);
  return Math.hypot(firstLightness - secondLightness, firstA - secondA, firstB - secondB);
};
