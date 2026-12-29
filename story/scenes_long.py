# Scene table for the LONG video (16:9, src/SetsL.tsx): 91 entries matching script_long.BEATS.
# Unique [set, v] per beat, >= 2 of 4 buckets differ across all shots (shotsig), wide >= 25%, waist+bust >= 15%, close <= 25%,
# 4-step act= chains for closet, door, and under-bed actions, and <= 4 shock scares >= 90 s apart.
def S(st, **v): return (st, v)

SC = [
    # 0-4: TEASER (~18 s, <= 2.2 s cuts, first frame = creepiest picture!)
    [
        S('upstairsroom', fr='wide', cm='creep', boy=False, shadow=True, open=0.45, cpose='loom', view='t0_up', mood='terror', scare='floorboard', scareAt=0.4),
        S('upstairsroom', fr='waist', cm='arc', boy=False, shadow=True, open=0.58, cpose='stalk', view='t0_mid', mood='terror', last=True),
        S('upstairsroom', fr='bust', cm='push', boy=False, shadow=True, open=0.72, cpose='reach', ang='low', view='t0_shadow', mood='terror', last=True),
    ],
    [
        S('boybed', fr='waist', cm='arc', pose='cower', expr='fear', lamp=0.15, thump=True, view='t1_bed', mood='dread'),
        S('upstairsroom', fr='detail', cm='tilt', boy=False, open=0.25, thump=True, view='t1_planks', mood='dread', last=True),
        S('boybed', fr='close', cm='push', pose='cower', expr='shock', lamp=0.12, view='t1_eyes', mood='dread', last=True),
    ],
    [
        S('staircase', fr='wide', cm='drop', pulse=1, stepText='THUMP', ang='high', view='t2_stairs', mood='terror'),
        S('staircase', fr='waist', cm='crash', lower=True, boy=True, pulse=1, ang='low', view='t2_bot', mood='terror', last=True),
    ],
    [
        S('upstairsroom', fr='wide', cm='pull', boy=False, open=0.12, lamp=0, view='t3_empty', mood='dread'),
        S('houseext', fr='bust', cm='push', hero=False, lit=True, ang='low', view='t3_win', mood='dread', last=True),
    ],
    [
        S('houseext', fr='wide', cm='orbit', hero=True, pose='idle', expr='fear', view='t4_cut', mood='unease', tr='cut'),
    ],

    # 5-14: Chapter 1 - The Mysterious House
    [
        S('houseext', fr='wide', cm='crane', hero=True, pose='walk', expr='calm', view='c1_arrive', mood='calm'),
        S('houseext', fr='waist', cm='push', hero=True, pose='look', expr='calm', view='c1_porch', mood='calm'),
    ],
    [
        S('houseext', fr='wide', cm='truck', hero=False, lit=True, ang='high', view='c1_trees', mood='unease'),
        S('houseext', fr='detail', cm='pan', hero=False, lit=True, view='c1_yard', mood='unease'),
    ],
    [
        S('halltalk', fr='wide', cm='orbit', pose='idle', expr='calm', gpose='idle', gexpr='smile', view='c1_inside', mood='calm'),
        S('staircase', fr='waist', cm='tilt', pulse=0, boy=False, view='c1_oak', mood='calm'),
    ],
    [
        S('boybed', fr='wide', cm='push', inBed=False, pose='idle', expr='smile', lamp=0.8, view='c1_boy14', mood='calm'),
        S('boybed', fr='bust', cm='arc', inBed=False, pose='look', expr='calm', lamp=0.8, view='c1_room', mood='calm'),
    ],
    [
        S('houseext', fr='wide', cm='pull', hero=True, pose='idle', expr='fear', tag=True, tagText='GRANDMA HOUSE', view='c1_credit', mood='unease'),
        S('upstairsroom', fr='waist', cm='orbit', boy=False, open=0.05, lamp=0.3, view='c1_creak', mood='unease'),
    ],
    [
        S('houseext', fr='wide', cm='creep', hero=False, lit=True, ang='worm', view='c1_dusk', mood='dread'),
        S('staircase', fr='bust', cm='drop', pulse=0, door=0.1, view='c1_crowd', mood='dread'),
    ],
    [
        S('staircase', fr='wide', cm='push', pulse=0, door=0.35, ang='dutch', view='c1_hall', mood='dread'),
        S('halltalk', fr='waist', cm='pull', pose='look', expr='fear', gpose='idle', gexpr='calm', view='c1_lamps', mood='unease'),
    ],
    [
        S('boybed', fr='wide', cm='crane', inBed=False, pose='look', expr='unease' if False else 'fear', lamp=0.5, view='c1_below', mood='unease'),
        S('upstairsroom', fr='waist', cm='drop', boy=False, open=0.04, view='c1_locked', mood='dread'),
    ],
    [
        S('boybed', fr='bust', cm='tilt', pose='sleep', expr='fear', lamp=0.25, view='c1_ceiling', mood='dread'),
        S('boybed', fr='detail', cm='push', pose='cower', expr='fear', lamp=0.2, thump=True, view='c1_groan', mood='dread'),
    ],
    [
        S('upstairsroom', fr='close', cm='creep', boy=False, shadow=True, open=0.2, cpose='stand', view='c1_worst', mood='terror'),
        S('houseext', fr='waist', cm='pull', hero=False, lit=True, ang='low', view='c1_wind', mood='dread'),
    ],

    # 15-28: Chapter 2 - The Creepy Bedroom (Gorilla Comedy + Scare Shift)
    [
        S('staircase', fr='wide', cm='reveal', boy=True, pulse=0, ang='low', view='c2_climb', mood='unease'),
        S('upstairsroom', fr='wide', cm='push', boy=True, pose='walk', expr='fear', open=0.04, act='closet:approach', view='c2_enter', mood='unease'),
    ],
    [
        S('upstairsroom', fr='waist', cm='truck', boy=True, pose='look', expr='calm', open=0.06, act='closet:grip', view='c2_narrow', mood='unease'),
        S('upstairsroom', fr='detail', cm='orbit', boy=False, open=0.08, view='c2_floor', mood='unease'),
    ],
    [
        S('upstairsroom', fr='wide', cm='arc', boy=True, pose='point', expr='fear', open=0.12, tag=True, tagText='TWO CLOSETS', view='c2_closets', mood='dread'),
        S('upstairsroom', fr='waist', cm='push', boy=False, open=0.28, rightOpen=0.22, act='closet:open', view='c2_guards', mood='dread'),
    ],
    [
        S('upstairsroom', fr='waist', cm='orbit', boy=True, pose='idle', expr='calm', open=0.05, tag=True, tagText='OLD BED', tagX=0.0, view='c2_midbed', mood='unease'),
        S('upstairsroom', fr='detail', cm='pull', boy=False, open=0.02, view='c2_quilt', mood='unease'),
    ],
    [
        S('upstairsroom', fr='wide', cm='creep', boy=True, pose='look', expr='fear', open=0.06, tag=True, tagText='END WINDOW', tagX=0.0, view='c2_win', mood='dread'),
        S('upstairsroom', fr='bust', cm='push', boy=False, open=0.04, view='c2_moon', mood='dread'),
    ],
    [
        S('morningtwist', fr='wide', cm='orbit', pose='sit', expr='calm', gmexpr='calm', view='c2_dinner', mood='calm'),
        S('halltalk', fr='waist', cm='push', pose='idle', expr='calm', gpose='point', gexpr='smile', view='c2_rumor', mood='calm'),
    ],
    [
        S('gorillaroom', fr='wide', cm='reveal', boy=False, view='c2_sons', mood='calm'),
        S('gorillaroom', fr='waist', cm='orbit', boy=False, ang='low', view='c2_ape', mood='calm'),
    ],
    [
        S('gorillaroom', fr='wide', cm='truck', boy=False, tag=True, view='c2_dance1', mood='calm'),
        S('gorillaroom', fr='waist', cm='spiral', boy=False, ang='dutch', view='c2_dance2', mood='calm'),
        S('gorillaroom', fr='bust', cm='pull', boy=False, view='c2_vanish', mood='unease'),
    ],
    [
        S('gorillaroom', fr='waist', cm='push', boy=True, pose='cheer', expr='smile', view='c2_jungle', mood='calm'),
        S('gorillaroom', fr='close', cm='orbit', boy=True, pose='idle', expr='smile', view='c2_wait', mood='calm'),
    ],
    [
        S('gorillaroom', fr='wide', cm='arc', boy=True, pose='cheer', expr='smile', ang='high', view='c2_laugh', mood='calm'),
        S('gorillaroom', fr='bust', cm='truck', boy=False, ang='low', view='c2_boogie', mood='calm'),
    ],
    [
        S('morningtwist', fr='waist', cm='push', pose='sit', expr='smile', gmexpr='fear', view='c2_chuckle', mood='unease'),
        S('morningtwist', fr='close', cm='pull', pose='sit', expr='fear', gmexpr='fear', view='c2_glance', mood='unease'),
    ],
    [
        S('halltalk', fr='waist', cm='push', pose='idle', expr='calm', gpose='idle', gexpr='smile', view='c2_grandpa', mood='calm'),
        S('halltalk', fr='bust', cm='orbit', pose='look', expr='calm', gpose='point', gexpr='calm', view='c2_unused', mood='unease'),
    ],
    [
        S('staircase', fr='wide', cm='creep', pulse=0, door=0.05, ang='dutch', view='c2_cold', mood='dread', scare='door_slam', scareAt=0.5),
        S('upstairsroom', fr='waist', cm='drop', boy=False, open=0.03, act='closet:peek', view='c2_fade', mood='dread'),
    ],
    [
        S('upstairsroom', fr='detail', cm='push', boy=False, shadow=True, open=0.16, cpose='stand', view='c2_ajar', mood='terror'),
        S('upstairsroom', fr='close', cm='creep', boy=False, shadow=True, open=0.22, cpose='loom', view='c2_crack', mood='terror'),
    ],

    # 29-39: Chapter 3 - The First Footsteps
    [
        S('boybed', fr='wide', cm='pull', inBed=False, pose='idle', expr='fear', lamp=0.45, act='bed:approach', view='c3_lampoff', mood='unease'),
        S('boybed', fr='waist', cm='push', inBed=True, pose='sleep', expr='calm', lamp=0.2, act='bed:sit', view='c3_crawl', mood='unease'),
    ],
    [
        S('boybed', fr='wide', cm='crane', pose='sleep', expr='fear', lamp=0.15, view='c3_stareup', mood='dread'),
        S('boybed', fr='bust', cm='tilt', pose='sleep', expr='shock', lamp=0.15, view='c3_planks', mood='dread'),
    ],
    [
        S('staircase', fr='bust', cm='orbit', boy=True, pulse=0, door=0.02, view='c3_clock', mood='dread', scare='clock', scareAt=0.3),
        S('boybed', fr='waist', cm='orbit', pose='sleep', expr='fear', lamp=0.1, view='c3_silent', mood='dread'),
    ],
    [
        S('boybed', fr='close', cm='creep', pose='sleep', expr='shock', lamp=0.12, thump=True, view='c3_above', mood='terror', scare='floorboard', scareAt=0.4),
    ],
    [
        S('upstairsroom', fr='wide', cm='push', boy=False, open=0.1, thump=True, tag=True, tagText='THUMP... THUMP', view='c3_thump', mood='terror', scare='thud', scareAt=0.2),
        S('boybed', fr='bust', cm='crash', pose='cower', expr='shock', lamp=0.12, thump=True, view='c3_tremble', mood='terror'),
    ],
    [
        S('upstairsroom', fr='waist', cm='orbit', boy=True, pose='look', expr='fear', shadow=True, open=0.15, cpose='stalk', thump=True, view='c3_cross', mood='terror'),
        S('upstairsroom', fr='detail', cm='pan', boy=False, open=0.12, thump=True, view='c3_boards', mood='dread'),
    ],
    [
        S('upstairsroom', fr='wide', cm='arc', boy=False, shadow=True, open=0.2, cpose='walk', view='c3_end2end', mood='terror'),
        S('upstairsroom', fr='waist', cm='pull', boy=False, open=0.18, view='c3_towin', mood='dread'),
    ],
    [
        S('boybed', fr='waist', cm='orbit', pose='cower', expr='fear', lamp=0.14, tag=True, view='c3_freeze', mood='dread'),
        S('boybed', fr='wide', cm='creep', pose='cower', expr='shock', lamp=0.14, thump=True, view='c3_turnback', mood='terror'),
    ],
    [
        S('boybed', fr='wide', cm='reveal', inBed=False, pose='run', expr='fear', door=0.75, act='door:approach', view='c3_throw', mood='dread'),
        S('halltalk', fr='wide', cm='truck', pose='run', expr='fear', gpose='sleep', gexpr='calm', view='c3_hurry', mood='dread'),
    ],
    [
        S('halltalk', fr='waist', cm='push', pose='point', expr='scream', gpose='idle', gexpr='shock', view='c3_wakegp', mood='dread'),
        S('halltalk', fr='bust', cm='arc', pose='scream', expr='fear', gpose='idle', gexpr='calm', view='c3_above_gp', mood='dread'),
    ],
    [
        S('halltalk', fr='waist', cm='orbit', pose='idle', expr='fear', gpose='idle', gexpr='smile', view='c3_settling', mood='calm'),
        S('halltalk', fr='bust', cm='pull', pose='look', expr='sad', gpose='point', gexpr='calm', view='c3_coldair', mood='unease'),
    ],

    # 40-52: Chapter 4 - Something Comes Downstairs
    [
        S('boybed', fr='wide', cm='pull', inBed=False, pose='walk', expr='sad', lamp=0.3, act='bed:crawl', view='c4_foolish', mood='unease'),
        S('boybed', fr='waist', cm='orbit', inBed=True, pose='sleep', expr='sad', lamp=0.18, act='bed:hide', view='c4_backin', mood='unease'),
    ],
    [
        S('boybed', fr='close', cm='push', pose='cower', expr='fear', lamp=0.1, view='c4_pillow', mood='dread'),
        S('boybed', fr='bust', cm='drop', pose='sleep', expr='fear', lamp=0.08, view='c4_eyesshut', mood='dread'),
    ],
    [
        S('boybed', fr='wide', cm='creep', pose='sleep', expr='calm', lamp=0.05, view='c4_twomin', mood='dread', scare='silence', scareAt=0.8),
        S('staircase', fr='wide', cm='orbit', pulse=0, door=0.08, view='c4_darkquiet', mood='dread'),
    ],
    [
        S('upstairsroom', fr='waist', cm='crash', boy=False, open=0.35, thump=True, view='c4_again', mood='terror', scare='footstep', scareAt=0.2),
        S('boybed', fr='close', cm='pull', pose='sit', expr='shock', lamp=0.12, view='c4_startle', mood='terror'),
    ],
    [
        S('staircase', fr='wide', cm='reveal', boy=True, pulse=1, stepText='CREAK', ang='low', view='c4_notstay', mood='dread'),
        S('upstairsroom', fr='wide', cm='pull', boy=False, open=0.55, view='c4_outroom', mood='dread'),
    ],
    [
        S('staircase', fr='waist', cm='creep', pulse=1, stepText='TOP STEP', ang='dutch', view='c4_topstep', mood='terror'),
        S('staircase', fr='detail', cm='push', pulse=1, view='c4_woodgroan', mood='terror'),
    ],
    [
        S('boybed', fr='wide', cm='arc', inBed=True, pose='sit', expr='shock', door=0.3, lamp=0.12, view='c4_upright', mood='terror', scare='hit', scareAt=0.6),
        S('staircase', fr='wide', cm='push', boy=True, pulse=0, door=0.3, view='c4_pitchblack', mood='terror'),
    ],
    [
        S('staircase', fr='wide', cm='drop', pulse=1, tag=True, tagText='1... 2... 3... 4... 5', view='c4_five', mood='terror', scare='footstep', scareAt=0.2),
        S('staircase', fr='detail', cm='tilt', pulse=1, stepText='1  2  3  4  5', view='c4_upper5', mood='terror'),
    ],
    [
        S('staircase', fr='waist', cm='hold', pulse=0, tag=True, tagText='SILENCE...', view='c4_silence', mood='terror', scare='silence', scareAt=0.1),
        S('boybed', fr='close', cm='arc', pose='sit', expr='shock', lamp=0.08, view='c4_landing', mood='dread'),
    ],
    [
        S('boybed', fr='bust', cm='drop', pose='cower', expr='pain', lamp=0.08, view='c4_breath', mood='dread'),
        S('staircase', fr='waist', cm='truck', boy=True, pulse=0, door=0.12, ang='dutch', view='c4_pray', mood='dread'),
    ],
    [
        S('staircase', fr='wide', cm='creep', lower=True, pulse=1, stepText='LOWER STEPS', view='c4_second', mood='terror', scare='floorboard', scareAt=0.2),
    ],
    [
        S('staircase', fr='waist', cm='crash', lower=True, pulse=1, tag=True, tagText='6... 7... 8... 9... 10', view='c4_ten', mood='terror', scare='footstep', scareAt=0.2),
        S('staircase', fr='detail', cm='push', lower=True, pulse=1, stepText='6  7  8  9  10', view='c4_lower5', mood='terror'),
    ],
    [
        S('staircase', fr='wide', cm='pull', lower=True, boy=True, pulse=1, door=0.22, view='c4_onfloor', mood='terror'),
        S('guncabinet', fr='wide', cm='creep', door=0.2, scratch=0, lamp=0.1, pose='cower', expr='shock', view='c4_outside', mood='terror'),
    ],

    # 53-64: Chapter 5 - The Scratching & Gun Cabinet Jump Scare
    [
        S('boybed', fr='waist', cm='truck', pose='cower', expr='shock', lamp=0.08, view='c5_hide', mood='dread'),
        S('boybed', fr='bust', cm='push', pose='cover', expr='fear', lamp=0.06, view='c5_tight', mood='dread'),
    ],
    [
        S('guncabinet', fr='detail', cm='crash', scratch=0.25, lamp=0.12, pose='cower', expr='shock', view='c5_slice', mood='terror', scare='riser', scareAt=0.2),
        S('boybed', fr='close', cm='pull', pose='cower', expr='shock', lamp=0.08, view='c5_sharp', mood='terror'),
    ],
    [
        S('guncabinet', fr='detail', cm='creep', detailOnly=True, scratch=0.55, lamp=0.18, tag=True, tagText='SCRITCH... SCRATCH', view='c5_scritch', mood='terror', scare='metal', scareAt=0.2),
    ],
    [
        S('boybed', fr='bust', cm='reveal', pose='cower', expr='fear', lamp=0.15, view='c5_peek', mood='dread'),
        S('guncabinet', fr='waist', cm='arc', scratch=0.65, lamp=0.15, pose='cower', expr='fear', view='c5_gap', mood='dread'),
    ],
    [
        S('guncabinet', fr='wide', cm='creep', scratch=0.75, lamp=0.2, tag=True, tagText='GUN CABINET', pose='cower', expr='shock', view='c5_corner', mood='terror'),
        S('guncabinet', fr='waist', cm='push', detailOnly=True, scratch=0.85, lamp=0.22, ang='low', view='c5_talloak', mood='terror'),
    ],
    [
        S('guncabinet', fr='detail', cm='tilt', detailOnly=True, scratch=1.0, lamp=0.25, view='c5_claws', mood='terror'),
        S('guncabinet', fr='bust', cm='orbit', detailOnly=True, scratch=1.0, lamp=0.2, view='c5_glass', mood='terror'),
    ],
    [
        S('guncabinet', fr='detail', cm='pull', detailOnly=True, scratch=0.95, lamp=0.28, ang='dutch', view='c5_rattle', mood='terror'),
        S('boybed', fr='waist', cm='push', pose='cower', expr='fear', lamp=0.18, view='c5_moonlock', mood='dread'),
    ],
    [
        S('boybed', fr='close', cm='creep', pose='scream', expr='fear', lamp=0.15, view='c5_silent_scream', mood='terror', scare='silence', scareAt=0.3),
        S('guncabinet', fr='waist', cm='drop', scratch=1.0, lamp=0.15, pose='cower', expr='pain', view='c5_frozen_throat', mood='terror'),
    ],
    [
        S('guncabinet', fr='bust', cm='crash', detailOnly=True, scratch=1.0, lamp=0.22, ang='dutch', view='c5_faster', mood='terror', scare='riser_fast', scareAt=0.2),
        S('guncabinet', fr='wide', cm='orbit', scratch=1.0, lamp=0.2, pose='scream', expr='scream', view='c5_louder', mood='terror'),
    ],
    [
        S('guncabinet', fr='close', cm='crash', scratch=1.0, lamp=0.3, pose='scream', expr='scream', ang='low', view='c5_bigscream', mood='terror', scare='jumpscare', scareAt=0.3),
        S('boybed', fr='wide', cm='pull', pose='scream', expr='scream', door=0.4, act='door:grip', lamp=0.35, view='c5_lungs', mood='terror'),
    ],
    [
        S('guncabinet', fr='waist', cm='push', scratch=0.9, lamp=0.4, pose='scream', expr='scream', door=0.85, act='door:open', view='c5_help', mood='terror'),
    ],
    [
        S('guncabinet', fr='wide', cm='reveal', grandpa=True, scratch=0.6, lamp=0.65, door=0.95, act='door:through', pose='cower', expr='fear', gpose='point', gexpr='shock', view='c5_gprush', mood='dread'),
        S('guncabinet', fr='bust', cm='orbit', grandpa=True, scratch=0.5, lamp=0.65, pose='point', expr='fear', gpose='look', gexpr='shock', view='c5_gpask', mood='dread'),
    ],

    # 65-74: Chapter 6 - The Funny Escape (Comedy Relief)
    [
        S('guncabinet', fr='wide', cm='truck', grandpa=True, scratch=0.3, lamp=0.75, pose='idle', expr='fear', gpose='walk', gexpr='determined', view='c6_sweep', mood='calm'),
        S('staircase', fr='wide', cm='pull', boy=False, pulse=0, door=0.8, view='c6_emptyhall', mood='calm'),
    ],
    [
        S('guncabinet', fr='detail', cm='push', detailOnly=True, scratch=0.1, lamp=0.75, view='c6_locked', mood='calm'),
        S('guncabinet', fr='waist', cm='pull', grandpa=True, scratch=0.1, lamp=0.7, pose='idle', expr='sad', gpose='idle', gexpr='calm', view='c6_nothing', mood='calm'),
    ],
    [
        S('halltalk', fr='wide', cm='arc', pose='idle', expr='fear', gpose='walk', gexpr='sleepy', view='c6_pat', mood='calm'),
        S('boybed', fr='waist', cm='push', inBed=False, pose='idle', expr='determined', lamp=0.55, view='c6_zerotrust', mood='unease'),
    ],
    [
        S('underbed', fr='wide', cm='orbit', pose='idle', expr='determined', view='c6_brave', mood='calm'),
        S('underbed', fr='bust', cm='push', pose='look', expr='smile', view='c6_normal', mood='calm'),
    ],
    [
        S('underbed', fr='wide', cm='crane', pose='crouch', expr='determined', tag=True, view='c6_fort', mood='calm'),
        S('underbed', fr='waist', cm='truck', pose='cower', expr='smile', view='c6_crawl', mood='calm'),
    ],
    [
        S('underbed', fr='bust', cm='orbit', pose='crouch', expr='smile', ang='low', view='c6_burrito', mood='calm'),
        S('underbed', fr='detail', cm='push', pose='sit', expr='calm', view='c6_boards', mood='calm'),
    ],
    [
        S('underbed', fr='waist', cm='push', pose='sit', expr='determined', view='c6_phones', mood='calm'),
        S('underbed', fr='close', cm='pull', pose='idle', expr='determined', view='c6_volume', mood='calm'),
    ],
    [
        S('underbed', fr='bust', cm='arc', pose='point', expr='smile', view='c6_unavail', mood='calm'),
    ],
    [
        S('underbed', fr='wide', cm='reveal', gorilla=True, pose='sit', expr='smile', view='c6_ape', mood='calm'),
        S('gorillaroom', fr='waist', cm='crane', boy=True, pose='look', expr='fear', ang='high', view='c6_nogorilla', mood='calm'),
    ],
    [
        S('underbed', fr='wide', cm='pull', pose='sleep', expr='sleepy', view='c6_sunrise', mood='calm'),
        S('boybed', fr='wide', cm='orbit', pose='sleep', expr='sleepy', lamp=0.9, view='c6_safe', mood='calm'),
    ],

    # 75-82: Chapter 7 - The Final Twist
    [
        S('morningtwist', fr='wide', cm='reveal', pose='sit', expr='smile', gmexpr='smile', view='c7_sun', mood='calm'),
        S('morningtwist', fr='waist', cm='truck', pose='idle', expr='smile', gmexpr='smile', view='c7_tea', mood='calm'),
    ],
    [
        S('morningtwist', fr='bust', cm='push', pose='sit', expr='smile', gmexpr='calm', view='c7_embarrass', mood='calm'),
        S('underbed', fr='bust', cm='pull', pose='idle', expr='smile', view='c7_flashback', mood='calm'),
    ],
    [
        S('morningtwist', fr='wide', cm='orbit', pose='sit', expr='calm', gmexpr='smile', view='c7_breakfast', mood='calm'),
        S('morningtwist', fr='waist', cm='arc', pose='sit', expr='smile', gmexpr='smile', view='c7_chuckle', mood='calm'),
    ],
    [
        S('morningtwist', fr='bust', cm='push', pose='sit', expr='calm', gmexpr='smile', view='c7_gmlaugh', mood='calm'),
        S('morningtwist', fr='close', cm='orbit', pose='sit', expr='calm', gmexpr='smile', view='c7_coffee', mood='calm'),
    ],
    [
        S('morningtwist', fr='waist', cm='push', pose='sit', expr='shock', gmexpr='smile', view='c7_cousin_say', mood='unease', scare='clue', scareAt=0.8),
        S('morningtwist', fr='bust', cm='arc', pose='sit', expr='shock', gmexpr='smile', cousinFlash=True, view='c7_cousin_too', mood='dread'),
        S('morningtwist', fr='detail', cm='tilt', pose='idle', expr='fear', gmexpr='calm', view='c7_mugstop', mood='dread'),
    ],
    [
        S('morningtwist', fr='close', cm='crash', pose='sit', expr='shock', gmexpr='calm', view='c7_freeze', mood='dread', scare='reveal', scareAt=0.2),
        S('morningtwist', fr='detail', cm='pull', pose='sit', expr='fear', gmexpr='calm', view='c7_teacup', mood='dread'),
    ],
    [
        S('morningtwist', fr='wide', cm='creep', pose='stand' if False else 'idle', expr='fear', gmexpr='calm', tag=True, view='c7_never', mood='dread'),
        S('staircase', fr='waist', cm='pull', pulse=0, door=0.1, view='c7_recall', mood='dread'),
    ],
    [
        S('morningtwist', fr='close', cm='push', pose='idle', expr='shock', gmexpr='calm', ang='dutch', view='c7_wait', mood='terror'),
    ],

    # 83-90: Chapter 8 - Final Scene & Closing Question
    [
        S('morningtwist', fr='wide', cm='pull', pose='idle', expr='fear', gmexpr='sad', view='c8_never_talk', mood='dread'),
        S('houseext', fr='wide', cm='creep', hero=False, lit=True, ang='low', view='c8_quiet', mood='dread'),
    ],
    [
        S('staircase', fr='wide', cm='spiral', boy=True, pulse=0, door=0.15, ang='dutch', view='c8_mindstairs', mood='dread'),
        S('staircase', fr='waist', cm='creep', pulse=1, ang='low', view='c8_upagain', mood='terror'),
    ],
    [
        S('upstairsroom', fr='bust', cm='reveal', boy=False, shadow=True, cpose='stalk', open=0.15, rightOpen=0.05, view='c8_narrow', mood='terror'),
        S('upstairsroom', fr='waist', cm='arc', boy=False, open=0.22, view='c8_ironbed', mood='terror'),
    ],
    [
        S('closetreveal', fr='wide', beat='dark', act='closet:open', view='c8_crack', mood='terror', scare='door', scareAt=0.4),
        S('closetreveal', fr='waist', beat='wrong', view='c8_darkopen', mood='terror'),
    ],
    [
        S('closetreveal', fr='bust', beat='loom', view='c8_shadow', mood='terror', scare='roar', scareAt=0.5),
        S('closetreveal', fr='close', beat='sockets', view='c8_unblink', mood='terror'),
    ],
    [
        S('upstairsroom', fr='bust', cm='creep', boy=False, shadow=True, open=0.6, cpose='stand', view='c8_wonder', mood='terror'),
    ],
    [
        S('closetreveal', fr='wide', beat='scale', view='c8_whowalk', mood='terror'),
    ],
    # 90: Final Closing Question -> 10 s End Screen
    [
        S('end'),
    ],
]
