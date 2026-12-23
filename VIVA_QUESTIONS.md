# Viva Questions & Answers — SmartPrint Studio V2

Learn these answers in simple words. Speak slowly and confidently.

**Q1. What is your project?**
My project is SmartPrint Studio, a Xerox and print management system.
Students place print orders, see a live preview and price receipt, get a
token, and track order status. The operator manages orders on a kanban board.

**Q2. What is new in Version 2?**
Version 2 has a completely new cream, coral, and teal design without any
cartoon character. New features are live print preview, coupon discount,
queue position, ready-time estimate, barcode receipt, pickup slot,
reorder, print receipt, and kanban operator board.

**Q3. Which technologies did you use?**
HTML5, CSS3, and JavaScript. The printer visual is created with CSS only.
Orders are stored in browser localStorage in this demo version.

**Q4. How does the live preview work?**
JavaScript listens to form changes. It updates preview classes for colour,
orientation, and binding, and changes the document title and metadata.
CSS transforms the page shape for portrait and landscape modes.

**Q5. How is the price calculated?**
Base price depends on Black & White or Colour and paper size. Double side
gives 10% printing discount. Binding and urgent charges are added.
Coupon STUDENT10 gives 10% total discount. The receipt shows every part.

**Q6. How do you estimate queue position and ready time?**
Queue position counts active Pending and Printing orders. Urgent orders
count only urgent orders ahead. Ready time uses pages, copies, binding
time, and queue waiting time.

**Q7. What is a kanban board?**
Kanban is a visual workflow board with columns for each stage. My board has
Pending, Printing, Ready, and Delivered columns. The operator moves order
cards forward using buttons.

**Q8. How is the barcode receipt generated?**
JavaScript creates vertical bars of different widths from the token
characters. It is a barcode-style visual receipt. A real system can use a
QR code library connected to the order database.

**Q9. What is localStorage? Why did you use it?**
localStorage is browser storage that keeps data after closing the browser.
It makes the project runnable without a server. The next version will use
Spring Boot and MySQL for shared live data.

**Q10. How does reorder work?**
When an order is delivered, the Reorder button copies its student, pages,
copies, print settings, binding, pickup slot, coupon, and note back into
the form. The student only confirms the new order.

**Q11. Is your project mobile responsive?**
Yes. The order form, preview, receipt, and kanban columns stack properly
on mobile. Social icons stay in one row and show names above on hover.

**Q12. What extra features and animations did you add?**
Quick presets, paper stock, finishing, delivery method, payment method,
drag-and-drop upload, PDF page estimate, auto-save draft, analytics chart,
activity log, CSV export, and toast notifications. Animations include
printer shine, moving marquee, floating preview, scroll reveal, button
shine, and animated chart bars. Social icons are in the footer in one row
with names above on hover.

**Q13. What is the future scope?**
Spring Boot and MySQL backend, real PDF upload and page counting, online
payment, operator login, WhatsApp ready notification, and daily revenue
reports for the print shop.

## Demo Script (2 minutes)

1. Open the website. Show the new cream/coral/teal design and CSS printer.
2. Change Black & White to Colour. Show live preview changing.
3. Change orientation to Landscape and binding to Spiral. Show preview.
4. Apply coupon STUDENT10. Show discount in the price receipt.
5. Place an order. Show token, barcode receipt, queue position, ready time.
6. Track the token. Show the status timeline.
7. Go to kanban board. Move the order to Printing, then Ready.
8. Show presets, drag-and-drop, analytics chart, activity log, CSV export.
9. Scroll to footer. Hover social icons and show names above icons.
10. Show mobile view.
