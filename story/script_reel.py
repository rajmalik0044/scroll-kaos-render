# Reel / Short script (9:16): ONE voice (narrator only) for Instagram Voice translation.
# Long video is < 5 minutes -> ONE Reel under 3:00 (target ~162-172 s).

BEATS = [
    # 0-4: TEASER (~17 s, fast <= 2.2 s cuts)
    ("Intro", "At twelve forty in the morning, slow fingernails began scratching across the outside of my car."),
    (None, "Hidden behind dark roadside bushes, I looked in the rearview mirror and saw a shadow sprint into the trees."),
    (None, "Around the next bend, another car waited with its driver's door hanging wide open in the fog."),
    (None, "Who was standing outside my car while I slept?"),
    (None, "Let us go back to the beginning."),

    # 5-9: Scene 1 - Reunion & Forest Road
    ("The Forest Road", "About two years ago, I spent a long evening at a family reunion before the night grew very late."),
    (None, "Even though my family asked me to stay overnight, I had to report to the office early the next morning."),
    (None, "So I grabbed my keys, climbed into my sedan, and started the two-hour drive back home."),
    (None, "Tall trees and tangled bushes pressed close against the narrow highway under cold moonlight."),
    (None, "Inspired by a chilling late-night highway story, retold in our own words with original artwork."),

    # 10-14: Scene 2 - 11:22 PM Sleep Behind Bushes
    ("Eleven Twenty-Two", "About forty-five minutes into the mist, heavy exhaustion suddenly slammed into my eyelids."),
    (None, "There were no houses, no streetlights, and no safe parking spots anywhere along the dark shoulder."),
    (None, "Finally, I pulled onto the damp grass and tucked my car behind thick bushes so passing drivers could not spot me."),
    (None, "I killed the lights, leaned my seat back, and glanced down at the glowing dashboard clock."),
    (None, "It read eleven twenty-two at night before I shut my eyes and drifted into a deep sleep."),

    # 15-18: Scene 3 - 11:50 PM First Scratching
    ("Eleven Fifty", "Later in the dark, a sharp scraping noise pulled me awake inside the quiet cabin."),
    (None, "Scritch, scratch, scritch—like long fingernails dragging slowly down the car door and glass outside."),
    (None, "The red clock read eleven fifty, then the noise stopped, so I blamed a wild forest animal and fell back asleep."),

    # 19-23: Scene 4 - 12:40 AM Second Scratching & Shadow
    ("Twelve Forty", "Not long after, the exact same scratching woke me again at twelve forty in the morning—louder and relentless."),
    (None, "My pulse froze as I lifted my eyes toward the rearview mirror."),
    (None, "Just then, a dark human shadow bolted away from my rear bumper and vanished into the trees."),
    (None, "Remembering an old story about a man who scratches parked cars to ambush drivers, I twisted the key and sped back onto the road."),

    # 24-28: Scene 5 - Around the Bend & Highway Chase
    ("Around the Bend", "A hundred yards ahead, my headlights swept around a sharp curve and lit up a second car stopped on the shoulder."),
    (None, "Its driver-side door stood wide open toward the asphalt, yet when I slowed down to peek inside, the front seat was completely empty."),
    (None, "Then I checked my rearview mirror—and a terrifying man was sprinting straight at me through the fog!"),
    (None, "He waved wildly and screamed at the top of his lungs for me to stop the car and get out right now!"),
    (None, "Panic exploded in my chest as I floored the gas pedal and bolted down the empty highway without ever looking back."),

    # 29-33: Ending
    ("Dark Suspense", "After that night, I never saw that stranger again or learned why that other car's door hung open."),
    (None, "One hard rule stayed burned into my memory forever: never sleep in your car beside a lonely forest road."),
    (None, "Because while your eyes are shut, someone might already be standing outside watching you."),
    (None, "Would you sleep beside a lonely forest road?"),
]

TEASER_LAST_BEAT = 4
QUESTION = "Would you sleep beside a lonely forest road?"
