// Sapna Studio — dream lexicons (data only, no DOM / no network).
// Terms may be single words or phrases, in English plus common Hindi (Devanagari)
// and Kannada script words so voice-typed dreams in those languages still map.

export const LEXICON_VERSION = 1;

export const THEMES = [
  { id: 'water', label: 'Water', words: ['water', 'waters', 'river', 'rivers', 'ocean', 'sea', 'seas', 'lake', 'lakes', 'rain', 'raining', 'rained', 'flood', 'flooded', 'swim', 'swimming', 'swam', 'wave', 'waves', 'pool', 'pond', 'waterfall', 'stream', 'shower', 'bath', 'tap', 'drink', 'drinking', 'drank', 'thirst', 'thirsty', 'drown', 'drowning', 'drowned', 'boat', 'boats', 'ship', 'ships', 'ferry', 'island', 'beach', 'shore', 'coast', 'monsoon', 'paani', 'पानी', 'नदी', 'समुद्र', 'बारिश', 'ನೀರು', 'ನದಿ', 'ಸಮುದ್ರ', 'ಮಳೆ'] },
  { id: 'flying', label: 'Flying', words: ['fly', 'flying', 'flew', 'flown', 'flight', 'flights', 'wing', 'wings', 'winged', 'soar', 'soaring', 'soared', 'float', 'floating', 'floated', 'hover', 'hovering', 'levitate', 'levitating', 'airplane', 'aeroplane', 'plane', 'jet', 'helicopter', 'rocket', 'balloon', 'balloons', 'kite', 'sky', 'skies', 'cloud', 'clouds', 'skyward', 'उड़', 'उड़ना', 'आकाश', 'ಹಾರು', 'ಹಾರುವ', 'ಆಕಾಶ'] },
  { id: 'falling', label: 'Falling', words: ['fall', 'falling', 'fell', 'fallen', 'drop', 'dropping', 'dropped', 'slip', 'slipping', 'slipped', 'tripped', 'stumble', 'stumbled', 'cliff', 'ledge', 'plunge', 'plunged', 'collapse', 'collapsed', 'crash', 'crashed', 'sink', 'sinking', 'sank', 'tumble', 'tumbled', 'downward', 'गिरना', 'गिर', 'ಬೀಳು', 'ಬೀಳುವ', 'ಬಿದ್ದ'] },
  { id: 'school', label: 'School', words: ['school', 'schools', 'classroom', 'class', 'classes', 'teacher', 'teachers', 'student', 'students', 'homework', 'lesson', 'lessons', 'lecture', 'college', 'university', 'campus', 'principal', 'blackboard', 'chalkboard', 'textbook', 'notebook', 'bell', 'assembly', 'hostel', 'scholarship', 'स्कूल', 'पाठशाला', 'कॉलेज', 'टीचर', 'ಶಾಲೆ', 'ಕಾಲೇಜು', 'ಶಿಕ್ಷಕ'] },
  { id: 'exam', label: 'Exams', words: ['exam', 'exams', 'examination', 'test', 'tests', 'quiz', 'grade', 'grades', 'marks', 'score', 'scores', 'result', 'results', 'paper', 'papers', 'question', 'questions', 'answer', 'answers', 'deadline', 'invigilator', 'admit card', 'hall ticket', 'question paper', 'answer sheet', 'roll number', 'परीक्षा', 'इम्तिहान', 'परिणाम', 'ಪರೀಕ್ಷೆ', 'ಅಂಕ', 'ಫಲಿತಾಂಶ'] },
  { id: 'home', label: 'Home & house', words: ['house', 'houses', 'home', 'homes', 'room', 'rooms', 'bedroom', 'kitchen', 'bathroom', 'door', 'doors', 'window', 'windows', 'stairs', 'staircase', 'hallway', 'corridor', 'roof', 'rooftop', 'terrace', 'balcony', 'gate', 'gates', 'key', 'keys', 'lock', 'locked', 'mirror', 'mirrors', 'bed', 'pillow', 'cupboard', 'hall', 'veranda', 'porch', 'घर', 'कमरा', 'दरवाजा', 'खिड़की', 'ಮನೆ', 'ಕೋಣೆ', 'ಬಾಗಿಲು', 'ಕಿಟಕಿ'] },
  { id: 'forest', label: 'Forest & hills', words: ['forest', 'forests', 'woods', 'woodland', 'tree', 'trees', 'jungle', 'leaf', 'leaves', 'branch', 'branches', 'root', 'roots', 'moss', 'trail', 'wilderness', 'valley', 'hill', 'hills', 'mountain', 'mountains', 'peak', 'meadow', 'bush', 'bushes', 'vine', 'vines', 'flower', 'flowers', 'पेड़', 'जंगल', 'पहाड़', 'मैदान', 'ಮರ', 'ಕಾಡು', 'ಅರಣ್ಯ', 'ಬೆಟ್ಟ', 'ಹೂವು'] },
  { id: 'road', label: 'Roads & journeys', words: ['road', 'roads', 'street', 'streets', 'highway', 'path', 'paths', 'lane', 'bridge', 'bridges', 'train', 'trains', 'bus', 'buses', 'car', 'cars', 'bike', 'bikes', 'bicycle', 'motorcycle', 'scooter', 'rickshaw', 'drive', 'driving', 'drove', 'ride', 'riding', 'rode', 'travel', 'travelling', 'traveling', 'journey', 'trip', 'station', 'platform', 'traffic', 'signal', 'crossing', 'map', 'direction', 'directions', 'tunnel', 'flyover', 'सड़क', 'रास्ता', 'रेलगाड़ी', 'ಸಡಕ', 'ರಸ್ತೆ', 'ಪ್ರಯಾಣ', 'ರೈಲು'] },
  { id: 'animals', label: 'Animals', words: ['dog', 'dogs', 'puppy', 'cat', 'cats', 'kitten', 'snake', 'snakes', 'cobra', 'bird', 'birds', 'fish', 'fishes', 'horse', 'horses', 'elephant', 'elephants', 'tiger', 'tigers', 'lion', 'lions', 'monkey', 'monkeys', 'cow', 'cows', 'goat', 'goats', 'buffalo', 'ant', 'ants', 'spider', 'spiders', 'butterfly', 'butterflies', 'wolf', 'wolves', 'bear', 'bears', 'deer', 'peacock', 'crow', 'parrot', 'rat', 'mouse', 'insect', 'insects', 'bee', 'bees', 'frog', 'owl', 'eagle', 'कुत्ता', 'बिल्ली', 'सांप', 'हाथी', 'ನಾಯಿ', 'ಬೆಕ್ಕು', 'ಹಾವು', 'ಆನೆ', 'ಹಕ್ಕಿ', 'ಮೀನು'] },
  { id: 'chase', label: 'Being chased', words: ['chase', 'chasing', 'chased', 'run', 'running', 'ran', 'escape', 'escaping', 'escaped', 'hide', 'hiding', 'hid', 'hidden', 'trap', 'trapped', 'stuck', 'prison', 'jail', 'capture', 'captured', 'monster', 'monsters', 'danger', 'dangerous', 'threat', 'threatened', 'attack', 'attacking', 'attacked', 'pursuit', 'hunter', 'hunted', 'shadow', 'shadows', 'पीछा', 'भागना', 'भाग', 'ಓಡು', 'ಬೆನ್ನಟ್ಟು', 'ಅಪಾಯ'] },
  { id: 'deathLoss', label: 'Loss & farewells', words: ['death', 'dead', 'die', 'dies', 'died', 'dying', 'funeral', 'grave', 'graveyard', 'cemetery', 'ghost', 'ghosts', 'spirit', 'spirits', 'gone', 'missing', 'disappeared', 'farewell', 'goodbye', 'last rites', 'मौत', 'मरना', 'भूत', 'ಸಾವು', 'ಪ್ರೇತ', 'ಕಾಣೆಯಾಗು'] },
  { id: 'celebration', label: 'Celebration', words: ['wedding', 'marriage', 'married', 'bride', 'groom', 'party', 'parties', 'festival', 'festivals', 'celebration', 'celebrate', 'birthday', 'anniversary', 'dance', 'dancing', 'danced', 'music', 'song', 'songs', 'sing', 'singing', 'sang', 'feast', 'sweets', 'laddu', 'lights', 'lamp', 'lamps', 'diya', 'diyas', 'lantern', 'lanterns', 'fireworks', 'rangoli', 'होली', 'दिवाली', 'शादी', 'त्योहार', 'ಮದುವೆ', 'ಹಬ್ಬ', 'ದೀಪ', 'ಹಾಡು', 'ನೃತ್ಯ'] },
  { id: 'work', label: 'Work', words: ['office', 'boss', 'meeting', 'meetings', 'job', 'jobs', 'work', 'working', 'worked', 'workplace', 'salary', 'interview', 'client', 'clients', 'colleague', 'colleagues', 'presentation', 'project', 'projects', 'promotion', 'resign', 'resignation', 'desk', 'laptop', 'computer', 'email', 'emails', 'manager', 'team', 'shift', 'दफ्तर', 'ऑफिस', 'काम', 'ನೌಕರಿ', 'ಕಚೇರಿ', 'ಕೆಲಸ'] },
  { id: 'money', label: 'Money', words: ['money', 'cash', 'coin', 'coins', 'note', 'notes', 'rupee', 'rupees', 'dollar', 'dollars', 'wallet', 'purse', 'bank', 'gold', 'silver', 'jewellery', 'jewelry', 'treasure', 'rich', 'wealth', 'loan', 'debt', 'bill', 'bills', 'pay', 'payment', 'पैसा', 'सोना', 'ಬ್ಯಾಂಕ್', 'ಹಣ', 'ಚಿನ್ನ'] },
  { id: 'health', label: 'Health', words: ['hospital', 'doctor', 'nurse', 'medicine', 'medicines', 'pill', 'pills', 'fever', 'illness', 'sick', 'sickness', 'wound', 'blood', 'bleeding', 'injury', 'injured', 'pain', 'ache', 'headache', 'teeth', 'tooth', 'hair', 'breath', 'breathing', 'heartbeat', 'ambulance', 'injection', 'operation', 'surgery', 'दवा', 'बीमार', 'अस्पताल', 'ಆಸ್ಪತ್ರೆ', 'ವೈದ್ಯ', 'ಔಷಧ', 'ಅನಾರೋಗ್ಯ'] },
  { id: 'spiritual', label: 'Spiritual', words: ['god', 'gods', 'goddess', 'deity', 'temple', 'shrine', 'church', 'mosque', 'guru', 'saint', 'angel', 'heaven', 'divine', 'blessing', 'blessed', 'karma', 'soul', 'meditation', 'meditate', 'yoga', 'mantra', 'aarti', 'pooja', 'puja', 'universe', 'shiva', 'krishna', 'ganesh', 'hanuman', 'durga', 'lakshmi', 'saraswati', 'allah', 'jesus', 'buddha', 'भगवान', 'मंदिर', 'प्रार्थना', 'ದೇವರು', 'ದೇವಾಲಯ', 'ಪ್ರಾರ್ಥನೆ'] },
  { id: 'technology', label: 'Phones & screens', words: ['phone', 'phones', 'mobile', 'smartphone', 'call', 'calling', 'called', 'ring', 'ringing', 'message', 'messages', 'text', 'texting', 'screen', 'camera', 'photo', 'photos', 'video', 'internet', 'wifi', 'battery', 'charging', 'charger', 'robot', 'robots', 'machine', 'virtual', 'game', 'gaming', 'keypad', 'फ़ोन', 'फोन', 'मोबाइल', 'ಫೋನ್', 'ಮೊಬೈಲ್'] },
  { id: 'fire', label: 'Fire', words: ['fire', 'flames', 'flame', 'burning', 'burn', 'burnt', 'smoke', 'ash', 'volcano', 'lava', 'candle', 'candles', 'torch', 'bonfire', 'आग', 'धुआँ', 'ಬೆಂಕಿ', 'ಹೊಗೆ'] },
  { id: 'storm', label: 'Storms', words: ['storm', 'storms', 'thunder', 'thunderstorm', 'lightning', 'cyclone', 'hurricane', 'tornado', 'wind', 'winds', 'windy', 'gale', 'hail', 'hailstone', 'तूफ़ान', 'ಬಿರುಗಾಳಿ', 'ಸಿಡಿಲು', 'ಗುಡುಗು'] }
];

export const PEOPLE = [
  { id: 'mother', label: 'Mother', words: ['mother', 'mom', 'mommy', 'mum', 'mummy', 'maa', 'amma', 'माँ', 'मां', 'मम्मी', 'ಅಮ್ಮ', 'ತಾಯಿ'] },
  { id: 'father', label: 'Father', words: ['father', 'dad', 'daddy', 'papa', 'appa', 'पिता', 'पापा', 'ಅಪ್ಪ', 'ತಂದೆ'] },
  { id: 'parents', label: 'Parents', words: ['parents', 'parent', 'माता-पिता', 'माता पिता', 'ಪೋಷಕರು'] },
  { id: 'brother', label: 'Brother', words: ['brother', 'brothers', 'bhai', 'bhaiya', 'anna', 'भाई', 'ಸಹೋದರ', 'ಅಣ್ಣ'] },
  { id: 'sister', label: 'Sister', words: ['sister', 'sisters', 'behen', 'behan', 'didi', 'akka', 'बहन', 'ಸಹೋದರಿ', 'ಅಕ್ಕ'] },
  { id: 'grandmother', label: 'Grandmother', words: ['grandmother', 'grandma', 'granny', 'nani', 'dadi', 'ajji', 'दादी', 'नानी', 'अज्जी', 'ಅಜ್ಜಿ'] },
  { id: 'grandfather', label: 'Grandfather', words: ['grandfather', 'grandpa', 'nana', 'dada', 'ajja', 'tata', 'दादा', 'नाना', 'ಅಜ್ಜ', 'ತಾತ'] },
  { id: 'family', label: 'Family', words: ['family', 'families', 'relative', 'relatives', 'cousin', 'cousins', 'uncle', 'aunt', 'aunty', 'auntie', 'परिवार', 'चाचा', 'मामा', 'कुटुंब', 'ಚಿಕ್ಕಪ್ಪ', 'ಮಾವ'] },
  { id: 'friend', label: 'Friend', words: ['friend', 'friends', 'bestie', 'buddy', 'pal', 'dost', 'yaar', 'दोस्त', 'दोस्तों', 'सहेली', 'ಸ್ನೇಹಿತ', 'ಗೆಳೆಯ', 'ಫ್ರೆಂಡ್'] },
  { id: 'partner', label: 'Partner', words: ['partner', 'husband', 'wife', 'lover', 'boyfriend', 'girlfriend', 'fiance', 'fiancé', 'fiancée', 'crush', 'spouse', 'पति', 'पत्नी', 'ಗಂಡ', 'ಹೆಂಡತಿ'] },
  { id: 'child', label: 'Child', words: ['baby', 'babies', 'child', 'children', 'kid', 'kids', 'son', 'daughter', 'शिशु', 'बच्चा', 'बच्चे', 'ಮಗು', 'ಮಗಳು', 'ಮಗ'] },
  { id: 'stranger', label: 'Strangers', words: ['stranger', 'strangers', 'someone', 'somebody', 'crowd', 'figure', 'figures', 'अजनबी', 'भीड़', 'ಅಪರಿಚಿತ', 'ಜನ'] },
  { id: 'teacher', label: 'Teacher', words: ['teacher', 'teachers', 'professor', 'principal', 'madam', 'शिक्षक', 'ಟೀಚರ್', 'ಮೇಡಂ'] },
  { id: 'doctor', label: 'Doctor', words: ['doctor', 'doctors', 'nurse', 'dr', 'डॉक्टर', 'वैद्य', 'ವೈದ್ಯ', 'ಡಾಕ್ಟರ್'] }
];

export const PLACES = [
  { id: 'home', label: 'Home', words: ['house', 'home', 'room', 'bedroom', 'kitchen', 'terrace', 'balcony', 'rooftop', 'apartment', 'flat', 'hostel', 'घर', 'कमरा', 'ಮನೆ', 'ಕೋಣೆ'] },
  { id: 'school', label: 'School', words: ['school', 'classroom', 'college', 'university', 'campus', 'class', 'library', 'exam hall', 'स्कूल', 'कॉलेज', 'ಶಾಲೆ', 'ಕಾಲೇಜು'] },
  { id: 'forest', label: 'Forest & hills', words: ['forest', 'woods', 'jungle', 'woodland', 'valley', 'hill', 'hills', 'mountain', 'mountains', 'trail', 'wilderness', 'meadow', 'जंगल', 'पहाड़', 'ಕಾಡು', 'ಅರಣ್ಯ', 'ಬೆಟ್ಟ'] },
  { id: 'water', label: 'Waterside', words: ['river', 'ocean', 'sea', 'lake', 'beach', 'shore', 'island', 'pond', 'pool', 'waterfall', 'stream', 'coast', 'नदी', 'समुद्र', 'झील', 'ನದಿ', 'ಸಮುದ್ರ', 'ಕಡಲು', 'ಕೆರೆ'] },
  { id: 'road', label: 'Roads & stations', words: ['road', 'street', 'highway', 'lane', 'bridge', 'station', 'platform', 'railway station', 'bus stop', 'flyover', 'tunnel', 'सड़क', 'रेलवे स्टेशन', 'ರಸ್ತೆ', 'ನಿಲ್ದಾಣ'] },
  { id: 'work', label: 'Workplace', words: ['office', 'workplace', 'factory', 'shop', 'company', 'meeting room', 'कार्यालय', 'ऑफिस', 'ಕಚೇರಿ', 'ಅಂಗಡಿ'] },
  { id: 'city', label: 'City & bazaar', words: ['city', 'town', 'village', 'market', 'bazaar', 'mall', 'शहर', 'बाज़ार', 'गाँव', 'ನಗರ', 'ಹಳ್ಳಿ', 'ಪೇಟೆ', 'ಮಾರುಕಟ್ಟೆ'] },
  { id: 'temple', label: 'Place of worship', words: ['temple', 'church', 'mosque', 'shrine', 'gurudwara', 'monastery', 'मंदिर', 'मस्जिद', 'गिरजाघर', 'ದೇವಾಲಯ', 'ಮಸೀದಿ', 'ಚರ್ಚ್'] },
  { id: 'hospital', label: 'Hospital', words: ['hospital', 'clinic', 'ward', 'dispensary', 'अस्पताल', 'दवाखाना', 'ಆಸ್ಪತ್ರೆ', 'ಚಿಕಿತ್ಸಾಲಯ'] },
  { id: 'garden', label: 'Garden & park', words: ['garden', 'park', 'lawn', 'courtyard', 'playground', 'बगीचा', 'उद्यान', 'ತೋಟ', 'ಉದ್ಯಾನವನ'] }
];

export const UNKNOWN_PLACE = { id: 'unknown', label: 'Shifting landscape' };

export const EMOTIONS = [
  { id: 'joy', label: 'Joy', valence: 0.9, words: ['happy', 'happiness', 'glad', 'joy', 'joyful', 'cheerful', 'delighted', 'delightful', 'excited', 'excitement', 'elated', 'euphoric', 'blissful', 'bliss', 'laughing', 'laugh', 'laughed', 'smile', 'smiled', 'smiling', 'fun', 'playful', 'खुश', 'खुशी', 'ಸಂತೋಷ', 'ಖುಷಿ'] },
  { id: 'love', label: 'Love', valence: 0.8, words: ['love', 'loved', 'loving', 'affectionate', 'fond', 'warmth', 'hugged', 'hug', 'kiss', 'kissed', 'romance', 'romantic', 'tender', 'tenderness', 'cared', 'belonging', 'beloved', 'dear', 'प्यार', 'प्रेम', 'ಪ್ರೀತಿ', 'ಆತ್ಮೀಯ'] },
  { id: 'hope', label: 'Hope', valence: 0.6, words: ['hope', 'hopeful', 'hoping', 'faith', 'faithful', 'brave', 'bravery', 'courage', 'courageous', 'confident', 'confidence', 'strong', 'strength', 'determined', 'inspired', 'inspiring', 'relief', 'relieved', 'safe', 'secure', 'protected', 'grateful', 'gratitude', 'thankful', 'blessed', 'आशा', 'भरोसा', 'ಭರವಸೆ', 'ಧೈರ್ಯ'] },
  { id: 'calm', label: 'Calm', valence: 0.3, words: ['calm', 'calmness', 'peaceful', 'peace', 'serene', 'serenity', 'relaxed', 'relaxing', 'restful', 'quiet', 'stillness', 'gentle', 'comfort', 'comfortable', 'content', 'contented', 'at ease', 'soothing', 'शांत', 'सुकून', 'ಶಾಂತ', 'ನೆಮ್ಮದಿ'] },
  { id: 'wonder', label: 'Wonder', valence: 0.35, words: ['amazed', 'amazing', 'wonder', 'wonderful', 'awe', 'awestruck', 'astonished', 'surprised', 'surprise', 'curious', 'curiosity', 'magical', 'magic', 'miracle', 'miraculous', 'fascinating', 'marvel', 'enchanted', 'enchanting', 'spellbound', 'mysterious', 'आश्चर्य', 'जादू', 'ಅಚ್ಚರಿ', 'ಮಾಯೆ'] },
  { id: 'sadness', label: 'Sadness', valence: -0.75, words: ['sad', 'sadness', 'unhappy', 'sorrow', 'sorrowful', 'cry', 'crying', 'cried', 'tears', 'tearful', 'grief', 'grieving', 'mourn', 'mourning', 'lonely', 'loneliness', 'alone', 'isolated', 'empty', 'emptiness', 'hopeless', 'heartbroken', 'heartache', 'depressed', 'despair', 'miserable', 'gloomy', 'उदास', 'दुख', 'रोना', 'ದುಃಖ', 'ಅಳು', 'ಏಕಾಂಗಿ'] },
  { id: 'fear', label: 'Fear', valence: -0.8, words: ['afraid', 'fear', 'fears', 'scared', 'scary', 'terrified', 'terrifying', 'terror', 'panic', 'panicked', 'panicking', 'anxious', 'anxiety', 'nervous', 'nervousness', 'worried', 'worry', 'worrying', 'dread', 'dreadful', 'horror', 'horrified', 'frightened', 'shaking', 'trembled', 'trembling', 'helpless', 'screaming', 'screamed', 'डर', 'घबराहट', 'चिंता', 'ಭಯ', 'ಆತಂಕ', 'ಗಾಬರಿ'] },
  { id: 'anger', label: 'Anger', valence: -0.6, words: ['angry', 'anger', 'rage', 'furious', 'mad', 'annoyed', 'annoying', 'irritated', 'frustration', 'frustrated', 'hate', 'hatred', 'resentful', 'bitter', 'fuming', 'argument', 'argued', 'fight', 'fighting', 'fought', 'yelling', 'shouting', 'गुस्सा', 'क्रोध', 'ಕೋಪ', 'ಸಿಟ್ಟು'] },
  { id: 'confusion', label: 'Confusion', valence: -0.25, words: ['confused', 'confusing', 'confusion', 'puzzled', 'unsure', 'uncertain', 'uncertainty', 'disoriented', 'strange', 'weird', 'bizarre', 'uneasy', 'unease', 'restless', 'unsettled', 'doubt', 'doubtful', 'उलझन', 'भ्रम', 'ಗೊಂದಲ', 'ಅನುಮಾನ'] },
  { id: 'guilt', label: 'Guilt', valence: -0.45, words: ['guilty', 'guilt', 'ashamed', 'shame', 'embarrassed', 'embarrassing', 'embarrassment', 'humiliated', 'regret', 'regretful', 'blamed', 'शर्म', 'अपराध', 'ಅಪರಾಧ', 'ನಾಚಿಕೆ'] }
];

// Used only as a gentle mood prior when a dream names no emotion words.
export const THEME_VALENCE = {
  water: 0.05, flying: 0.35, falling: -0.45, school: -0.05, exam: -0.3, home: 0.15,
  forest: 0.0, road: 0.1, animals: 0.2, chase: -0.5, deathLoss: -0.4, celebration: 0.5,
  work: -0.15, money: 0.1, health: -0.35, spiritual: 0.35, technology: 0.0, fire: -0.3, storm: -0.3
};

export const MOOD_LABELS = ['Heavy', 'Uneasy', 'Mixed', 'Warm', 'Radiant'];

export function moodLabelFor(score) {
  if (score >= 0.5) return 'Radiant';
  if (score >= 0.15) return 'Warm';
  if (score > -0.15) return 'Mixed';
  if (score >= -0.5) return 'Uneasy';
  return 'Heavy';
}

export function countLexiconTerms() {
  return (
    THEMES.reduce((n, t) => n + t.words.length, 0) +
    PEOPLE.reduce((n, t) => n + t.words.length, 0) +
    PLACES.reduce((n, t) => n + t.words.length, 0) +
    EMOTIONS.reduce((n, t) => n + t.words.length, 0)
  );
}
