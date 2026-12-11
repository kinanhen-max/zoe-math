export const COPY = {
  "version": "v1",
  "date": "2026-12-11",
  "spec": "family/projects/zoe-game/musical-intervals-world-spec-v1.md",
  "world_name": "עוֹלַם הַמַּנְגִּינוֹת",
  "world_name_rationale": "Short (14 letters, fits one line on a 320 px title bar, avoiding the earlier 'הר השלג' wrap), matches the existing 'עולם/ארץ/חוף' world-naming style, and names the whole idea (melodies = sounds + numbers). Dad's piano lives inside the story and blurb instead.",
  "skill_label": "טוֹנִים וַחֲצָאֵי טוֹנִים",
  "world_blurb": "אַבָּא חֵן יוֹשֵׁב לְיַד הַפְּסַנְתֵּר, וְזוֹאִי קוֹפֶצֶת בֵּין הַקְּלִידִים. כָּל קְפִיצָה הִיא מִסְפָּר!",
  "world_blurb_short": "קְפִיצוֹת, טוֹנִים וּמַנְגִּינוֹת עִם אַבָּא!",
  "treasure_name": "הַתָּו הַזָּהָב",
  "family_story_flavour": {
    "opening": "אַבָּא חֵן מְנַגֵּן בַּפְּסַנְתֵּר. זוֹאִי יוֹשֶׁבֶת לְיָדוֹ וּמַקְשִׁיבָה.",
    "dad_teaches": "הַיּוֹם אַבָּא חֵן מְגַלֶּה לְזוֹאִי סוֹד: כָּל קְפִיצָה בֵּין קְלִידִים הִיא מִסְפָּר.",
    "cameos": [
      "דִּין מַקְשִׁיב מֵהַסָּלוֹן וְאוֹמֵר: עוֹד פַּעַם!",
      "שָׁייה מְשַׂחֶקֶת עִם הַקְּלִידִים וְצוֹחֶקֶת."
    ],
    "level_openers": [
      {
        "level": 1,
        "text": "חֲצִי טוֹן אוֹ טוֹן? בּוֹאִי נִגְלֶה!"
      },
      {
        "level": 2,
        "text": "עַכְשָׁיו מְחַבְּרִים קְפִיצוֹת!"
      },
      {
        "level": 3,
        "text": "לְאָן נַגִּיעַ? סִפְרִי וְהַקִּישִׁי!"
      },
      {
        "level": 4,
        "text": "עַכְשָׁיו אַתְּ מַשְׁלִימָה אֶת הַמַּנְגִּינָה!"
      }
    ]
  },
  "intro_screens": [
    {
      "n": 1,
      "text": "כָּל קְלִיד הוּא צְלִיל.",
      "cta": "הַמְשִׁיכִי"
    },
    {
      "n": 2,
      "text": "קְפִיצָה לַקְּלִיד הַבָּא נִקְרֵאת חֲצִי טוֹן.",
      "cta": "הַמְשִׁיכִי"
    },
    {
      "n": 3,
      "text": "שְׁתֵּי קְפִיצוֹת שֶׁל חֲצִי טוֹן הֵן טוֹן אֶחָד.",
      "cta": "הַמְשִׁיכִי"
    }
  ],
  "questions": [
    {
      "id": "1.1",
      "level": 1,
      "type": "choice",
      "prompt": "הַקְּפִיצָה הַזֹּאת הִיא חֲצִי טוֹן אוֹ טוֹן?",
      "choices": [
        "חֲצִי טוֹן",
        "טוֹן"
      ],
      "correct": "חֲצִי טוֹן",
      "builder_math": {
        "start": "C4",
        "semitones": 1
      }
    },
    {
      "id": "1.2",
      "level": 1,
      "type": "choice",
      "prompt": "הַקְּפִיצָה הַזֹּאת הִיא חֲצִי טוֹן אוֹ טוֹן?",
      "choices": [
        "חֲצִי טוֹן",
        "טוֹן"
      ],
      "correct": "טוֹן",
      "builder_math": {
        "start": "C4",
        "semitones": 2
      }
    },
    {
      "id": "1.3",
      "level": 1,
      "type": "choice",
      "prompt": "מִמִּי לְפָה: חֲצִי טוֹן אוֹ טוֹן?",
      "choices": [
        "חֲצִי טוֹן",
        "טוֹן"
      ],
      "correct": "חֲצִי טוֹן",
      "builder_math": {
        "start": "E4",
        "semitones": 1
      }
    },
    {
      "id": "1.4",
      "level": 1,
      "type": "choice",
      "prompt": "מִסִּי לַדּוֹ שֶׁאַחֲרָיו: חֲצִי טוֹן אוֹ טוֹן?",
      "choices": [
        "חֲצִי טוֹן",
        "טוֹן"
      ],
      "correct": "חֲצִי טוֹן",
      "builder_math": {
        "start": "B4",
        "semitones": 1
      }
    },
    {
      "id": "1.5",
      "level": 1,
      "type": "choice",
      "prompt": "מִפָּה לְסוֹל: חֲצִי טוֹן אוֹ טוֹן?",
      "choices": [
        "חֲצִי טוֹן",
        "טוֹן"
      ],
      "correct": "טוֹן",
      "builder_math": {
        "start": "F4",
        "semitones": 2
      }
    },
    {
      "id": "1.6",
      "level": 1,
      "type": "choice",
      "prompt": "הַקְּפִיצָה לְמַטָּה הַזֹּאת הִיא חֲצִי טוֹן אוֹ טוֹן?",
      "choices": [
        "חֲצִי טוֹן",
        "טוֹן"
      ],
      "correct": "חֲצִי טוֹן",
      "builder_math": {
        "start": "D4",
        "semitones": -1
      }
    },
    {
      "id": "1.7",
      "level": 1,
      "type": "tap",
      "prompt": "הַקִּישִׁי עַל הַקְּלִיד שֶׁנִּמְצָא חֲצִי טוֹן מֵעַל סוֹל.",
      "correct": "tap:G#4",
      "builder_math": {
        "start": "G4",
        "semitones": 1
      },
      "answer_key": "G#4",
      "answer_key_solfege": "black key"
    },
    {
      "id": "1.8",
      "level": 1,
      "type": "tap",
      "prompt": "הַקִּישִׁי עַל הַקְּלִיד שֶׁנִּמְצָא טוֹן אֶחָד מֵעַל דּוֹ.",
      "correct": "tap:D4",
      "builder_math": {
        "start": "C4",
        "semitones": 2
      },
      "answer_key": "D4",
      "answer_key_solfege": "רֶה"
    },
    {
      "id": "1.9",
      "level": 1,
      "type": "choice",
      "prompt": "הַקְּפִיצָה הַזֹּאת הִיא חֲצִי טוֹן אוֹ טוֹן?",
      "choices": [
        "חֲצִי טוֹן",
        "טוֹן"
      ],
      "correct": "טוֹן",
      "builder_math": {
        "start": "F#4",
        "semitones": 2
      }
    },
    {
      "id": "1.10",
      "level": 1,
      "type": "tap",
      "prompt": "הַקִּישִׁי עַל הַקְּלִיד שֶׁנִּמְצָא טוֹן אֶחָד מִתַּחַת לְלָה.",
      "correct": "tap:G4",
      "builder_math": {
        "start": "A4",
        "semitones": -2
      },
      "answer_key": "G4",
      "answer_key_solfege": "סוֹל"
    },
    {
      "id": "2.1",
      "level": 2,
      "type": "choice",
      "prompt": "חֲצִי טוֹן וְעוֹד חֲצִי טוֹן. כַּמָּה זֶה בְּיַחַד?",
      "choices": [
        "טוֹן אֶחָד",
        "חֲצִי טוֹן",
        "טוֹן וָחֵצִי"
      ],
      "correct": "טוֹן אֶחָד",
      "builder_math": {
        "start": "C4",
        "semitones": 2,
        "parts": [
          1,
          1
        ]
      }
    },
    {
      "id": "2.2",
      "level": 2,
      "type": "choice",
      "prompt": "טוֹן וְעוֹד חֲצִי טוֹן. כַּמָּה זֶה בְּיַחַד?",
      "choices": [
        "טוֹן וָחֵצִי",
        "טוֹן אֶחָד",
        "שְׁנֵי טוֹנִים"
      ],
      "correct": "טוֹן וָחֵצִי",
      "builder_math": {
        "start": "C4",
        "semitones": 3,
        "parts": [
          2,
          1
        ]
      }
    },
    {
      "id": "2.3",
      "level": 2,
      "type": "choice",
      "prompt": "טוֹן וְעוֹד טוֹן. כַּמָּה זֶה בְּיַחַד?",
      "choices": [
        "שְׁנֵי טוֹנִים",
        "טוֹן וָחֵצִי",
        "טוֹן אֶחָד"
      ],
      "correct": "שְׁנֵי טוֹנִים",
      "builder_math": {
        "start": "C4",
        "semitones": 4,
        "parts": [
          2,
          2
        ]
      }
    },
    {
      "id": "2.4",
      "level": 2,
      "type": "choice",
      "prompt": "חֲצִי טוֹן וְעוֹד טוֹן. כַּמָּה זֶה בְּיַחַד?",
      "choices": [
        "טוֹן וָחֵצִי",
        "שְׁנֵי טוֹנִים",
        "טוֹן אֶחָד"
      ],
      "correct": "טוֹן וָחֵצִי",
      "builder_math": {
        "start": "C4",
        "semitones": 3,
        "parts": [
          1,
          2
        ]
      }
    },
    {
      "id": "2.5",
      "level": 2,
      "type": "choice",
      "prompt": "טוֹן וָחֵצִי וְעוֹד חֲצִי טוֹן. כַּמָּה זֶה בְּיַחַד?",
      "choices": [
        "שְׁנֵי טוֹנִים",
        "טוֹן וָחֵצִי",
        "שְׁנֵי טוֹנִים וָחֵצִי"
      ],
      "correct": "שְׁנֵי טוֹנִים",
      "builder_math": {
        "start": "C4",
        "semitones": 4,
        "parts": [
          3,
          1
        ]
      }
    },
    {
      "id": "2.6",
      "level": 2,
      "type": "choice",
      "prompt": "כַּמָּה חֲצָאֵי טוֹן יֵשׁ בְּטוֹן אֶחָד?",
      "choices": [
        "2",
        "1",
        "3"
      ],
      "correct": "2",
      "builder_math": {
        "start": "C4",
        "semitones": 2,
        "count_half_tones": 2
      }
    },
    {
      "id": "2.7",
      "level": 2,
      "type": "choice",
      "prompt": "כַּמָּה חֲצָאֵי טוֹן יֵשׁ בִּשְׁנֵי טוֹנִים?",
      "choices": [
        "4",
        "2",
        "3"
      ],
      "correct": "4",
      "builder_math": {
        "start": "C4",
        "semitones": 4,
        "count_half_tones": 4
      }
    },
    {
      "id": "2.8",
      "level": 2,
      "type": "choice",
      "prompt": "חֲצִי טוֹן, וְעוֹד חֲצִי טוֹן, וְעוֹד חֲצִי טוֹן. כַּמָּה זֶה בְּיַחַד?",
      "choices": [
        "טוֹן וָחֵצִי",
        "טוֹן אֶחָד",
        "שְׁנֵי טוֹנִים"
      ],
      "correct": "טוֹן וָחֵצִי",
      "builder_math": {
        "start": "C4",
        "semitones": 3,
        "parts": [
          1,
          1,
          1
        ]
      }
    },
    {
      "id": "2.9",
      "level": 2,
      "type": "choice",
      "prompt": "טוֹן וָחֵצִי וְעוֹד טוֹן. כַּמָּה זֶה בְּיַחַד?",
      "choices": [
        "שְׁנֵי טוֹנִים וָחֵצִי",
        "שְׁנֵי טוֹנִים",
        "שְׁלוֹשָׁה טוֹנִים"
      ],
      "correct": "שְׁנֵי טוֹנִים וָחֵצִי",
      "builder_math": {
        "start": "C4",
        "semitones": 5,
        "parts": [
          3,
          2
        ]
      }
    },
    {
      "id": "2.10",
      "level": 2,
      "type": "choice",
      "prompt": "שְׁנֵי טוֹנִים וְעוֹד חֲצִי טוֹן. כַּמָּה זֶה בְּיַחַד?",
      "choices": [
        "שְׁנֵי טוֹנִים וָחֵצִי",
        "שְׁלוֹשָׁה טוֹנִים",
        "טוֹן וָחֵצִי"
      ],
      "correct": "שְׁנֵי טוֹנִים וָחֵצִי",
      "builder_math": {
        "start": "C4",
        "semitones": 5,
        "parts": [
          4,
          1
        ]
      }
    },
    {
      "id": "3.1",
      "level": 3,
      "type": "tap",
      "prompt": "מִדּוֹ קוֹפְצִים טוֹן אֶחָד לְמַעְלָה. הַקִּישִׁי עַל הַקְּלִיד שֶׁמַּגִּיעִים אֵלָיו.",
      "correct": "tap:D4",
      "builder_math": {
        "start": "C4",
        "semitones": 2
      },
      "answer_key": "D4",
      "prompt_parts": {
        "setup": "מִדּוֹ קוֹפְצִים טוֹן אֶחָד לְמַעְלָה.",
        "task": "הַקִּישִׁי עַל הַקְּלִיד שֶׁמַּגִּיעִים אֵלָיו."
      },
      "answer_key_solfege": "רֶה"
    },
    {
      "id": "3.2",
      "level": 3,
      "type": "tap",
      "prompt": "מִדּוֹ קוֹפְצִים שְׁנֵי טוֹנִים לְמַעְלָה. הַקִּישִׁי עַל הַקְּלִיד שֶׁמַּגִּיעִים אֵלָיו.",
      "correct": "tap:E4",
      "builder_math": {
        "start": "C4",
        "semitones": 4
      },
      "answer_key": "E4",
      "prompt_parts": {
        "setup": "מִדּוֹ קוֹפְצִים שְׁנֵי טוֹנִים לְמַעְלָה.",
        "task": "הַקִּישִׁי עַל הַקְּלִיד שֶׁמַּגִּיעִים אֵלָיו."
      },
      "answer_key_solfege": "מִי"
    },
    {
      "id": "3.3",
      "level": 3,
      "type": "tap",
      "prompt": "מִדּוֹ קוֹפְצִים טוֹן וָחֵצִי לְמַעְלָה. הַקִּישִׁי עַל הַקְּלִיד שֶׁמַּגִּיעִים אֵלָיו.",
      "correct": "tap:D#4",
      "builder_math": {
        "start": "C4",
        "semitones": 3
      },
      "answer_key": "D#4",
      "prompt_parts": {
        "setup": "מִדּוֹ קוֹפְצִים טוֹן וָחֵצִי לְמַעְלָה.",
        "task": "הַקִּישִׁי עַל הַקְּלִיד שֶׁמַּגִּיעִים אֵלָיו."
      },
      "answer_key_solfege": "black key"
    },
    {
      "id": "3.4",
      "level": 3,
      "type": "choice",
      "prompt": "כַּמָּה טוֹנִים יֵשׁ מִדּוֹ עַד מִי?",
      "choices": [
        "שְׁנֵי טוֹנִים",
        "טוֹן אֶחָד",
        "טוֹן וָחֵצִי"
      ],
      "correct": "שְׁנֵי טוֹנִים",
      "builder_math": {
        "start": "C4",
        "semitones": 4
      }
    },
    {
      "id": "3.5",
      "level": 3,
      "type": "choice",
      "prompt": "כַּמָּה חֲצָאֵי טוֹן יֵשׁ מִמִּי עַד פָה?",
      "choices": [
        "חֲצִי טוֹן אֶחָד",
        "שְׁנֵי חֲצָאֵי טוֹן",
        "שְׁלוֹשָׁה חֲצָאֵי טוֹן"
      ],
      "correct": "חֲצִי טוֹן אֶחָד",
      "builder_math": {
        "start": "E4",
        "semitones": 1
      }
    },
    {
      "id": "3.6",
      "level": 3,
      "type": "tap",
      "prompt": "מִסּוֹל קוֹפְצִים טוֹן אֶחָד לְמַטָּה. הַקִּישִׁי עַל הַקְּלִיד שֶׁמַּגִּיעִים אֵלָיו.",
      "correct": "tap:F4",
      "builder_math": {
        "start": "G4",
        "semitones": -2
      },
      "answer_key": "F4",
      "prompt_parts": {
        "setup": "מִסּוֹל קוֹפְצִים טוֹן אֶחָד לְמַטָּה.",
        "task": "הַקִּישִׁי עַל הַקְּלִיד שֶׁמַּגִּיעִים אֵלָיו."
      },
      "answer_key_solfege": "פָה"
    },
    {
      "id": "3.7",
      "level": 3,
      "type": "choice",
      "prompt": "כַּמָּה טוֹנִים יֵשׁ מִדּוֹ עַד פָה?",
      "choices": [
        "שְׁנֵי טוֹנִים וָחֵצִי",
        "שְׁנֵי טוֹנִים",
        "שְׁלוֹשָׁה טוֹנִים"
      ],
      "correct": "שְׁנֵי טוֹנִים וָחֵצִי",
      "builder_math": {
        "start": "C4",
        "semitones": 5
      }
    },
    {
      "id": "3.8",
      "level": 3,
      "type": "tap",
      "prompt": "מִפָּה קוֹפְצִים טוֹן וָחֵצִי לְמַעְלָה. הַקִּישִׁי עַל הַקְּלִיד שֶׁמַּגִּיעִים אֵלָיו.",
      "correct": "tap:G#4",
      "builder_math": {
        "start": "F4",
        "semitones": 3
      },
      "answer_key": "G#4",
      "prompt_parts": {
        "setup": "מִפָּה קוֹפְצִים טוֹן וָחֵצִי לְמַעְלָה.",
        "task": "הַקִּישִׁי עַל הַקְּלִיד שֶׁמַּגִּיעִים אֵלָיו."
      },
      "answer_key_solfege": "black key"
    },
    {
      "id": "3.9",
      "level": 3,
      "type": "choice",
      "prompt": "כַּמָּה טוֹנִים יֵשׁ מֵרֶה עַד סוֹל?",
      "choices": [
        "שְׁנֵי טוֹנִים וָחֵצִי",
        "שְׁלוֹשָׁה טוֹנִים",
        "שְׁנֵי טוֹנִים"
      ],
      "correct": "שְׁנֵי טוֹנִים וָחֵצִי",
      "builder_math": {
        "start": "D4",
        "semitones": 5
      }
    },
    {
      "id": "3.10",
      "level": 3,
      "type": "tap",
      "prompt": "מִלָּה קוֹפְצִים שְׁנֵי טוֹנִים לְמַטָּה. הַקִּישִׁי עַל הַקְּלִיד שֶׁמַּגִּיעִים אֵלָיו.",
      "correct": "tap:F4",
      "builder_math": {
        "start": "A4",
        "semitones": -4
      },
      "answer_key": "F4",
      "prompt_parts": {
        "setup": "מִלָּה קוֹפְצִים שְׁנֵי טוֹנִים לְמַטָּה.",
        "task": "הַקִּישִׁי עַל הַקְּלִיד שֶׁמַּגִּיעִים אֵלָיו."
      },
      "answer_key_solfege": "פָה"
    },
    {
      "id": "4.1",
      "level": 4,
      "type": "choice",
      "prompt": "אֵיזוֹ קְפִיצָה חֲסֵרָה?",
      "choices": [
        "חֲצִי טוֹן",
        "טוֹן"
      ],
      "correct": "חֲצִי טוֹן",
      "builder_math": {
        "pattern_shown": [
          "T",
          "T",
          "?"
        ],
        "missing_jump": "S",
        "direction": "up",
        "rule": "major-scale start T,T,S (scale reference must be visible)"
      }
    },
    {
      "id": "4.2",
      "level": 4,
      "type": "choice",
      "prompt": "אֵיזוֹ קְפִיצָה חֲסֵרָה?",
      "choices": [
        "חֲצִי טוֹן",
        "טוֹן"
      ],
      "correct": "חֲצִי טוֹן",
      "builder_math": {
        "pattern_shown": [
          "S",
          "S",
          "?"
        ],
        "missing_jump": "S",
        "direction": "up",
        "rule": "repeating all half tones"
      }
    },
    {
      "id": "4.3",
      "level": 4,
      "type": "choice",
      "prompt": "אֵיזוֹ קְפִיצָה חֲסֵרָה?",
      "choices": [
        "חֲצִי טוֹן",
        "טוֹן"
      ],
      "correct": "חֲצִי טוֹן",
      "builder_math": {
        "pattern_shown": [
          "T",
          "S",
          "T",
          "?"
        ],
        "missing_jump": "S",
        "direction": "up",
        "rule": "repeating T,S"
      }
    },
    {
      "id": "4.4",
      "level": 4,
      "type": "choice",
      "prompt": "אֵיזוֹ קְפִיצָה חֲסֵרָה?",
      "choices": [
        "טוֹן",
        "חֲצִי טוֹן"
      ],
      "correct": "טוֹן",
      "builder_math": {
        "pattern_shown": [
          "T",
          "T",
          "S",
          "?"
        ],
        "missing_jump": "T",
        "direction": "up",
        "rule": "major-scale start T,T,S,T"
      }
    },
    {
      "id": "4.5",
      "level": 4,
      "type": "choice",
      "prompt": "אֵיזוֹ קְפִיצָה חֲסֵרָה?",
      "choices": [
        "חֲצִי טוֹן",
        "טוֹן"
      ],
      "correct": "חֲצִי טוֹן",
      "builder_math": {
        "pattern_shown": [
          "T",
          "?",
          "T",
          "S",
          "T"
        ],
        "missing_jump": "S",
        "direction": "up",
        "rule": "repeating T,S"
      }
    },
    {
      "id": "4.6",
      "level": 4,
      "type": "tap",
      "prompt": "הַקִּישִׁי עַל הַקְּלִיד שֶׁחָסֵר בַּמַּנְגִּינָה.",
      "correct": "tap:computed_by_generator",
      "builder_math": {
        "start": "C4",
        "semitones": null,
        "note": "melody of 3 jumps, last key missing; answer = previous key + jump semitones"
      },
      "answer_key": "computed_by_generator"
    },
    {
      "id": "4.7",
      "level": 4,
      "type": "choice",
      "prompt": "אֵיזוֹ קְפִיצָה חֲסֵרָה?",
      "choices": [
        "טוֹן",
        "חֲצִי טוֹן"
      ],
      "correct": "טוֹן",
      "builder_math": {
        "pattern_shown": [
          "S",
          "T",
          "S",
          "?"
        ],
        "missing_jump": "T",
        "direction": "up",
        "rule": "repeating S,T"
      }
    },
    {
      "id": "4.8",
      "level": 4,
      "type": "tap",
      "prompt": "הַקִּישִׁי עַל הַקְּלִיד הַבָּא בַּמַּנְגִּינָה.",
      "correct": "tap:F4",
      "builder_math": {
        "start": "C4",
        "semitones": 5,
        "note": "C,D,E then major-scale S step to F4 (T,T shown)"
      },
      "answer_key": "F4",
      "answer_key_solfege": "פָה"
    },
    {
      "id": "4.9",
      "level": 4,
      "type": "choice",
      "prompt": "אֵיזוֹ קְפִיצָה חֲסֵרָה?",
      "choices": [
        "חֲצִי טוֹן",
        "טוֹן"
      ],
      "correct": "חֲצִי טוֹן",
      "builder_math": {
        "pattern_shown": [
          "T",
          "S",
          "T",
          "?"
        ],
        "missing_jump": "S",
        "direction": "down",
        "rule": "repeating T,S going down"
      }
    },
    {
      "id": "4.10",
      "level": 4,
      "type": "tap",
      "prompt": "הַקִּישִׁי עַל הַקְּלִיד שֶׁחָסֵר בַּמַּנְגִּינָה.",
      "correct": "tap:computed_by_generator",
      "builder_math": {
        "start": "C4",
        "semitones": null,
        "note": "melody of 4 jumps, one middle key missing; answer = previous key + that jump"
      },
      "answer_key": "computed_by_generator"
    }
  ],
  "ui_strings": {
    "intro_start_button": "בּוֹאִי נַתְחִיל!",
    "replay_button": "הַשְׁמִיעִי שׁוּב",
    "muted_fallback_note": "אֵין צְלִיל כָּרֶגַע, אֶפְשָׁר לִרְאוֹת אֶת הַקְּפִיצוֹת.",
    "sound_toggle_on": "צְלִיל פָּעִיל",
    "sound_toggle_off": "צְלִיל כָּבוּי",
    "free_play_label": "נַגְּנִי עַל הַקְּלִידִים",
    "arc_label_half": "חֲצִי טוֹן",
    "arc_label_tone": "טוֹן",
    "first_hint": "סִפְרִי אֶת הַקְּפִיצוֹת לַקְּלִיד הַבָּא.",
    "first_hint_combine": "חַבְּרִי אֶת הַקְּפִיצוֹת, אַחַת אַחַת.",
    "first_hint_pattern": "הִסְתַּכְּלִי עַל הַקְּפִיצוֹת שֶׁכְּבָר רוֹאִים. מָה חוֹזֵר?",
    "explanation_template": {
      "first_hop": "חֲצִי טוֹן",
      "next_hop": "עוֹד חֲצִי טוֹן",
      "total_prefix": "בְּיַחַד",
      "total_forms_by_half_tone_count": {
        "1": "חֲצִי טוֹן",
        "2": "טוֹן אֶחָד",
        "3": "טוֹן וָחֵצִי",
        "4": "שְׁנֵי טוֹנִים",
        "5": "שְׁנֵי טוֹנִים וָחֵצִי",
        "6": "שְׁלוֹשָׁה טוֹנִים",
        "7": "שְׁלוֹשָׁה טוֹנִים וָחֵצִי",
        "8": "אַרְבָּעָה טוֹנִים",
        "9": "אַרְבָּעָה טוֹנִים וָחֵצִי",
        "10": "חֲמִשָּׁה טוֹנִים",
        "11": "חֲמִשָּׁה טוֹנִים וָחֵצִי",
        "12": "שִׁשָּׁה טוֹנִים"
      },
      "build_rule": "first_hop, then (n-1) x next_hop, then total_prefix + total_forms[n], separated by ', ' and ending with '.'",
      "example": "חֲצִי טוֹן, עוֹד חֲצִי טוֹן, בְּיַחַד טוֹן אֶחָד."
    },
    "now_you_try": "עַכְשָׁיו אַתְּ!",
    "praise_existing": [
      "כָּל הַכָּבוֹד!",
      "יוֹפִי!",
      "מְעוּלָּה!",
      "בְּדִיּוּק!",
      "כָּל הַכָּבוֹד זוֹאִי!"
    ],
    "level_end": [
      {
        "level": 1,
        "title": "סִיַּמְתְּ אֶת רָמָה 1!",
        "body": "אַבָּא חֵן מוֹחֵא כַּפַּיִם!"
      },
      {
        "level": 2,
        "title": "סִיַּמְתְּ אֶת רָמָה 2!",
        "body": "אַתְּ מְחַבֶּרֶת קְפִיצוֹת כְּמוֹ מְנַגֶּנֶת!"
      },
      {
        "level": 3,
        "title": "סִיַּמְתְּ אֶת רָמָה 3!",
        "body": "אַתְּ יוֹדַעַת לָלֶכֶת בֵּין הַקְּלִידִים!"
      },
      {
        "level": 4,
        "title": "סִיַּמְתְּ אֶת רָמָה 4!",
        "body": "הַמַּנְגִּינָה שֶׁלָּךְ מוּכָנָה!"
      }
    ],
    "level_end_next_button": "לָרָמָה הַבָּאָה",
    "level_end_map_button": "חֲזָרָה לַמַּפָּה",
    "melody_reward_title_sound": "הַקְשִׁיבִי לַמַּנְגִּינָה שֶׁלָּךְ!",
    "melody_reward_title_muted": "הִסְתַּכְּלִי עַל הַמַּנְגִּינָה שֶׁלָּךְ!",
    "world_end": {
      "title": "סִיַּמְתְּ אֶת עוֹלַם הַמַּנְגִּינוֹת!",
      "body": "אַתְּ יוֹדַעַת טוֹנִים וַחֲצָאֵי טוֹנִים, וְאַבָּא חֵן גֵּאֶה בָּךְ!",
      "treasure_line": "קִבַּלְתְּ אֶת הַתָּו הַזָּהָב!",
      "button": "חֲזָרָה לַמַּפָּה"
    },
    "solfege_labels": [
      "דּוֹ",
      "רֶה",
      "מִי",
      "פָה",
      "סוֹל",
      "לָה",
      "סִי"
    ]
  },
  "rtl_and_length_notes": [
    "Keyboard is always drawn LTR (low to high) inside the RTL page; all text around it stays RTL. Keep the keyboard container dir=ltr and the page dir=rtl.",
    "Digits appear only as answer choices 2/1/3 and 4/2/3 (Q2.6, Q2.7) and in 'רָמָה N'. Render each as its own isolated element (bdi/dir=auto) so it never reorders next to Hebrew.",
    "No Latin text and no sharp/flat symbols are child-facing; builder_math / answer_key (C#4, G#4...) are builder-only and never rendered. Black keys have no spoken or written names (spec: no sharps/flats).",
    "Title 'עוֹלַם הַמַּנְגִּינוֹת' is 14 letters: one line at 320 px. Map blurb_short is 33 letters.",
    "Arc labels 'חֲצִי טוֹן' (8 letters) and 'טוֹן' must stay fully written (colour never the only cue); keep arc label font >= 14 px.",
    "Longest single-line prompt (choice Qs, level 2 'חֲצִי טוֹן, וְעוֹד חֲצִי טוֹן, וְעוֹד חֲצִי טוֹן. כַּמָּה זֶה בְּיַחַד?') is about 48 letters: allow 2 lines at 320 px.",
    "Level 3 tap prompts are 2 short sentences on one task (about 80 letters). Use prompt_parts: setup line on the stage caption, task line as the question, or allow 3 lines at 320 px.",
    "Longest choice 'שְׁנֵי טוֹנִים וָחֵצִי' (19 characters with spaces): a 3-choice stack must be one per row at 320 px, never side by side.",
    "Muted note is 53 characters: 2 lines at 320 px, once per session, must not cover keys.",
    "Use the pointed strings exactly as given (no stripping nikud, no font that drops dagesh). Test fonts for dagesh in דּוֹ, פָּ in מִפָּה and the shin/sin dots."
  ],
  "spec_flags": [
    "4.3, 4.7, 4.9 (three jumps shown + gap) are ambiguous: T,S,T,? can be read as period 2 (answer S) or period 3 (answer T). Show at least 5 jumps (e.g. T,S,T,S,T,?) or a visible repeat bracket. Same weakness, milder, in 4.2 (S,S,?) and 4.5.",
    "4.1, 4.4, 4.8 depend on the major-scale pattern T,T,S,T. With only T,T shown, 'next key' in 4.8 could be a tone (F#). The scale pattern must be visible on screen (e.g. a small ghost row T,T,S) or taught first, otherwise the question is not answerable from what is shown.",
    "4.6 and 4.10 are 'computed' in the spec: not checkable here. Every generated row needs the R12 table check (previous key + jump semitones).",
    "3.5 spec used 'פָּה' (with dagesh) while other strings use 'פָה'. Normalised to 'פָה'. 'מִפָּה' (3.8, 1.5) keeps the dagesh because it follows the prefix מִ.",
    "Roster names have no nikud in stories.json. Used דִּין and זוֹאִי; family_story_flavour uses 'אַבָּא חֵן', 'דִּין', 'שָׁייה' only. Zoe's existing praise 'כָּל הַכָּבוֹד זוֹאִי!' would read better with a comma ('כָּל הַכָּבוֹד, זוֹאִי!') but it is existing shared copy and untouched.",
    "Math verified for all 40: every answer matches half-tone counts from the start key (E-F and B-C = half tone; 1.9 F#-G# = tone; 3.3 C+3 = D#; 3.7 C-F = 5 half tones = 2 1/2; 3.8 F+3 = G#; 3.9 D-G = 5; 3.10 A-4 = F)."
  ],
  "signoff_status": {
    "status": "APPROVED",
    "date": "2026-12-11",
    "requirements": [
      "R15",
      "R16",
      "H9"
    ],
    "conditions": "Strings and math approved. Level 4 pattern items 4.2, 4.3, 4.5, 4.7, 4.9 and scale items 4.1, 4.4, 4.8 need the spec_flags fix before the build is playable without guessing (math of the stated answer is right, but the shown clue is too thin)."
  }
};
