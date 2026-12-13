# Open Channel Flow Calculator (Manning) / খোলা নালার প্রবাহ

Browser tool for **uniform flow** in rectangular, trapezoidal and circular (partly full) sections. Gives discharge, **normal depth**, **critical depth**, velocity and Froude number. No install.

**Live:** https://heijahid.github.io/open-channel-flow/

## Equations
Manning: Q = (1/n)·A·R^(2/3)·S^(1/2). Critical depth: Q²T/(gA³) = 1. Froude number Fr = V/√(g·A/T). Normal and critical depth are found by bisection.

## Verification
`node tests/test.js`: rectangular channel vs hand formula (Q = 4.499 m³/s for b = 3 m, y = 1 m, n = 0.015, S = 0.001), trapezoid round trip, critical depth yc = (q²/g)^(1/3) with Fr = 1, circular pipe full flow, half-full Q = Qfull/2, maximum pipe discharge near 0.938D, error cases.

## Limits
Uniform flow only; no gradually varied flow or hydraulic jump; no freeboard, erosion or sediment checks. Always verify design values with a hydraulics reference and the applicable local standard.

## License
MIT
