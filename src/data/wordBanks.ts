import type { HumanLanguage, QuoteItem } from '../engine/types';

export const ENGLISH_200: string[] = [
  'the', 'be', 'of', 'and', 'a', 'to', 'in', 'he', 'have', 'it',
  'that', 'for', 'they', 'with', 'as', 'not', 'on', 'she', 'at', 'by',
  'this', 'we', 'you', 'do', 'but', 'from', 'or', 'which', 'one', 'would',
  'all', 'will', 'there', 'say', 'who', 'make', 'when', 'can', 'more', 'if',
  'no', 'man', 'out', 'other', 'so', 'what', 'time', 'up', 'go', 'about',
  'than', 'into', 'could', 'state', 'only', 'new', 'year', 'some', 'take', 'come',
  'these', 'know', 'see', 'use', 'get', 'like', 'then', 'first', 'any', 'work',
  'now', 'may', 'such', 'give', 'over', 'think', 'most', 'even', 'find', 'day',
  'also', 'after', 'way', 'many', 'must', 'look', 'before', 'great', 'back', 'through',
  'long', 'where', 'much', 'should', 'well', 'people', 'down', 'own', 'just', 'because',
  'good', 'each', 'those', 'feel', 'seem', 'how', 'high', 'too', 'place', 'little',
  'world', 'very', 'still', 'nation', 'hand', 'old', 'life', 'tell', 'write', 'become',
  'here', 'show', 'house', 'both', 'between', 'need', 'mean', 'call', 'develop', 'under',
  'last', 'right', 'move', 'thing', 'general', 'school', 'never', 'same', 'another', 'begin',
  'while', 'number', 'part', 'turn', 'real', 'leave', 'might', 'want', 'point', 'form',
  'off', 'child', 'few', 'small', 'since', 'against', 'ask', 'late', 'home', 'interest',
  'large', 'person', 'end', 'open', 'public', 'follow', 'during', 'present', 'without', 'again',
  'hold', 'govern', 'around', 'possible', 'head', 'consider', 'word', 'program', 'problem', 'however',
  'lead', 'system', 'set', 'order', 'eye', 'plan', 'run', 'keep', 'face', 'fact',
  'group', 'play', 'stand', 'increase', 'early', 'course', 'change', 'help', 'line', 'build',
];

const ENGLISH_EXTRA: string[] = [
  'ability', 'able', 'above', 'accept', 'according', 'account', 'across', 'action', 'activity', 'actually',
  'address', 'admit', 'adult', 'affect', 'after', 'agency', 'agent', 'agree', 'ahead', 'allow',
  'almost', 'alone', 'along', 'already', 'although', 'always', 'among', 'amount', 'analysis', 'ancient',
  'animal', 'answer', 'anyone', 'anything', 'appear', 'apply', 'approach', 'archive', 'area', 'argue',
  'around', 'arrive', 'article', 'artist', 'assume', 'attack', 'attempt', 'attend', 'attention', 'author',
  'available', 'avoid', 'balance', 'barrier', 'baseline', 'battery', 'beautiful', 'behavior', 'behind', 'believe',
  'benefit', 'beside', 'better', 'beyond', 'binary', 'branch', 'breathe', 'bridge', 'bright', 'bring',
  'broad', 'broken', 'budget', 'buffer', 'builder', 'building', 'burden', 'business', 'button', 'bypass',
  'cabinet', 'cable', 'cadence', 'calculate', 'calendar', 'camera', 'campaign', 'cancel', 'candidate', 'canvas',
  'capable', 'capacity', 'capital', 'captain', 'capture', 'carbon', 'careful', 'carrier', 'carry', 'catalog',
  'catch', 'category', 'cause', 'center', 'central', 'century', 'certain', 'chain', 'challenge', 'chamber',
  'chance', 'channel', 'chapter', 'character', 'charge', 'chart', 'check', 'chemical', 'choice', 'choose',
  'chronic', 'circuit', 'citizen', 'claim', 'clarity', 'classic', 'clean', 'clear', 'client', 'climate',
  'climb', 'clock', 'close', 'cluster', 'coach', 'coast', 'coding', 'collect', 'college', 'column',
  'combine', 'comfort', 'command', 'comment', 'commerce', 'commit', 'common', 'compact', 'company', 'compare',
  'compass', 'compete', 'compile', 'complete', 'complex', 'compose', 'compute', 'concept', 'concern', 'concert',
  'concise', 'conclude', 'concrete', 'conduct', 'confirm', 'conflict', 'connect', 'consent', 'consist', 'console',
  'constant', 'construct', 'consult', 'consume', 'contact', 'contain', 'content', 'context', 'continue', 'contract',
  'contrast', 'control', 'convert', 'convey', 'copper', 'corner', 'correct', 'corridor', 'council', 'counter',
  'country', 'couple', 'courage', 'cover', 'craft', 'create', 'credit', 'crisis', 'criteria', 'critical',
  'cross', 'crystal', 'culture', 'curious', 'current', 'cursor', 'curtain', 'custom', 'cycle', 'damage',
  'danger', 'database', 'daylight', 'debate', 'decade', 'decide', 'decimal', 'declare', 'decline', 'decode',
  'default', 'defend', 'define', 'degree', 'delay', 'delete', 'delight', 'deliver', 'demand', 'density',
  'depend', 'deploy', 'deposit', 'depth', 'derive', 'describe', 'desert', 'design', 'desire', 'desktop',
  'detail', 'detect', 'device', 'devote', 'diagram', 'dialog', 'diamond', 'dictate', 'differ', 'digest',
  'digital', 'dignity', 'dilemma', 'direct', 'disable', 'discard', 'discover', 'discuss', 'disease', 'display',
  'dispute', 'distance', 'distinct', 'diverse', 'divide', 'document', 'domain', 'domestic', 'dominant', 'donate',
  'double', 'draft', 'dragon', 'drama', 'drawer', 'dream', 'drift', 'driver', 'duration', 'dynamic',
  'eager', 'earth', 'easily', 'eastern', 'echo', 'eclipse', 'economy', 'edition', 'editor', 'educate',
  'effect', 'effort', 'elastic', 'elder', 'elect', 'element', 'elevate', 'eleven', 'emerge', 'emotion',
  'empathy', 'emperor', 'employ', 'enable', 'encode', 'encourage', 'endless', 'endorse', 'energy', 'enforce',
  'engage', 'engine', 'enhance', 'enjoy', 'enormous', 'enough', 'ensure', 'enter', 'entire', 'entity',
  'entry', 'envelope', 'episode', 'equal', 'equator', 'equip', 'equity', 'erosion', 'erratic', 'escape',
  'essence', 'estate', 'estimate', 'eternal', 'ethics', 'evaluate', 'evening', 'event', 'evident', 'evolve',
  'exact', 'examine', 'example', 'exceed', 'excel', 'except', 'exchange', 'excite', 'exclude', 'execute',
  'exercise', 'exhibit', 'exile', 'exist', 'expand', 'expect', 'expense', 'expert', 'explain', 'explore',
  'export', 'expose', 'express', 'extend', 'extent', 'extract', 'extreme', 'fabric', 'facility', 'factor',
  'factory', 'faculty', 'failure', 'fairly', 'faith', 'familiar', 'family', 'famous', 'fantasy', 'fashion',
  'faster', 'fatigue', 'feature', 'federal', 'feedback', 'fellow', 'festival', 'fiction', 'fidelity', 'field',
  'fifteen', 'figure', 'filter', 'final', 'finance', 'finding', 'finger', 'finish', 'fiscal', 'fitness',
  'fixture', 'flame', 'flavor', 'flexible', 'flight', 'float', 'floor', 'flourish', 'fluent', 'fluid',
  'focus', 'folder', 'forbid', 'force', 'forecast', 'foreign', 'forest', 'forever', 'forget', 'forgive',
  'format', 'former', 'formula', 'fortune', 'forward', 'fossil', 'foster', 'founder', 'fraction', 'fragile',
  'fragment', 'frame', 'freedom', 'freight', 'frequent', 'fresh', 'friction', 'friend', 'frontier', 'frozen',
  'fruit', 'fulfill', 'function', 'funding', 'furnace', 'further', 'fusion', 'future', 'galaxy', 'gallery',
  'garden', 'garment', 'gateway', 'gather', 'gauge', 'generate', 'generous', 'genetic', 'gentle', 'genuine',
  'gesture', 'giant', 'glacier', 'glance', 'global', 'glory', 'golden', 'gospel', 'governor', 'graceful',
  'gradient', 'graduate', 'grain', 'grammar', 'granite', 'grant', 'graphic', 'gravity', 'greater', 'grocery',
  'ground', 'growth', 'guarantee', 'guard', 'guidance', 'guitar', 'habitat', 'hammer', 'handle', 'happen',
  'harbor', 'hardware', 'harmony', 'harvest', 'hazard', 'heading', 'health', 'hearing', 'heart', 'heavy',
  'height', 'helmet', 'helpful', 'heritage', 'hidden', 'highway', 'history', 'holiday', 'hollow', 'honest',
  'horizon', 'hospital', 'hostile', 'hosting', 'hotel', 'hourly', 'housing', 'however', 'humble', 'hundred',
  'hunger', 'hunter', 'hybrid', 'hydrate', 'identity', 'ideology', 'ignore', 'illegal', 'illness', 'imagine',
  'immerse', 'immune', 'impact', 'implant', 'implement', 'imply', 'import', 'impose', 'impress', 'improve',
  'impulse', 'incident', 'include', 'income', 'index', 'indicate', 'indoor', 'induce', 'industry', 'infant',
  'infinite', 'inform', 'inherit', 'initial', 'inject', 'injury', 'inland', 'inmate', 'inner', 'innocent',
  'input', 'inquiry', 'inscribe', 'insect', 'insert', 'inside', 'insight', 'insist', 'inspect', 'inspire',
  'install', 'instance', 'instant', 'instead', 'instinct', 'instruct', 'integral', 'intend', 'intense', 'interact',
  'interior', 'internal', 'interval', 'intimate', 'invent', 'invest', 'invite', 'involve', 'ironic', 'island',
  'isolate', 'iterate', 'ivory', 'jacket', 'jargon', 'jealous', 'journey', 'joyful', 'judicial', 'junction',
  'junior', 'justice', 'justify', 'keenly', 'kernel', 'keyboard', 'keynote', 'keyword', 'kindred', 'kinetic',
  'kingdom', 'kitchen', 'knight', 'knuckle', 'labeling', 'labor', 'ladder', 'lagoon', 'landmark', 'language',
  'lantern', 'laptop', 'lasting', 'latency', 'lateral', 'launch', 'laundry', 'lawsuit', 'lawyer', 'layered',
  'layout', 'leader', 'league', 'learning', 'leather', 'lecture', 'legacy', 'legend', 'leisure', 'lending',
  'length', 'lesser', 'lesson', 'letter', 'level', 'leverage', 'lexical', 'liberty', 'library', 'license',
  'lifetime', 'lighting', 'likely', 'likewise', 'limited', 'linear', 'linger', 'linking', 'liquid', 'listen',
  'literal', 'literary', 'loading', 'locally', 'locate', 'locking', 'lodging', 'logical', 'longest', 'longing',
  'lookup', 'looping', 'lounge', 'loyalty', 'luminous', 'machine', 'magnet', 'magnify', 'mailbox', 'maintain',
  'majority', 'making', 'manage', 'mandate', 'manifest', 'manner', 'manual', 'mapping', 'marble', 'margin',
  'marine', 'marker', 'market', 'marshal', 'massive', 'master', 'matrix', 'matter', 'mature', 'maximum',
  'meadow', 'meaning', 'measure', 'mechanic', 'mediate', 'medical', 'medium', 'meeting', 'melody', 'member',
  'memory', 'mental', 'mention', 'mentor', 'merchant', 'mercury', 'merely', 'merging', 'message', 'metric',
  'micro', 'middle', 'migrate', 'militia', 'mineral', 'minimal', 'minimum', 'mining', 'minister', 'miracle',
  'mirror', 'mission', 'mistake', 'mixture', 'mobile', 'modern', 'modest', 'modify', 'module', 'moment',
  'monitor', 'monolith', 'monthly', 'monument', 'morning', 'mosaic', 'motion', 'motive', 'mountain', 'mutable',
  'mystery', 'mythic', 'narrow', 'native', 'natural', 'navigate', 'nearby', 'nearly', 'nebula', 'needle',
  'neglect', 'neither', 'nervous', 'network', 'neutral', 'newborn', 'newline', 'nominal', 'normal', 'notable',
  'nothing', 'notice', 'notion', 'novelty', 'nowhere', 'nuclear', 'numeric', 'nurture', 'object', 'oblige',
  'obscure', 'observe', 'obtain', 'obvious', 'occured', 'oceanic', 'october', 'offense', 'offered', 'officer',
  'offset', 'ongoing', 'opacity', 'opening', 'operate', 'opinion', 'optical', 'optimal', 'option', 'oracle',
  'orbital', 'orchard', 'ordered', 'organic', 'orient', 'origin', 'outline', 'outlook', 'output', 'outside',
  'overall', 'overlap', 'overlay', 'oversee', 'package', 'padding', 'pageant', 'painful', 'painter', 'palette',
  'panther', 'paradox', 'parallel', 'parcel', 'parent', 'parking', 'partial', 'partner', 'passage', 'passing',
  'passion', 'passive', 'pasture', 'patched', 'patient', 'pattern', 'payable', 'payload', 'payment', 'peacock',
  'peasant', 'penalty', 'pending', 'penguin', 'pension', 'percent', 'perfect', 'perform', 'perhaps', 'period',
  'persist', 'persona', 'phantom', 'phoenix', 'phrase', 'physics', 'picture', 'pioneer', 'pipeline', 'pitched',
  'pivotal', 'pixel', 'planner', 'plastic', 'plateau', 'platform', 'platter', 'playful', 'pleasure', 'pledge',
  'plumber', 'plural', 'pocket', 'pointer', 'polar', 'policy', 'polish', 'polling', 'polygon', 'polymer',
  'popular', 'portion', 'portrait', 'posited', 'possess', 'postfix', 'posture', 'pottery', 'poultry', 'poverty',
  'powered', 'prairie', 'precise', 'predict', 'preface', 'prefer', 'prefix', 'prelude', 'premier', 'premise',
  'premium', 'prepare', 'preside', 'pressed', 'presume', 'pretend', 'prevail', 'prevent', 'preview', 'primary',
  'primate', 'printer', 'privacy', 'private', 'proactive', 'proceed', 'process', 'proclaim', 'procure', 'produce',
  'product', 'profile', 'profit', 'program', 'project', 'prolong', 'promise', 'promote', 'prompt', 'pronoun',
  'propose', 'prosper', 'protect', 'protein', 'protest', 'provide', 'prowess', 'prudent', 'publish', 'pulling',
  'pulsing', 'pumpkin', 'punctual', 'purpose', 'pursuit', 'pyramid', 'qualify', 'quality', 'quantum', 'quarter',
  'quartet', 'queries', 'queued', 'quicken', 'quietly', 'quintet', 'quoting', 'radiant', 'radical', 'railway',
  'rainbow', 'raising', 'rallied', 'rambler', 'rancher', 'ranging', 'ranking', 'rapidly', 'rapport', 'ratchet',
  'ratings', 'rations', 'reactor', 'reading', 'readout', 'reality', 'realize', 'rebuilt', 'receipt', 'receive',
  'reclaim', 'recover', 'recruit', 'recycle', 'redwood', 'refined', 'reflect', 'refresh', 'refugee', 'refusal',
  'regimen', 'regular', 'rehearse', 'rebound', 'related', 'relaxed', 'release', 'reliant', 'relieve', 'relying',
  'remains', 'remarks', 'remedy', 'remnant', 'removal', 'renewal', 'rentals', 'rebuilt', 'replace', 'replica',
  'replied', 'reports', 'reprint', 'request', 'require', 'rescued', 'reserve', 'resided', 'residue', 'resolve',
  'respect', 'respond', 'restore', 'results', 'resumed', 'retains', 'retiree', 'retreat', 'returns', 'reunion',
  'reveals', 'revenue', 'reverse', 'reviews', 'revised', 'revival', 'rewards', 'rewrite', 'rhythm', 'ribbons',
  'ridging', 'rightly', 'ringing', 'rippled', 'risking', 'rituals', 'rivalry', 'roaming', 'roasted', 'robotic',
  'rockets', 'rolling', 'romance', 'rooftop', 'rooster', 'rotated', 'roughly', 'rounded', 'routine', 'routing',
  'royalty', 'rubbing', 'rubrics', 'ruffled', 'ruining', 'rulings', 'rumored', 'runners', 'running', 'rupture',
  'rushing', 'rusting', 'sabbath', 'sachets', 'saddled', 'sadness', 'safely', 'sailing', 'salient', 'salmons',
  'saloons', 'salting', 'salvage', 'sampled', 'sandbox', 'sanctum', 'sandals', 'sanding', 'sapling', 'sarcasm',
  'sardine', 'satchel', 'satisfy', 'sausage', 'savanna', 'savings', 'savored', 'sawdust', 'scaling', 'scallop',
  'scanner', 'scarlet', 'scatter', 'scenery', 'scented', 'scepter', 'schemas', 'schemes', 'scholar', 'science',
  'scissor', 'scoffed', 'scooter', 'scoring', 'scoured', 'scouts', 'scraped', 'scratch', 'screams', 'screens',
  'scripts', 'scrolls', 'scrubby', 'scuffle', 'sculpts', 'seabird', 'seafood', 'sealing', 'seaport', 'searing',
  'seasons', 'seating', 'seaweed', 'seceded', 'seconds', 'secrecy', 'secrets', 'section', 'sectors', 'secured',
  'sedated', 'seeding', 'seekers', 'seeking', 'seeming', 'seeping', 'segment', 'seismic', 'seizing', 'seldom',
  'selects', 'selfish', 'sellers', 'selling', 'seltzer', 'seminar', 'senator', 'senders', 'sending', 'seniors',
  'sensing', 'sensors', 'sentient', 'sequels', 'sequent', 'serfdom', 'serials', 'serious', 'sermons', 'serpent',
  'servant', 'servers', 'service', 'serving', 'session', 'setback', 'setting', 'settled', 'settler', 'seventh',
  'seventy', 'several', 'severed', 'sewings', 'shackle', 'shading', 'shadows', 'shakers', 'shaking', 'shallow',
  'shampoo', 'shaping', 'sharing', 'sharpen', 'shatter', 'shaving', 'sheared', 'sheaths', 'shelter', 'shelves',
  'sheriff', 'shields', 'shifted', 'shimmer', 'shingle', 'shining', 'shipped', 'shipper', 'shirked', 'shivers',
  'shocked', 'shoeing', 'shooter', 'shopped', 'shopper', 'shorted', 'shorter', 'shortly', 'shotgun', 'shouted',
  'shovels', 'shoving', 'showers', 'showing', 'showman', 'shreded', 'shrewd', 'shrieks', 'shrimps', 'shrines',
  'shrinks', 'shrouds', 'shrugge', 'shudder', 'shuffle', 'shunted', 'shutter', 'shuttle', 'shyness', 'sibling',
  'sickens', 'sidecar', 'sidebar', 'sidings', 'sighing', 'sighted', 'signals', 'signers', 'signify', 'signing',
  'silence', 'silicon', 'silkens', 'sillier', 'silvers', 'similar', 'simmers', 'simpler', 'simplex', 'sincere',
  'sinewed', 'singers', 'singing', 'singled', 'singles', 'sinking', 'sinuous', 'siphons', 'sipping', 'sizable',
  'sizzled', 'skaters', 'skating', 'skeptic', 'sketchy', 'skewers', 'skewing', 'skidded', 'skilled', 'skillet',
  'skimmed', 'skimmer', 'skimpier', 'skinned', 'skipped', 'skipper', 'skirted', 'skittle', 'skyline', 'skyward',
  'slacked', 'slacken', 'slammer', 'slander', 'slanted', 'slapped', 'slashed', 'slating', 'slatted', 'slavery',
  'slaying', 'sledded', 'sleeker', 'sleeper', 'sleetin', 'sleeved', 'sleeves', 'slender', 'slicing', 'slicker',
  'sliders', 'sliding', 'slights', 'slimmer', 'slings', 'slinked', 'slipped', 'slipper', 'slither', 'slitted',
  'slivers', 'slobber', 'slogans', 'sloping', 'slopped', 'slotted', 'slouchy', 'slowest', 'slowing', 'sludges',
  'slugged', 'slugger', 'sluiced', 'slumber', 'slumped', 'slurred', 'smacked', 'smaller', 'smarted', 'smarter',
  'smartly', 'smashed', 'smasher', 'smeared', 'smelled', 'smelted', 'smelter', 'smiling', 'smirked', 'smiting',
  'smitten', 'smokers', 'smoking', 'smolder', 'smooths', 'smother', 'smudged', 'smudges', 'smuggle', 'snacked',
  'snagged', 'snaking', 'snapped', 'snapper', 'snarled', 'snatchy', 'sneaked', 'sneaker', 'sneered', 'sneezed',
  'sneezes', 'snicker', 'sniffed', 'sniffer', 'sniffle', 'snipped', 'snippet', 'snipers', 'sniping', 'snobish',
  'snooped', 'snoozer', 'snoring', 'snorkel', 'snorted', 'snouted', 'snowing', 'snowman', 'snubbed', 'snuffed',
  'snuggle', 'soaking', 'soaping', 'soaring', 'sobbing', 'sobered', 'soberly', 'socials', 'sockets', 'socking',
  'sodding', 'softens', 'softest', 'soiling', 'sojourn', 'solaced', 'soldered', 'soldier', 'solemn', 'solicit',
  'solidly', 'soloist', 'solstice', 'soluble', 'solutes', 'solving', 'solvent', 'somatic', 'someday', 'somehow',
  'someone', 'somersa', 'someway', 'sonatas', 'songful', 'sonnets', 'soonest', 'soothed', 'soother', 'soothes',
  'soprano', 'sorcery', 'sordid', 'soreness', 'sorrows', 'sorters', 'sorting', 'sorties', 'souffle', 'sought',
  'soulful', 'sounded', 'sounder', 'soundly', 'sourced', 'sources', 'soured', 'souring', 'sousing', 'sowings',
  'soybean', 'spacers', 'spacing', 'spading', 'spandex', 'spangle', 'spaniel', 'spanned', 'spanner', 'sparing',
  'sparked', 'sparkle', 'sparrow', 'spartan', 'spastic', 'spatial', 'spatter', 'spatula', 'spawned', 'spaying',
  'speaker', 'speared', 'special', 'species', 'specify', 'specked', 'speckle', 'spectra', 'speeded', 'speeder',
  'spelled', 'speller', 'spencer', 'spender', 'spewing', 'spheres', 'spheric', 'spicing', 'spiders', 'spiffed',
  'spigots', 'spiking', 'spilled', 'spindle', 'spindly', 'spinner', 'spinach', 'spinoza', 'spirals', 'spiring',
  'spirits', 'spiteful', 'spitted', 'spittle', 'spittoon', 'splashed', 'splatter', 'splayed', 'spleens', 'splendid',
  'spliced', 'splicer', 'splints', 'splitte', 'splotch', 'splurge', 'spoiled', 'spoiler', 'spokens', 'sponged',
  'sponger', 'sponges', 'sponsor', 'spooked', 'spooled', 'spooned', 'spooring', 'sporadic', 'sported', 'sporter',
  'spotted', 'spotter', 'spousal', 'spouses', 'spouted', 'sprains', 'sprawls', 'sprayed', 'sprayer', 'spreads',
  'spriest', 'springs', 'springy', 'sprints', 'sprites', 'sprouts', 'spruced', 'spruces', 'spryest', 'spudded',
  'spuming', 'spunged', 'spunked', 'spurned', 'spurred', 'spurted', 'sputnik', 'sputter', 'spyware', 'squabble',
  'squads', 'squalid', 'squalls', 'squalor', 'squander', 'squared', 'squarer', 'squares', 'squashy', 'squatted',
  'squawk', 'squeaks', 'squeaky', 'squeals', 'squeege', 'squeeze', 'squelch', 'squibbs', 'squiddy', 'squints',
  'squinty', 'squired', 'squires', 'squirms', 'squirmy', 'squirts', 'squishy', 'stabbed', 'stabber', 'stables',
  'stacked', 'stacker', 'stadium', 'staffed', 'staffer', 'stagers', 'stagger', 'staging', 'stagnant', 'stained',
  'stainer', 'stairway', 'stakers', 'staking', 'stalked', 'stalker', 'stalled', 'stamina', 'stammer', 'stamped',
  'stamper', 'stanced', 'stances', 'stanch', 'standby', 'stander', 'stanzas', 'stapled', 'stapler', 'staples',
  'starchy', 'stardom', 'starers', 'staring', 'starker', 'starkly', 'starlet', 'starlit', 'starred', 'starry',
  'started', 'starter', 'startle', 'starved', 'starves', 'stashed', 'stashes', 'stately', 'staters', 'stating',
  'station', 'statism', 'statist', 'stators', 'statues', 'stature', 'statute', 'staunch', 'staving', 'staying',
  'steaded', 'steadys', 'steaked', 'stealer', 'stealth', 'steamed', 'steamer', 'stearic', 'steeded', 'steeled',
  'steeped', 'steepen', 'steeper', 'steeple', 'steeply', 'steered', 'steerer', 'stellar', 'stemmed', 'stencil',
  'stenoed', 'stepped', 'stepper', 'stereos', 'sterile', 'sterned', 'sterner', 'sternly', 'sternum', 'steroid',
  'stetson', 'stewart', 'stewing', 'stibium', 'sticked', 'sticker', 'stickle', 'stiffed', 'stiffen', 'stiffer',
  'stiffly', 'stifled', 'stifles', 'stigmas', 'stilled', 'stiller', 'stilly', 'stilted', 'stimuli', 'stinger',
  'stingly', 'stinker', 'stinted', 'stipe', 'stipend', 'stipple', 'stirred', 'stirrer', 'stirrup', 'stitched',
  'stitcher', 'stoats', 'stocked', 'stocker', 'stocky', 'stodgy', 'stoical', 'stokers', 'stoking', 'stolons',
  'stomach', 'stomped', 'stomper', 'stoned', 'stoners', 'stonier', 'stonily', 'stoning', 'stooges', 'stooled',
  'stooped', 'stooper', 'stopped', 'stopper', 'stopple', 'storage', 'storers', 'stories', 'storing', 'stormed',
  'stoutly', 'stovers', 'stowing', 'straddle', 'strafed', 'strafes', 'strains', 'straits', 'strands', 'strange',
  'strangle', 'strappy', 'stratify', 'stratum', 'strawed', 'strayed', 'strayer', 'streaks', 'streaky', 'streams',
  'streets', 'stretch', 'strewed', 'striate', 'stricken', 'stricter', 'strictly', 'strided', 'strident', 'strides',
  'strifes', 'striker', 'strikes', 'strings', 'stringy', 'striped', 'striper', 'stripes', 'stripped', 'strived',
  'striven', 'striver', 'strives', 'strobes', 'stroked', 'stroker', 'strokes', 'strolls', 'stromal', 'stronger',
  'strongly', 'stropped', 'strowed', 'struck', 'strudel', 'struggle', 'strummed', 'strung', 'strutted', 'stubbed',
  'stubble', 'stubbly', 'stubborn', 'stuccos', 'studded', 'student', 'studied', 'studies', 'studios', 'stuffed',
  'stuffer', 'stumble', 'stumped', 'stumper', 'stunned', 'stunner', 'stunted', 'stupids', 'stupors', 'sturdier',
  'sturdily', 'sturdy', 'stutter', 'stygian', 'stylers', 'stylish', 'styling', 'stylist', 'stylize', 'stymied',
  'stymies', 'styptic', 'styrene', 'suavely', 'suavity', 'subacid', 'subarea', 'subatom', 'subbase', 'subcase',
  'subcell', 'subcode', 'subcult', 'subdeck', 'subdued', 'subduer', 'subdues', 'subedit', 'subfile', 'subform',
  'subhead', 'subitem', 'subject', 'subjoin', 'sublets', 'sublime', 'subline', 'sublist', 'submesh', 'submits',
  'submode', 'subnode', 'subpage', 'subpart', 'subpath', 'subplan', 'subplot', 'subpool', 'subport', 'subring',
  'subrule', 'subsect', 'subsets', 'subside', 'subsidy', 'subsist', 'subsite', 'subsoil', 'subsort', 'substep',
  'subsums', 'subtask', 'subtext', 'subtier', 'subtile', 'subtler', 'subtly', 'subtone', 'subtool', 'subtree',
  'subtype', 'subuint', 'suburbs', 'subvert', 'subview', 'subways', 'subword', 'subzone', 'succeed', 'success',
  'succinct', 'succors', 'succumb', 'suckers', 'sucking', 'suckled', 'suckler', 'suckles', 'sucrose', 'suction',
  'suddens', 'sudsing', 'sueding', 'suet', 'suffers', 'suffice', 'suffixe', 'suffuse', 'sugared', 'suggest',
  'suicide', 'suiting', 'suitors', 'sulfate', 'sulfide', 'sulfite', 'sulfurs', 'sulkier', 'sulkily', 'sulking',
  'sullied', 'sullies', 'sultans', 'sultrier', 'sumacs', 'summary', 'summed', 'summers', 'summery', 'summing',
  'summits', 'summons', 'sunbeam', 'sunbelt', 'sunbird', 'sunburn', 'sundaes', 'sundays', 'sundered', 'sundews',
  'sundial', 'sundown', 'sundry', 'sunfish', 'sunlamp', 'sunless', 'sunlike', 'sunning', 'sunnier', 'sunnily',
  'sunrise', 'sunroof', 'sunsets', 'sunspot', 'suntans', 'sunward', 'suppers', 'supping', 'supplant', 'suppler',
  'supples', 'supplied', 'supplier', 'supplies', 'support', 'suppose', 'suppress', 'supreme', 'surchar', 'surest',
  'surface', 'surfers', 'surfing', 'surged', 'surgeon', 'surgery', 'surging', 'surlier', 'surlily', 'surmise',
  'surname', 'surpass', 'surplus', 'surprise', 'surreal', 'surveys', 'survive', 'suspect', 'suspend', 'sustain',
  'sutured', 'sutures', 'swabbed', 'swaddle', 'swagger', 'swallow', 'swamped', 'swanker', 'swanned', 'swapped',
  'swapper', 'swarmed', 'swarthy', 'swashed', 'swathed', 'swathes', 'swatted', 'swatter', 'swaying', 'swearer',
  'sweated', 'sweater', 'swedish', 'sweeper', 'sweeten', 'sweeter', 'sweetie', 'sweetly', 'swelled', 'swelter',
  'swerved', 'swerves', 'swifter', 'swiftly', 'swigged', 'swilled', 'swimmer', 'swindle', 'swinger', 'swingle',
  'swinish', 'swiping', 'swirled', 'swished', 'swishes', 'swivels', 'swizzle', 'swollen', 'swooned', 'swooped',
  'swooshed', 'swopped', 'swords', 'sycamore', 'sycophant', 'syllabi', 'syllable', 'symbols', 'symmetry', 'sympathy',
  'symphony', 'symptom', 'synapse', 'syncing', 'synched', 'syndic', 'synergy', 'synodic', 'synonym', 'synoptic',
  'syntax', 'syphons', 'syringe', 'syrupy', 'systems', 'tablets', 'tabling', 'tabloid', 'tabooed', 'tabular',
  'tacitly', 'tacking', 'tackled', 'tackler', 'tackles', 'tactful', 'tactics', 'tactile', 'tadpole', 'taffeta',
  'tagging', 'tailing', 'tailors', 'tainted', 'takeoff', 'takeout', 'takers', 'takings', 'talcums', 'talents',
  'talking', 'tallest', 'tallied', 'tallier', 'tallies', 'tallish', 'tallows', 'taloned', 'tamales', 'tamarind',
  'tambour', 'tamely', 'tamers', 'tamping', 'tampons', 'tandems', 'tangelo', 'tangent', 'tangled', 'tangler',
  'tangles', 'tangoed', 'tangoes', 'tankage', 'tankard', 'tankers', 'tanking', 'tanners', 'tannery', 'tannins',
  'tanning', 'tansies', 'tantrum', 'tapered', 'tapers', 'tapioca', 'tapping', 'tappets', 'taproom', 'taproot',
  'tardier', 'tardily', 'targeted', 'targets', 'tariffed', 'tariffs', 'tarmacs', 'tarnish', 'tarpons', 'tarried',
  'tarrier', 'tarries', 'tarring', 'tarsals', 'tartans', 'tartars', 'tarter', 'tartest', 'tarting', 'tartlet',
  'tartly', 'taskbar', 'tasking', 'tassels', 'tasters', 'tastier', 'tastily', 'tasting', 'tattered', 'tatters',
  'tatting', 'tattled', 'tattler', 'tattles', 'tattoos', 'taunted', 'taunter', 'taurine', 'tautens', 'tautest',
  'tauting', 'tautly', 'taverns', 'tawdrier', 'tawnier', 'taxable', 'taxider', 'taxiing', 'taximen', 'taxying',
  'teabags', 'teacake', 'teacher', 'teaches', 'teacups', 'teakett', 'teaming', 'teapots', 'tearful', 'tearing',
  'teasers', 'teasing', 'teaspoon', 'teatray', 'techies', 'technic', 'tedious', 'tediums', 'teeming', 'teenage',
  'teenier', 'teensy', 'teeters', 'teethed', 'teethes', 'teetotal', 'teflons', 'telecom', 'telefax', 'telemet',
  'telesco', 'tellers', 'telling', 'tempers', 'tempest', 'templar', 'templat', 'temples', 'tempted', 'tempter',
  'tenable', 'tenably', 'tenancy', 'tenants', 'tenders', 'tending', 'tendons', 'tendril', 'tenfold', 'tenners',
  'tennies', 'tenoned', 'tenpins', 'tensely', 'tensest', 'tensile', 'tensing', 'tension', 'tensory', 'tenters',
  'tenting', 'tenured', 'tenures', 'tequila', 'terbium', 'tercets', 'terming', 'termite', 'ternary', 'terrace',
  'terrain', 'terrier', 'terrify', 'terrine', 'terrors', 'tersely', 'tersest', 'terzeto', 'teslas', 'testate',
  'testers', 'testier', 'testify', 'testily', 'testing', 'tetanus', 'tethers', 'tetrads', 'textile', 'texting',
  'textual', 'texture', 'thalami', 'thanked', 'thatcher', 'thawing', 'theater', 'theatre', 'theisms', 'theists',
  'thematic', 'themed', 'themes', 'thence', 'theorem', 'theoric', 'therapy', 'thereat', 'thereby', 'therein',
  'thereof', 'thereon', 'thereto', 'thermal', 'thermos', 'theses', 'thespian', 'thicken', 'thicker', 'thicket',
  'thickly', 'thieved', 'thieves', 'thighed', 'thimble', 'thinker', 'thinned', 'thinner', 'thinly', 'thirdly',
  'thirsts', 'thirsty', 'thirteen', 'thirties', 'thistle', 'thither', 'thorium', 'thorned', 'thorny', 'thorough',
  'thought', 'thousand', 'thralled', 'thrashy', 'threads', 'thready', 'threats', 'threep', 'thresh', 'threw',
  'thrifts', 'thrifty', 'thrills', 'thrived', 'thriven', 'thriver', 'thrives', 'throats', 'throaty', 'throbbe',
  'throes', 'thrombi', 'throned', 'thrones', 'throngs', 'throttle', 'through', 'thrower', 'thrumme', 'thrushes',
  'thrusts', 'thudded', 'thumbed', 'thumped', 'thumper', 'thunder', 'thwarts', 'thymine', 'thymus', 'thyroid',
  'tiaras', 'tibias', 'ticking', 'tickled', 'tickler', 'tickles', 'tidbits', 'tiddler', 'tidying', 'tiering',
  'tiffing', 'tighten', 'tighter', 'tightly', 'tigress', 'tilapia', 'tildas', 'tilings', 'tillage', 'tillers',
  'tilling', 'tilters', 'tilting', 'timbale', 'timbers', 'timbrel', 'timbres', 'timeout', 'timings', 'timidly',
  'timothy', 'timpani', 'tinders', 'tinfoil', 'tingled', 'tingles', 'tinging', 'tinkers', 'tinkled', 'tinkles',
  'tinning', 'tinnier', 'tinnily', 'tinsels', 'tinting', 'tinware', 'tiniest', 'tipcats', 'tiplers', 'tippers',
  'tippets', 'tipping', 'tippled', 'tippler', 'tipples', 'tipsier', 'tipsily', 'tiptoed', 'tiptoes', 'tiptops',
  'tirades', 'tireder', 'tiredly', 'tissues', 'titania', 'titanic', 'titbits', 'tithing', 'titlark', 'titling',
  'titmice', 'titrant', 'titrate', 'titters', 'tittles', 'titular', 'toadies', 'toasted', 'toaster', 'tobacco',
  'toccata', 'toddlers', 'toddled', 'toddles', 'toecaps', 'toehold', 'toenail', 'toffees', 'toggled', 'toggles',
  'toggery', 'toilers', 'toilets', 'toiling', 'tokened', 'tolerate', 'tolling', 'toluene', 'tomahawk', 'tomatoe',
  'tomboys', 'tomcats', 'tomfool', 'tomtoms', 'tonnage', 'tonneau', 'tonning', 'tonsils', 'tonsure', 'toolbar',
  'toolbox', 'tooling', 'toothed', 'tooting', 'tootled', 'tootles', 'topazes', 'topcoat', 'topical', 'topknot',
  'topmost', 'toppers', 'topping', 'toppled', 'topples', 'topsail', 'topside', 'topsoil', 'toques', 'torched',
  'torches', 'toreador', 'torment', 'tornado', 'torpedo', 'torpors', 'torqued', 'torques', 'torrent', 'torrids',
  'torsion', 'tortes', 'tortilla', 'tortois', 'torture', 'tossing', 'tostada', 'totaled', 'totally', 'totemic',
  'totters', 'toucans', 'touched', 'toucher', 'touches', 'toughen', 'tougher', 'toughly', 'toupees', 'tourers',
  'touring', 'tourism', 'tourist', 'tourney', 'tousled', 'tousles', 'touting', 'towages', 'towards', 'toweled',
  'towered', 'towhead', 'towline', 'townies', 'towpath', 'towrope', 'toxemia', 'toxemic', 'toxoids', 'toymake',
  'toying', 'traced', 'tracers', 'tracery', 'trachea', 'tracing', 'tracked', 'tracker', 'tracted', 'tractor',
  'traders', 'trading', 'traffic', 'tragedy', 'trailed', 'trailer', 'trained', 'trainee', 'trainer', 'traipse',
  'traitor', 'trammel', 'tramped', 'tramper', 'trample', 'tramway', 'tranced', 'trances', 'tranquil', 'transact',
  'transit', 'transom', 'trapped', 'trapper', 'trashed', 'trashes', 'traumas', 'travail', 'travels', 'travers',
  'trawled', 'trawler', 'trayful', 'treacle', 'treaded', 'treader', 'treadle', 'treason', 'treated', 'treater',
  'trebled', 'trebles', 'trefoil', 'trekked', 'trekker', 'trellis', 'tremble', 'tremors', 'trench', 'trended',
  'trepans', 'trestle', 'triable', 'triadic', 'triages', 'trialed', 'tribes', 'tribute', 'triceps', 'tricked',
  'tricker', 'trickle', 'tricots', 'trident', 'trifled', 'trifler', 'trifles', 'trigger', 'trigram', 'trilled',
  'trilogy', 'trimmed', 'trimmer', 'trinity', 'trinket', 'triodes', 'tripled', 'triples', 'triplet', 'triplex',
  'tripods', 'tripped', 'tripper', 'triptych', 'trireme', 'trisect', 'tritely', 'tritest', 'tritium', 'triumph',
  'trivets', 'trivial', 'trochee', 'trod', 'trogons', 'trolled', 'trolley', 'trollop', 'tromped', 'trooped',
  'trooper', 'tropics', 'tropism', 'trotted', 'trotter', 'trouble', 'troughs', 'trounce', 'trouped', 'trouper',
  'troupes', 'trouser', 'trowels', 'truancy', 'truants', 'trucked', 'trucker', 'truckle', 'trudged', 'trudges',
  'truffles', 'truisms', 'trumped', 'trumpet', 'trundle', 'trunked', 'trussed', 'trusses', 'trusted', 'trustee',
  'truster', 'truths', 'tryings', 'trypano', 'trysted', 'tsarina', 'tsunami', 'tuatara', 'tubbing', 'tubbier',
  'tubfuls', 'tubings', 'tubular', 'tubules', 'tuckers', 'tucking', 'tuesday', 'tufting', 'tugboat', 'tugging',
  'tuition', 'tularem', 'tumbled', 'tumbler', 'tumbles', 'tumbrel', 'tummies', 'tumoral', 'tumults', 'tumulus',
  'tunable', 'tundras', 'tuneful', 'tungste', 'tunings', 'tunnels', 'tupelos', 'turbans', 'turbids', 'turbine',
  'turbots', 'turfing', 'turgids', 'turkeys', 'turmoil', 'turners', 'turning', 'turnips', 'turnkey', 'turnoff',
  'turnout', 'turrets', 'turtles', 'tuskers', 'tusking', 'tussled', 'tussles', 'tussock', 'tutored', 'tuxedos',
  'twaddle', 'twanged', 'tweaked', 'tweedle', 'tweeted', 'tweeter', 'tweezed', 'tweezer', 'tweezes', 'twelfth',
  'twelves', 'twenty', 'twerps', 'twiddle', 'twigged', 'twilit', 'twilled', 'twining', 'twinkle', 'twinned',
  'twirled', 'twirler', 'twisted', 'twister', 'twitted', 'twitter', 'twofold', 'twosome', 'tycoons', 'tympani',
  'tympany', 'typebar', 'typeset', 'typhoid', 'typhoon', 'typhous', 'typical', 'typified', 'typifies', 'typings',
  'typists', 'tyranny', 'tyrants', 'tyrones', 'tzarina', 'ukulele', 'ulcered', 'ullages', 'ulsters', 'ultimas',
  'ultimos', 'ululate', 'umbilic', 'umbrage', 'umbrell', 'umlauts', 'umpired', 'umpires', 'unabated', 'unabled',
  'unacted', 'unaided', 'unaimed', 'unaired', 'unarmed', 'unasked', 'unaware', 'unbaked', 'unbated', 'unbears',
  'unbends', 'unbent', 'unbiden', 'unbinds', 'unbless', 'unblock', 'unbolts', 'unborn', 'unbosom', 'unbound',
  'unboxed', 'unboxes', 'unbrace', 'unbraid', 'unbrake', 'unbuild', 'unbuilt', 'unburnt', 'uncaged', 'uncages',
  'uncanny', 'uncaped', 'uncared', 'uncased', 'uncases', 'unchain', 'unchary', 'uncivil', 'unclad', 'unclasp',
  'unclean', 'unclear', 'unclips', 'uncloak', 'unclogs', 'unclose', 'unclothe', 'uncloud', 'uncocks', 'uncoils',
  'uncombs', 'uncomic', 'uncorks', 'uncounted', 'uncouple', 'uncouth', 'uncover', 'uncrate', 'uncrown', 'unction',
  'uncured', 'uncurls', 'uncut', 'undated', 'undaunt', 'undecid', 'undergo', 'underly', 'undid', 'undying',
  'undined', 'undines', 'undoers', 'undoing', 'undone', 'undrape', 'undrawn', 'undress', 'undried', 'undrunk',
  'undying', 'undue', 'unduly', 'unearth', 'uneased', 'uneases', 'uneaten', 'unedite', 'unended', 'unequal',
  'unerring', 'uneven', 'unexact', 'unfaced', 'unfaded', 'unfails', 'unfair', 'unfed', 'unfeels', 'unfeelt',
  'unfence', 'unfettr', 'unfiled', 'unfills', 'unfired', 'unfirm', 'unfits', 'unfixed', 'unfixes', 'unfolds',
  'unfound', 'unfreed', 'unfrock', 'unfroze', 'unfurls', 'unfused', 'ungaged', 'ungainl', 'ungated', 'ungird',
  'unglaze', 'unglued', 'unglues', 'ungodly', 'ungraced', 'ungrown', 'unguard', 'unguent', 'unguided', 'unhands',
  'unhangs', 'unhappy', 'unheard', 'unheats', 'unheede', 'unhelms', 'unhinge', 'unhitch', 'unholy', 'unhooks',
  'unhoped', 'unhorse', 'unhouse', 'unhuman', 'unhurts', 'unibody', 'unicorn', 'unified', 'unifier', 'unifies',
  'uniform', 'unify', 'unioned', 'uniques', 'unisons', 'unitary', 'uniters', 'uniting', 'unitize', 'unities',
  'univalent', 'unjoint', 'unjust', 'unkempt', 'unkinds', 'unknits', 'unknots', 'unknown', 'unlaced', 'unlaces',
  'unladen', 'unlades', 'unlatch', 'unlayer', 'unleads', 'unlearn', 'unleash', 'unleaven', 'unled', 'unless',
  'unlevel', 'unliked', 'unliken', 'unlimbe', 'unlined', 'unlinks', 'unlisted', 'unlived', 'unloads', 'unlocks',
  'unloose', 'unloved', 'unlucky', 'unmakes', 'unmanly', 'unmanned', 'unmarks', 'unmasks', 'unmated', 'unmeant',
  'unmeets', 'unmelts', 'unmends', 'unmerit', 'unmewed', 'unmixed', 'unmolds', 'unmoors', 'unmoral', 'unmount',
  'unmoved', 'unmowed', 'unmuffle', 'unmuzzle', 'unnaile', 'unnamed', 'unnatur', 'unneeded', 'unnerve', 'unnoted',
  'unnoticed', 'unoiled', 'unowned', 'unpacks', 'unpaged', 'unpaid', 'unpaint', 'unpairs', 'unpaved', 'unpeels',
  'unpegs', 'unpens', 'unpiled', 'unpiles', 'unpined', 'unpins', 'unplace', 'unplait', 'unplans', 'unplugs',
  'unplumb', 'unpoise', 'unpoles', 'unposed', 'unprayed', 'unpress', 'unpriced', 'unprint', 'unprized', 'unprobed',
  'unprops', 'unprove', 'unpruned', 'unpure', 'unquiet', 'unquote', 'unraced', 'unraked', 'unrated', 'unravel',
  'unrazed', 'unread', 'unready', 'unreal', 'unreave', 'unreels', 'unreeve', 'unreins', 'unrent', 'unrests',
  'unriddle', 'unrigged', 'unright', 'unrinsed', 'unriped', 'unripen', 'unrisen', 'unrival', 'unrobed', 'unrobes',
  'unrolls', 'unroofs', 'unroots', 'unrough', 'unround', 'unrouted', 'unruly', 'unsacks', 'unsaddle', 'unsafe',
  'unsaid', 'unsalted', 'unsaved', 'unsawed', 'unsawn', 'unsay', 'unscale', 'unscars', 'unscent', 'unscrew',
  'unseals', 'unseams', 'unseats', 'unseens', 'unsells', 'unsent', 'unseren', 'unserve', 'unsets', 'unsettle',
  'unsewed', 'unsewn', 'unsexed', 'unsexes', 'unshade', 'unshaft', 'unshake', 'unshape', 'unsharp', 'unshave',
  'unsheat', 'unsheds', 'unships', 'unshod', 'unshoed', 'unshoes', 'unshorn', 'unshown', 'unshuts', 'unsight',
  'unsigned', 'unsized', 'unskill', 'unslung', 'unsmart', 'unsmelt', 'unsmiled', 'unsmith', 'unsmoke', 'unsnaps',
  'unsnarl', 'unsoake', 'unsober', 'unsoile', 'unsold', 'unsolder', 'unsolid', 'unsolve', 'unsorted', 'unsought',
  'unsound', 'unsowed', 'unsown', 'unspared', 'unspeak', 'unspent', 'unspilt', 'unspins', 'unsplit', 'unspoil',
  'unspoke', 'unspool', 'unspots', 'unsprung', 'unspun', 'unstack', 'unstaid', 'unstain', 'unstamp', 'unstate',
  'unstead', 'unsteel', 'unsteps', 'unstick', 'unstill', 'unstint', 'unstock', 'unstops', 'unstrap', 'unstrip',
  'unstrung', 'unstuck', 'unstuff', 'unstyle', 'unsuits', 'unsung', 'unsunk', 'unsure', 'unswathe', 'unsways',
  'unswear', 'unswept', 'unsworn', 'untacks', 'untagge', 'untaken', 'untamed', 'untangle', 'untaped', 'untapes',
  'untaste', 'untaught', 'untaxed', 'unteach', 'untells', 'untenab', 'untends', 'untested', 'untethe', 'unthank',
  'unthaw', 'unthink', 'unthorn', 'unthron', 'untided', 'untidie', 'untidy', 'untie', 'untied', 'unties',
  'until', 'untiled', 'untills', 'untimed', 'untinge', 'untired', 'untitled', 'unto', 'untold', 'untombs',
  'untoned', 'untorne', 'untouch', 'untoward', 'untrace', 'untrack', 'untrain', 'untraps', 'untread', 'untreat',
  'untried', 'untrims', 'untrod', 'untrue', 'untruly', 'untruss', 'untrust', 'untruth', 'untucks', 'untufte',
  'untuned', 'untunes', 'unturned', 'untwine', 'untwist', 'untying', 'unurged', 'unused', 'unusual', 'unutter',
  'unvalue', 'unveils', 'unvexed', 'unvowed', 'unwaged', 'unwaked', 'unwakes', 'unwalls', 'unwards', 'unwared',
  'unwarms', 'unwarns', 'unwarps', 'unwary', 'unwashe', 'unwaste', 'unwatch', 'unwater', 'unwaved', 'unwaxed',
  'unweans', 'unweary', 'unweave', 'unwed', 'unwedge', 'unweeds', 'unweeps', 'unweigh', 'unwelds', 'unwells',
  'unwept', 'unwets', 'unwheel', 'unwhips', 'unwhole', 'unwield', 'unwills', 'unwinds', 'unwings', 'unwiped',
  'unwired', 'unwires', 'unwise', 'unwishes', 'unwitty', 'unwived', 'unwives', 'unwoke', 'unwoken', 'unwont',
  'unwoods', 'unwoofs', 'unwools', 'unwords', 'unworks', 'unworms', 'unworn', 'unworry', 'unworth', 'unwound',
  'unwove', 'unwoven', 'unwraps', 'unwrung', 'unwry', 'unyoked', 'unyokes', 'unzippe', 'unzips', 'upbeats',
  'upbinds', 'upboils', 'upbound', 'upbraid', 'upbring', 'upbuild', 'upbuilt', 'upcasts', 'upchuck', 'upclimb',
  'upcoils', 'upcome', 'upcourt', 'upcurl', 'upcurve', 'updated', 'updater', 'updates', 'updives', 'updraft',
  'updraws', 'updried', 'updries', 'upend', 'upended', 'upfield', 'upfills', 'upflows', 'upfolds', 'upfront',
  'upgazed', 'upgazes', 'upgrade', 'upgrew', 'upgrow', 'upgrown', 'upgrows', 'upheave', 'upheld', 'uphills',
  'uphoard', 'upholds', 'uphover', 'uphurls', 'upkeeps', 'upknits', 'uplands', 'upleaps', 'upleapt', 'uplifts',
  'uplight', 'uplinks', 'uplit', 'uploads', 'uplooks', 'upmost', 'upmoves', 'uppiled', 'uppiles', 'uppings',
  'uppish', 'upplays', 'uppropp', 'upraise', 'upreach', 'uprears', 'upright', 'uprised', 'uprisen', 'upriser',
  'uprises', 'uproars', 'uprolls', 'uproots', 'uprose', 'uprouse', 'upruns', 'uprush', 'upscale', 'upsends',
  'upsent', 'upsets', 'upshift', 'upshoot', 'upshots', 'upsides', 'upsized', 'upsizes', 'upslope', 'upsoars',
  'upspews', 'upspins', 'upsplit', 'upsprang', 'upspring', 'upsprung', 'upstage', 'upstair', 'upstand', 'upstare',
  'upstart', 'upstate', 'upstays', 'upsteps', 'upstirs', 'upstood', 'upstore', 'upstreams', 'upstroke', 'upsurge',
  'upswarm', 'upsways', 'upsweep', 'upswell', 'upswept', 'upswing', 'upswung', 'uptakes', 'uptears', 'upthrow',
  'upthrew', 'upthrust', 'upticks', 'uptight', 'uptilts', 'uptimes', 'uptore', 'uptorn', 'uptoss', 'uptowns',
  'uptrend', 'upturns', 'upwafts', 'upward', 'upwards', 'upwells', 'upwinds', 'upwings', 'upwound', 'uranium',
  'urbane', 'urbaner', 'urchins', 'ureters', 'urethra', 'urgency', 'urgents', 'urgings', 'urinals', 'urinary',
  'urinate', 'urines', 'urology', 'ursine', 'usables', 'usages', 'useable', 'useably', 'useful', 'useless',
  'ushered', 'usuals', 'usually', 'usurers', 'usuries', 'usurped', 'usurper', 'utensil', 'uterine', 'utility',
  'utilize', 'utopian', 'utopias', 'utricle', 'uttered', 'utterer', 'utterly', 'uvulars', 'uxorial',
];

export const ENGLISH_1000: string[] = Array.from(new Set([...ENGLISH_200, ...ENGLISH_EXTRA])).slice(0, 1000);

export const SPANISH_WORDS: string[] = [
  'el', 'la', 'de', 'que', 'y', 'a', 'en', 'un', 'ser', 'se',
  'no', 'haber', 'por', 'con', 'su', 'para', 'como', 'estar', 'tener', 'le',
  'todo', 'pero', 'más', 'hacer', 'o', 'poder', 'decir', 'este', 'ir', 'otro',
  'ese', 'si', 'me', 'ya', 'ver', 'porque', 'dar', 'cuando', 'muy', 'sin',
  'vez', 'mucho', 'saber', 'qué', 'sobre', 'mi', 'alguno', 'mismo', 'yo', 'también',
  'hasta', 'año', 'dos', 'querer', 'entre', 'así', 'primero', 'desde', 'grande', 'eso',
  'ni', 'nos', 'llegar', 'pasar', 'tiempo', 'ella', 'sí', 'día', 'uno', 'bien',
  'poco', 'deber', 'entonces', 'poner', 'cosa', 'tanto', 'hombre', 'parecer', 'nuestro', 'tan',
  'donde', 'ahora', 'parte', 'después', 'vida', 'quedar', 'siempre', 'creer', 'hablar', 'llevar',
  'dejar', 'nada', 'cada', 'seguir', 'menos', 'nuevo', 'encontrar', 'algo', 'solo', 'decir',
  'ciudad', 'país', 'niño', 'corazón', 'canción', 'mañana', 'español', 'acción', 'razón', 'camión',
  'música', 'público', 'número', 'último', 'rápido', 'fácil', 'difícil', 'próximo', 'técnico', 'código',
  'sistema', 'memoria', 'diseño', 'sueño', 'pequeño', 'otoño', 'montaña', 'señal', 'compañía', 'árbol',
  'café', 'sofá', 'menú', 'interés', 'después', 'también', 'además', 'quizás', 'atrás', 'detrás',
  'búsqueda', 'práctica', 'lógica', 'página', 'máquina', 'fábrica', 'energía', 'filosofía', 'tecnología', 'economía',
];

export const FRENCH_WORDS: string[] = [
  'le', 'de', 'un', 'à', 'être', 'et', 'en', 'avoir', 'que', 'pour',
  'dans', 'ce', 'il', 'qui', 'ne', 'sur', 'se', 'pas', 'plus', 'pouvoir',
  'par', 'je', 'avec', 'tout', 'faire', 'son', 'mettre', 'autre', 'on', 'mais',
  'nous', 'comme', 'ou', 'si', 'leur', 'y', 'dire', 'elle', 'devoir', 'avant',
  'deux', 'même', 'prendre', 'aussi', 'celui', 'donner', 'bien', 'où', 'fois', 'vous',
  'encore', 'nouveau', 'aller', 'cela', 'entre', 'premier', 'vouloir', 'déjà', 'grand', 'mon',
  'me', 'moins', 'aucun', 'lui', 'temps', 'très', 'savoir', 'falloir', 'voir', 'quelque',
  'sans', 'raison', 'notre', 'dont', 'non', 'an', 'monde', 'jour', 'monsieur', 'demander',
  'alors', 'après', 'trouver', 'personne', 'rendre', 'part', 'dernier', 'venir', 'pendant', 'passer',
  'peu', 'lequel', 'suite', 'bon', 'comprendre', 'depuis', 'point', 'ainsi', 'heure', 'rester',
  'français', 'café', 'résumé', 'élève', 'fenêtre', 'forêt', 'hôtel', 'château', 'garçon', 'leçon',
  'façon', 'reçu', 'aperçu', 'système', 'problème', 'modèle', 'scène', 'thème', 'poème', 'crème',
  'général', 'spécial', 'réalité', 'qualité', 'vérité', 'liberté', 'société', 'activité', 'sécurité', 'vitesse',
  'mémoire', 'réseau', 'données', 'créer', 'écrire', 'répondre', 'développer', 'étudier', 'préférer', 'décider',
  'bientôt', 'plutôt', 'côté', 'être', 'naître', 'connaître', 'paraître', 'sûr', 'mûr', 'où',
];

export const GERMAN_WORDS: string[] = [
  'der', 'die', 'und', 'in', 'den', 'von', 'zu', 'das', 'mit', 'sich',
  'des', 'auf', 'für', 'ist', 'im', 'dem', 'nicht', 'ein', 'eine', 'als',
  'auch', 'es', 'an', 'werden', 'aus', 'er', 'hat', 'dass', 'sie', 'nach',
  'wird', 'bei', 'einer', 'um', 'am', 'sind', 'noch', 'wie', 'einem', 'über',
  'einen', 'so', 'zum', 'war', 'haben', 'nur', 'oder', 'aber', 'vor', 'zur',
  'bis', 'mehr', 'durch', 'man', 'sein', 'wurde', 'sei', 'prozent', 'hatte', 'kann',
  'gegen', 'vom', 'können', 'schon', 'wenn', 'habe', 'seine', 'mark', 'ihre', 'dann',
  'unter', 'wir', 'soll', 'ich', 'eines', 'jahr', 'zwei', 'jahren', 'diese', 'dieser',
  'wieder', 'keine', 'uhr', 'seiner', 'worden', 'will', 'zwischen', 'immer', 'millionen', 'was',
  'sagte', 'gibt', 'alle', 'diesem', 'seit', 'muss', 'wurden', 'beim', 'doch', 'jetzt',
  'groß', 'straße', 'weiß', 'heiß', 'fuß', 'schließen', 'genießen', 'fließen', 'maß', 'gruß',
  'büro', 'tür', 'stück', 'glück', 'zurück', 'früh', 'müde', 'grün', 'schön', 'hören',
  'könig', 'lösung', 'möglich', 'nötig', 'öffentlich', 'persönlich', 'wörter', 'körper', 'fördern', 'stören',
  'ändern', 'ähnlich', 'ärger', 'bäcker', 'fläche', 'gerät', 'gespräch', 'hände', 'käse', 'länder',
  'männer', 'nähe', 'nämlich', 'präzise', 'qualität', 'rätsel', 'sätze', 'stärke', 'tätigkeit', 'wählen',
];

export const FAMOUS_QUOTES: QuoteItem[] = [
  {
    id: 'knuth-opt',
    text: 'Programmers waste enormous amounts of time thinking about, or worrying about, the speed of noncritical parts of their programs, and these attempts at efficiency actually have a strong negative impact when debugging and maintenance are considered.',
    author: 'Donald Knuth',
  },
  {
    id: 'torvalds-code',
    text: 'Talk is cheap. Show me the code. Bad programmers worry about the code. Good programmers worry about data structures and their relationships.',
    author: 'Linus Torvalds',
  },
  {
    id: 'dijkstra-simplicity',
    text: 'Simplicity is prerequisite for reliability. The purpose of abstraction is not to be vague, but to create a new semantic level in which one can be absolutely precise.',
    author: 'Edsger W. Dijkstra',
  },
  {
    id: 'abelson-sicp',
    text: 'Programs must be written for people to read, and only incidentally for machines to execute.',
    author: 'Harold Abelson',
  },
  {
    id: 'hopper-ship',
    text: 'A ship in port is safe, but that is not what ships are built for. Sail out to sea and do new things.',
    author: 'Grace Hopper',
  },
  {
    id: 'kernighan-debug',
    text: 'Debugging is twice as hard as writing the code in the first place. Therefore, if you write the code as cleverly as possible, you are, by definition, not smart enough to debug it.',
    author: 'Brian Kernighan',
  },
  {
    id: 'thompson-doubt',
    text: 'When in doubt, use brute force. One of my most productive days was throwing away 1,000 lines of code.',
    author: 'Ken Thompson',
  },
  {
    id: 'kay-future',
    text: 'The best way to predict the future is to invent it. Simple things should be simple, complex things should be possible.',
    author: 'Alan Kay',
  },
  {
    id: 'lamport-distributed',
    text: 'A distributed system is one in which the failure of a computer you did not even know existed can render your own computer unusable.',
    author: 'Leslie Lamport',
  },
  {
    id: 'brooks-conceptual',
    text: 'Conceptual integrity is the most important consideration in system design. It is better to have a system omit certain anomalous features and reflect one set of design ideas.',
    author: 'Fred Brooks',
  },
];

export function getWordBank(lang: HumanLanguage): string[] {
  switch (lang) {
    case 'en-200':
      return ENGLISH_200;
    case 'en-1000':
      return ENGLISH_1000;
    case 'es':
      return SPANISH_WORDS;
    case 'fr':
      return FRENCH_WORDS;
    case 'de':
      return GERMAN_WORDS;
  }
}

export function getHumanLanguageLabel(lang: HumanLanguage): string {
  switch (lang) {
    case 'en-200':
      return 'English 200';
    case 'en-1000':
      return 'English 1k';
    case 'es':
      return 'Español';
    case 'fr':
      return 'Français';
    case 'de':
      return 'Deutsch';
  }
}

function capitalize(word: string): string {
  if (!word) return word;
  return word[0].toUpperCase() + word.slice(1);
}

export function generateWordSequence(
  lang: HumanLanguage,
  options: {
    wordCount: number;
    punctuation: boolean;
    numbers: boolean;
  },
  rng: () => number = Math.random
): string {
  const bank = getWordBank(lang);
  const words: string[] = [];
  let capitalizeNext = options.punctuation;
  let lastWord = '';

  for (let i = 0; i < options.wordCount; i++) {
    if (options.numbers && i > 0 && rng() < 0.12) {
      const magnitude = rng();
      const num =
        magnitude < 0.45
          ? Math.floor(rng() * 99) + 1
          : magnitude < 0.85
            ? Math.floor(rng() * 900) + 100
            : Math.floor(rng() * 2026) + 1970;
      words.push(String(num));
      capitalizeNext = false;
      continue;
    }

    let picked = bank[Math.floor(rng() * bank.length)];
    if (picked === lastWord) {
      picked = bank[(Math.floor(rng() * bank.length) + 1) % bank.length];
    }
    lastWord = picked;

    if (options.punctuation) {
      if (capitalizeNext) {
        picked = capitalize(picked);
        capitalizeNext = false;
      }

      const roll = rng();
      if (i === options.wordCount - 1) {
        picked = `${picked}.`;
      } else if (roll < 0.08) {
        picked = `${picked}.`;
        capitalizeNext = true;
      } else if (roll < 0.11) {
        picked = `${picked}?`;
        capitalizeNext = true;
      } else if (roll < 0.21) {
        picked = `${picked},`;
      } else if (roll < 0.24) {
        picked = `${picked};`;
      } else if (roll < 0.27 && picked.length >= 4) {
        picked = `"${picked}"`;
      } else if (roll < 0.29 && picked.length >= 4) {
        picked = `(${picked})`;
      }
    }

    words.push(picked);
  }

  return words.join(' ');
}
