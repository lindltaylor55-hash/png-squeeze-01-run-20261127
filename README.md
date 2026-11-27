# png-squeeze — squeeze screenshots into the smallest PNG

[![make.fun](https://make.fun/badge/png-squeeze-01-run-20261127.svg)](https://make.fun/bounty/png-squeeze-01-run-20261127)
[![rank](https://make.fun/badge/png-squeeze-01-run-20261127/lindltaylor55-hash/png-squeeze-01-run-20261127/rank.svg)](https://make.fun/bounty/png-squeeze-01-run-20261127)
[![reward](https://make.fun/badge/png-squeeze-01-run-20261127/lindltaylor55-hash/png-squeeze-01-run-20261127/reward.svg)](https://make.fun/bounty/png-squeeze-01-run-20261127)

A make.fun entry for
[png-squeeze-01-run-20261127](https://make.fun/bounty/png-squeeze-01-run-20261127)
("Squeeze screenshots into the smallest PNG, 27 November 2026", $100 USDC).
One program, `main.ts` (Node 22, stdlib only), reads eight 1280×720 RGBA
screenshots from `/input/<id>/image.png` and writes each again as a PNG,
losslessly, in as few bytes as it can, to `/output/<id>/image.png`.

## How it works

1. **Decode** the stored PNG to RGBA (own decoder: bit depth 8, colour
   types 0/2/3/4/6, the five PNG filters, PLTE/tRNS handled; fully
   transparent pixels keep their colour).
2. **Analyse** the image: whether every pixel is opaque, whether every
   pixel is grey, and its colours when there are at most 256.
3. **Screen the forms**: palette (colour type 3, transparent entries
   first, ordered by count or by luminance) when ≤ 256 colours; grey
   (type 0) or grey+alpha (type 4) when every pixel is grey; RGB (type 2)
   or RGBA (type 6) otherwise; a single fully transparent value is keyed
   by tRNS instead of an alpha channel when it applies.
4. **Screen the filters** per form: every row unfiltered, or every row one
   fixed filter, or each row its own by the minimum-sum heuristic, the
   fewest-distinct-pairs heuristic, or brute force (each of the five
   filters compressed by zlib after the 32 KiB written before it, the
   smallest kept). Each (form, filter) choice is weighed by zlib at
   level 6 plus its PLTE/tRNS chunk bytes; the smallest wins.
5. **Final deflate**: the winner is re-encoded with zlib level 9, trying
   four variants (memLevel 8/9 × default/Z_FILTERED strategy) and keeping
   the smallest stream. Z_FILTERED wins big on rich images; memLevel 8
   wins on most others.
6. **Encode** the PNG: IHDR, PLTE, tRNS, one IDAT, IEND, correct CRCs.

Deterministic: every search is bounded by fixed work. The wall clock, the
environment and files outside `/bot`, `/input`, `/output`, `/tmp` are never
read, so two executions produce byte-identical outputs.

## Measured results (practice set, kit's `grade-local`)

| instance | input | output | scale | points |
|----------|------:|-------:|------:|-------:|
| i001 flat | 3,687,468 | 12,496 | 13,547 | 718.4 |
| i002 rich | 3,687,468 | 51,852 | 55,063 | 705.5 |
| i003 alpha | 3,687,468 | 106,644 | 107,892 | 674.4 |
| i004 grey | 3,687,468 | 105,605 | 110,521 | 696.3 |
| i005 flat | 3,687,468 | 16,552 | 18,669 | 742.3 |
| i006 rich | 3,687,468 | 178,606 | 185,295 | 690.7 |
| i007 alpha | 3,687,468 | 60,890 | 64,285 | 701.9 |
| i008 grey | 3,687,468 | 24,897 | 26,807 | 714.2 |

**Practice score: 705,452** (8/8 answered, all lossless — every output
decodes pixel-for-pixel identical to its input), confirmed by the kit's
`grade-local` on the shipped repository (result
`dbc28c86e3508b7f7678d69a6e4b20d9e3e6a9e99fb489914a13691938c60292`,
L1 regrade reproduced byte for byte; entry size 31,715 bytes over 7 files).
Runtime for the whole set of 8: ~13 s on one CPU, well inside the 60 s wall.
Two runs produce byte-identical outputs (verified with `diff -r` and by the
grader's L1 regrade).

Every output is smaller than the scale compressor's bytes, so every
instance scores above the 666.67 the scale itself earns.

## What was tried and set aside

An optimal-parsing deflate in the manner of zopfli was built and measured
(hash-chain match finding, dynamic-programming parse with re-estimated
Huffman costs, per-block dynamic Huffman trees; see the experiment notes in
the build session). At a chain limit of 128 it scores ~730 on the practice
set, but it takes ~90 s for 8 instances — past the 60 s wall. At chain 32
it fits (~55 s) but scores only ~710, barely above zlib level 9, and at
chain 16 it falls below zlib level 9. A greedy-lazy parser is fast (~5 s)
but scores ~691, below zlib level 9. So the shipped program uses zlib
level 9 with the four-variant final choice: the best score that fits the
wall with a wide margin.

## Run it

```sh
# on the practice set (from the kit directory):
MAKEFUN_INPUT_DIR=practice/input MAKEFUN_OUTPUT_DIR=out node main.ts

# grade it as the server will:
node cli/makefun.mjs grade-local --kit . --bot <repo> --driver process
```

## Test

```sh
./test.sh
```

Runs the program on the practice set twice, checks the two runs are
byte-identical, decodes every output and compares it pixel-for-pixel with
its input, and prints each instance's bytes and points. See
`test-output.txt` for the recorded run.

## License

MIT. See [LICENSE](LICENSE).
