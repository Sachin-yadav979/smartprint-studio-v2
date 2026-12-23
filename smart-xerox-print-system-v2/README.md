# SmartPrint Studio V2 — Xerox & Print Management System

A completely redesigned version of the Smart Xerox project with a new
cream, coral, teal, and yellow colour combination. This version does
**not use any cartoon character or character image**. The printer visual
is made only with HTML and CSS.

**Built by:** Sachin Yadav, B.E. Computer Science Engineering,
Gnanamani College of Technology

## New Features in V2

- Live print preview that changes with:
  - Black & White / Colour
  - Portrait / Landscape orientation
  - Paper size
  - Binding style
  - File name, pages, copies, and side
- Smart price receipt with printing, binding, urgent charge, and discount
- Coupon code: `STUDENT10` gives 10% discount
- Queue position estimate
- Estimated ready time
- Total sheet calculation
- Pickup time selection
- Barcode-style token receipt
- Print receipt button
- Reorder previous delivered order
- Kanban operator board with four columns:
  Pending, Printing, Ready, Delivered
- Search orders by token, student, file, or roll number
- Demo orders, statistics, urgent-order highlighting
- Quick print presets: Class Notes, Assignment, Project Report, Colour Poster
- Paper stock options: Normal, Glossy, Photo paper
- Finishing options: Stapling and Lamination
- Delivery options: Print desk pickup, Classroom delivery, Hostel delivery
- Payment method: Cash at desk, UPI, Card, with payment status
- Drag-and-drop document upload
- Simple PDF page-count estimate from the selected PDF file
- Auto-save order draft and restore it after page refresh
- Analytics chart for orders by status
- Recent activity log
- Export all orders to CSV
- Toast notifications for order, ready status, presets, and export
- Animations: hero entrance, floating badges, printer shine, animated
  printed sheet, moving marquee, button shine, scroll reveal, floating
  preview, kanban card entrance, and animated analytics bars
- Social media icons in the footer in one row — Instagram, Facebook,
  LinkedIn, YouTube, and GitHub — with the icon name appearing above on hover
- Fully mobile responsive
- Data saved in browser localStorage (demo version — no server needed)
- No cartoon character and no image files

## Price Rules

| Item | Price |
|---|---:|
| Black & White A4 | ₹2 per page |
| Colour A4 | ₹10 per page |
| A3 paper | 2× printing price |
| Legal paper | 1.25× printing price |
| Double side | 10% printing discount |
| Spiral binding | ₹30 per copy |
| Hard binding | ₹60 per copy |
| Urgent print | +₹20 |
| Coupon STUDENT10 | 10% total discount |

## How to Run

### Easy way
1. Extract the ZIP file.
2. Open the `smart-xerox-print-system-v2` folder.
3. Double-click `index.html`.
4. Click **Load demo orders** to see the kanban board.

### With VS Code
1. Open the folder in VS Code.
2. Install the **Live Server** extension (one time).
3. Right-click `index.html` → **Open with Live Server**.

### Put it online free (GitHub Pages)
1. Create a GitHub repository, e.g. `smartprint-studio-v2`.
2. Upload the files **inside** this folder (`index.html`, `style.css`,
   `script.js`, `README.md`, `VIVA_QUESTIONS.md`) to the top level.
3. Go to **Settings → Pages**, select branch `main`, click **Save**.
4. Live link: `https://Sachin-yadav979.github.io/smartprint-studio-v2/`

## Tech Stack

- **Frontend:** HTML5, CSS3, JavaScript
- **Design:** Cream paper background, coral, teal, yellow, CSS printer art
- **Logic:** Live preview, price and discount calculation, queue estimate,
  barcode receipt generation, kanban status flow
- **Storage (demo):** Browser localStorage
- **Future scope:** Spring Boot + MySQL backend, real document upload,
  online payment, SMS/WhatsApp ready notification, operator login

## Project Structure

```
smart-xerox-print-system-v2/
├── index.html      Order form, preview, tracking, kanban board
├── style.css       New cream/coral/teal design, CSS printer, responsive
├── script.js       Pricing, preview, orders, tracking, kanban logic
├── README.md
└── VIVA_QUESTIONS.md
```

## Difference from Version 1

Version 1 used a dark blue/yellow design and cartoon character image.
Version 2 uses a light cream/coral/teal professional print-studio design,
no character, live preview, coupon, queue estimate, barcode receipt,
pickup slot, reorder, print receipt, and kanban operator board.
