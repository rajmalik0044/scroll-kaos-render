# Scene table for the REEL / SHORT (9:16, src/SetsR.tsx): 31 entries matching script_reel.BEATS.
def S(st, **v): return (st, v)

SC = [
    # 0-4: TEASER (fast <= 2.2 s cuts; 3 unique scenes per multi-shot beat)
    [
        S('rcabin', fr='bust', cm='creep', ang='dutch', focus='window', clock='12:40', scratch=1.0, scratchSound=True, pose='sit', expr='shock', mood='terror', scare='jumpscare', scareAt=0.6, view='rt0_a'),
        S('rparked', fr='waist', cm='crash', ang='low', stalker=True, scratch=True, clock='12:40', pose='sit', expr='shock', mood='terror', view='rt0_b', last=True),
        S('rcabin', fr='detail', cm='orbit', ang='eye', focus='clock', lights=False, clock='12:40', pose='sit', expr='shock', mood='terror', view='rt0_c', last=True),
    ],
    [
        S('rmirrorview', fr='detail', cm='push', ang='eye', mode='dart', tag=True, tagText='12:40 AM', mood='terror', view='rt1_a'),
        S('rparked', fr='wide', cm='arc', ang='high', stalker=True, bolt=True, clock='12:40', pose='look', expr='fear', mood='terror', view='rt1_b', last=True),
        S('rcabin', fr='waist', cm='pan', ang='profile', focus='window', lights=False, clock='12:40', scratch=0.95, pose='cower', expr='fear', mood='terror', view='rt1_c', last=True),
        S('rparked', fr='bust', cm='dolly', ang='low', stalker=True, bolt=True, clock='12:40', pose='sit', expr='shock', mood='terror', view='rt1_d', last=True),
    ],
    [
        S('rabandoned', fr='wide', cm='reveal', ang='low', tag=True, tagText='DOOR WIDE OPEN', mood='terror', view='rt2_a'),
        S('rabandoned', fr='waist', cm='dolly', ang='dutch', heroCar=False, mood='terror', view='rt2_b', last=True),
        S('rabandoned', fr='detail', cm='push', ang='eye', heroCar=False, mood='terror', view='rt2_c', last=True),
        S('rhighway', fr='bust', cm='orbit', ang='worm', driving=True, clock='12:42', expr='shock', mood='terror', view='rt2_d', last=True),
    ],
    [
        S('rchase', fr='waist', cm='crash', ang='low', shout=True, mood='terror', view='rt3_a'),
        S('rcabin', fr='close', cm='pull', ang='eye', focus='driver', clock='12:40', pose='look', expr='fear', mood='dread', view='rt3_b'),
        S('rparked', fr='bust', cm='creep', ang='worm', lights=False, stalker=True, clock='12:40', expr='shock', mood='terror', view='rt3_c', last=True),
    ],
    [
        S('rhighway', fr='wide', cm='pull', ang='high', driving=True, clock='10:45', mood='unease', tr='dip', view='rt4_cut'),
    ],

    # 5-9: Scene 1 - Reunion & Forest Road
    [
        S('rporch', fr='wide', cm='crane', ang='eye', pose='idle', expr='calm', mpose='idle', mexpr='smile', mood='calm', view='rs1_5a'),
        S('rporch', fr='waist', cm='orbit', ang='low', pose='idle', expr='calm', mpose='reach', mexpr='sad', lights=True, mood='calm', view='rs1_5b'),
    ],
    [
        S('rporch', fr='bust', cm='push', ang='eye', pose='point', expr='determined', mpose='idle', mexpr='sad', mood='calm', view='rs1_6a'),
        S('rporch', fr='waist', cm='pan', ang='profile', pose='walk', expr='calm', act='cardoor:approach', mood='calm', view='rs1_6b'),
    ],
    [
        S('rporch', fr='wide', cm='follow', ang='eye', pose='walk', expr='calm', act='cardoor:open', lights=True, tag=True, tagText='TWO-HOUR DRIVE', mood='unease', view='rs1_7a'),
        S('rporch', fr='detail', cm='push', ang='low', act='cardoor:close', lights=True, mood='unease', view='rs1_7b'),
    ],
    [
        S('rhighway', fr='wide', cm='creep', ang='low', driving=True, clock='10:45', tag=True, tagText='DARK FOREST', mood='dread', view='rs1_8a'),
        S('rhighway', fr='waist', cm='pan', ang='profile', driving=True, clock='10:50', expr='fear', mood='dread', view='rs1_8b'),
    ],
    [
        S('rqcard', fr='wide', cm='pull', ang='eye', mood='unease', view='rs1_9a'),
        S('rhighway', fr='wide', cm='orbit', ang='worm', driving=True, clock='10:55', mood='unease', view='rs1_9b'),
    ],

    # 10-14: Scene 2 - 11:22 PM Sleep Behind Bushes
    [
        S('rhighway', fr='wide', cm='truck', ang='high', driving=True, clock='11:18', expr='sleepy', mood='dread', view='rs2_10a'),
        S('rcabin', fr='bust', cm='push', ang='eye', focus='driver', driving=True, lights=True, clock='11:19', pose='sit', expr='sleepy', mood='dread', view='rs2_10b'),
    ],
    [
        S('rhighway', fr='wide', cm='dolly', ang='eye', driving=True, clock='11:20', tag=True, tagText='NO SAFE STOP', mood='dread', view='rs2_11a'),
        S('rhighway', fr='bust', cm='pull', ang='dutch', driving=False, clock='11:21', expr='fear', mood='dread', view='rs2_11b'),
    ],
    [
        S('rparked', fr='wide', cm='reveal', ang='high', lights=False, sleep=True, clock='11:22', tag=True, tagText='BEHIND BUSHES', mood='unease', view='rs2_12a'),
        S('rparked', fr='waist', cm='push', ang='low', lights=False, sleep=True, clock='11:22', expr='sleepy', mood='unease', view='rs2_12b'),
    ],
    [
        S('rcabin', fr='waist', cm='tilt', ang='eye', focus='driver', lights=False, clock='11:22', pose='sit', expr='sleepy', mood='calm', view='rs2_13a'),
        S('rcabin', fr='detail', cm='creep', ang='dutch', focus='clock', lights=False, clock='11:22', tag=True, tagText='11:22 PM', mood='unease', view='rs2_13b'),
    ],
    [
        S('rparked', fr='wide', cm='pull', ang='high', lights=False, sleep=True, clock='11:22', expr='calm', mood='dread', view='rs2_14a'),
        S('rcabin', fr='bust', cm='arc', ang='profile', focus='driver', lights=False, clock='11:22', pose='sleep', expr='sleepy', mood='calm', view='rs2_14b'),
    ],

    # 15-17: Scene 3 - 11:50 PM First Scratching
    [
        S('rcabin', fr='bust', cm='crash', ang='dutch', focus='window', lights=False, clock='11:50', scratch=0.9, scratchSound=True, pose='sit', expr='shock', mood='terror', scare='metal', scareAt=0.4, view='rs3_15a'),
        S('rparked', fr='waist', cm='creep', ang='low', lights=False, scratch=True, clock='11:50', expr='fear', mood='terror', view='rs3_15b'),
    ],
    [
        S('rcabin', fr='detail', cm='push', ang='dutch', focus='window', lights=False, clock='11:50', scratch=1.0, scratchSound=True, tag=True, tagText='SCRITCH... SCRATCH', mood='terror', view='rs3_16a'),
        S('rparked', fr='waist', cm='orbit', ang='worm', lights=False, scratch=True, stalker=True, clock='11:50', expr='fear', mood='terror', view='rs3_16b'),
    ],
    [
        S('rcabin', fr='detail', cm='push', ang='eye', focus='clock', lights=False, clock='11:50', tag=True, tagText='11:50 PM', mood='dread', view='rs3_17a'),
        S('rparked', fr='wide', cm='pull', ang='high', lights=False, sleep=True, clock='11:50', expr='sleepy', mood='unease', view='rs3_17b'),
    ],

    # 18-21: Scene 4 - 12:40 AM Second Scratching & Shadow
    [
        S('rcabin', fr='bust', cm='crash', ang='dutch', focus='driver', lights=False, clock='12:40', scratch=1.0, scratchSound=True, pose='sit', expr='shock', tag=True, tagText='12:40 AM', mood='terror', scare='riser', scareAt=0.2, view='rs4_18a'),
        S('rparked', fr='waist', cm='creep', ang='low', lights=False, scratch=True, stalker=True, clock='12:40', expr='shock', mood='terror', view='rs4_18b'),
    ],
    [
        S('rcabin', fr='close', cm='push', ang='low', focus='driver', lights=False, clock='12:40', mirror='dart', pose='look', expr='fear', mood='terror', view='rs4_19a'),
        S('rmirrorview', fr='waist', cm='creep', ang='eye', mode='dart', mood='terror', view='rs4_19b'),
    ],
    [
        S('rmirrorview', fr='detail', cm='crash', ang='eye', mode='dart', tag=True, tagText='SHADOW IN TREES', mood='terror', scare='twist', scareAt=0.35, view='rs4_20a'),
        S('rparked', fr='wide', cm='pan', ang='high', lights=False, stalker=True, bolt=True, clock='12:40', expr='shock', mood='terror', view='rs4_20b'),
    ],
    [
        S('rhighway', fr='wide', cm='follow', ang='low', driving=True, clock='12:41', expr='shock', mood='terror', view='rs4_21a'),
        S('rcabin', fr='waist', cm='push', ang='profile', focus='driver', driving=True, lights=True, clock='12:41', pose='sit', expr='determined', mood='terror', view='rs4_21b'),
        S('rcabin', fr='detail', cm='reveal', ang='low', focus='key', driving=True, lights=True, clock='12:41', pose='sit', expr='determined', mood='terror', view='rs4_21c'),
    ],

    # 22-26: Scene 5 - Around the Bend & Chase
    [
        S('rabandoned', fr='wide', cm='dolly', ang='eye', heroCar=True, tag=True, tagText='OPEN DOOR', mood='terror', view='rs5_22a'),
        S('rabandoned', fr='bust', cm='push', ang='dutch', heroCar=False, mood='terror', view='rs5_22b'),
    ],
    [
        S('rabandoned', fr='detail', cm='tilt', ang='low', heroCar=False, tag=True, tagText='EMPTY SEAT', mood='dread', view='rs5_23a'),
        S('rcabin', fr='bust', cm='pan', ang='eye', focus='driver', lights=True, brakes=True, clock='12:42', pose='look', expr='fear', mood='dread', view='rs5_23b'),
        S('rabandoned', fr='waist', cm='orbit', ang='profile', heroCar=True, mood='dread', view='rs5_23c'),
    ],
    [
        S('rmirrorview', fr='close', cm='push', ang='dutch', mode='chase', tag=True, tagText='HE IS RUNNING!', mood='terror', scare='jumpscare', scareAt=0.4, view='rs5_24a'),
        S('rchase', fr='wide', cm='crash', ang='low', shout=False, mood='terror', view='rs5_24b'),
    ],
    [
        S('rchase', fr='bust', cm='push', ang='worm', shout=True, tag=True, tagText='STOP THE CAR!', mood='terror', view='rs5_25a'),
        S('rchase', fr='waist', cm='pan', ang='dutch', shout=True, mood='terror', view='rs5_25b'),
    ],
    [
        S('rchase', fr='wide', cm='pull', ang='high', escape=True, shout=False, mood='terror', view='rs5_26a'),
        S('rhighway', fr='wide', cm='follow', ang='low', driving=True, clock='12:45', expr='shock', mood='terror', view='rs5_26b'),
    ],

    # 27-30: Ending
    [
        S('rabandoned', fr='wide', cm='orbit', ang='high', heroCar=False, mood='dread', view='rs6_27a'),
        S('rparked', fr='bust', cm='orbit', ang='dutch', lights=False, stalker=True, clock='12:40', pose='sit', expr='sad', mood='dread', view='rs6_27b'),
    ],
    [
        S('rparked', fr='wide', cm='crane', ang='high', lights=False, sleep=True, clock='11:22', expr='sleepy', mood='dread', view='rs6_28a'),
        S('rcabin', fr='bust', cm='tilt', ang='eye', focus='window', lights=False, clock='12:40', scratch=0.95, pose='look', expr='fear', mood='dread', view='rs6_28b'),
    ],
    [
        S('rparked', fr='bust', cm='creep', ang='low', lights=False, stalker=True, scratch=True, clock='12:40', pose='sit', expr='shock', mood='terror', view='rs6_29a'),
        S('rmirrorview', fr='bust', cm='dolly', ang='dutch', mode='dart', mood='terror', view='rs6_29b'),
    ],
    [
        S('rhighway', fr='wide', cm='pull', ang='eye', driving=False, clock='01:10', expr='fear', mood='dread', view='rs6_30a'),
        S('rhighway', fr='bust', cm='orbit', ang='low', driving=False, clock='01:10', expr='determined', mood='dread', view='rs6_30b'),
    ],
]
