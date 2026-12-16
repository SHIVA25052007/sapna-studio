// Sapna Studio — local story engine templates (data only).
// Every line is chosen deterministically from the dream's analysis and text hash.

export const TITLE_ADJ = {
  bright: ['Radiant', 'Sunlit', 'Luminous', 'Golden', 'Glowing', 'Bright'],
  warm: ['Golden', 'Tender', 'Honeyed', 'Soft', 'Amber', 'Warm'],
  neutral: ['Silver', 'Quiet', 'Drifting', 'Velvet', 'Moonlit', 'Half-Remembered'],
  uneasy: ['Restless', 'Shadowed', 'Unsteady', 'Frayed', 'Sleepless', 'Hollow'],
  heavy: ['Dark', 'Weighted', 'Sorrowful', 'Silent', 'Ashen', 'Cold']
};

export const TITLE_NOUNS = {
  water: 'River', flying: 'Sky', falling: 'Descent', school: 'Classroom', exam: 'Exam',
  home: 'House', forest: 'Forest', road: 'Road', animals: 'Wild', chase: 'Chase',
  deathLoss: 'Farewell', celebration: 'Festival', work: 'Office', money: 'Fortune',
  health: 'Fever', spiritual: 'Prayer', technology: 'Signal', fire: 'Ember', storm: 'Storm'
};

export const GENERIC_NOUNS = ['Dream', 'Night', 'Hush'];

export const TITLE_VERBS = {
  bright: ['Sings', 'Glows'], warm: ['Waits', 'Glows'], neutral: ['Turns', 'Drifts'],
  uneasy: ['Hides', 'Wavers'], heavy: ['Sleeps', 'Weeps']
};

export const TIME_PHRASES = ['Midnight', 'Dawn', 'Dusk', 'Twilight', 'the Blue Hour', 'the Edge of Morning'];
export const TIME_ADJECTIVES = ['Midnight', 'Dawn', 'Dusk', 'Twilight', 'Blue-Hour'];

export const SETTINGS_OPENINGS = {
  home: [
    "I was home — or a house that remembered being home — and the rooms breathed around me like a sleeping animal.",
    "It began in a house I knew by heart, though the hallway ran a little longer than it ever did in daylight.",
    "I walked through familiar rooms that were not quite where I had left them, the way only dream houses are."
  ],
  school: [
    "I was back in the old school building, its corridors humming with the particular hush of a place that is always about to begin.",
    "It began between two classes, in a corridor that smelled of chalk, rain and forty years of bells."
  ],
  forest: [
    "I began on a narrow path with the trees closing in on either side, green and listening.",
    "I was deep in a forest that felt older than morning, every leaf holding its breath as I passed."
  ],
  water: [
    "I began at the edge of the water, where the sky lay folded like a letter someone had almost finished writing.",
    "It began beside a wide, breathing stretch of water that kept changing its name from river to sea and back."
  ],
  road: [
    "I was on the road again — that endless dream road that always knows exactly where it is going.",
    "It began somewhere along a long road, the kind that unspools ahead of you faster than you can walk it."
  ],
  work: [
    "I was at the office again, or a dream version of it, full of clocks that disagreed with each other.",
    "The dream opened in a workplace I half recognized, every desk humming with unfinished business."
  ],
  city: [
    "I began in a crowded city street where the lights leaned in close and every face was almost familiar.",
    "It started in a restless bazaar of noise and colour, the whole town moving like one slow river."
  ],
  temple: [
    "I stood in the quiet courtyard of a place of worship, where the air held the hush of a thousand folded hands.",
    "It began on worn stone steps, bell-sound fading into a stillness that felt almost alive."
  ],
  hospital: [
    "I was in a corridor that smelled of antiseptic and waiting, the lights too bright and somehow gentle.",
    "It began in a quiet ward where every clock ticked in a different time zone."
  ],
  garden: [
    "I began in a garden tangled with green, where every leaf and flower seemed to be waiting for something I had forgotten.",
    "It started on a bench in a park at the hour when the light turns soft and gold."
  ],
  unknown: [
    "It began the way dreams begin — no door, no warning, just a place that needed no explanation.",
    "There was no clear start to it, only the feeling of standing somewhere that had always been there, waiting."
  ]
};

export const PEOPLE_PHRASES = {
  mother: { phrase: 'my mother', they: 'she' },
  father: { phrase: 'my father', they: 'he' },
  parents: { phrase: 'my parents', they: 'they' },
  brother: { phrase: 'my brother', they: 'he' },
  sister: { phrase: 'my sister', they: 'she' },
  grandmother: { phrase: 'my grandmother', they: 'she' },
  grandfather: { phrase: 'my grandfather', they: 'he' },
  family: { phrase: 'my family', they: 'they' },
  friend: { phrase: 'my closest friend', they: 'they' },
  partner: { phrase: 'my partner', they: 'they' },
  child: { phrase: 'a child', they: 'they' },
  stranger: { phrase: 'a stranger', they: 'they' },
  teacher: { phrase: 'my old teacher', they: 'they' },
  doctor: { phrase: 'a doctor', they: 'they' }
};

export const PERSON_INTROS = [
  "{Person} was already there, as if the dream had been waiting for us both to arrive.",
  "And there was {person}, standing where the light pooled thickest, watching me as if I had finally come home.",
  "{Person} walked beside me, saying something I could not quite hear but somehow understood.",
  "{Person} was there from the beginning, quiet and steady as a heartbeat."
];

export const SECOND_PERSON_INTROS = [
  "Somewhere close, {person2} moved through the dream, half-remembered and familiar.",
  "And {person2} was nearby too — I could feel it the way you feel a song through a wall."
];

export const THEME_BEGIN = {
  water: [
    "Everywhere I turned, the {symbol} was there — patient, silver, and refusing to be ignored.",
    "I kept hearing the {symbol}, soft and persistent, like a secret the whole dream was trying to keep."
  ],
  flying: [
    "The first impossible thing was how light I felt, as if the {symbol} had leaned down and offered me a hand.",
    "Somewhere in the middle of it all I was above the ground, the {symbol} opening around me like a door."
  ],
  falling: [
    "From the first moment, the {symbol} hung over everything, patient as a held breath.",
    "I remember the {symbol} most clearly — that slow, helpless tilt in my stomach before anything else."
  ],
  school: [
    "I knew those corridors before I even saw them; the {symbol} was there, and so was the smell of chalk and old wood.",
    "The dream carried me back to the {symbol} and the particular hush of a place that is always about to begin."
  ],
  exam: [
    "Of all things, the {symbol} was waiting for me, blank and patient as a held breath.",
    "I sat down and there it was — the {symbol}, and that old, bright panic of being timed."
  ],
  home: [
    "The house was mine and not mine. The {symbol} was exactly where I had left it, which somehow made things stranger.",
    "I walked through rooms I had known all my life, noticing the {symbol} first, as you notice a new shadow."
  ],
  forest: [
    "The trees closed in like a held breath. In the green half-light, the {symbol} seemed to be leading me somewhere.",
    "I found myself on a narrow path, the {symbol} keeping pace with me through the hush of the trees."
  ],
  road: [
    "The road stretched ahead with that particular dream logic, and the {symbol} was the first thing I recognized.",
    "I was moving — walking, or riding, or simply being carried — with the {symbol} always just ahead of me."
  ],
  animals: [
    "I was not alone. The {symbol} was there first, and then the others — watching me with eyes that understood too much.",
    "The dream was full of creatures, and the {symbol} kept finding me, curious and unafraid."
  ],
  chase: [
    "It started with the {symbol}, or maybe it started before that, with footsteps I could feel more than hear.",
    "I was already running when the dream began; the {symbol} was behind me, or ahead, impossible to say."
  ],
  deathLoss: [
    "There was an emptiness in the dream that had the shape of the {symbol}, and nobody around me would say its name.",
    "The dream carried the {symbol} quietly, the way a room carries the smell of a recently blown-out lamp."
  ],
  celebration: [
    "The air was bright with the {symbol}, noise and colour spilling into every corner like it had been waiting for me.",
    "Everyone seemed to be celebrating something; the {symbol} was the first thing I saw, and the music was the second."
  ],
  work: [
    "I was at work, though the place only half resembled it, and the {symbol} was there from the very first moment.",
    "The dream had the rhythm of a working day — clocks, corridors, polite urgency — and the {symbol} hummed underneath it all."
  ],
  money: [
    "Money kept appearing in the dream, easy and strange, and the {symbol} was at the heart of it.",
    "I remember the {symbol} first — how ordinary it seemed, and how much the dream seemed to want it."
  ],
  health: [
    "The dream had the hush of a waiting room, and the {symbol} was there from the start, watching.",
    "Something in me was asking for attention, and the {symbol} was the first word of the question."
  ],
  spiritual: [
    "The dream smelled of incense and old stone, and the {symbol} glowed quietly at the centre of everything.",
    "Something larger than me had wandered into the dream, and the {symbol} was its first, gentle greeting."
  ],
  technology: [
    "The dream hummed with signals, and the {symbol} lit up in the middle of it like a small, needy moon.",
    "I was surrounded by screens that glowed like candles, and the {symbol} was the one I could not look away from."
  ],
  fire: [
    "It was warm at first — the {symbol} danced like something friendly — and I drew closer without meaning to.",
    "The dream flickered with the {symbol}, casting shadows that moved a half-second after I did."
  ],
  storm: [
    "The sky had been threatening all evening, and then the {symbol} arrived in full force.",
    "Thunder rolled somewhere behind the dream, and the {symbol} filled the air with restless energy."
  ]
};

export const THEME_TURN = {
  water: [
    "Then the water began to rise, quietly at first, sliding over my ankles like it had been invited.",
    "Then the tide turned. What had been calm a moment ago pulled at my feet with a will of its own."
  ],
  flying: [
    "Then the wind changed, and my steady flight became a wobble, then a daring swoop, then a choice.",
    "Then the sky tilted, and I understood that staying aloft meant trusting something I could not see."
  ],
  falling: [
    "Then the floor gave way, soft as paper, and I was falling with my arms wide like wings I had forgotten.",
    "Then I dropped — not downward, exactly, but inward, the world spinning above me like a slow coin."
  ],
  school: [
    "Then the bell rang, though this time it rang backwards, and the {symbol} in my hands began to change.",
    "Then the corridor stretched longer than it should have, and every door I tried opened onto another corridor."
  ],
  exam: [
    "Then the hall went silent, and the questions began to change even as I read them.",
    "Then I looked down and the {symbol} was blank; every answer dissolved like breath on glass."
  ],
  home: [
    "Then a door I had never seen before swung open in the wall, as if it had been waiting for me to look.",
    "Then the rooms began to rearrange themselves, gently and completely, with the {symbol} at the centre of it all."
  ],
  forest: [
    "Then the path bent in a way paths should not bend, and the trees leaned in to listen.",
    "Then the forest inhaled, a long green breath, and everything changed at once — the {symbol} most of all."
  ],
  road: [
    "Then the road forked with no warning, both ways leading toward the {symbol}, both ways looking like morning and evening at once.",
    "Then the road folded back on itself, and I understood I had been here before, though I could not say when."
  ],
  animals: [
    "Then every animal turned its head at once, as if hearing a name nobody had spoken.",
    "Then the {symbol} came closer, and what I had taken for a threat turned out to be a kind of message."
  ],
  chase: [
    "Then I ran. My legs ached with that slow, heavy dream-speed while the {symbol} followed, closer than my own shadow.",
    "Then the chase narrowed into a corridor with too many doors, and I knew I would have to choose one."
  ],
  deathLoss: [
    "Then something I loved went still and far away, and the whole dream held its breath around the {symbol}.",
    "Then a door closed softly somewhere I could not see, and everything changed — quietly, completely, like a page turning."
  ],
  celebration: [
    "Then the music changed, and the celebration turned — not into sorrow, but into something deeper, almost tender.",
    "Then the lights blurred into one warm river, and the {symbol} drew me toward the centre of it all."
  ],
  work: [
    "Then the meeting ran backwards, the clock hands spinning like a wheel, and the {symbol} was suddenly the only thing that mattered.",
    "Then every screen went dark at once, and I was left alone with the {symbol} and the sound of my own breathing."
  ],
  money: [
    "Then the {symbol} slipped through my fingers like water, and I understood the dream had been asking me a question.",
    "Then I looked again and the {symbol} had doubled — then tripled — until it stopped meaning anything at all."
  ],
  health: [
    "Then the room went white and very quiet, and the {symbol} grew small and far away, like a worry set down at last.",
    "Then the {symbol} came into focus, and with it a surprising tenderness for my own body."
  ],
  spiritual: [
    "Then the light grew very still, and I understood — not in words — why the {symbol} had brought me here.",
    "Then the stillness spoke, and the {symbol} seemed to bow, and I bowed with it."
  ],
  technology: [
    "Then the {symbol} rang, and when I answered, the voice on the other end was mine.",
    "Then every screen went white, and the {symbol} began to glow with something that felt almost alive."
  ],
  fire: [
    "Then the flames leaned toward me like curious animals, and the {symbol} burned brighter, brighter, brighter.",
    "Then smoke curled through the story, and I ran with the {symbol} glowing behind me."
  ],
  storm: [
    "Then the storm broke properly, the way storms do in dreams, and the {symbol} was everywhere at once.",
    "Then lightning wrote its answer across the sky, and the {symbol} shivered in the afterglow."
  ]
};

export const THEME_SECOND = {
  water: "All the while the {symbol2} kept resurfacing, calm and impossible, as if it knew something I did not.",
  flying: "And above it all the {symbol2} kept circling, light as a promise I had not yet earned.",
  falling: "And still the {symbol2} tumbled through the story, bright and weightless beside me.",
  school: "And somewhere behind me the {symbol2} waited, patient as an unanswered question.",
  exam: "And through it all the {symbol2} sat at the corner of my vision, waiting to be understood.",
  home: "And in every room the {symbol2} followed, familiar as a heartbeat in the walls.",
  forest: "And among the trees the {symbol2} kept appearing, wild and quiet and unbothered by me.",
  road: "And further down the road the {symbol2} waited, a small signpost pointing somewhere true.",
  animals: "And everywhere the {symbol2} went with me, keeping its own strange counsel.",
  chase: "And behind everything the {symbol2} kept pace, never closer, never far enough.",
  deathLoss: "And gently, all through it, the {symbol2} stayed near, like a hand resting on my shoulder.",
  celebration: "And through the noise and colour the {symbol2} glowed on, steady as a small lamp.",
  work: "And under all the urgency the {symbol2} kept surfacing, reminding me what actually mattered.",
  money: "And still the {symbol2} shimmered at the edge of things, promising and weightless.",
  health: "And quietly the {symbol2} kept returning, like a pulse I had only just started to notice.",
  spiritual: "And all the while the {symbol2} shone softly, asking nothing of me but attention.",
  technology: "And beneath the hum of it all the {symbol2} kept flashing, like a message I had almost decoded.",
  fire: "And in the flicker of every shadow the {symbol2} danced, warm and reckless and alive.",
  storm: "And through the wind and noise the {symbol2} held its ground, small and stubborn and bright."
};

export const GENERIC_BEGIN = [
  "It began in the soft, illogical way dreams begin, with everything already true and nobody thinking to question it.",
  "There was no clear story to it, only a vivid, sliding feeling of being somewhere that mattered."
];

export const GENERIC_TURN = [
  "Then something shifted, the way weather shifts, and the rules I had been following quietly dissolved. I kept moving, though moving had stopped making sense.",
  "Then the dream turned, gentle and enormous, leaving me standing in a place I had no map for. Nothing in it stayed still long enough to be named twice."
];

export const PERSON_TURNS = [
  "When I turned to {person}, {they} simply nodded, as if this happened every night.",
  "I reached for {person}, and the space between us softened like a curtain lifting.",
  "{Person} said, “Don’t forget this part,” and then the dream turned again."
];

export const SYMBOL_SECOND_FILLER = [
  "Threaded through it all was the {symbol2}, small and bright as a recurring star.",
  "And through every turn of the dream, the {symbol2} kept returning, quiet and insistent."
];

export const TURN_EXTRA = [
  "Every time I thought I understood the rules, the dream smiled and changed them.",
  "I held on to one clear detail and let the rest blur past me like a train window."
];

export const MOOD_BEGIN = {
  bright: [
    "A bright, weightless joy moved through the whole scene, as if the air itself were smiling.",
    "Everything glowed with that rare dream-certainty that all is well."
  ],
  warm: [
    "A gentle warmth moved under everything, soft as sunlight through a curtain.",
    "The whole dream felt held, the way a good memory holds you."
  ],
  neutral: [
    "The feeling in the air was hard to name — vivid, uncanny, and strangely familiar.",
    "A quiet curiosity carried me through it, step by quiet step."
  ],
  uneasy: [
    "A thin thread of unease hummed underneath the quiet, never quite fading.",
    "Something felt slightly out of place, the way a room feels after a difficult conversation."
  ],
  heavy: [
    "A weight sat at the bottom of the dream, heavy as wet sand, colouring everything.",
    "The air was thick with a sadness I could not name, though the dream seemed to know it well."
  ]
};

export const MOOD_REACT = {
  bright: [
    "Strangely, I was not afraid; it felt like a door opening onto more light.",
    "I laughed, and the dream seemed to laugh with me."
  ],
  warm: [
    "I wanted to stay, and the dream seemed to want me to stay too.",
    "I stood very still and let the warmth of it move through me."
  ],
  neutral: [
    "I stood very still, caught between wanting to stay and needing to know what came next.",
    "I watched, alert and half-amused, waiting for the dream to explain itself."
  ],
  uneasy: [
    "My heart went quick and bright, and I could not tell whether I was afraid or fascinated.",
    "I wanted to look away, but the dream held me gently where I stood."
  ],
  heavy: [
    "I wanted to look away, but the dream held my chin like a gentle hand.",
    "I stood there with my heart low in my chest, letting the feeling have its say."
  ]
};

export const WAKING_OPEN = {
  bright: [
    "I woke slowly, wrapped in warmth, as if the dream had tucked a blanket around me.",
    "I woke with the dream still glittering at the edges of the room, and my first breath felt like light."
  ],
  warm: [
    "I woke gently, carrying the dream like a cup of tea held in both hands.",
    "I woke before I was ready to, warm and slightly homesick for a place that never existed."
  ],
  neutral: [
    "Then the dream let me go, and I woke with the ceiling above me and my pulse loud in the dark.",
    "The dream loosened its hold, and morning came in quietly through the curtains."
  ],
  uneasy: [
    "I woke with my heart tapping quickly, like rain on a window that was not quite mine.",
    "I woke with the dream still humming in my chest, and for a moment I did not move."
  ],
  heavy: [
    "I woke with something heavy resting just behind my ribs, the dream unwilling to let go.",
    "Then the dream let me go, and I woke with my chest aching with a feeling that was not mine to keep."
  ]
};

export const WAKING_CARRY_PERSON = [
  "For a long moment, {person} still felt close, as if {they} had followed me almost all the way back.",
  "Long after I woke, I could still feel {person} near the edge of the room, quiet as a promise."
];

export const WAKING_CARRY_THING = [
  "For a long moment, the {symbol} stayed with me, more real than the ceiling above my bed.",
  "Long after I woke, the {symbol} lingered — a shape that would not leave the corners of my room."
];

export const WAKING_REFLECT = {
  bright: [
    "I do not need to decode every image to trust what it left behind: light, and a little more room inside my chest.",
    "Some dreams ask to be solved. This one only asked me to notice how good it felt to be alive."
  ],
  warm: [
    "Maybe dreams like this are not riddles at all, only letters from a part of me that knows how to be kind.",
    "I let the warmth stay a minute longer, tasting it the way you taste the last of something sweet."
  ],
  neutral: [
    "Perhaps dreams are not puzzles to solve but weather passing through the rooms of the heart.",
    "I do not need to understand it all tonight; I only need to remember it before it fades."
  ],
  uneasy: [
    "Maybe the dream was not a warning, only a question I have been carrying too quietly.",
    "I do not have to fix the feeling. I only have to notice what it wants me to look at."
  ],
  heavy: [
    "I do not have to solve it tonight. I only have to set it down gently and breathe.",
    "Not every dream is a message. Some are just the heart doing its quiet, difficult work."
  ]
};

export const WAKING_CLOSE = [
  "The day can begin now; the dream has said what it came to say.",
  "I reached for my journal and, before the light could steal it, I began to write.",
  "I breathed out slowly, and the room became an ordinary room again."
];

export const ACT_TITLES = {
  en: { beginning: 'Beginning', turn: 'Turn', waking: 'Waking' },
  hi: { beginning: 'शुरुआत', turn: 'मोड़', waking: 'जागरण' },
  kn: { beginning: 'ಆರಂಭ', turn: 'ತಿರುವು', waking: 'ಎಚ್ಚರ' }
};
