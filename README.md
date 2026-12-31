# Helix — FASTA Sequence Viewer

A lightweight, browser-based FASTA viewer for nucleotide sequences. Helix reads FASTA files directly from the user's computer and displays sequence statistics in a clean, responsive interface.

Files are processed locally using the browser File API. Their contents are not uploaded or sent to a server.

## Features

- Open `.fa`, `.fasta` and `.fna` nucleotide FASTA files.
- Display multiple sequence records.
- Calculate individual sequence lengths and GC percentages.
- Show total sequence count, total bases and length-weighted average GC.
- Validate nucleotide characters and report malformed input with line information.
- Support the common IUPAC DNA/RNA nucleotide alphabet.
- Drag and drop files into the viewer.
- Reset the interface using the Clear File option.
- Responsive layout for desktop and mobile screens.

## Run it

1. Download and unzip the project.
2. Open `index.html` in a modern web browser.
3. Select `examples/good.fasta` to see a valid sequence summary.
4. Select `examples/broken.fasta` to see the validation error.
5. Select `examples/large_test_1mb.fasta` to test a larger file.

No installation, build step, backend, database or network connection is required.

## What is FASTA?

FASTA is a plain-text format used in bioinformatics to store nucleotide or protein sequences.

Each record starts with a header line beginning with `>`, followed by one or more lines containing sequence letters. A file can contain multiple records.

Helix focuses on nucleotide FASTA files and supports the common IUPAC DNA/RNA alphabet:

`A C G T U R Y S W K M B D H V N`

## How the statistics are calculated

GC percentage is calculated using:

`GC % = (G + C) / Sequence Length × 100`

Ambiguous IUPAC nucleotide symbols count toward the sequence length but do not contribute to the G or C numerator.

The overall GC percentage is length-weighted across all records:

`Overall GC % = Total G and C bases / Total sequence bases × 100`

This ensures that longer sequences contribute proportionally to the overall result.

## Design and product decisions

The first screen prioritises the local file picker and a clear privacy message so users understand how to open a file and where their data is processed.

After a valid file is selected, the viewer displays:

1. Number of sequences.
2. Total number of bases.
3. Length-weighted average GC percentage.
4. A per-sequence table showing sequence name, length and GC percentage.

These statistics are presented immediately because they provide a useful first look without requiring users to inspect individual sequence records.

Invalid input produces a readable error message that identifies the problem and, where possible, the relevant line number.

## Relationship with BioLab.run's file explorer

BioLab.run's file explorer supports opening `.fa`, `.fasta` and `.fna` files as Text. It also provides a By region view when a `.fai` index is available, with a `.gzi` index for compressed FASTA.

FASTQ already has a reads-first summary.

Helix is designed as a complementary first-look viewer for local, unindexed FASTA files. It provides sequence count, total bases and per-record length and GC statistics at a glance.

It does not attempt to replace indexed region browsing or the existing text viewer.

## Testing

The project was tested using the included sample files:

| Test file | Expected behaviour |
|---|---|
| `good.fasta` | Displays 3 sequences and 59 total bases |
| `broken.fasta` | Reports the invalid `Z` character |
| `large_test_1mb.fasta` | Processes 1,048,576 bases in one sequence |

Additional checks included:

- File selection and drag-and-drop.
- Clear File and interface reset.
- Responsive layout on mobile.
- Correct sequence length and GC calculations.

The 1 MiB test demonstrates handling of the included larger sample. It is not a benchmark or a guarantee of maximum supported file size; performance depends on available memory and browser capabilities.

## Project structure

```text
Helix/
├── index.html
├── styles.css
├── script.js
├── README.md
└── examples/
    ├── good.fasta
    ├── broken.fasta
    └── large_test_1mb.fasta
```

## Limitations

- Focuses on nucleotide FASTA rather than protein FASTA.
- Does not provide indexed genomic region browsing.
- Does not support compressed FASTA files directly.
- Large-file performance depends on browser memory and device capabilities.
- Does not upload, store or share sequence data with a remote server.

## Sources

- BioLab.run — [File explorer and viewers](https://docs.biolab.run/workspaces/file-explorer/)
- Wikipedia — [FASTA format](https://en.wikipedia.org/wiki/FASTA_format)