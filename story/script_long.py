# Long video script (16:9): "Who Was Outside My Car at 12:40 AM?"
# Target: ~4:25-4:45 total including the 10 s end screen (< 5:00 -> 1 Reel under 3:00).
# Multi-voice Living Characters: [nar] narrator, [man] Noah (driver), [sister] Mira (reunion), [pursuer] the man chasing the car.

BEATS = [
    # 0-4: TEASER (~18 s, fast <= 2.5 s cuts, opening = creepiest shot)
    ("Intro", "At twelve forty in the morning, slow fingernails began scratching across the outside of my car."),
    (None, "Hidden behind dark bushes on a forest road, I stared into the rearview mirror and saw a shadow sprint into the trees."),
    (None, "Around the very next bend, another car waited with its driver's door hanging wide open in the fog."),
    (None, "Who was standing beside my car while I slept?"),
    (None, "Let us go back to the beginning."),

    # 5-13: Scene 1 - The Lonely Forest Road (~45 s)
    ("The Forest Road", "About two years ago, I drove out to spend the evening at a big family reunion."),
    (None, "By the time everyone finished talking and walked out to the porch, the night had already grown very late."),
    (None, "[sister]\"Stay the night here, Noah. You can drive back early in the morning.\""),
    (None, "[man]\"I wish I could, Mira, but I have to be at the office first thing tomorrow.\""),
    (None, "Instead of staying over, I grabbed my keys, opened my car door, and started the long drive back."),
    (None, "My house sat nearly two hours away down a dark highway cutting straight through the woods."),
    (None, "Inspired by a chilling late-night highway story, this non-graphic retelling follows every frightening mile in our own words."),
    (None, "Tall trees and thick roadside bushes pressed close to both sides of the road under cold moonlight."),
    (None, "Without a single lamp or house in sight, the winding forest road felt straight out of a horror movie."),

    # 14-21: Scene 2 - Sudden Sleep at 11:22 PM (~42 s)
    ("Eleven Twenty-Two", "I had been driving through the mist for about forty-five minutes when sudden exhaustion hit me hard."),
    (None, "My eyelids felt like lead, and the road ahead kept blurring in the glare of my headlights."),
    (None, "I knew I had to pull over and rest for a few minutes before I drifted off behind the wheel."),
    (None, "Yet when I scanned the dark shoulders, there was no safe parking spot anywhere in sight."),
    (None, "Finally, I steered onto the damp grass by the road and hid my car behind a cluster of dense bushes."),
    (None, "I switched off the lights, reclined my seat back, and looked down at the glowing digital clock."),
    (None, "Eleven twenty-two at night."),
    (None, "Surrounded by silent pine trees and creeping fog, I shut my eyes and fell fast asleep."),

    # 22-28: Scene 3 - The First Scratching at 11:50 PM (~38 s)
    ("Eleven Fifty", "I have no idea how long I had been asleep when a sharp, eerie noise woke me up."),
    (None, "Scritch, scratch, scritch."),
    (None, "It sounded just like long fingernails slowly scraping across the metal and window glass outside my car."),
    (None, "Heart thumping, I looked straight down at the red dashboard clock."),
    (None, "Eleven fifty."),
    (None, "After a few tense seconds, the scratching noise stopped as suddenly as it began."),
    (None, "I told myself it was probably just a forest animal brushing past the bushes, and I drifted back to sleep."),

    # 29-37: Scene 4 - Twelve Forty AM (~52 s)
    ("Twelve Forty", "Not long after, the exact same scratching noise jerked me wide awake a second time."),
    (None, "I glanced at the clock in the dark cabin: twelve forty in the morning."),
    (None, "Only this time, the scraping sound did not stop."),
    (None, "Someone was standing right outside my car in the fog, steadily scratching down the side."),
    (None, "Terrified, I slowly lifted my eyes toward the rearview mirror."),
    (None, "Right as I looked into the glass, a dark shadow darted away from behind my car and vanished into the forest."),
    (None, "My heart raced as an old horror story flashed through my head—about a man who waits by parked cars, scratches the metal, and attacks whoever steps out."),
    (None, "Without wasting a single second, I turned the key, fired up the engine, and tore back onto the road."),
    (None, "[man]\"Get me out of here right now!\""),

    # 38-47: Scene 5 - Around the Bend (~55 s)
    ("Around the Bend", "I thought I was safe, yet the real terror was waiting just ahead."),
    (None, "Barely a hundred yards up the road, the asphalt curved sharply into the fog."),
    (None, "As my headlights swept around the bend, they lit up a second car stopped on the shoulder."),
    (None, "Its lights were off, and its driver-side door stood wide open toward the road."),
    (None, "I slowed my car down and leaned across the seat to look inside the dark cabin."),
    (None, "There was nobody inside."),
    (None, "Then I glanced up into my rearview mirror—and froze."),
    (None, "Bursting out of the fog behind me, a terrifying man was sprinting at full speed straight toward my car!"),
    (None, "[pursuer]\"Hey! Stop the car! Get out! Right now!\""),
    (None, "Panic exploded in my chest as I stomped the gas pedal and roared away without ever looking back."),

    # 48-54: Ending - Dark Suspense (~35 s + 10 s end screen)
    ("Dark Suspense", "After that terrifying night, I never saw that man again."),
    (None, "Even today, I still have no idea who he was."),
    (None, "What was he doing beside my car behind those bushes, and why was that second car's door hanging open?"),
    (None, "Still, that midnight drive taught me one unforgettable lesson."),
    (None, "Never pull over beside a lonely forest road and fall asleep in the dark."),
    (None, "Because while your eyes are closed, someone might already be outside watching you."),
    (None, "Would you sleep beside a lonely forest road?"),
]

TEASER_LAST_BEAT = 4
END_SCREEN_S = 8.9
QUESTION = "Would you sleep beside a lonely forest road?"
