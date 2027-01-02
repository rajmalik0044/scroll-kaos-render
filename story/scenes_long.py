# Scene table for the LONG video (16:9, src/SetsL.tsx): 55 entries matching script_long.BEATS.
def S(st, **v): return (st, v)

SC = [
    # 0-4: TEASER (fast <= 2.5 s cuts; frame 1 = creepiest picture)
    [
        S('cabin', fr='bust', cm='creep', ang='dutch', focus='window', clock='12:40', scratch=1.0, stalkerOutside=True, scratchSound=True, pose='sit', expr='shock', mood='terror', scare='jumpscare', scareAt=0.6, view='t0_a'),
        S('parked', fr='waist', cm='crash', ang='low', stalker=True, scratch=True, clock='12:40', pose='sit', expr='shock', mood='terror', view='t0_b', last=True),
        S('cabin', fr='detail', cm='orbit', ang='eye', focus='clock', lights=False, clock='12:40', pose='sit', expr='shock', mood='terror', view='t0_c', last=True),
    ],
    [
        S('mirrorview', fr='detail', cm='push', ang='eye', mode='dart', tag=True, tagText='12:40 AM', mood='terror', view='t1_a'),
        S('parked', fr='wide', cm='arc', ang='high', stalker=True, bolt=True, clock='12:40', pose='look', expr='fear', mood='terror', view='t1_b', last=True),
        S('cabin', fr='waist', cm='pan', ang='profile', focus='window', lights=False, clock='12:40', scratch=0.95, stalkerOutside=True, pose='cower', expr='fear', mood='terror', view='t1_c', last=True),
        S('parked', fr='bust', cm='dolly', ang='low', stalker=True, bolt=True, clock='12:40', pose='sit', expr='shock', mood='terror', view='t1_d', last=True),
    ],
    [
        S('abandoned', fr='wide', cm='reveal', ang='low', tag=True, tagText='DRIVER DOOR OPEN', mood='terror', view='t2_a'),
        S('abandoned', fr='waist', cm='dolly', ang='dutch', heroCar=False, mood='terror', view='t2_b'),
        S('abandoned', fr='detail', cm='push', ang='eye', heroCar=False, mood='terror', view='t2_c', last=True),
    ],
    [
        S('chase', fr='waist', cm='crash', ang='low', shout=True, mood='terror', view='t3_a'),
        S('cabin', fr='close', cm='pull', ang='eye', focus='driver', clock='12:40', pose='look', expr='fear', mood='dread', view='t3_b'),
        S('parked', fr='bust', cm='creep', ang='worm', lights=False, stalker=True, clock='12:40', expr='shock', mood='terror', view='t3_c', last=True),
    ],
    [
        S('highway', fr='wide', cm='pull', ang='high', driving=True, clock='10:45', mood='unease', tr='dip', view='t4_cut'),
    ],

    # 5-13: Scene 1 - The Lonely Forest Road
    [
        S('porch', fr='wide', cm='crane', ang='eye', pose='idle', expr='calm', mpose='idle', mexpr='smile', mood='calm', view='s1_5a'),
        S('porch', fr='waist', cm='orbit', ang='low', pose='idle', expr='smile', mpose='idle', mexpr='calm', lights=True, mood='calm', view='s1_5b'),
    ],
    [
        S('porch', fr='wide', cm='truck', ang='high', pose='walk', expr='calm', mpose='idle', mexpr='sad', door=0.65, mood='calm', view='s1_6a'),
        S('porch', fr='bust', cm='push', ang='eye', pose='idle', expr='calm', mpose='reach', mexpr='sad', mood='calm', view='s1_6b'),
    ],
    [
        S('porch', fr='waist', cm='arc', ang='eye', pose='idle', expr='calm', mpose='point', mexpr='sad', lights=True, mood='calm', view='s1_7a'),
        S('porch', fr='bust', cm='pull', ang='profile', pose='look', expr='calm', mpose='idle', mexpr='sad', mood='calm', view='s1_7b'),
    ],
    [
        S('porch', fr='bust', cm='push', ang='low', pose='point', expr='determined', mpose='idle', mexpr='sad', mood='calm', view='s1_8a'),
        S('porch', fr='waist', cm='pan', ang='eye', pose='walk', expr='calm', mpose='idle', mexpr='calm', act='cardoor:approach', mood='calm', view='s1_8b'),
    ],
    [
        S('porch', fr='wide', cm='follow', ang='eye', pose='walk', expr='calm', act='cardoor:open', lights=True, tag=True, tagText='TWO-HOUR DRIVE', mood='unease', view='s1_9a'),
        S('porch', fr='detail', cm='push', ang='low', pose='sit', expr='calm', act='cardoor:close', lights=True, mood='unease', view='s1_9b'),
    ],
    [
        S('highway', fr='wide', cm='truck', ang='high', driving=True, clock='10:20', mood='unease', view='s1_10a'),
        S('highway', fr='waist', cm='push', ang='low', driving=True, clock='10:25', mood='unease', view='s1_10b'),
    ],
    [
        S('qcard', fr='wide', cm='pull', ang='eye', mood='unease', view='s1_11a'),
        S('highway', fr='wide', cm='orbit', ang='worm', driving=True, clock='10:35', mood='unease', view='s1_11b'),
        S('cabin', fr='detail', cm='reveal', ang='eye', focus='key', driving=True, lights=True, clock='10:36', pose='sit', expr='calm', mood='unease', view='s1_11c'),
    ],
    [
        S('highway', fr='wide', cm='creep', ang='low', driving=True, clock='10:42', tag=True, tagText='DENSE WOODS', mood='dread', view='s1_12a'),
        S('highway', fr='bust', cm='pan', ang='profile', driving=True, clock='10:45', expr='fear', mood='dread', view='s1_12b'),
    ],
    [
        S('highway', fr='wide', cm='spiral', ang='high', driving=True, bend=True, clock='10:50', mood='dread', view='s1_13a'),
        S('cabin', fr='bust', cm='dolly', ang='dutch', focus='driver', driving=True, clock='10:52', lights=True, pose='look', expr='fear', mood='dread', view='s1_13b'),
    ],

    # 14-21: Scene 2 - Sudden Sleep at 11:22 PM
    [
        S('cabin', fr='bust', cm='creep', ang='eye', focus='driver', driving=True, clock='11:15', lights=True, pose='sit', expr='sleepy', mood='unease', view='s2_14a'),
        S('highway', fr='wide', cm='dolly', ang='low', driving=True, clock='11:16', expr='sleepy', mood='unease', view='s2_14b'),
    ],
    [
        S('cabin', fr='close', cm='push', ang='eye', focus='driver', driving=True, clock='11:18', lights=True, pose='sit', expr='sleepy', mood='dread', view='s2_15a'),
        S('highway', fr='waist', cm='tilt', ang='worm', driving=True, clock='11:18', expr='sleepy', mood='dread', view='s2_15b'),
    ],
    [
        S('highway', fr='wide', cm='pan', ang='high', driving=True, bend=True, clock='11:19', expr='sleepy', mood='unease', view='s2_16a'),
        S('cabin', fr='waist', cm='orbit', ang='profile', focus='key', driving=True, clock='11:20', lights=True, pose='sit', expr='sleepy', mood='unease', view='s2_16b'),
    ],
    [
        S('highway', fr='wide', cm='truck', ang='eye', driving=True, clock='11:20', tag=True, tagText='NO SAFE STOP', mood='dread', view='s2_17a'),
        S('highway', fr='bust', cm='pull', ang='dutch', driving=False, clock='11:21', expr='fear', mood='dread', view='s2_17b'),
    ],
    [
        S('parked', fr='wide', cm='reveal', ang='high', lights=True, brakes=True, clock='11:21', sleep=False, expr='sleepy', tag=True, tagText='BEHIND BUSHES', mood='unease', view='s2_18a'),
        S('parked', fr='waist', cm='push', ang='low', lights=False, clock='11:21', sleep=False, expr='sleepy', mood='unease', view='s2_18b'),
    ],
    [
        S('cabin', fr='waist', cm='tilt', ang='eye', focus='driver', lights=False, clock='11:22', pose='sit', expr='sleepy', mood='calm', view='s2_19a'),
        S('cabin', fr='detail', cm='tilt', ang='low', focus='clock', lights=False, clock='11:22', pose='sit', expr='sleepy', mood='calm', view='s2_19b'),
    ],
    [
        S('cabin', fr='detail', cm='creep', ang='dutch', focus='clock', lights=False, clock='11:22', tag=True, tagText='11:22 PM', mood='unease', view='s2_20a'),
    ],
    [
        S('parked', fr='wide', cm='pull', ang='high', lights=False, sleep=True, clock='11:22', expr='sleepy', mood='dread', view='s2_21a'),
        S('cabin', fr='bust', cm='arc', ang='profile', focus='driver', lights=False, clock='11:22', pose='sleep', expr='sleepy', mood='dread', view='s2_21b'),
    ],

    # 22-28: Scene 3 - First Scratching at 11:50 PM
    [
        S('cabin', fr='bust', cm='crash', ang='dutch', focus='window', lights=False, clock='11:50', scratch=0.9, scratchSound=True, pose='sit', expr='shock', mood='terror', scare='stab', scareAt=0.4, view='s3_22a'),
        S('parked', fr='waist', cm='creep', ang='low', lights=False, scratch=True, clock='11:50', sleep=False, expr='fear', mood='terror', view='s3_22b'),
    ],
    [
        S('cabin', fr='detail', cm='push', ang='eye', focus='window', lights=False, clock='11:50', scratch=1.0, scratchSound=True, tag=True, tagText='SCRITCH... SCRATCH', mood='terror', view='s3_23a'),
    ],
    [
        S('parked', fr='wide', cm='orbit', ang='worm', lights=False, scratch=True, stalker=True, clock='11:50', expr='fear', mood='terror', view='s3_24a'),
        S('cabin', fr='waist', cm='pan', ang='profile', focus='window', lights=False, clock='11:50', scratch=0.95, pose='look', expr='fear', mood='dread', view='s3_24b'),
    ],
    [
        S('cabin', fr='bust', cm='tilt', ang='eye', focus='driver', lights=False, clock='11:50', scratch=0.6, pose='sit', expr='fear', mood='dread', view='s3_25a'),
        S('cabin', fr='detail', cm='push', ang='low', focus='clock', lights=False, clock='11:50', pose='sit', expr='fear', mood='dread', view='s3_25b'),
    ],
    [
        S('cabin', fr='detail', cm='creep', ang='dutch', focus='clock', lights=False, clock='11:50', pose='sit', expr='fear', tag=True, tagText='11:50 PM', mood='dread', view='s3_26a'),
    ],
    [
        S('parked', fr='wide', cm='pull', ang='high', lights=False, scratch=False, clock='11:50', expr='fear', mood='unease', view='s3_27a'),
        S('cabin', fr='close', cm='push', ang='eye', focus='driver', lights=False, clock='11:50', scratch=0.2, pose='sleep', expr='calm', mood='unease', view='s3_27b'),
    ],
    [
        S('parked', fr='waist', cm='drop', ang='low', lights=False, sleep=True, clock='11:50', expr='sleepy', mood='unease', view='s3_28a'),
        S('cabin', fr='bust', cm='pull', ang='profile', focus='driver', lights=False, clock='11:50', pose='sleep', expr='sleepy', mood='calm', view='s3_28b'),
    ],

    # 29-37: Scene 4 - Twelve Forty AM
    [
        S('cabin', fr='bust', cm='crash', ang='dutch', focus='driver', lights=False, clock='12:40', scratch=1.0, scratchSound=True, pose='sit', expr='shock', mood='terror', scare='riser', scareAt=0.2, view='s4_29a'),
        S('parked', fr='waist', cm='arc', ang='worm', lights=False, scratch=True, clock='12:40', expr='shock', mood='terror', view='s4_29b'),
    ],
    [
        S('cabin', fr='waist', cm='dolly', ang='eye', focus='clock', lights=False, clock='12:40', pose='cower', expr='shock', tag=True, tagText='12:40 AM', mood='terror', view='s4_30a'),
        S('cabin', fr='detail', cm='pull', ang='low', focus='clock', lights=False, clock='12:40', pose='sit', expr='fear', mood='terror', view='s4_30b'),
    ],
    [
        S('cabin', fr='detail', cm='tilt', ang='dutch', focus='window', lights=False, clock='12:40', scratch=1.0, scratchSound=True, stalkerOutside=True, mood='terror', view='s4_31a'),
        S('parked', fr='wide', cm='creep', ang='high', lights=False, scratch=True, stalker=True, clock='12:40', expr='fear', mood='terror', view='s4_31b'),
    ],
    [
        S('parked', fr='waist', cm='orbit', ang='low', lights=False, scratch=True, stalker=True, clock='12:40', expr='shock', mood='terror', view='s4_32a'),
        S('cabin', fr='bust', cm='creep', ang='profile', focus='window', lights=False, clock='12:40', scratch=1.0, stalkerOutside=True, pose='cower', expr='fear', mood='terror', view='s4_32b'),
    ],
    [
        S('cabin', fr='close', cm='push', ang='low', focus='driver', lights=False, clock='12:40', mirror='dart', pose='look', expr='fear', mood='terror', view='s4_33a'),
        S('mirrorview', fr='waist', cm='creep', ang='eye', mode='dart', mood='terror', view='s4_33b'),
    ],
    [
        S('mirrorview', fr='detail', cm='crash', ang='dutch', mode='dart', tag=True, tagText='SHADOW BOLTS!', mood='terror', scare='twist', scareAt=0.3, view='s4_34a'),
        S('parked', fr='wide', cm='pan', ang='high', lights=False, stalker=True, bolt=True, clock='12:40', expr='shock', mood='terror', view='s4_34b'),
    ],
    [
        S('parked', fr='bust', cm='creep', ang='low', lights=False, stalker=True, clock='12:40', pose='sit', expr='fear', mood='dread', view='s4_35a'),
        S('cabin', fr='waist', cm='pull', ang='eye', focus='driver', lights=False, clock='12:40', mirror='dart', pose='cower', expr='shock', mood='dread', view='s4_35b'),
        S('parked', fr='wide', cm='orbit', ang='high', lights=False, stalker=True, bolt=False, clock='12:40', expr='shock', mood='terror', view='s4_35c'),
    ],
    [
        S('cabin', fr='detail', cm='push', ang='low', focus='key', lights=True, driving=True, clock='12:41', act='escape:key', mood='terror', view='s4_36a'),
        S('parked', fr='wide', cm='truck', ang='eye', lights=True, brakes=False, clock='12:41', act='escape:shift', expr='determined', mood='terror', view='s4_36b'),
    ],
    [
        S('highway', fr='waist', cm='follow', ang='low', driving=True, clock='12:41', act='escape:drive', expr='shock', mood='terror', view='s4_37a'),
    ],

    # 38-47: Scene 5 - Around the Bend
    [
        S('highway', fr='waist', cm='orbit', ang='high', driving=True, bend=True, clock='12:42', expr='determined', mood='dread', view='s5_38a'),
        S('cabin', fr='bust', cm='push', ang='profile', focus='driver', driving=True, lights=True, clock='12:42', pose='sit', expr='fear', mood='dread', view='s5_38b'),
    ],
    [
        S('highway', fr='bust', cm='dolly', ang='low', driving=True, bend=True, clock='12:42', expr='fear', tag=True, tagText='100 YARDS AHEAD', mood='dread', view='s5_39a'),
        S('abandoned', fr='wide', cm='reveal', ang='high', heroCar=False, mood='dread', view='s5_39b'),
    ],
    [
        S('abandoned', fr='wide', cm='dolly', ang='eye', heroCar=True, tag=True, tagText='SECOND CAR', mood='terror', view='s5_40a'),
        S('abandoned', fr='waist', cm='arc', ang='low', heroCar=True, mood='terror', view='s5_40b'),
    ],
    [
        S('abandoned', fr='bust', cm='push', ang='dutch', heroCar=False, tag=True, tagText='DOOR WIDE OPEN', mood='terror', view='s5_41a'),
        S('abandoned', fr='detail', cm='tilt', ang='eye', heroCar=True, mood='terror', view='s5_41b'),
    ],
    [
        S('abandoned', fr='waist', cm='creep', ang='profile', heroCar=True, mood='dread', view='s5_42a'),
        S('cabin', fr='bust', cm='pan', ang='eye', focus='driver', lights=True, brakes=True, clock='12:42', pose='look', expr='fear', mood='dread', view='s5_42b'),
    ],
    [
        S('abandoned', fr='detail', cm='push', ang='low', heroCar=False, tag=True, tagText='NOBODY INSIDE', mood='dread', view='s5_43a'),
        S('abandoned', fr='wide', cm='pull', ang='high', heroCar=True, mood='dread', view='s5_43b'),
    ],
    [
        S('mirrorview', fr='close', cm='push', ang='eye', mode='chase', tag=True, tagText='LOOK BEHIND!', mood='terror', scare='jumpscare', scareAt=0.35, view='s5_44a'),
        S('cabin', fr='close', cm='pull', ang='dutch', focus='driver', lights=True, brakes=True, clock='12:43', mirror='chase', pose='look', expr='shock', mood='terror', view='s5_44b'),
    ],
    [
        S('chase', fr='wide', cm='crash', ang='low', shout=False, mood='terror', view='s5_45a'),
        S('chase', fr='waist', cm='arc', ang='worm', shout=True, mood='terror', view='s5_45b'),
    ],
    [
        S('chase', fr='bust', cm='push', ang='low', shout=True, tag=True, tagText='HEY! STOP!', mood='terror', view='s5_46a'),
        S('chase', fr='waist', cm='pan', ang='dutch', shout=True, mood='terror', view='s5_46b'),
    ],
    [
        S('chase', fr='wide', cm='pull', ang='high', escape=True, shout=False, mood='terror', view='s5_47a'),
        S('highway', fr='wide', cm='follow', ang='low', driving=True, clock='12:44', expr='shock', mood='terror', view='s5_47b'),
    ],

    # 48-54: Ending - Dark Suspense & Closing Question
    [
        S('highway', fr='wide', cm='pull', ang='high', driving=True, bend=False, clock='12:55', expr='fear', mood='dread', view='s6_48a'),
        S('cabin', fr='bust', cm='orbit', ang='profile', focus='driver', driving=True, lights=True, clock='12:55', pose='sit', expr='sad', mood='dread', view='s6_48b'),
    ],
    [
        S('parked', fr='bust', cm='arc', ang='low', lights=False, stalker=True, clock='12:40', pose='sit', expr='sad', mood='dread', view='s6_49a'),
        S('mirrorview', fr='waist', cm='pull', ang='eye', mode='chase', mood='dread', view='s6_49b'),
    ],
    [
        S('abandoned', fr='wide', cm='orbit', ang='high', heroCar=False, mood='dread', view='s6_50a'),
        S('parked', fr='bust', cm='orbit', ang='dutch', lights=False, scratch=True, clock='12:40', expr='sad', mood='dread', view='s6_50b'),
    ],
    [
        S('highway', fr='waist', cm='push', ang='eye', driving=False, clock='01:10', expr='fear', mood='unease', view='s6_51a'),
        S('cabin', fr='bust', cm='orbit', ang='low', focus='driver', lights=True, clock='01:10', pose='sit', expr='determined', mood='unease', view='s6_51b'),
    ],
    [
        S('parked', fr='wide', cm='crane', ang='high', lights=False, sleep=True, clock='11:22', expr='sleepy', mood='dread', view='s6_52a'),
        S('cabin', fr='bust', cm='tilt', ang='eye', focus='window', lights=False, clock='12:40', scratch=0.95, pose='look', expr='fear', mood='dread', view='s6_52b'),
    ],
    [
        S('parked', fr='waist', cm='dolly', ang='low', lights=False, stalker=True, scratch=True, clock='12:40', pose='cower', expr='shock', mood='terror', view='s6_53a'),
        S('mirrorview', fr='close', cm='push', ang='dutch', mode='dart', mood='terror', view='s6_53b'),
    ],
    [
        S('end', fr='wide', cm='pull', ang='eye', mood='dread', view='s6_54_end'),
    ],
]
