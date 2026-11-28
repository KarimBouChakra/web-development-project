// Our products written as JSON text, then turned into a JavaScript array
const productsJSON = `[
  {"id":1,"name":"Classic White Tee","category":"men","price":15,"hex":"#d9d9d9",
   "description":"A soft cotton t-shirt you will want to wear every day.",
   "colors":["White","Black","Grey"],"sizes":["S","M","L","XL"]},
  {"id":2,"name":"Denim Jacket","category":"men","price":55,"hex":"#3b4a5a",
   "description":"A strong denim jacket that goes with everything.",
   "colors":["Dark Blue","Light Blue"],"sizes":["M","L","XL"]},
  {"id":3,"name":"Cozy Hoodie","category":"men","price":40,"hex":"#556b2f",
   "description":"Warm, comfy and perfect for cold evenings.",
   "colors":["Green","Black","Beige"],"sizes":["S","M","L","XL"]},
  {"id":4,"name":"Summer Dress","category":"women","price":45,"hex":"#f4c2c2",
   "description":"Light and flowy, made for sunny days.",
   "colors":["Pink","White","Yellow"],"sizes":["XS","S","M","L"]},
  {"id":5,"name":"Soft Cardigan","category":"women","price":38,"hex":"#c9b79c",
   "description":"A gentle knit cardigan to wear over anything.",
   "colors":["Beige","Brown","Cream"],"sizes":["S","M","L"]},
  {"id":6,"name":"High-Waist Jeans","category":"women","price":50,"hex":"#6c8ebf",
   "description":"Comfortable jeans with a perfect fit.",
   "colors":["Blue","Black"],"sizes":["XS","S","M","L","XL"]}
]`;

const products = JSON.parse(productsJSON);

// Products added from admin.html are saved in the browser and joined to the list
const newProducts = JSON.parse(localStorage.getItem("newProducts") || "[]");
for (let i = 0; i < newProducts.length; i++) {
  products.push(newProducts[i]);
}
