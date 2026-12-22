// The people. nature, all 0 to 1:
// hard: how high they start. open: how readily they answer straight. bluff: at 0.5 or more they will mislead you when closed.
// sharp: how much a contradiction costs you, and whether they later find out what you made up. pride: dislikes threats and insults.
// give: matches your concessions. drift: softens on their own, per offer. talker: fills silences. greed: leans proposals towards themselves.
export const CAST = {
  bram: { id: 'bram', name: 'Bram Oske', first: 'Bram', job: 'runs the salvage yard', start: 48, nature: { hard: 0.45, open: 0.62, bluff: 0.3, sharp: 0.4, pride: 0.55, give: 0.6, drift: 0.022, talker: 0.6, greed: 0.3 } },
  tamsin: { id: 'tamsin', name: 'Tamsin Bell', first: 'Tamsin', job: 'baker, and keeper of the old school', start: 58, nature: { hard: 0.3, open: 0.75, bluff: 0.1, sharp: 0.3, pride: 0.3, give: 0.7, drift: 0.03, talker: 0.85, greed: 0.1 } },
  mags: { id: 'mags', name: 'Mags Corrow', first: 'Mags', job: 'ferry pilot for fifty years', start: 44, nature: { hard: 0.65, open: 0.35, bluff: 0.2, sharp: 0.6, pride: 0.7, give: 0.45, drift: 0.012, talker: 0.15, greed: 0.3 } },
  nils: { id: 'nils', name: 'Nils Averdal', first: 'Nils', job: 'manager of the only bank', start: 42, nature: { hard: 0.6, open: 0.3, bluff: 0.6, sharp: 0.7, pride: 0.25, give: 0.5, drift: 0.02, talker: 0.6, greed: 0.35 } },
  dario: { id: 'dario', name: 'Dario Rusk', first: 'Dario', job: 'quarryman, third of the name', start: 52, nature: { hard: 0.35, open: 0.7, bluff: 0.2, sharp: 0.4, pride: 0.4, give: 0.7, drift: 0.03, talker: 0.6, greed: 0.15 } },
  ines: { id: 'ines', name: 'Dr Ines Calloway', first: 'Ines', job: 'the only doctor', start: 50, nature: { hard: 0.5, open: 0.65, bluff: 0.2, sharp: 0.65, pride: 0.6, give: 0.5, drift: 0.015, talker: 0.3, greed: 0.2 } },
  agathe: { id: 'agathe', name: 'Agathe Vasse', first: 'Agathe', job: 'owns the good street', start: 38, nature: { hard: 0.7, open: 0.35, bluff: 0.4, sharp: 0.8, pride: 0.95, give: 0.4, drift: 0.012, talker: 0.3, greed: 0.3 } },
  casimir: { id: 'casimir', name: 'Casimir Thorne', first: 'Casimir', job: 'buyer for Northline Freight', start: 40, nature: { hard: 0.75, open: 0.25, bluff: 0.9, sharp: 0.75, pride: 0.35, give: 0.5, drift: 0.02, talker: 0.35, greed: 0.6 } },
  jory: { id: 'jory', name: 'Jory Fenn', first: 'Jory', job: 'speaks for the boat crews', start: 46, nature: { hard: 0.6, open: 0.6, bluff: 0.55, sharp: 0.3, pride: 0.7, give: 0.6, drift: 0.025, talker: 0.7, greed: 0.35 } },
  odile: { id: 'odile', name: 'Odile Marchetti', first: 'Odile', job: 'owns most of the boats', start: 50, nature: { hard: 0.5, open: 0.5, bluff: 0.3, sharp: 0.8, pride: 0.75, give: 0.5, drift: 0.015, talker: 0.3, greed: 0.25 } },
  lior: { id: 'lior', name: 'Lior Zand', first: 'Lior', job: 'runs the Blue Room', start: 48, nature: { hard: 0.65, open: 0.4, bluff: 0.85, sharp: 0.3, pride: 0.2, give: 0.6, drift: 0.03, talker: 0.9, greed: 0.5 } },
  petra: { id: 'petra', name: 'Petra Lund', first: 'Petra', job: 'farms the high fields', start: 50, nature: { hard: 0.4, open: 0.7, bluff: 0.1, sharp: 0.7, pride: 0.3, give: 0.55, drift: 0.02, talker: 0.4, greed: 0.1 } },
  osei: { id: 'osei', name: 'Osei Marr', first: 'Osei', job: 'warden of the chapel', start: 56, nature: { hard: 0.3, open: 0.75, bluff: 0.1, sharp: 0.5, pride: 0.4, give: 0.6, drift: 0.02, talker: 0.3, greed: 0.1 } },
  rhoda: { id: 'rhoda', name: 'Captain Rhoda Kade', first: 'Rhoda', job: 'harbour police', start: 48, nature: { hard: 0.55, open: 0.6, bluff: 0.2, sharp: 0.6, pride: 0.6, give: 0.45, drift: 0.015, talker: 0.25, greed: 0.2 } },
  wen: { id: 'wen', name: 'Wen Ashdown', first: 'Wen', job: 'engineer, lately of Northline', start: 46, nature: { hard: 0.45, open: 0.5, bluff: 0.3, sharp: 0.8, pride: 0.4, give: 0.55, drift: 0.015, talker: 0.2, greed: 0.1 } },
};
