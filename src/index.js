const DEFAULT_DIM_DIVISOR = 139;

function assertPositiveNumber(value, label) {
  if (typeof value !== "number" || Number.isNaN(value) || value <= 0) {
    throw new TypeError(`${label} must be a positive number`);
  }
}

export function normalizeDimensions(dimensions) {
  const normalized = {
    length: Number(dimensions.length),
    width: Number(dimensions.width),
    height: Number(dimensions.height)
  };

  assertPositiveNumber(normalized.length, "length");
  assertPositiveNumber(normalized.width, "width");
  assertPositiveNumber(normalized.height, "height");

  return normalized;
}

export function volume(dimensions) {
  const dims = normalizeDimensions(dimensions);
  return dims.length * dims.width * dims.height;
}

export function calculateDimensionalWeight({
  length,
  width,
  height,
  divisor = DEFAULT_DIM_DIVISOR,
  roundUp = true
}) {
  assertPositiveNumber(divisor, "divisor");
  const weight = volume({ length, width, height }) / divisor;
  return roundUp ? Math.ceil(weight) : weight;
}

function sortedSides(dimensions) {
  const dims = normalizeDimensions(dimensions);
  return [dims.length, dims.width, dims.height].sort((a, b) => a - b);
}

export function cartonFitsItem(item, carton, options = {}) {
  const padding = Number(options.padding ?? 0);
  if (Number.isNaN(padding) || padding < 0) {
    throw new TypeError("padding must be zero or a positive number");
  }

  const itemSides = sortedSides(item).map((side) => side + padding * 2);
  const cartonSides = sortedSides(carton);

  return itemSides.every((side, index) => side <= cartonSides[index]);
}

export function rankCartonsByFit(item, cartons, options = {}) {
  const itemVolume = volume(item);

  return cartons
    .filter((carton) => cartonFitsItem(item, carton, options))
    .map((carton) => ({
      ...carton,
      unusedVolume: volume(carton) - itemVolume
    }))
    .sort((a, b) => a.unusedVolume - b.unusedVolume);
}
