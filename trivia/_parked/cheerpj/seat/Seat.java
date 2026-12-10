/*
 * Seat.java — the browser seat for the Trivia Game · ozhunga.com/trivia/ · 29 Nov 2026
 * ──────────────────────────────────────────────────────────────────────────
 * FOR HUMANS: this is NOT part of the game. The game is Cooper's and Jaims's
 * TriviaGame.jar, byte for byte the one in ~/Desktop/cs1410/Trivia/phase3/.
 * Nothing in it was changed. This file only gets the room ready, then hands
 * the game the keys.
 *
 * WHY IT EXISTS: in the browser (CheerpJ) the page's files are served under
 * /app/, and /app/ is read-only. FileHandler (hand-off 7) already knows what to
 * do when it runs from a jar: it reads a missing txt from inside the jar and
 * SAVES TO A COPY BESIDE THE JAR. So the only thing the browser needs is for
 * the jar to sit somewhere writable. Seat copies TriviaGame.jar from /app/trivia/
 * to /files/trivia/ (CheerpJ's store in the browser's IndexedDB, which keeps
 * what Java writes between visits) and starts it from there. The game then
 * saves highscores.txt beside it, in /files/trivia/, by its own logic.
 *
 * The jar is copied again on every start (888 KB), so a new jar on the site is
 * always the one that runs; the txt files beside it are never touched here.
 *
 * ROADS TRIED FIRST, 29 Nov, so nobody walks them again:
 *  - user.dir=/files/trivia (cheerpjInit javaProperties) + copying the txt files
 *    to src/triviaGame/: in CheerpJ, user.dir changes what getAbsolutePath()
 *    PRINTS but not where a relative File actually resolves. mkdirs() came back
 *    false and the copy landed nowhere. Absolute paths only, here.
 *
 * FOR AI: if the game ever saves in a browser-friendly place by itself, this
 * file can go to _recycle/ and the page can call cheerpjRunJar directly.
 * Build: javac --release 11 -d out Seat.java && jar cfe ../seat.jar Seat -C out .
 *   (his shell has a `jar` FUNCTION; use $(/usr/libexec/java_home)/bin/jar)
 * Made with AI assistance (Claude), for Jaims.
 */
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.URL;
import java.net.URLClassLoader;

public class Seat
{
	// the page passes these two in (see trivia/index.html); these are the defaults
	static String served = "/app/trivia/TriviaGame.jar";   // read-only, from the web server
	static String room   = "/files/trivia";                // writable, kept in this browser

	public static void main(String[] args) throws Exception
	{
		if (args.length >= 2)
		{
			served = args[0];
			room = args[1];
		}

		File folder = new File(room);
		if (!folder.isDirectory())
		{
			System.out.println("SEAT mkdir " + folder + ": " + folder.mkdirs());
		}

		File jar = new File(folder, "TriviaGame.jar");
		try (InputStream in = new FileInputStream(served); OutputStream out = new FileOutputStream(jar))
		{
			in.transferTo(out);
		}
		System.out.println("SEAT jar " + jar + " (" + jar.length() + " bytes)");
		for (String name : new String[] { "questions.txt", "highscores.txt" })
		{
			File beside = new File(folder, name);
			System.out.println("SEAT " + beside + (beside.exists() ? " (saved here, " + beside.length() + " bytes)" : " (not yet: the jar's own copy is read)"));
		}

		// start the game from the writable copy: FileHandler's jarFolder() is now /files/trivia
		URLClassLoader loader = new URLClassLoader(new URL[] { jar.toURI().toURL() }, Seat.class.getClassLoader());
		Thread.currentThread().setContextClassLoader(loader);
		Class.forName("triviaGame.TriviaGUI", true, loader).getMethod("main", String[].class).invoke(null, (Object) new String[0]);

		// TriviaGUI places its window at (100, 100), right for a desktop. In the page,
		// Java's screen is the stage box (16:10, at most 1280 wide), so put the window
		// in the corner and fit it to that screen. Queued after main's own
		// invokeLater, so the window exists by the time this runs.
		java.awt.EventQueue.invokeLater(() -> {
			for (java.awt.Frame frame : java.awt.Frame.getFrames())
			{
				java.awt.Rectangle screen = frame.getGraphicsConfiguration().getBounds();
				frame.setBounds(0, 0, Math.min(1280, screen.width), Math.min(800, screen.height));
				frame.validate();
			}
		});
	}
}
