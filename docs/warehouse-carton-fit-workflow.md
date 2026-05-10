# Warehouse carton-fit workflow

This guide shows a practical way to use `@packrift/packaging-utils` inside an internal warehouse tool, checkout extension, or agent workflow that needs to choose a carton before quoting shipping.

The goal is not to replace carrier rating rules. It is to standardize the first pass: normalize product dimensions, apply a packing allowance, filter cartons that can actually fit the item, then sort by lowest unused volume.

Packrift resources for the same workflow:

- [Box size calculator](https://packrift.com/pages/box-size-calculator)
- [Dimensional weight calculator](https://packrift.com/pages/dimensional-weight-calculator)
- [Packaging cost calculator](https://packrift.com/pages/packaging-cost-calculator)

## Basic flow

```js
import {
  calculateDimensionalWeight,
  cartonFitsItem,
  rankCartonsByFit
} from "@packrift/packaging-utils";

const item = { length: 10, width: 6, height: 4 };
const cartons = [
  { id: "12x8x6", length: 12, width: 8, height: 6 },
  { id: "14x10x8", length: 14, width: 10, height: 8 },
  { id: "16x12x8", length: 16, width: 12, height: 8 }
];

const ranked = rankCartonsByFit(item, cartons, { padding: 0.5 });
const selected = ranked[0];

const dimWeight = calculateDimensionalWeight({
  length: selected.length,
  width: selected.width,
  height: selected.height,
  divisor: 139
});

console.log({
  selectedCarton: selected.id,
  unusedVolume: selected.unusedVolume,
  dimWeight
});
```

## Recommended checks

Use `cartonFitsItem` for quick validation before a picker or agent commits a carton:

```js
const canUseMailer = cartonFitsItem(
  { length: 9, width: 6, height: 1 },
  { length: 10, width: 7, height: 2 },
  { padding: 0.25 }
);
```

For catalog-driven workflows, keep a small carton table with IDs that match your warehouse labels. Sort by unused volume first, then apply business rules such as fragile-item buffers, maximum parcel dimensions, or carton inventory availability.

## Practical notes

- `padding` is applied to every side of the product, so `0.5` means one inch of added total length, width, and height.
- The fit check is rotation-aware. You do not need to pre-sort the product or carton dimensions.
- Dimensional weight depends on the divisor and rounding rule in the carrier contract. Use Packrift's [dimensional weight calculator](https://packrift.com/pages/dimensional-weight-calculator) when a non-developer needs to audit the same numbers.
