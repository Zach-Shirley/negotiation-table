export const INTRO = { tag: 'One town. One winter. Sixteen tables.', title: 'The night of the ninth', text: ['The sea came over the wall at Grayling Quay a little after two in the morning, and by four there wasn’t much wall.', 'The council met in the chapel, because the hall had no roof. They needed someone to talk to everybody: the bank, the quarry, the boats, the company from down the coast that had started sending flowers. Somebody said your name. Nobody said another.', 'The big tides come in the last week of February. You have until then, a small purse, and whatever people are prepared to give you.'] };
export const ACTS = [
  { n: 1, name: 'After the storm', text: 'Nothing gets built until the town has stone, a crane, a roof and some money. See these people in any order you like.' },
  { n: 2, name: 'The hungry month', text: 'The wall has started. Now everyone who was too shocked to complain has stopped being shocked.' },
  { n: 3, name: 'High water', text: 'The tides are building. People will be asked for more than they agreed to.' },
  { n: 4, name: 'The last table', text: 'Three days before the big tides, someone wants to buy the harbour.' },
];
export const ENDINGS = {
  kept: { title: 'The town that kept itself', text: ['The big tides came on the twenty-sixth, one after another, all night. Wall and water stood there and argued about it. In the morning the wall was still talking.', 'Nobody owns Grayling Quay but the people who live in it. It’s draughty, and in debt to about half the coast, and it’s theirs.'] },
  shared: { title: 'A shared harbour', text: ['The wall held. On the first of March a Northline ship came in past the light, very slowly, with a fishing boat on either side of it like a pair of aunts.', 'It isn’t what it was. There’s money, and there are meetings about the money. When people say “the harbour” now, they have to say which half.'] },
  company: { title: 'Northline Quay', text: ['The wall held. There’s a new sign on it, very tasteful, and lamps that come on by themselves.', 'The rents went up in spring. People were given plenty of notice. From the hill at night the place looks better than it ever has, and you find you’re looking at it from the hill rather a lot.'] },
  hollow: { title: 'A wall with nobody behind it', text: ['The wall held. It’s a beautiful piece of work. Engineers come to see it.', 'There’s nobody much to show them round. The town gave everything it had to build the thing, and then one family at a time it went to live with cousins.'] },
  higher: { title: 'Higher ground', text: ['The wall went on the second night. By then nobody was behind it. You’d all gone up the hill together at dusk, with the beds and the hens and the chapel bell, and Petra Lund counting heads twice.', 'You lost the harbour. You didn’t lose anyone. They’ve started marking out streets up there with string, and there’s an argument about where the bakery goes, and it’s a very good argument.'] },
  lost: { title: 'The empty quay', text: ['The wall went on the second night, all at once, with a sound like a door.', 'People had already begun to leave. The rest left after. If you go there now there’s a crane, and a light that doesn’t work, and the tide coming in and out of the front rooms as if it had always lived there.'] },
};
export function endingKey(st) { const w = st.wall, p = st.people, f = st.freedom; if (w < 6) return p >= 6 ? 'higher' : 'lost'; if (f <= 3) return 'company'; if (p <= 3) return 'hollow'; return f >= 6 ? 'kept' : 'shared'; }
export function ending(st) {
  const k = endingKey(st), e = ENDINGS[k], x = [...e.text];
  x.push(st.purse >= 7 ? 'There was money left over. The council spent a whole evening being astonished by it.' : st.purse <= 2 ? 'The purse is empty. You turned it inside out in front of the council, and a button fell out.' : 'The purse is nearly as light as when you were handed it, which Nils Averdal calls a triumph.');
  x.push(st.gossip >= 3 ? 'People are polite to you. They also check what you tell them, with somebody else, afterwards.' : st.firm >= 2 ? 'Along the coast they say that if you’re told “last offer” by someone from Grayling Quay, you should take it.' : 'When the next council needs somebody to talk to somebody, they don’t vote on it. They just look at you.');
  return { key: k, title: e.title, text: x };
}
const E = {
  bram: ['painted your name on the crane. It’s spelled wrong. Nobody dares tell him.', 'nods when he sees you. For Bram that’s about average.', 'took the crane north in March, and didn’t say goodbye.'],
  tamsin: ['sends a loaf round every Friday, and won’t hear a word about it.', 'opened a second oven in the spring.', 'still smiles at you over the counter. It’s the smile for customers.'],
  mags: ['let you steer once. Four minutes. She says you were adequate.', 'is still going out, or not going out, as she sees fit.', 'makes you buy a ticket.'],
  nils: ['was going to be moved to head office, and quietly lost the letter.', 'has new standard terms. They’re shorter.', 'crosses the street when he sees you, looking both ways first.'],
  dario: ['carved the date into the last block, and under it, very small, everyone’s initials.', 'finally paid the bank. He framed the receipt.', 'closed the quarry. The hill is very quiet.'],
  ines: ['sleeps till seven, most days, and has started complaining about the food, which everyone takes as a good sign.', 'still works too hard, but takes Sundays.', 'writes sometimes, to other people.'],
  agathe: ['has asked you to call on Thursdays. You’ve been given the right chair.', 'opened a seventh window on Vasse Street.', 'has never mentioned you since, to anyone, at some length.'],
  casimir: ['sent flowers. The card just says “Well played.”', 'was moved to another coast. He sent back your umbrella, which was his umbrella.', 'tells the story at dinners. In his version he wins.'],
  jory: ['named a boat after you. It leaks, he says, but it gets there.', 'got the share, and immediately complained about it.', 'spits when he hears your name. To be fair, he also spits otherwise.'],
  odile: ['kept the third berth from the end. There’s a boat in it.', 'sold two boats and kept nine, and seems lighter.', 'lives in the smallest room of the big house with the shutters half closed.'],
  lior: ['wrote a song about the winter. You’re in the second verse. You’re taller.', 'plays every Saturday, to whoever comes.', 'left town in a laundry basket after all.'],
  petra: ['showed you the ledger. It balanced. She’d drawn a small star next to your name.', 'planted an extra field, having done the sums.', 'does your sums again after you’ve done them.'],
  osei: ['says the bell has sounded different since that night. Better. He can’t explain it.', 'read all the names out in March. It took a while. Everyone stayed.', 'prays for the council, by name, with a certain emphasis.'],
  rhoda: ['wrote you up for a commendation. It’s two lines long, and she’d crossed out a third.', 'has a new chart, with Mags’s pencil marks on it.', 'wrote everything down. Everything.'],
  wen: ['is drawing something new. She keeps turning it round so you can see.', 'stayed. She says she wants to watch what the wall does in ten years.', 'went back to drawing harbours for people who don’t live in them.'],
};
export function epilogue(st) { return Object.keys(E).filter((id) => st.met[id]).map((id) => { const t = st.trust[id], k = t >= 62 ? 0 : t >= 38 ? 1 : 2; return { id, t: E[id][k], mood: ['smile', 'calm', 'wary'][k] }; }); }
