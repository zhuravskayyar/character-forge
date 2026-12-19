// Hero-specific colours and strokes; the native events own contact, range and timing.
// Palettes run from the body of the trail through its lit core to the reflective edge.
export default {
  sivka: {
    attack: { motif: 'sparks', palette: ['#303958', '#739caf', '#e3ece5'], width: 0.79, branch: 2 },
    cast: { motif: 'wind', palette: ['#172f67', '#479fc9', '#cefff5'], width: 1.16, branch: 3 },
    note: 'Ordinary hoof scuffs read as cold iron; charged mane streaks split the air. Greater Bash keeps its native contact cue.'
  },
  snigur: {
    attack: { motif: 'prism', palette: ['#394773', '#91c4df', '#f0f9ff'], width: 0.72, branch: 1 },
    cast: { motif: 'frost', palette: ['#203d66', '#78b6d2', '#e3ffff'], width: 1.07, branch: 4 },
    note: 'One cut-crystal glint on the staff shot; branching hoarfrost in the exhale. Do not equate passive slow with a freeze.'
  },
  nesmiyanna: {
    attack: { motif: 'sash', palette: ['#452647', '#b185b5', '#f4c9d6'], width: 0.81, branch: 1 },
    cast: { motif: 'ink', palette: ['#26213f', '#8773ad', '#bdede2'], width: 1.12, branch: 3 },
    note: 'Mauve mourning silk for single shots, layered blue-violet spirit wash for the lament. The returning spirit owns the heal, not the outward wave.'
  },
  sumy_twins: {
    attack: { motif: 'prism', palette: ['#31494c', '#d2ab67', '#f5ead2'], width: 0.77, branch: 2 },
    cast: { motif: 'thread', palette: ['#193843', '#5dafae', '#d2fff5'], width: 0.93, branch: 2 },
    note: 'Paired hues unite tarnished bag hardware and its ghostly woven seam. The brother has his own impact events, not extra hits from these filaments.'
  },
  domovyk: {
    attack: { motif: 'sparks', palette: ['#572c24', '#da7f35', '#ffce80'], width: 0.78, branch: 2 },
    cast: { motif: 'thread', palette: ['#592a28', '#cf8948', '#ffe8a4'], width: 0.98, branch: 3 },
    note: 'Dry hearth embers along the staff; warm woven strands bind the ward around its owner. No target-hit or neighbour shield is implied by the cast.'
  },
  silverhoof: {
    attack: { motif: 'flare', palette: ['#405076', '#a6cfe0', '#fcfaff'], width: 0.70, branch: 1 },
    cast: { motif: 'thread', palette: ['#314259', '#83ccd3', '#e6fff6'], width: 0.77, branch: 2 },
    note: 'A crisp moon-silver shot gives way to pearlescent strands for the ally link. The E resonance must not read as an automatic passive or a hostile hit.'
  },
  humpback: {
    attack: { motif: 'feather', palette: ['#613226', '#d58a45', '#ffdc89'], width: 0.85, branch: 2 },
    cast: { motif: 'wind', palette: ['#713420', '#e4a344', '#fff1b1'], width: 1.14, branch: 4 },
    note: 'Feathered tips echo a sunlit mane; long dawn streamers follow the spectral herd down its lane. Mana restoration belongs to its separate ally preview.'
  },
  tsarevich: {
    attack: { motif: 'sash', palette: ['#492739', '#bb7b55', '#ffdeae'], width: 0.94, branch: 1 },
    cast: { motif: 'flare', palette: ['#562c3b', '#d49b43', '#fff1b4'], width: 1.18, branch: 2 },
    note: 'An uninterrupted steel edge sweeps like the burgundy sash; a heavier gilt wake marks the royal sword arc, not a second damage event.'
  }
};
