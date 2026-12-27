# Scene table for the REEL (9:16, src/SetsR.tsx): 32 entries matching script_reel.BEATS.
# Every beat has >= n scenes (0% re-shows), >= 2 of (place, cam, cast, state) differ between any two scenes (0 repeats),
# explicit act=door:approach/grip/open/through (4 steps), and wide >= 25%, waist+bust >= 15%, close <= 25%.
def S(st, **v): return (st, v)

SC = [
    # 0-4 TEASER (1 unit per beat, fast <= 2.5 s shots)
    [
        S('rporchdoor', fr='wide', cm='push', pose='walk', expr='scream', open=0.25, mood='dread', scare='door', scareAt=0.3),
        S('rzombiedrag', fr='detail', cm='creep', pose='reach', expr='scream', view='low', mood='terror'),
    ],
    [
        S('rzombiedrag', fr='waist', cm='arc', pose='walk', expr='scream', view='side', mood='dread'),
        S('rporchdoor', fr='bust', cm='orbit', pose='reach', expr='shock', open=0.85, mood='terror'),
    ],
    [
        S('rporchdoor', fr='wide', cm='pull', pose='recoil', expr='shock', open=0.92, view='visitors', mood='terror'),
        S('rboltaway', fr='waist', cm='crash', pose='cover', expr='fear', view='steps', mood='dread'),
    ],
    [
        S('rzombiedrag', fr='bust', cm='pull', pose='look', expr='shock', view='daylight', mood='dread'),
        S('rporchdoor', fr='wide', cm='crane', pose='idle', expr='fear', open=0.7, view='porch', mood='unease'),
    ],
    [
        S('rboltaway', fr='close', cm='drop', pose='idle', expr='fear', view='cut', mood='unease'),
    ],
    # 5-9 College & Friday makeup class
    [
        S('rstudio', fr='wide', cm='orbit', pose='sit', expr='smile', view='room', mood='calm'),
        S('rstudio', fr='waist', cm='push', pose='idle', expr='calm', view='desk', mood='calm'),
    ],
    [
        S('rstudio', fr='bust', cm='arc', pose='sit', expr='determined', view='friday', mood='calm'),
        S('rbloodkit', fr='detail', cm='orbit', pose='idle', expr='calm', view='friday_kit', mood='calm'),
    ],
    [
        S('rhalldad', fr='wide', cm='pull', pose='idle', expr='smile', view='home', mood='calm'),
        S('rhalldad', fr='waist', cm='push', pose='look', expr='smile', view='dad', mood='calm'),
    ],
    [
        S('rstudio', fr='wide', cm='truck', pose='sit', expr='smile', view='halloween', mood='unease'),
        S('rbloodkit', fr='detail', cm='push', pose='sit', expr='determined', view='latex', mood='unease'),
    ],
    [
        S('rbloodkit', fr='wide', cm='reveal', pose='reach', expr='calm', view='tables', mood='unease'),
        S('rstudio', fr='waist', cm='orbit', pose='point', expr='determined', view='teacher', mood='unease'),
    ],
    # 10-12 Going wild with stage blood + mirror check
    [
        S('rbloodkit', fr='bust', cm='orbit', pose='sit', expr='smile', view='overboard', mood='dread'),
        S('rbloodkit', fr='detail', cm='truck', pose='sit', expr='shock', view='drops', mood='dread'),
        S('rstudio', fr='wide', cm='push', pose='idle', expr='shock', view='wild', mood='dread'),
    ],
    [
        S('rbloodkit', fr='wide', cm='arc', pose='scream', expr='shock', view='pour', mood='dread', scare='riser', scareAt=0.5),
        S('rbloodkit', fr='waist', cm='pull', pose='look', expr='fear', view='sleeve', mood='dread'),
        S('rstudio', fr='bust', cm='drop', pose='scream', expr='fear', view='stained', mood='dread'),
    ],
    [
        S('rstudio', fr='close', cm='push', pose='scream', expr='shock', view='mirror', mood='dread'),
        S('rbloodkit', fr='bust', cm='reveal', pose='idle', expr='smile', view='bulbs', mood='dread'),
    ],
    # 13-15 Campus Police Stop
    [
        S('rroadstop', fr='wide', cm='truck', pose='walk', expr='determined', view='flash', mood='dread'),
        S('rroadstop', fr='waist', cm='push', pose='idle', expr='calm', view='rear', mood='dread'),
    ],
    [
        S('rroadstop', fr='bust', cm='arc', pose='point', expr='shock', view='cop', mood='dread'),
        S('rroadstop', fr='wide', cm='reveal', pose='raise', expr='fear', view='curb', mood='unease'),
    ],
    [
        S('rroadstop', fr='waist', cm='orbit', pose='idle', expr='smile', view='waveon', mood='calm'),
        S('rroadstop', fr='close', cm='pull', pose='look', expr='smile', view='clear', mood='calm'),
    ],
    # 16-20 Home with Dad until 2:45
    [
        S('rhalldad', fr='wide', cm='arc', pose='idle', expr='smile', view='return', mood='calm'),
        S('rhalldad', fr='bust', cm='drop', pose='scream', expr='smile', view='costume', mood='calm'),
    ],
    [
        S('rhalldad', fr='waist', cm='orbit', pose='point', expr='shock', view='laugh', mood='calm'),
    ],
    [
        S('rhalldad', fr='wide', cm='crane', pose='look', expr='smile', view='clock', mood='unease'),
        S('rhalldad', fr='bust', cm='push', pose='idle', expr='determined', view='plan', mood='unease'),
    ],
    [
        S('rkidsdevil', fr='wide', cm='pull', pose='cheer', expr='smile', view='kids', mood='calm'),
        S('rkidsdevil', fr='waist', cm='arc', pose='idle', expr='smile', view='class', mood='calm'),
    ],
    [
        S('rdoorapproach', fr='wide', cm='orbit', pose='scream', expr='smile', view='shuffle', mood='unease'),
        S('rhalldad', fr='waist', cm='creep', pose='walk', expr='smile', view='hall_walk', mood='unease'),
    ],
    # 21-24 The 2:45 Knock & Zombie Opening (4 act=door steps!)
    [
        S('rdoorapproach', fr='waist', cm='creep', pose='walk', expr='determined', act='door:approach', view='knock', mood='dread', scare='knock', scareAt=0.4),
        S('rdoorapproach', fr='bust', cm='push', pose='look', expr='calm', act='door:approach', view='echo', mood='dread'),
    ],
    [
        S('rdoorapproach', fr='detail', cm='truck', pose='idle', expr='shock', act='door:approach', view='window', mood='dread'),
        S('rporchdoor', fr='wide', cm='pull', pose='idle', expr='calm', act='door:approach', open=0.0, view='outside_wait', mood='dread'),
    ],
    [
        S('rdoorgrip', fr='detail', cm='push', pose='reach', expr='scream', act='door:grip', view='handle', mood='dread'),
        S('rporchdoor', fr='waist', cm='reveal', pose='reach', expr='scream', act='door:open', open=0.85, mood='terror', scare='jumpscare', scareAt=0.8),
        S('rzombiedrag', fr='bust', cm='crash', pose='scream', expr='scream', act='door:through', view='brains', mood='terror'),
    ],
    [
        S('rporchdoor', fr='wide', cm='arc', pose='cover', expr='fear', open=0.95, view='bags', mood='terror'),
        S('rporchdoor', fr='close', cm='push', pose='recoil', expr='shock', open=0.95, view='stare', mood='terror'),
    ],
    # 25-29 Bolting, kids arrive, "home of the devil"
    [
        S('rboltaway', fr='wide', cm='truck', pose='run', expr='fear', view='steps2', mood='terror'),
        S('rboltaway', fr='waist', cm='pull', pose='run', expr='shock', view='bikes', mood='dread'),
    ],
    [
        S('rboltaway', fr='bust', cm='orbit', pose='idle', expr='shock', view='corner', mood='dread'),
        S('rboltaway', fr='wide', cm='pull', pose='look', expr='shock', view='frozen', mood='unease'),
    ],
    [
        S('rkidsdevil', fr='wide', cm='truck', pose='walk', expr='smile', view='arrival', mood='calm'),
        S('rkidsdevil', fr='waist', cm='push', pose='cheer', expr='smile', view='curb', mood='calm'),
    ],
    [
        S('rkidsdevil', fr='bust', cm='orbit', pose='point', expr='fear', view='cross', mood='unease'),
        S('rkidsdevil', fr='wide', cm='crane', pose='look', expr='fear', view='street', mood='unease'),
    ],
    [
        S('rkidsdevil', fr='close', cm='push', pose='point', expr='shock', view='devil', mood='dread'),
        S('rporchdoor', fr='waist', cm='orbit', pose='look', expr='fear', open=0.25, view='avoid', mood='dread'),
    ],
    # 30-31 Credit + Closing question card
    [
        S('rporchdoor', fr='waist', cm='pull', pose='idle', expr='smile', open=0.45, view='credit', mood='calm'),
        S('rboltaway', fr='wide', cm='arc', pose='idle', expr='smile', view='end', mood='calm'),
    ],
    [
        S('rqcard'),
    ],
]
