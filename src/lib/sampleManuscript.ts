import type { ManuscriptDocument } from '../types';
import { countWords } from './manuscript';

const SAMPLE_TEXT = `Chapter 1: The Harbor Ledger

Elena Vance arrived at Pier Four twenty minutes before the ferry horn cleared the fog. She carried a waxed canvas satchel holding two tin canisters of 16mm film and her father's brass caliper, which she still clicked shut twice whenever she crossed a threshold.

At the customs shed, Henrik Lind—harbor clerk for thirty-one winters and the only man on the quay who kept his ledger in violet ink—did not look up from his manifest. "The Tuesday boat from Bergen lost its rudder chain," Henrik said, tapping his nib against the inkwell. "If you are waiting on Tomas, you have until Thursday."

"I am not waiting on Tomas," Elena replied. She placed a folded telegraph slip on the blotter between them. "I am waiting on the crate he cleared under my brother's name."

Henrik finally lifted his spectacles. Behind him, the salt-frosted window looked out over three moored trawlers and the red gable of the telegraph house. "Your brother has not signed a bill of lading since November, Miss Vance. Whoever stamped that slip used the old harbor seal—the one we retired after the fire."

***

Chapter 2: The Quiet Archive

By noon, Elena had climbed the slate steps to Saint Jude's Archive, where her younger brother Julian had worked as an assistant cartographer before disappearing from the northern ferry manifest.

Sister Marta, the archive keeper, met her beside the map chests with a ring of iron keys looped over her left wrist. Marta was sixty-four, slight, and spoke with the unhurried cadence of someone who measured time in binding glue rather than hours.

"Julian left a brown parcel behind the 1948 coastal surveys," Marta said, unlocking the bottom drawer. "He told me that if Henrik Lind asked for it, I should say the damp took it. If you asked for it, I should hand you the key to the roof belfry as well."

Elena turned the small tarnished key over in her palm. Inside the brown parcel lay a pencil rubbing of a lighthouse lens and a single handwritten receipt signed by Tomas Halvorsen—dated three days after the official harbor fire.

"Why did Tomas pay for a crate of optical glass after the lighthouse closed?" Elena asked.

Marta folded her hands into her wool sleeves. "Because the beam on the outer reef never stopped turning, Elena. Only the official logbook stopped recording it."`;

export const SAMPLE_MANUSCRIPT: ManuscriptDocument = {
  title: 'The Harbor Ledger',
  author: 'Clara Halden',
  subtitle: 'A Novel of Quiet Seas and Borrowed Names',
  fileName: 'the-harbor-ledger.txt',
  format: 'txt',
  content: SAMPLE_TEXT,
  wordCount: countWords(SAMPLE_TEXT),
  updatedAt: new Date().toISOString(),
};
