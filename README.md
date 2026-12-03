# Memorial Drafting Desk for Microsoft Word

A Word add-in that adds a **Memorial Desk** button to Word's **Home** tab. It opens a side panel that works on the document you have open.

| Tab | What it does |
|---|---|
| **Check** | Reads the document and its footnotes. It flags citations not in the register, unverified authorities, factual paragraphs with no exhibit cited, defined terms used before definition or in variant forms, unanswered opponent arguments, breaches of the word limit and the approaching deadline. Click an issue to jump to it. |
| **Register** | Keeps the exhibits (C-/R-), authorities (CL-/RL-), witness statements (CWS-/RWS-) and expert reports (CER-/RER-). **Cite** inserts the number at the cursor. **Footnote** inserts a footnote citing the item. ↑ ↓ + ✕ renumber the register and rewrite every matching reference in the text and footnotes. A reference to a deleted item becomes `[DELETED:C‑3]` so it cannot silently point at the wrong document. It can also insert a filing index as a Word table. |
| **Rebuttals** | Log each argument of the other side. Select the passage that answers it and click **Link selection**. **Go to answer** jumps back to it later. |
| **Clauses** | Standard passages in English and Arabic, inserted with real footnotes. **Save selected text as a clause** adds your own. |
| **Setup** | Side, language, PO1 word limit and deadline, defined terms to police, skeleton headings, and import from the Memorial Drafting Desk web app. |

The register and settings are stored **inside the .docx**, so they travel with the file. Save the document to keep them. No client data is stored on the web server; it serves only the add-in's code.

Requirements: Microsoft 365 Word (Windows or Mac), Word 2019 or later, or Word on the web. Footnote features need Word 2021, Microsoft 365 or Word on the web.

---

## Installing

An Office add-in is a small web page that Word loads. Installing it takes two steps:

1. Put these files on a web address that starts with **https://**.
2. Give Word the `manifest.xml` file.

### Step 1: host the files (choose one)

**Option A: your firm's IT team (recommended for firm-wide use).** Give IT this folder. They can host it on any HTTPS web server, SharePoint-adjacent site or Azure Static Web App.

**Option B: GitHub Pages (free, about 10 minutes).**
1. Create a free account at github.com, then a new **public** repository, e.g. `memorial-desk`.
2. Choose **Add file → Upload files** and upload everything in this folder, including the `assets` folder.
3. Go to **Settings → Pages**. Under "Branch" choose `main` and `/ (root)`, then Save. After a minute your address is `https://YOUR-GITHUB-NAME.github.io/memorial-desk`.

### Step 2: point the manifest at that address

Open `manifest.xml` in Notepad (or TextEdit). Use **Replace All** to change `YOUR-HOST` to your address **without** `https://` and without a final slash, for example:

`YOUR-HOST` → `yourname.github.io/memorial-desk`

Save the file.

### Step 3: add it to Word

- **Whole firm (IT):** Microsoft 365 admin center → **Settings → Integrated apps → Upload custom apps** → choose "Office Add-in" and upload `manifest.xml`. The button then appears for the users IT selects.
- **Word on the web, Windows or Mac (just you):** **Home → Add-ins → More Add-ins → My Add-ins → Upload My Add-in**, then choose `manifest.xml`. If "Upload My Add-in" is missing, your organisation has switched it off; use the IT route.
- **Mac alternative:** copy `manifest.xml` into `~/Library/Containers/com.microsoft.Word/Data/Documents/wef` (create the `wef` folder if needed) and restart Word.

The **Memorial Desk** button now appears at the right-hand end of the **Home** tab.

---

## Working with the Desk web app

The two share data in both directions.

- **From the Desk into Word:** in the Desk, use **Export & backup → Download backup**. In Word, go to **Setup → Bring in data from the Desk** and choose that file. The matter's register, rebuttals, defined terms and PO1 limits are copied into the document.
- **From Word into the Desk:** in the Desk, click **Upload Word** (Draft tab) and choose the .docx. Its headings, paragraphs and footnotes become the draft. If the add-in was used on that document, the Desk offers to bring in the register, rebuttals and terms the add-in saved inside it.

## Tips

- Headings are recognised by Word's built-in **Heading 1–3** styles or by outline level. A Heading 1 containing "Facts" or «الوقائع» marks a facts section for the evidence check.
- To mark a factual paragraph as needing no citation, include `[no citation]` in it temporarily, or ignore the flag.
- Renumbering edits the document directly. Word's **Undo** (Ctrl+Z) reverses it.

## Files

`manifest.xml` (what Word installs) · `taskpane.html`, `taskpane.js`, `core.js` (the panel) · `commands.html` · `support.html` · `assets/` (icons)
