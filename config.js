/* Mimi's website settings. This is the only file you need to edit for contact details. */
window.MIMI = {
  whatsapp: "201036461797", // digits only with country code, e.g. "201001234567". Empty = hidden
  email: "mimisgrazing@gmail.com", // e.g. "hello@mimisgrazing.com". Empty = hidden
  instagram: "https://www.instagram.com/mimisgrazing/",
  filmSound: "video/film-sound.m4a", // music on the homepage film. To change it, put the new file in the video folder and write its name here
  minDaysAhead: 0,         // earliest date customers can pick: 0 = today, 2 = two days from now
  // Board sizes and how many cheeses / cold cuts customers choose (same as the order calculator's Board Rules sheet).
  // charcuterie: [cheeses, cold cuts]; cheese: number of cheeses
  boardSizes: [
    { name: "Small", from: 1, to: 4, charcuterie: [1, 1], cheese: 2 },
    { name: "Medium", from: 5, to: 8, charcuterie: [2, 3], cheese: 5 },
    { name: "Large", from: 9, to: 12, charcuterie: [3, 4], cheese: 6 },
    { name: "Extra Large", from: 13, to: 16, charcuterie: [4, 4], cheese: 6 },
    { name: "Extra Large", from: 17, to: 20, charcuterie: [5, 4], cheese: 6 }
  ],
  spreads: ["Honey", "Jam"], // the spread in each grazing box
  // The grazing menu, prices in EGP. Each item: [name, price, portion, true if it is a starting price]
  grazingMenu: [
    { group: "Mini sandwiches", items: [["Tuna buns", 300, "10 pieces"], ["Smoked turkey buns", 350, "10 pieces"], ["Roast beef buns", 450, "10 pieces"], ["Burger sliders", 500, "10 pieces"], ["Beef shawarma buns", 550, "10 pieces"], ["Chicken shawarma buns", 450, "10 pieces"], ["Chicken paneh petits pains", 400, "10 pieces"], ["Kofta petits pains", 500, "10 pieces"], ["Mini chicken tacos", 450, "10 pieces"]] },
    { group: "Bites", items: [["Beef meatballs", 500, "10 pieces"], ["Salmon bruschetta", 700, "20 pieces"], ["Classic bruschetta", 400, "20 pieces"]] },
    { group: "Salads", items: [["Greek salad", 1000, "One bowl", true], ["Pasta salad", 1000, "One bowl", true], ["Burrata salad", 1000, "One bowl", true]] },
    { group: "Something sweet", items: [["Mini pancakes", 250, "25 pieces"], ["Mini waffles", 200, "10 pieces"], ["Mini cupcakes", 400, "12 pieces"]] },
    { group: "Bakery corner", items: [["Sourdough", 250, "One loaf"], ["Baguette", 200, "2 pieces"], ["Focaccia", 350, "One loaf"], ["Mini croissants", 100, "10 pieces"]] },
    { group: "Corners and cups", items: [["Salmon corner", 3000, "Serves up to 5"], ["Happiness Cups", 1500, "Set of 10"]] }
  ],
  orderService: "https://script.google.com/macros/s/AKfycbwpJDsPv1BdO5MzYOh7QBdy2bKNqTZMIZRQMAybIHBxVyfUvTyPiXmkO9vqAqyJt8xW2g/exec"
};
