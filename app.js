// Add the restaurant's WhatsApp number here: country code + number, digits only.
// Example for India: "919876543210" (do not include + or spaces).
const WHATSAPP_NUMBER = ""; // Owner: add the official restaurant WhatsApp Business number before accepting orders.

// Fixed stall location (longitude, latitude are used by the routing service).
const STALL_LAT = 27.0721910;
const STALL_LON = 82.6507460;
const ROUTING_URL = "https://router.project-osrm.org/route/v1/driving/";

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
async function calculateRoadDistance(){
  const status=document.querySelector("#distance-status");
  const distanceInput=document.querySelector("#delivery-distance");
  const button=document.querySelector("#location-button");
  if(!navigator.geolocation){
    status.textContent="Location is not supported by this browser. Please contact the stall to confirm delivery distance.";
    return;
  }
  button.disabled=true;
  status.textContent="Getting your location and calculating road distance…";
  distanceInput.value="";
  navigator.geolocation.getCurrentPosition(async position=>{
    try{
      const lat=position.coords.latitude;
      const lon=position.coords.longitude;
      const url=ROUTING_URL+STALL_LON+","+STALL_LAT+";"+lon+","+lat+"?overview=false";
      const controller=new AbortController();
      const timeout=setTimeout(()=>controller.abort(),10000);
      let response;
      try { response=await fetch(url,{signal:controller.signal}); } finally { clearTimeout(timeout); }
      if(!response.ok) throw new Error("Routing service unavailable");
      const result=await response.json();
      if(result.code!=="Ok"||!result.routes?.length) throw new Error("No driving route found");
      const km=result.routes[0].distance/1000;
      distanceInput.value=String(km);
      status.textContent="Estimated road distance: "+km.toFixed(2)+" km. Delivery charge will be calculated from this distance; the stall will confirm the final route.";
    }catch(error){
      status.textContent="Could not calculate road distance right now. Please contact the stall to confirm delivery distance.";
    }finally{
      button.disabled=false;
    }
  },()=>{
    status.textContent="Location permission was not available. Please allow location access or contact the stall to confirm delivery distance.";
    button.disabled=false;
  },{enableHighAccuracy:true,timeout:15000,maximumAge:60000});
}
document.querySelector("#location-button").addEventListener("click",calculateRoadDistance);

document.querySelector("#order-form").addEventListener("submit",event=>{
  event.preventDefault();
  const message=document.querySelector("#form-message");
  if(!cart.size){message.textContent="Please add at least one item to your cart.";return;}
  if(!/^\d{10,15}$/.test(WHATSAPP_NUMBER)){message.textContent="The restaurant's WhatsApp number has not been added yet. Ask the owner to configure it.";return;}
  const data=new FormData(event.currentTarget);
  const distance=Number(data.get("distance"));
  const subtotal=[...cart.entries()].reduce((sum,[id,qty])=>sum+menu.find(item=>item.id===id).price*qty,0);
  if(subtotal<100){message.textContent="Delivery orders require a minimum food order of ₹100.";return;}
  if(data.get("distance")===""||!Number.isFinite(distance)||distance<0){message.textContent="Please calculate your road distance before placing a delivery order.";return;}
  const deliveryCharge=(distance<=1 || (subtotal>=400 && distance<=7))?0:(distance*10+(distance>7?30:0));
  const roundedCharge=Math.round(deliveryCharge*100)/100;
  const grandTotal=subtotal+roundedCharge;
  const lines=[...cart.entries()].map(([id,qty])=>{const item=menu.find(entry=>entry.id===id);return qty+" x "+item.name+" — "+money(item.price*qty);});
  const text=["Hello QuickBite! I would like to place an order:","Please confirm item availability, final delivery distance, charges and estimated arrival before preparing the order.","",...lines,"","Food subtotal: "+money(subtotal),"Road distance (estimated): "+distance.toFixed(2)+" km","Delivery charge: "+(roundedCharge===0?"FREE":money(roundedCharge)),"Estimated delivery time: 30–55 minutes","Total: "+money(grandTotal),"","Name: "+data.get("name"),"Customer phone: "+data.get("phone"),"Delivery address: "+data.get("address"),"Extra instructions: "+(data.get("note")||"None")].join("\n");
  window.open("https://wa.me/"+WHATSAPP_NUMBER+"?text="+encodeURIComponent(text),"_blank","noopener,noreferrer");
});
renderMenu();
renderCart();