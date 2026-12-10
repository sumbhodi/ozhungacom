# _parked/cheerpj: the Java-in-the-browser version · parked 29 Nov 2026

Parked, not dead. This is the version of /trivia/ that ran the real TriviaGame.jar in the
page with CheerpJ 5.0. It worked locally and on a server that refuses HTTP Range
(index.html loads both jars into /str/ for that reason).

Jaims, 29 Nov ~19:15: "can we just re write it in html? seems easy enough, we have all the
assets and rules." So /trivia/index.html is a plain HTML/CSS/JS port now, and this folder
holds the road we did not take:

- index.html  the CheerpJ page (a dated CORRECTION in its header explains the /str/ road)
- seat/Seat.java and seat.jar  the launcher that copied the jar into CheerpJ's /files/ store so
  FileHandler could save beside it. Read Seat.java's header for the roads tried first.

To bring it back: move these files up a level and put trivia/index.html here instead.
It needs TriviaGame.jar beside it, which stays in /trivia/ as the download.
