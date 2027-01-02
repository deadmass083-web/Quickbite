// Add the restaurant's WhatsApp number here: country code + number, digits only.
// Example for India: "919876543210" (do not include + or spaces).
const WHATSAPP_NUMBER = "919517538335";

const menu = [
  {id:"veg-burger",name:"Veg Burger",price:40,emoji:"🍔",description:"A tasty veg burger."},
  {id:"chowmein",name:"Chowmein",price:30,emoji:"🍜",description:"Freshly prepared chowmein."}
];
const cart = new Map();
const money = value => "₹" + value;

function renderMenu(){
  document.querySelector("#menu-grid").innerHTML = menu.map(item => `
    <article class="food-card">
      <div class="food-emoji" aria-hidden="true">${item.emoji}</div>
      <h3>${item.name}</h3><p>${item.description}</p>
      <div class="food-bottom"><span class="price">${money(item.price)}</span>
      <button class="add-button" type="button" data-add="${item.id}">Add +</button></div>
    </article>`).join("");
}
function renderCart(){
  const items = [...cart.entries()];
  const count = items.reduce((sum,[,qty])=>sum+qty,0);
  const total = items.reduce((sum,[id,qty])=>sum+menu.find(item=>item.id===id).price*qty,0);
  document.querySelector("#cart-count").textContent = count;
  document.querySelector("#cart-total").textContent = money(total);
  document.querySelector("#cart-items").innerHTML = items.length ? items.map(([id,qty])=>{
    const item=menu.find(entry=>entry.id===id);
    return `<div class="cart-item"><div><strong>${item.name}</strong><small>${money(item.price)} each</small></div>
    <div class="quantity"><button type="button" data-change="${id}" data-delta="-1" aria-label="Remove one ${item.name}">−</button><strong>${qty}</strong><button type="button" data-change="${id}" data-delta="1" aria-label="Add one ${item.name}">+</button></div></div>`;
  }).join("") : '<p class="empty-cart">Your cart is empty. Add something tasty from the menu.</p>';
}
document.addEventListener("click",event=>{
  const add=event.target.closest("[data-add]");
  const change=event.target.closest("[data-change]");
  if(add){const id=add.dataset.add;cart.set(id,(cart.get(id)||0)+1);renderCart();}
  if(change){const id=change.dataset.change;const next=(cart.get(id)||0)+Number(change.dataset.delta);if(next<=0)cart.delete(id);else cart.set(id,next);renderCart();}
});
document.querySelector("#order-form").addEventListener("submit",event=>{
  event.preventDefault();
  const message=document.querySelector("#form-message");
  if(!cart.size){message.textContent="Please add at least one item to your cart.";return;}
  if(!/^\d{10,15}$/.test(WHATSAPP_NUMBER)){message.textContent="The restaurant's WhatsApp number has not been added yet. Ask the owner for the number, then add it in app.js.";return;}
  const data=new FormData(event.currentTarget);
  const distance=Number(data.get("distance"));
  const subtotal=[...cart.entries()].reduce((sum,[id,qty])=>sum+menu.find(item=>item.id===id).price*qty,0);
  if(subtotal<100){message.textContent="Delivery orders require a minimum food order of ₹100.";return;}
  if(!Number.isFinite(distance)||distance<=0){message.textContent="Please enter a valid delivery distance in km.";return;}
  const deliveryCharge=(subtotal>=400 && distance<=7)?0:Math.round(distance*10);
  const grandTotal=subtotal+deliveryCharge;
  const lines=[...cart.entries()].map(([id,qty])=>{const item=menu.find(entry=>entry.id===id);return qty+" x "+item.name+" — "+money(item.price*qty);});
  const text=["Hello QuickBite! I would like to place an order:","",...lines,"","Food subtotal: "+money(subtotal),"Delivery distance (customer estimate): "+distance+" km","Delivery charge: "+(deliveryCharge===0?"FREE":money(deliveryCharge)),"Estimated delivery time: 30 minutes","Total: "+money(grandTotal),"","Name: "+data.get("name"),"Customer phone: "+data.get("phone"),"Delivery address: "+data.get("address"),"Extra instructions: "+(data.get("note")||"None")].join("\n");
  window.open("https://wa.me/"+WHATSAPP_NUMBER+"?text="+encodeURIComponent(text),"_blank","noopener,noreferrer");
});
renderMenu();
renderCart();