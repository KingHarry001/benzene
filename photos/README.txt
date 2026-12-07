HOW TO ADD PHOTOS
Drop the original photos into these folders. The site compresses and shows them automatically.
Two underscores (__) separate the parts of a file name. One underscore (_) is a space.

photos/sat/          Name__score__year[__school]     Ada_Obi__1520__2025__Harvard.jpg     (SAT score, 400-1600)
photos/jupeb/        Name__points__year[__school]    Sade_Ola__16__2026__UI.jpg           (JUPEB points, max 16)
photos/utme-300/     Name__score__year[__school]     Ada_Obi__335__2020.jpg               (UTME score, 300+)
photos/cgpa-5/       Name__5.0__year[__school]       Bayo_K__5.0__2024__UNILAG.jpg        (100 level, 5.0 CGPA)
photos/first-class/  Name__year[__school]            Chi_Eze__2025__UNILAG.jpg
                     or Name__CGPA__year[__school]   Chi_Eze__4.85__2025__UNILAG.jpg      (CGPA is optional)

photos/awards/       Name__Award__year[__school]     Ada_Obi__AMSUL_Business_Pitch_Winner__2026__UNILAG.jpg
                     (add a .txt with the same name for the story)

Two students with the same name and score? Add ~2, ~3 at the very end: Favour__16~2.jpg

The build warns you if a file name does not fit (for example a JUPEB score above 16).

OPTIONAL
- Student story: add a text file with the SAME name as the photo, e.g. Ada_Obi__335__2020.txt
  (a few sentences; it shows beside the photo and on the student's page).
- Home page background: put 1 or more wide photos in photos/hero/ (a different one shows each visit).
- Logo: the build downloads the official logo from benzenetutorials.org by itself (needs internet).
  To use your own, put logo.png (or .svg / .jpg) directly in photos/. It also becomes the browser icon and link-preview image.
- Name, tagline, colours and contact links: edit site.json in the main folder.

PORTRAIT TIP: plain background, head and shoulders, face in the upper-middle of the photo.
The site crops thumbnails around the face area automatically.
