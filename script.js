(() => {
  "use strict";

  const input = document.getElementById("file-input");
  const dropzone = document.getElementById("dropzone");
  const status = document.getElementById("status");
  const errorBox = document.getElementById("error");
  const results = document.getElementById("results");
  const rows = document.getElementById("sequence-rows");
  const clearButton = document.getElementById("clear-button");

  // IUPAC nucleotide alphabet: ambiguity symbols are valid bases too.
  const VALID_NUCLEOTIDES = /^[ACGTURYSWKMBDHVN]+$/i;

  function parseFasta(source) {
    const lines = source.replace(/^\uFEFF/, "").split(/\r?\n/);
    const sequences = [];
    let current = null;

    for (let index = 0; index < lines.length; index += 1) {
      const line = lines[index].trim();
      if (!line) continue;

      if (line.startsWith(">")) {
        if (current) sequences.push(current);
        const header = line.slice(1).trim();
        if (!header) {
          throw new Error(`Header on line ${index + 1} is empty. Add a description after ">".`);
        }
        current = { header, sequence: "" };
        continue;
      }

      if (!current) {
        throw new Error(`Sequence data found before the first header (line ${index + 1}). Each record must start with ">".`);
      }

      const sequenceLine = line.replace(/\s+/g, "");
      const invalid = sequenceLine.match(/[^ACGTURYSWKMBDHVN]/i);
      if (invalid) {
        throw new Error(`Invalid character "${invalid[0]}" on line ${index + 1}. This viewer accepts nucleotide FASTA using the IUPAC DNA/RNA alphabet.`);
      }
      current.sequence += sequenceLine.toUpperCase();
    }

    if (current) sequences.push(current);
    if (sequences.length === 0) {
      throw new Error('No FASTA records found. A valid file needs a header line beginning with ">".');
    }

    sequences.forEach((record, index) => {
      if (!record.sequence) {
        throw new Error(`The sequence for record ${index + 1} ("${record.header}") is empty.`);
      }
    });
    return sequences;
  }

  function summarize(record) {
    const sequence = record.sequence;
    let gcCount = 0;
    for (const base of sequence) {
      if (base === "G" || base === "C") gcCount += 1;
    }
    return {
      header: record.header,
      length: sequence.length,
      gc: (gcCount / sequence.length) * 100
    };
  }

  function formatNumber(value) {
    return new Intl.NumberFormat("en-US").format(value);
  }

  function render(sequences, fileName) {
    const summaries = sequences.map(summarize);
    const totalBases = summaries.reduce((sum, item) => sum + item.length, 0);
    const totalGcBases = summaries.reduce((sum, item) => sum + (item.gc / 100) * item.length, 0);
    const weightedGc = totalBases ? (totalGcBases / totalBases) * 100 : 0;

    document.getElementById("file-name").textContent = fileName;
    document.getElementById("sequence-count").textContent = formatNumber(summaries.length);
    document.getElementById("total-bases").textContent = formatNumber(totalBases);
    document.getElementById("average-gc").textContent = `${weightedGc.toFixed(2)}%`;

    rows.replaceChildren();
    summaries.forEach((item) => {
      const tr = document.createElement("tr");
      const nameCell = document.createElement("td");
      const lengthCell = document.createElement("td");
      const gcCell = document.createElement("td");
      const value = document.createElement("span");
      const bar = document.createElement("div");
      const fill = document.createElement("span");

      nameCell.textContent = item.header;
      lengthCell.textContent = formatNumber(item.length);
      gcCell.className = "gc-cell";
      value.className = "gc-value";
      value.textContent = `${item.gc.toFixed(2)}%`;
      bar.className = "bar";
      fill.style.width = `${item.gc}%`;
      bar.append(fill);
      gcCell.append(value, bar);
      tr.append(nameCell, lengthCell, gcCell);
      rows.append(tr);
    });

    errorBox.textContent = "";
    errorBox.hidden = true;
    results.hidden = false;
    status.textContent = `Loaded ${fileName} · ${formatNumber(sequences.length)} sequence${sequences.length === 1 ? "" : "s"}`;
  }

  async function openFile(file) {
    if (!file) return;
    results.hidden = true;
    errorBox.hidden = true;
    status.textContent = `Reading ${file.name}…`;

    try {
      const content = await file.text();
      const sequences = parseFasta(content);
      render(sequences, file.name);
    } catch (error) {
      errorBox.textContent = `Could not read this FASTA file: ${error.message}`;
      errorBox.hidden = false;
      status.textContent = `Could not open ${file.name}`;
    }
  }

  input.addEventListener("change", (event) => openFile(event.target.files[0]));
  clearButton.addEventListener("click", () => {
    input.value = "";
    rows.replaceChildren();
    results.hidden = true;
    errorBox.hidden = true;
    status.textContent = "No file selected yet.";
  });

  ["dragenter", "dragover"].forEach((eventName) => {
    dropzone.addEventListener(eventName, (event) => {
      event.preventDefault();
      dropzone.classList.add("dragover");
    });
  });
  ["dragleave", "drop"].forEach((eventName) => {
    dropzone.addEventListener(eventName, (event) => {
      event.preventDefault();
      dropzone.classList.remove("dragover");
    });
  });
  dropzone.addEventListener("drop", (event) => {
    const file = event.dataTransfer.files[0];
    if (file) openFile(file);
  });
})();
