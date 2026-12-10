// tiptap-templates.js — BAKED-IN document templates for the 📄 tiptap card. loaded before tiptap.js.
// CLEAN BLANKS — real fill-in scaffolds (résumé · cover letter · memo · business plan), jar's voice as the
// friendly guide. type right over them; the coder/writer can sharpen a line; 🖨 File → Print → Save as PDF.
// StarterKit-safe HTML only (h1/h2/h3 · p · ul/li · b/i · hr). pick one → opens as a new tab.

window.TIPTAP_TEMPLATES = [
  {
    key: 'resume', label: '📄  résumé', name: 'résumé',
    html: `
      <h1>Your Name</h1>
      <p><i>City, State · your title · email@you.com · (555) 555-5555 · yoursite.com</i></p>

      <h2>Summary</h2>
      <p>Two or three lines on who you are and what you do best. Lead with the one thing you want them to remember — recruiters skim, so put it first.</p>

      <h2>Experience</h2>
      <h3>Most recent title — Company · 20XX–present</h3>
      <p>What you owned, and what came of it. A number lands harder than an adjective ("cut load time 40%," "ran a team of six").</p>
      <h3>Previous title — Company · 20XX–20XX</h3>
      <p>One or two lines — only what's relevant to the job you're after.</p>

      <h2>Education</h2>
      <p>Degree · School · year. (Leave it off if your work speaks louder.)</p>

      <h2>Skills</h2>
      <p>The honest list: tools, languages, the things you'd be glad to be asked about in an interview.</p>

      <p><i>This is a blank — type right over it. Ask the coder or writer to sharpen a line, then 🖨 File → Print → Save as PDF. — jar</i></p>
    `,
  },
  {
    key: 'cover', label: '✉️  cover letter', name: 'cover letter',
    html: `
      <h1>Cover Letter</h1>
      <p><i>Your Name · City · email@you.com · yoursite.com</i></p>
      <p>Dear Hiring Team,</p>
      <p><b>Lead with the thing</b>, because they're busy — one sentence on what you do and why you're writing.</p>
      <p><b>Then the proof:</b> a short paragraph on the work that backs it up. Pick the one or two things most relevant to this role; don't recite the résumé, point at it.</p>
      <p><b>Then the fit:</b> a line on why this team, specifically. Make it clear you read the posting.</p>
      <p><b>Close short and warm:</b> thank them, say you'd welcome the conversation.</p>
      <p>Warmly,<br>Your Name</p>
      <p><i>A blank — type over it. The writer can help you find the opening line. — jar</i></p>
    `,
  },
  {
    key: 'memo', label: '📋  memo', name: 'memo',
    html: `
      <h1>Memo</h1>
      <p><b>To:</b> [who]<br><b>From:</b> [you]<br><b>Date:</b> [date]<br><b>Re:</b> [the one thing this is about]</p>
      <hr>
      <p><b>Summary.</b> The whole memo in two sentences — the situation and the ask. If they read only this, they should know what you want.</p>
      <p><b>Background.</b> What they need to know to follow you. Facts first, opinions later.</p>
      <p><b>Options.</b> What you considered, and the trade-offs. Numbers where you have them.</p>
      <p><b>Recommendation.</b> The clear ask and the next step — one sentence.</p>
      <p><i>A blank — type over it. 🖨 to print. — jar</i></p>
    `,
  },
  {
    key: 'plan', label: '📊  business plan', name: 'business plan',
    html: `
      <h1>Business Plan — [Your Company]</h1>
      <p><i>[entity type] · [founder(s)] · [city] · [date]</i></p>

      <h2>1. The one-liner</h2>
      <p>What you do, for whom, in a sentence a stranger would repeat back correctly.</p>

      <h2>2. The problem</h2>
      <p>The pain you solve, and who feels it — real, specific, and big enough that people pay to make it stop.</p>

      <h2>3. The solution</h2>
      <p>Your product, and why it's better — not just different.</p>

      <h2>4. Market</h2>
      <p>Who buys, roughly how many of them there are, and how you reach them.</p>

      <h2>5. Model</h2>
      <p>How the money works: price, the unit economics, the path to break-even.</p>

      <h2>6. Competition</h2>
      <p>Who else does this, and your honest edge — the moat.</p>

      <h2>7. The ask</h2>
      <p>What you need (money, people, time) and what it buys.</p>

      <p><i>A blank scaffold — type over each section. The writer can tighten the one-liner; the coder can build the deck. 🖨 to PDF. — jar</i></p>
    `,
  },
]
