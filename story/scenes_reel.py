# Scene table for the REEL (9:16, src/SetsR.tsx): 33 entries matching script_reel.BEATS.
# Two Reel parts under 3:00 each; every beat has >= n scenes, >= 2 of 4 buckets differ, 4-step act= chains, <= 4 shock cues >= 90s apart.
def S(st, **v): return (st, v)

SC = [
    # 0-4: TEASER (~17 s, fast <= 2.2 s cuts)
    [
        S('rupstairsroom', fr='wide', cm='creep', boy=False, shadow=True, open=0.45, view='rt0_up', mood='terror', scare='floorboard', scareAt=0.3),
        S('rupstairsroom', fr='waist', cm='arc', boy=False, shadow=True, open=0.58, view='rt0_mid', mood='terror', last=True),
        S('rupstairsroom', fr='bust', cm='push', boy=False, shadow=True, open=0.7, ang='low', view='rt0_shadow', mood='terror', last=True),
    ],
    [
        S('rboybed', fr='waist', cm='arc', pose='cower', expr='fear', lamp=0.15, thump=True, view='rt1_bed', mood='dread'),
        S('rupstairsroom', fr='detail', cm='tilt', boy=False, open=0.2, thump=True, view='rt1_floor', mood='dread', last=True),
        S('rboybed', fr='close', cm='push', pose='cower', expr='shock', lamp=0.12, view='rt1_eyes', mood='dread', last=True),
    ],
    [
        S('rstaircase', fr='wide', cm='drop', pulse=1, stepText='THUMP', ang='high', view='rt2_stairs', mood='terror'),
        S('rstaircase', fr='waist', cm='crash', lower=True, boy=True, pulse=1, ang='low', view='rt2_bot', mood='terror', last=True),
    ],
    [
        S('rupstairsroom', fr='wide', cm='pull', boy=False, open=0.1, view='rt3_empty', mood='dread'),
        S('rhouseext', fr='bust', cm='push', hero=False, ang='low', view='rt3_win', mood='dread', last=True),
    ],
    [
        S('rhouseext', fr='wide', cm='orbit', hero=True, pose='idle', expr='fear', view='rt4_cut', mood='unease', tr='cut'),
    ],

    # 5-17: Part 1 - Farmhouse, Gorilla Legend, Footsteps, Coming Downstairs
    [
        S('rhouseext', fr='wide', cm='crane', hero=True, pose='walk', expr='calm', view='rp1_ext', mood='calm'),
        S('rhouseext', fr='waist', cm='push', hero=True, pose='look', expr='fear', tag=True, view='rp1_midnight', mood='unease'),
    ],
    [
        S('rupstairsroom', fr='wide', cm='orbit', boy=True, pose='look', expr='fear', open=0.05, act='closet:approach', tag=True, view='rp1_upstairs', mood='dread'),
        S('rupstairsroom', fr='waist', cm='push', boy=False, open=0.22, rightOpen=0.18, act='closet:grip', view='rp1_closets', mood='dread'),
        S('rupstairsroom', fr='detail', cm='tilt', boy=False, open=0.35, act='closet:open', view='rp1_window', mood='dread'),
    ],
    [
        S('rgorillaroom', fr='wide', cm='reveal', boy=False, view='rp1_g1', mood='calm'),
        S('rgorillaroom', fr='waist', cm='spiral', boy=False, ang='dutch', view='rp1_g2', mood='calm'),
        S('rgorillaroom', fr='bust', cm='pull', boy=False, view='rp1_g3', mood='unease'),
    ],
    [
        S('rgorillaroom', fr='waist', cm='push', boy=True, pose='cheer', expr='smile', tag=True, view='rp1_jungle', mood='calm'),
        S('rgorillaroom', fr='close', cm='orbit', boy=True, pose='idle', expr='smile', view='rp1_laugh', mood='calm'),
    ],
    [
        S('rboybed', fr='wide', cm='crane', pose='sleep', expr='fear', lamp=0.2, act='closet:peek', view='rp1_heavy', mood='dread'),
        S('rupstairsroom', fr='waist', cm='drop', boy=False, open=0.12, view='rp1_ceiling', mood='dread', scare='door_slam', scareAt=0.5),
    ],
    [
        S('rboybed', fr='close', cm='crash', pose='cower', expr='shock', lamp=0.12, thump=True, tag=True, view='rp1_thump1', mood='terror', scare='thud', scareAt=0.4),
        S('rboybed', fr='bust', cm='creep', pose='cower', expr='fear', lamp=0.12, view='rp1_awake', mood='terror'),
    ],
    [
        S('rupstairsroom', fr='wide', cm='truck', boy=False, shadow=True, open=0.18, thump=True, view='rp1_drag1', mood='terror'),
        S('rupstairsroom', fr='detail', cm='pan', boy=False, open=0.14, thump=True, view='rp1_drag2', mood='dread'),
    ],
    [
        S('rhalltalk', fr='wide', cm='orbit', pose='point', expr='fear', gpose='idle', gexpr='smile', view='rp1_gp1', mood='unease'),
        S('rhalltalk', fr='waist', cm='push', pose='idle', expr='sad', gpose='point', gexpr='calm', view='rp1_gp2', mood='calm'),
    ],
    [
        S('rboybed', fr='wide', cm='pull', inBed=True, pose='sleep', expr='fear', lamp=0.15, act='bed:approach', view='rp1_backbed', mood='dread'),
        S('rboybed', fr='bust', cm='push', pose='cower', expr='fear', lamp=0.1, act='bed:sit', view='rp1_ears', mood='dread'),
    ],
    [
        S('rstaircase', fr='wide', cm='creep', pulse=1, stepText='HEADING OUT', ang='dutch', view='rp1_headout', mood='terror', scare='floorboard', scareAt=0.3),
        S('rboybed', fr='waist', cm='crash', pose='sit', expr='shock', door=0.3, lamp=0.12, act='door:approach', view='rp1_situp', mood='terror'),
    ],
    [
        S('rstaircase', fr='wide', cm='drop', pulse=1, tag=True, tagText='1... 2... 3... 4... 5', view='rp1_five', mood='terror', scare='footstep', scareAt=0.2),
        S('rstaircase', fr='detail', cm='hold', pulse=0, tag=True, tagText='SILENCE...', view='rp1_silence', mood='terror', scare='silence', scareAt=0.8),
    ],
    [
        S('rstaircase', fr='waist', cm='crash', lower=True, pulse=1, tag=True, tagText='6... 7... 8... 9... 10', view='rp1_ten', mood='terror', scare='hit', scareAt=0.5),
        S('rstaircase', fr='detail', cm='push', lower=True, pulse=1, stepText='6  7  8  9  10', view='rp1_lower', mood='terror'),
    ],
    [
        S('rstaircase', fr='wide', cm='pull', lower=True, boy=True, pulse=1, door=0.25, view='rp1_cliff', mood='terror'),
        S('rguncabinet', fr='waist', cm='creep', scratch=0, lamp=0.1, door=0.2, pose='cower', expr='shock', view='rp1_doorstop', mood='terror'),
    ],

    # 18-32: Part 2 - Recap, Gun Cabinet Scratching, Bedsheet Fort, Morning Twist, Final Shadow
    [
        S('rstaircase', fr='wide', cm='reveal', lower=True, boy=True, pulse=1, ang='low', view='rp2_recap', mood='dread', scare='floorboard', scareAt=0.3),
        S('rboybed', fr='waist', cm='push', pose='cower', expr='shock', lamp=0.1, view='rp2_recap2', mood='dread'),
    ],
    [
        S('rboybed', fr='close', cm='creep', pose='cower', expr='fear', lamp=0.08, act='bed:crawl', view='rp2_blanket', mood='terror', scare='metal', scareAt=0.4),
        S('rguncabinet', fr='detail', cm='crash', detailOnly=True, scratch=0.35, lamp=0.14, view='rp2_slice', mood='terror'),
    ],
    [
        S('rguncabinet', fr='wide', cm='reveal', scratch=0.65, lamp=0.2, tag=True, pose='cower', expr='shock', view='rp2_cabinet', mood='terror'),
        S('rguncabinet', fr='waist', cm='push', detailOnly=True, scratch=0.75, lamp=0.22, ang='low', view='rp2_corner', mood='terror'),
    ],
    [
        S('rguncabinet', fr='detail', cm='tilt', detailOnly=True, scratch=1.0, lamp=0.25, view='rp2_claws', mood='terror', scare='riser_fast', scareAt=0.2),
        S('rguncabinet', fr='bust', cm='orbit', scratch=1.0, lamp=0.2, pose='cower', expr='fear', view='rp2_glass', mood='terror'),
    ],
    [
        S('rguncabinet', fr='close', cm='crash', scratch=1.0, lamp=0.3, pose='scream', expr='scream', ang='low', act='door:grip', view='rp2_scream', mood='terror', scare='jumpscare', scareAt=0.5),
        S('rboybed', fr='wide', cm='pull', pose='scream', expr='scream', door=0.45, lamp=0.3, view='rp2_yell', mood='terror'),
    ],
    [
        S('rguncabinet', fr='wide', cm='reveal', grandpa=True, scratch=0.5, lamp=0.65, door=0.9, act='door:open', pose='cower', expr='fear', view='rp2_gprush', mood='calm'),
        S('rguncabinet', fr='waist', cm='truck', grandpa=True, scratch=0.2, lamp=0.7, act='door:through', pose='idle', expr='fear', view='rp2_locked', mood='calm'),
    ],
    [
        S('runderbed', fr='wide', cm='crane', pose='crouch', expr='determined', act='bed:hide', tag=True, view='rp2_fort1', mood='calm'),
        S('runderbed', fr='waist', cm='orbit', pose='cower', expr='smile', view='rp2_fort2', mood='calm'),
    ],
    [
        S('runderbed', fr='bust', cm='push', pose='sit', expr='determined', view='rp2_phones', mood='calm'),
        S('runderbed', fr='close', cm='pull', pose='idle', expr='smile', view='rp2_burrito', mood='calm'),
    ],
    [
        S('rmorningtwist', fr='wide', cm='reveal', pose='sit', expr='smile', view='rp2_morning', mood='calm'),
        S('rmorningtwist', fr='waist', cm='truck', pose='sit', expr='calm', view='rp2_gplaugh', mood='calm'),
    ],
    [
        S('rmorningtwist', fr='bust', cm='push', pose='sit', expr='shock', view='rp2_gmsay', mood='unease', scare='clue', scareAt=0.5),
        S('rmorningtwist', fr='wide', cm='orbit', pose='sit', expr='shock', tag=True, view='rp2_cousin', mood='dread'),
    ],
    [
        S('rmorningtwist', fr='close', cm='crash', pose='sit', expr='shock', ang='dutch', view='rp2_cold', mood='terror', scare='reveal', scareAt=0.2),
        S('rmorningtwist', fr='waist', cm='pull', pose='idle', expr='fear', view='rp2_cold2', mood='dread'),
    ],
    [
        S('rreveal', fr='wide', beat='dark', view='rp2_closetopen', mood='terror', scare='door', scareAt=0.3),
        S('rreveal', fr='bust', beat='loom', view='rp2_shadow', mood='terror'),
    ],
    [
        S('rhouseext', fr='wide', cm='pull', hero=True, pose='idle', expr='fear', view='rp2_credit', mood='dread'),
        S('rupstairsroom', fr='waist', cm='orbit', boy=False, shadow=True, open=0.35, view='rp2_credit2', mood='dread'),
    ],
    [
        S('rreveal', fr='close', beat='sockets', view='rp2_whowalk', mood='terror'),
    ],
    [
        S('rqcard'),
    ],
]
