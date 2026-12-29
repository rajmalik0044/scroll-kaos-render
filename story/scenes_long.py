# Scene table for the LONG video (16:9, src/SetsL.tsx): 30 entries matching script_long.BEATS.
# Every beat has >= n scenes (0% re-shows), >= 2 of (place, cam, cast, state) differ between any two scenes (0 repeats),
# explicit act=door:approach/grip/open/through (4 steps), and wide >= 25%, waist+bust >= 15%, close <= 25%.
def S(st, **v): return (st, v)

SC = [
    # 0 TEASER (3.48s -> 2 shots <= 2.5s)
    [
        S('porchdoor', fr='wide', cm='push', pose='walk', expr='scream', open=0.25, mood='dread', scare='door', scareAt=0.3),
        S('zombiedrag', fr='detail', cm='creep', pose='reach', expr='scream', view='low', mood='terror'),
    ],
    # 1 TEASER (4.57s -> 2 shots <= 2.5s)
    [
        S('zombiedrag', fr='waist', cm='arc', pose='walk', expr='scream', view='side', mood='dread'),
        S('porchdoor', fr='bust', cm='orbit', pose='reach', expr='shock', open=0.85, mood='terror'),
    ],
    # 2 TEASER (3.46s -> 2 shots <= 2.5s)
    [
        S('porchshock', fr='wide', cm='pull', pose='recoil', expr='shock', tag=True, mood='terror'),
        S('porchshock', fr='waist', cm='crash', pose='cover', expr='fear', view='tight', mood='dread'),
    ],
    # 3 TEASER (3.68s -> 2 shots <= 2.5s)
    [
        S('porchdoor', fr='wide', cm='crane', pose='idle', expr='fear', open=0.92, view='high', mood='dread'),
        S('zombiedrag', fr='bust', cm='pull', pose='look', expr='shock', view='front', mood='unease'),
    ],
    # 4 TEASER cut line (1.53s -> 1 shot)
    [
        S('porchshock', fr='close', cm='drop', pose='idle', expr='fear', view='cut', mood='unease', tr='cut'),
    ],
    # 5 Theatre Class (4.00s -> 1 shot)
    [
        S('studio', fr='wide', cm='orbit', pose='sit', expr='smile', view='room', mood='calm'),
        S('studio', fr='waist', cm='push', pose='idle', expr='calm', view='desk', mood='calm'),
    ],
    # 6 Friday class (6.01s -> 2 shots)
    [
        S('studio', fr='bust', cm='arc', pose='sit', expr='determined', view='mirror', mood='calm'),
        S('bloodkit', fr='detail', cm='truck', pose='sit', expr='calm', view='tray', mood='unease'),
    ],
    # 7 Week before Halloween (2.40s -> 1 shot)
    [
        S('studio', fr='wide', cm='pull', pose='look', expr='smile', view='window', mood='unease'),
    ],
    # 8 Bottles across table (3.46s -> 1 shot)
    [
        S('bloodkit', fr='wide', cm='push', pose='sit', expr='smile', view='table', mood='unease'),
        S('bloodkit', fr='detail', cm='reveal', pose='reach', expr='determined', view='bottle', mood='unease'),
    ],
    # 9 Teacher speaks (4.99s -> 2 shots)
    [
        S('studio', fr='waist', cm='reveal', pose='idle', expr='calm', view='teacher', mood='unease'),
        S('studio', fr='bust', cm='push', pose='point', expr='determined', view='class', mood='unease'),
    ],
    # 10 Too Much Blood (4.88s -> 2 shots)
    [
        S('bloodkit', fr='bust', cm='orbit', pose='sit', expr='smile', view='bottle2', mood='dread'),
        S('mirrorcheck', fr='waist', cm='push', pose='idle', expr='shock', view='bench', mood='dread', scare='riser', scareAt=0.4),
    ],
    # 11 Checked the mirror (3.51s -> 1 shot)
    [
        S('mirrorcheck', fr='close', cm='orbit', pose='scream', expr='fear', view='glass', mood='dread', tr='cut'),
        S('mirrorcheck', fr='bust', cm='pull', pose='look', expr='smile', view='side', mood='dread'),
    ],
    # 12 Pulled Over - flashing lights (3.20s -> 1 shot)
    [
        S('carlights', fr='wide', cm='truck', pose='walk', expr='determined', view='road', mood='dread'),
        S('carlights', fr='waist', cm='push', pose='idle', expr='calm', view='cruiser', mood='dread'),
    ],
    # 13 Cop taps on car window (2.23s -> 1 shot)
    [
        S('roadstop', fr='wide', cm='reveal', pose='idle', expr='calm', view='sedan', mood='dread'),
    ],
    # 14 Cop speaks (4.34s -> 2 shots)
    [
        S('roadstop', fr='waist', cm='arc', pose='point', expr='shock', view='officer', mood='unease', tr='cut'),
        S('roadstop', fr='bust', cm='orbit', pose='raise', expr='smile', view='driver', mood='unease'),
    ],
    # 15 Wait For The Kids - made it home (3.29s -> 1 shot)
    [
        S('halldad', fr='wide', cm='pull', pose='idle', expr='smile', view='entry', mood='calm'),
        S('halldad', fr='bust', cm='orbit', pose='look', expr='smile', view='hall', mood='calm'),
    ],
    # 16 Dad looks in hall (1.74s -> 1 shot)
    [
        S('halldad', fr='waist', cm='push', pose='idle', expr='shock', view='dad', mood='calm'),
    ],
    # 17 Dad speaks (5.12s -> 2 shots)
    [
        S('halldad', fr='wide', cm='crane', pose='point', expr='smile', view='chat', mood='calm'),
        S('clockshot', fr='waist', cm='truck', pose='look', expr='calm', view='wall', mood='unease'),
    ],
    # 18 Zombie prank plan (4.58s -> 2 shots)
    [
        S('halldad', fr='bust', cm='drop', pose='scream', expr='smile', view='rehearse', mood='unease', tr='cut'),
        S('doorapproach', fr='wide', cm='pull', pose='idle', expr='smile', view='hallend', mood='unease'),
    ],
    # 19 Clock 2:45 + three sharp knocks (3.97s -> 1 shot)
    [
        S('clockshot', fr='detail', cm='push', pose='idle', expr='shock', view='face', mood='dread', scare='knock', scareAt=1.2, tr='cut'),
        S('doorapproach', fr='waist', cm='creep', pose='walk', expr='determined', act='door:approach', mood='dread'),
    ],
    # 20 Did not check window (1.75s -> 1 shot)
    [
        S('doorapproach', fr='wide', cm='creep', pose='walk', expr='scream', act='door:approach', view='window', mood='dread'),
    ],
    # 21 Slumped, gripped brass handle, pulled door open (4.89s -> 2 shots)
    [
        S('doorgrip', fr='detail', cm='push', pose='reach', expr='scream', act='door:grip', mood='dread'),
        S('dooropen', fr='wide', cm='reveal', pose='reach', expr='scream', act='door:open', open=0.85, mood='terror', scare='jumpscare', scareAt=0.9),
    ],
    # 22 "Brains." (0.54s -> 1 shot)
    [
        S('zombiedrag', fr='close', cm='crash', pose='scream', expr='scream', act='door:through', view='brains', mood='terror'),
    ],
    # 23 Two suited solicitors (5.87s -> 2 shots)
    [
        S('porchshock', fr='wide', cm='reveal', pose='recoil', expr='shock', view='porch', mood='terror'),
        S('dooropen', fr='waist', cm='arc', pose='cover', expr='fear', view='faceoff', mood='terror'),
    ],
    # 24 Bolted back to their bikes (4.25s -> 2 shots)
    [
        S('boltaway', fr='wide', cm='truck', pose='run', expr='fear', view='yard', mood='dread'),
        S('boltaway', fr='waist', cm='pull', pose='run', expr='shock', view='bikes', mood='unease'),
    ],
    # 25 Home of the Devil - brother & kids arrive (4.87s -> 2 shots)
    [
        S('boltaway', fr='bust', cm='orbit', pose='idle', expr='shock', view='corner', mood='unease'),
        S('kidsarrive', fr='wide', cm='arc', pose='idle', expr='smile', view='drive', mood='calm'),
    ],
    # 26 Cross the street (3.38s -> 1 shot)
    [
        S('devilrumor', fr='wide', cm='push', pose='point', expr='fear', tag=True, view='street', mood='unease'),
        S('devilrumor', fr='waist', cm='orbit', pose='look', expr='fear', view='across', mood='unease'),
    ],
    # 27 Solicitor speaks (2.75s -> 1 shot)
    [
        S('devilrumor', fr='bust', cm='pull', pose='point', expr='shock', view='whisper', mood='dread'),
    ],
    # 28 Credit line (5.16s -> 3 scenes)
    [
        S('kidsarrive', fr='waist', cm='pull', pose='cheer', expr='smile', view='porch', mood='calm'),
        S('porchdoor', fr='wide', cm='arc', pose='idle', expr='smile', open=0.45, view='credit', mood='calm'),
        S('halldad', fr='bust', cm='orbit', pose='idle', expr='smile', view='ending', mood='calm'),
    ],
    # 29 Closing question -> End screen
    [
        S('end'),
    ],
]
