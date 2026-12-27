# Long video script (16:9): "The Home of the Devil"
# One spoken unit per beat for 100% sentence-level sync; character voices ([teacher], [cop], [father], [man], [solicitor]) + nar.

BEATS = [
    # 0-4: TEASER (~18 s, 1 unit per beat, fast cuts <= 2.5 s)
    ("Intro", "At two forty-five in the afternoon, the front door creaked open."),
    (None, "A figure soaked in blood dragged slowly across the floorboards."),
    (None, "Two strangers on the porch froze, their faces turning pale."),
    (None, "How did a zombie end up answering a quiet suburban door?"),
    (None, "Let us go back to the beginning."),
    # 5-8: Chapter 1 - Theatre Class
    ("Theatre Class", "Back in twenty eleven, I was majoring in theatre arts at my local college."),
    (None, "My only Friday class was theatrical makeup, and every week I drove home still wearing whatever we had practiced."),
    (None, "That Friday was the week before Halloween."),
    (None, "Our teacher set bottles of red stage blood across every table."),
    (None, "[teacher]\"Today, we practice bloodies. Keep it realistic, and keep it clean.\""),
    # 10-12: Chapter 2 - Too Much Blood
    ("Too Much Blood", "While everyone else painted small bruises and scrapes, I went wild with the Fleet Street bottle."),
    (None, "By the time I checked the mirror, I looked like I had crawled out of a wreck."),
    # 12-14: Chapter 3 - Pulled Over
    ("Pulled Over", "On the drive home, flashing lights lit up my rear window."),
    (None, "A campus officer tapped on my car window."),
    (None, "[cop]\"Step slow, son. Are you hurt, or is that Halloween makeup?\""),
    # 15-19: Chapter 4 - Wait For The Kids
    ("Wait For The Kids", "I made it home covered in fake blood and loving every second."),
    (None, "Dad took one look at me in the hall."),
    (None, "[father]\"Leave it on until two forty-five. Wait until your niece and nephews see you.\""),
    (None, "They knew about my Friday class, so I figured a harmless zombie prank would make them laugh."),
    (None, "When the clock hit two forty-five, three sharp knocks echoed through the house."),
    # 20-24: Chapter 5 - The Knock
    ("The Knock", "I did not check the window first."),
    (None, "I slumped into character, reached for the cold brass handle, and pulled the door open slowly."),
    (None, "[man]\"Brains.\""),
    (None, "Standing on the porch were two suited solicitors clutching pamphlet bags, staring straight at my crimson shirt."),
    (None, "They went green, dropped their smiles, and sprinted straight back to their bikes."),
    # 25-27: Chapter 6 - Home of the Devil
    ("Home of the Devil", "Before I could even explain, they peeled around the corner just as my brother pulled in with the kids."),
    (None, "To this day, Dad says they cross the street to avoid our porch."),
    (None, "[solicitor]\"Stay away from that house. That is the home of the devil.\""),
    # 28: Credit
    (None, "This story was inspired by a true twenty eleven Halloween theatre makeup memory shared by a viewer."),
    # 29: Closing Question -> End Screen
    (None, "Would you have checked the window before opening that door?"),
]

TEASER_LAST_BEAT = 4
END_SCREEN_S = 8.8
QUESTION = "Would you have checked the window before opening that door?"
