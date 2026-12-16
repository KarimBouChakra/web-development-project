LABESNI CLOTHING STORE - FRONTEND PROJECT

FILES
- index.html       Home page
- men.html         Men's collection
- women.html       Women's collection
- product.html     Product details
- cart.html        Shopping bag
- checkout.html    Checkout
- login.html       Login and registration
- account.html     Customer account and order history
- about.html       About page
- contact.html     Contact / feedback page
- style.css        Shared CSS for all pages
- script.js        Shared JavaScript for all pages
- data/products.json  Product information and starting stock

HOW TO RUN
1. Extract the ZIP file.
2. Open the extracted folder in Visual Studio Code.
3. Open index.html using the Live Server extension.
4. Do not open the HTML files directly with file:// because the product JSON is loaded using fetch().

IMPORTANT FUNCTIONALITY
- The navigation opens separate HTML pages.
- Products are loaded from data/products.json.
- Cart items are saved in Local Storage and remain after refresh.
- Product stock is tracked separately for each product, color and size.
- When an order is successfully placed, the exact purchased quantities are deducted from stock and saved in Local Storage.
- The checkout validates stock again before confirming an order.
- Orders are saved and displayed in the signed-in customer's account.
- Discount code: LABESNI10 (10% off).
- Phone number must contain exactly 8 digits.

RESETTING THE DEMO
The first time this version runs, it clears the old test cart and old saved stock so the bag starts empty and the products start with their JSON stock values. It does not delete saved user accounts, orders or feedback.
To manually clear the cart, open Chrome Developer Tools > Console and run:
localStorage.removeItem("labesniCart"); location.reload();
To reset the saved stock to the original JSON values, run:
localStorage.removeItem("labesniStock"); location.reload();

STORAGE LIMITATION
This is a frontend-only classroom project. Local Storage belongs to one browser and one website origin. Data is not shared between different computers or browsers. Passwords are stored locally for demonstration only and are NOT secure. A real store requires a backend, secure authentication and a shared database.
